// Lists recent REIT mergers, straight from SEC EDGAR, so the list never goes stale.
// How: form 425 is only filed for mergers, and SIC code 6798 means "REIT".
// When one 425 filing names two companies, those two are merging.

const DAY = 86400000;

// "AVALONBAY COMMUNITIES INC  (AVB)  (CIK 0000915912)" -> "AvalonBay Communities"
function cleanName(raw) {
    let name = raw.replace(/\s*\(.*$/, "").trim();
    name = name.replace(/[,.]?\s+(inc|corp|corporation|co|company|ltd|llc|l\.?p)\.?$/i, "").trim();
    if (name === name.toUpperCase()) {
        name = name.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
    }
    // EDGAR stores names in capitals, so restore the way companies actually write theirs
    for (const [wrong, right] of NAME_FIXES) name = name.replace(new RegExp("\\b" + wrong + "\\b", "g"), right);
    return name;
}

const NAME_FIXES = [
    ["Avalonbay", "AvalonBay"], ["Potlatchdeltic", "PotlatchDeltic"], ["Cubesmart", "CubeSmart"], ["Smartstop", "SmartStop"],
    ["Inventrust", "InvenTrust"], ["Nexpoint", "NexPoint"], ["Eastgroup", "EastGroup"], ["Caretrust", "CareTrust"],
    ["Diamondrock", "DiamondRock"], ["Netstreit", "NETSTREIT"], ["Lxp", "LXP"], ["Vici", "VICI"], ["Tpg", "TPG"],
    ["Reit", "REIT"], ["Sl Green", "SL Green"], ["Cto", "CTO"], ["Ps Business Parks", "PS Business Parks"],
    ["Phillips Edison & Co", "Phillips Edison & Company"], ["Ellington", "Ellington"], ["Nnn", "NNN"], ["Epr", "EPR"],
    ["Gaming And Leisure", "Gaming and Leisure"], ["Of America", "of America"], ["Mcgrath", "McGrath"]
];

// Only REIT-to-REIT deals: both companies must file as REITs (SIC 6798), and no fund vehicles
function bothAreReits(s, names) {
    const sics = (s.sics || []).map(String);
    if (sics.length && !sics.every((x) => x === "6798")) return false;
    return !names.some((n) => /\b(BDC|Fund)\b/i.test(n));
}

const handler = async () => {
    const userAgent = Netlify.env.get("SEC_USER_AGENT");
    if (!userAgent) {
        return Response.json({ error: "Missing SEC_USER_AGENT" }, { status: 500 });
    }

    const end = new Date();
    const start = new Date(end.getTime() - 548 * DAY); // about 18 months
    const day = (d) => d.toISOString().slice(0, 10);
    const searchUrl = "https://efts.sec.gov/LATEST/search-index?forms=425&sics=6798" +
        "&dateRange=custom&startdt=" + day(start) + "&enddt=" + day(end) +
        "&q=" + encodeURIComponent('"merger agreement"');

    try {
        const res = await fetch(searchUrl, { headers: { "User-Agent": userAgent } });
        if (!res.ok) {
            return Response.json({ error: "EDGAR returned " + res.status }, { status: 502 });
        }
        const hits = ((await res.json()).hits || {}).hits || [];

        // One entry per pair of companies, however many filings they made
        const deals = {};
        for (const hit of hits) {
            const s = hit._source || {};
            const ciks = s.ciks || [];
            const names = s.display_names || [];
            if (ciks.length !== 2 || names.length !== 2) continue;
            if (!bothAreReits(s, names)) continue;

            const key = ciks.slice().sort().join("+");
            if (!deals[key]) {
                deals[key] = { a: cleanName(names[0]), b: cleanName(names[1]), date: s.file_date };
            } else if (s.file_date < deals[key].date) {
                deals[key].date = s.file_date;
            }
        }

        const list = Object.values(deals).sort((x, y) => (x.date < y.date ? 1 : -1)).slice(0, 15);

        return Response.json({ deals: list }, {
            headers: { "Netlify-CDN-Cache-Control": "public, durable, s-maxage=86400" }
        });
    } catch (error) {
        return Response.json({ error: "Couldn't reach EDGAR." }, { status: 502 });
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
    path: "/api/recent-deals"
};
