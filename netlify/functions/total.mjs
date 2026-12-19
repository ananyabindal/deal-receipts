// Runs on Netlify's servers, not in the visitor's browser.
// Total return (price change plus dividends) from a past date until today,
// using Yahoo Finance's "adjusted close", which folds every dividend back into the price.
// Example: /api/total?items=PLD:2022-10-03,VNQ:2022-10-03
// Returns { "PLD:2022-10-03": { change: 24.1, from: "2022-10-03" }, ... } with change in %.

const DAY = 24 * 60 * 60;

async function fetchAdjusted(symbol, start) {
    const end = Math.floor(Date.now() / 1000) + DAY;
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?period1=${start}&period2=${end}&interval=1d&events=div`;
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Deal Receipts research tool)" } });
            if (res.ok) {
                const result = (await res.json()).chart.result[0];
                const adjusted = result.indicators.adjclose && result.indicators.adjclose[0].adjclose;
                if (!adjusted) return null;
                return { times: result.timestamp, adjusted: adjusted };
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

    // Group the dates by symbol, so each symbol is fetched once
    const bySymbol = {};
    items.forEach((item) => {
        const [symbol, date] = item.split(":");
        (bySymbol[symbol] = bySymbol[symbol] || []).push(date);
    });

    const out = {};
    // A few symbols at a time: Yahoo refuses bursts of parallel requests
    const symbols = Object.keys(bySymbol);
    const batches = [];
    for (let i = 0; i < symbols.length; i += 3) batches.push(symbols.slice(i, i + 3));
    for (const batch of batches) await Promise.all(batch.map(async (symbol) => {
        const starts = bySymbol[symbol].map((d) => Math.floor(Date.parse(d + "T00:00:00Z") / 1000));
        const chart = await fetchAdjusted(symbol, Math.min(...starts));
        if (!chart) return;

        // Latest adjusted close = today's value with all dividends reinvested
        let last = chart.adjusted.length - 1;
        while (last >= 0 && !(chart.adjusted[last] > 0)) last--;
        if (last < 0) return;
        const now = chart.adjusted[last];

        bySymbol[symbol].forEach((date, n) => {
            // First trading day on or after the date (within a week)
            const i = chart.times.findIndex((t, j) => t >= starts[n] && chart.adjusted[j] > 0);
            if (i !== -1 && chart.times[i] < starts[n] + 7 * DAY) {
                out[symbol + ":" + date] = {
                    change: Math.round((now / chart.adjusted[i] - 1) * 1000) / 10,
                    from: new Date(chart.times[i] * 1000).toISOString().slice(0, 10)
                };
            }
        });
    }));

    // Only cache a complete answer; a partial one (Yahoo hiccup) is retried on the next visit
    const complete = items.every((item) => out[item]);
    return Response.json(out, {
        headers: complete
            ? { "Cache-Control": "public, max-age=1800", "Netlify-CDN-Cache-Control": "public, s-maxage=21600" }
            : { "Cache-Control": "no-store", "Netlify-CDN-Cache-Control": "no-store" }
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
    path: "/api/total"
};
