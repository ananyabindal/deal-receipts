// Shared by every page.
// 1. For deals with no saved closing prices, looks up the acquirer and VNQ on the closing date.
// 2. Fetches today's prices and swaps them in.
// If anything fails, that deal keeps its saved prices (or shows N/A).

// "November 1, 2021" or "2021-11-01" -> "2021-11-01"
function toIsoDate(text) {
    if (!text) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
    let d = new Date(text);
    if (isNaN(d)) return null;
    let month = String(d.getMonth() + 1).padStart(2, "0");
    let day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + month + "-" + day;
}

async function loadClosingPrices() {
    // Every deal that still needs closing prices, as "PLD:2020-02-04"
    let needed = [];
    deals.forEach(function (deal) {
        // returnsFrom: a later start date where the closing day's prices are distorted (e.g. a special dividend)
        let date = toIsoDate(deal.returnsFrom || deal.closed);
        if (!deal.performance && deal.ticker && date) {
            needed.push({ deal: deal, date: date });
        }
    });
    if (needed.length === 0) return;

    let items = [];
    needed.forEach(function (n) {
        items.push(n.deal.ticker + ":" + n.date, "VNQ:" + n.date);
    });

    try {
        // One request for all of them, not one per deal
        let response = await fetch(API_BASE + "/api/history?items=" + items.join(","));
        let prices = await response.json();
        needed.forEach(function (n) {
            let own = prices[n.deal.ticker + ":" + n.date];
            let index = prices["VNQ:" + n.date];
            if (own && index) {
                n.deal.performance = { priceClose: own.close, indexClose: index.close, priceNow: null, indexNow: null, asOf: "" };
            }
        });
    } catch (error) {
        console.log("Closing prices unavailable:", error.message);
    }
}

// Total return since closing (dividends reinvested) for every deal, plus VNQ over the same dates.
// If this fails, pages fall back to price-only returns.
async function loadTotalReturns() {
    let items = [];
    deals.forEach(function (deal) {
        let date = toIsoDate(deal.returnsFrom || deal.closed);
        if (deal.ticker && date) items.push(deal.ticker + ":" + date, "VNQ:" + date);
    });
    if (items.length === 0) return;
    try {
        let response = await fetch(API_BASE + "/api/total?items=" + [...new Set(items)].join(","));
        if (!response.ok) throw new Error("total return service returned " + response.status);
        let totals = await response.json();
        deals.forEach(function (deal) {
            let date = toIsoDate(deal.returnsFrom || deal.closed);
            let own = totals[deal.ticker + ":" + date];
            let index = totals["VNQ:" + date];
            if (own && index) deal.totalReturn = { own: own.change, index: index.change };
        });
    } catch (error) {
        console.log("Total returns unavailable, using price returns:", error.message);
    }
}

let pricesLoaded = false;

async function loadLivePrices() {
    let symbols = ["VNQ"];
    deals.forEach(function (deal) {
        if (deal.ticker && !symbols.includes(deal.ticker)) {
            symbols.push(deal.ticker);
        }
    });

    // Ask for today's prices, total returns and the closing prices at the same time
    let todayRequest = fetch(API_BASE + "/api/prices?symbols=" + symbols.join(","));
    todayRequest.catch(function () {});
    let totalRequest = loadTotalReturns();
    await loadClosingPrices();
    await totalRequest;

    try {
        let response = await todayRequest;
        if (!response.ok) {
            throw new Error("price service returned " + response.status);
        }

        let prices = await response.json();
        if (!prices.VNQ) {
            throw new Error("no VNQ price");
        }

        let asOf = new Date(prices.VNQ.time * 1000).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "America/New_York"
        });

        deals.forEach(function (deal) {
            if (deal.performance && deal.ticker && prices[deal.ticker]) {
                deal.performance.priceNow = prices[deal.ticker].price;
                deal.performance.indexNow = prices.VNQ.price;
                deal.performance.asOf = asOf;
            }
        });
    } catch (error) {
        console.log("Live prices unavailable, showing saved prices:", error.message);
    }

    // A deal with closing prices but no price today can't be scored, so drop it back to N/A
    deals.forEach(function (deal) {
        if (deal.performance && (deal.performance.priceNow === null || deal.performance.indexNow === null)) {
            deal.performance = null;
        }
    });
    pricesLoaded = true;
}
