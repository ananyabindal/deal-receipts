// Searches SEC EDGAR for press releases filed with merger announcements.
// Runs on Netlify's servers because the SEC requires a contact email
// on every request, and browsers can't set that header.

const handler = async (request) => {
    const url = new URL(request.url);
    // Either ?acquirer=Healthpeak&target=Physicians Realty (each must appear as an exact phrase)
    // or a plain ?q= search (used by the scorecard's import box)
    const clean = (s) => (s || "").replace(/["]/g, "").trim().slice(0, 60);
    const acquirer = clean(url.searchParams.get("acquirer"));
    const target = clean(url.searchParams.get("target"));
    let q = (url.searchParams.get("q") || "").trim().slice(0, 100);
    if (acquirer || target) {
        q = [acquirer, target].filter(Boolean).map((s) => '"' + s + '"').join(" ");
    }

    if (q.replace(/"/g, "").length < 3) {
        return Response.json({ error: "Type at least 3 characters." }, { status: 400 });
    }

    const userAgent = Netlify.env.get("SEC_USER_AGENT");
    if (!userAgent) {
        return Response.json({ error: "Missing SEC_USER_AGENT" }, { status: 500 });
    }

    // Merger announcements are usually filed as form 8-K or 425
    const searchUrl = "https://efts.sec.gov/LATEST/search-index?forms=8-K,425&q=" + encodeURIComponent(q);

    try {
        const res = await fetch(searchUrl, { headers: { "User-Agent": userAgent } });
        console.log("EDGAR search", q, res.status);
        if (!res.ok) {
            return Response.json({ error: "EDGAR search failed (" + res.status + ")." }, { status: 502 });
        }

        const data = await res.json();
        const hits = (data.hits && data.hits.hits) || [];

        // Only keep filings made by one of the two companies, not ones that just mention them
        const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
        const names = [acquirer, target].filter(Boolean).map(norm);
        const byParty = (s) => names.length === 0 ||
            (s.display_names || []).some((d) => names.some((n) => norm(d).includes(n)));

        // Find when the deal went public:
        // - with both names, the first day both companies filed (they always do on announcement day)
        // - otherwise, the first form 425 (only filed for mergers)
        const DAY = 86400000;
        const datesFor = (n) => hits
            .map((h) => h._source || {})
            .filter((s) => (s.display_names || []).some((d) => norm(d).includes(n)))
            .map((s) => s.file_date);
        // The recent-deals dropdown already knows the announcement date
        const since = url.searchParams.get("since") || "";
        let anchor = /^\d{4}-\d{2}-\d{2}$/.test(since) ? since : "";
        if (!anchor && names.length === 2) {
            const other = datesFor(names[1]).map((d) => Date.parse(d));
            datesFor(names[0]).forEach((d) => {
                const t = Date.parse(d);
                if (other.some((o) => Math.abs(o - t) <= DAY) && (!anchor || d < anchor)) anchor = d;
            });
        }
        if (!anchor) {
            hits.forEach((h) => {
                const s = h._source || {};
                if ((s.root_forms || []).includes("425") && byParty(s) && (!anchor || s.file_date < anchor)) anchor = s.file_date;
            });
        }
        const cutoff = anchor ? new Date(Date.parse(anchor) - 7 * DAY).toISOString().slice(0, 10) : "";

        const results = [];
        const seen = new Set();

        for (const hit of hits) {
            const s = hit._source || {};
            const fileType = s.file_type || "";

            // Press releases are attached as exhibit 99 (EX-99.1, EX-99.2...)
            if (!fileType.startsWith("EX-99")) continue;
            if (!byParty(s)) continue;
            if (cutoff && s.file_date < cutoff) continue;

            const [accession, filename] = (hit._id || "").split(":");
            const cik = String(parseInt((s.ciks || [])[0], 10));
            if (!accession || !filename || cik === "NaN") continue;

            const docUrl = `https://www.sec.gov/Archives/edgar/data/${cik}/${accession.replace(/-/g, "")}/${filename}`;
            const company = (s.display_names || [])[0] || "Unknown filer";

            // The same press release is often filed twice (as an 8-K and as a 425)
            const key = company + "|" + s.file_date + "|" + fileType;
            if (seen.has(docUrl) || seen.has(key)) continue;
            seen.add(docUrl);
            seen.add(key);

            results.push({
                company: company,
                date: s.file_date || "",
                form: s.form || s.root_forms?.[0] || "",
                exhibit: fileType,
                description: s.file_description || "",
                url: docUrl
            });
        }

        // With a merger date, show oldest first (the announcement leads).
        // Without one (e.g. an all-cash deal), keep EDGAR's best-match order.
        if (cutoff) results.sort((a, b) => (a.date < b.date ? -1 : 1));
        results.splice(10);

        return Response.json({ results }, {
            headers: { "Netlify-CDN-Cache-Control": "public, durable, s-maxage=86400" }
        });
    } catch (error) {
        console.log("EDGAR search failed:", error.message);
        return Response.json({ error: "Couldn't reach EDGAR. Try again." }, { status: 502 });
    }
};

// ---------- Who may call this function from a browser ----------
// The site itself lives on GitHub Pages, so its address has to be allowed here.
const ALLOWED_ORIGINS = [
    "https://ananyabindal.github.io",
    "https://reitscorecard.netlify.app",
    "http://localhost:8888"
];

function corsHeaders(origin) {
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    };
}

export default async (request) => {
    // This function only returns public market data, so any site may read it.
    // (Netlify caches answers, so the permission must be the same for every visitor.)
    const origin = "*";
    const allowed = true;
    if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: allowed ? corsHeaders(origin) : {} });
    }
    const response = await handler(request);
    if (allowed) {
        Object.entries(corsHeaders(origin)).forEach(([key, value]) => response.headers.set(key, value));
    }
    return response;
};

export const config = {
    path: "/api/edgar"
};
