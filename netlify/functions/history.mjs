// Runs on Netlify's servers, not in the visitor's browser.
// Looks up closing prices on past dates from Yahoo Finance's public chart data.
// Example: /api/history?items=PLD:2020-02-04,VNQ:2020-02-04,O:2021-11-01
// Each symbol is fetched from Yahoo only once, however many dates it has.
// Returns the close on each date, or the next trading day if markets were shut.

const DAY = 24 * 60 * 60;

async function fetchChart(symbol, start, end) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?period1=${start}&period2=${end}&interval=1d`;
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Deal Receipts research tool)" } });
            if (res.ok) {
                const result = (await res.json()).chart.result[0];
                return { times: result.timestamp, closes: result.indicators.quote[0].close };
            }
        } catch (error) {
            // try once more below
        }
        await new Promise((r) => setTimeout(r, 600));
    }
    return null;
}

const handler = async (request) => {
    const url = new URL(request.url);

    // Keep only items that look like TICKER:YYYY-MM-DD (max 40)
    const items = [...new Set((url.searchParams.get("items") || "")
        .toUpperCase()
        .split(",")
        .filter((s) => /^[A-Z.]{1,6}:\d{4}-\d{2}-\d{2}$/.test(s)))]
        .slice(0, 40);

    // Group the dates by symbol
    const bySymbol = {};
    items.forEach((item) => {
        const [symbol, date] = item.split(":");
        (bySymbol[symbol] = bySymbol[symbol] || []).push(date);
    });

    const prices = {};
    for (const symbol of Object.keys(bySymbol)) {
        const starts = bySymbol[symbol].map((d) => Math.floor(Date.parse(d + "T00:00:00Z") / 1000));
        const chart = await fetchChart(symbol, Math.min(...starts), Math.max(...starts) + 7 * DAY);
        if (!chart) continue;

        bySymbol[symbol].forEach((date, n) => {
            const i = chart.times.findIndex((t, j) => t >= starts[n] && chart.closes[j] > 0);
            if (i !== -1 && chart.times[i] < starts[n] + 7 * DAY) {
                prices[symbol + ":" + date] = {
                    close: Math.round(chart.closes[i] * 100) / 100,
                    date: new Date(chart.times[i] * 1000).toISOString().slice(0, 10)
                };
            }
        });
    }

    // Past prices never change, so let Netlify reuse a complete answer for a year
    const complete = items.length > 0 && Object.keys(prices).length === items.length;
    return Response.json(prices, {
        headers: complete
            ? { "Cache-Control": "public, max-age=86400", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=31536000" }
            : { "Cache-Control": "no-store" }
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
    path: "/api/history"
};
