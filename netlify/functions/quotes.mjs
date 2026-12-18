// Runs on Netlify's servers, not in the visitor's browser.
// Today's price and 1-year change for REITs listed anywhere (Tokyo, London, Hong Kong...),
// from Yahoo Finance's public chart data. Used by the REITs page.
// Example: /api/quotes?symbols=PLD,GMG.AX,0823.HK

async function fetchQuote(symbol) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1y&interval=1wk`;
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Deal Receipts research tool)" } });
            if (res.ok) {
                const result = (await res.json()).chart.result[0];
                const meta = result.meta;
                const closes = (result.indicators.quote[0].close || []).filter((c) => c > 0);
                const price = meta.regularMarketPrice;
                const yearAgo = closes.length ? closes[0] : null;
                return {
                    price: Math.round(price * 100) / 100,
                    currency: meta.currency,
                    change1y: yearAgo ? Math.round((price / yearAgo - 1) * 1000) / 10 : null,
                    time: meta.regularMarketTime
                };
            }
        } catch (error) {
            // try once more below
        }
        await new Promise((r) => setTimeout(r, 500));
    }
    return null;
}

const handler = async (request) => {
    const url = new URL(request.url);

    // Keep only things that look like tickers (letters, digits, dots, dashes), max 30
    const symbols = [...new Set((url.searchParams.get("symbols") || "")
        .toUpperCase()
        .split(",")
        .filter((s) => /^[A-Z0-9.\-]{1,14}$/.test(s)))]
        .slice(0, 30);

    const quotes = {};
    const answers = await Promise.all(symbols.map(fetchQuote));
    symbols.forEach((symbol, i) => {
        if (answers[i]) quotes[symbol] = answers[i];
    });

    // Prices move, so let Netlify reuse an answer for an hour at most
    return Response.json(quotes, {
        headers: { "Cache-Control": "public, max-age=900", "Netlify-CDN-Cache-Control": "public, s-maxage=3600" }
    });
};

export default async (request) => {
    // Public market data only, so any site may read it (same as the other price functions).
    const cors = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: cors });
    }
    const response = await handler(request);
    Object.entries(cors).forEach(([key, value]) => response.headers.set(key, value));
    return response;
};

export const config = {
    path: "/api/quotes"
};
