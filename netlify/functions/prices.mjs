// Runs on Netlify's servers, not in the visitor's browser.
// It fetches live prices from Finnhub using a secret key stored in Netlify.

const handler = async (request) => {
    const url = new URL(request.url);

    // Read ?symbols=PLD,O,EXR,VNQ and keep only real-looking tickers (max 20)
    const symbols = (url.searchParams.get("symbols") || "")
        .toUpperCase()
        .split(",")
        .filter((s) => /^[A-Z.]{1,6}$/.test(s))
        .slice(0, 20);

    const key = Netlify.env.get("FINNHUB_KEY");
    if (!key) {
        return Response.json({ error: "Missing FINNHUB_KEY" }, { status: 500 });
    }

    const prices = {};
    for (const symbol of symbols) {
        try {
            const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${key}`);
            const quote = await res.json();
            if (quote.c > 0) {
                prices[symbol] = { price: quote.c, time: quote.t };
            }
        } catch (error) {
            // Skip this symbol; the page falls back to saved prices
        }
    }

    return Response.json(prices, {
        headers: {
            // Browsers always ask again, but Netlify reuses one answer for 15 minutes
            "Cache-Control": "public, max-age=0, must-revalidate",
            "Netlify-CDN-Cache-Control": "public, durable, s-maxage=900, stale-while-revalidate=3600"
        }
    });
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
    path: "/api/prices"
};
