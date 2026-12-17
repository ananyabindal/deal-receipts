// Shared math for the Insights and Check a deal pages.

// "Hit" / "Miss" only when the company reported a number for the merger itself.
// Most per-share checks use the whole company's growth, which also reflects the
// market and other deals, so those get "not merger-specific".
function statsVerdict(p) {
    if (p.disclosed === false) return "Not disclosed";
    if (p.actual === null || p.actual === undefined) return "Pending";
    let result = p.actual >= p.low ? "Hit" : "Miss";
    return p.mergerSpecific ? result : result + ", not merger-specific";
}

function verdictReported(v) {
    return v.startsWith("Hit") || v.startsWith("Miss");
}

function verdictClass(v) {
    if (v.startsWith("Hit")) return v === "Hit" ? "hit" : "hit company-wide";
    if (v.startsWith("Miss")) return v === "Miss" ? "miss" : "miss company-wide";
    return v.toLowerCase().replace(" ", "-");
}

// Two kinds of promise: per-share earnings promises (checkable against reported
// FFO/AFFO) and dollar promises (synergies, savings, value creation)
function promiseKind(p) {
    return p.unit === "$M" ? "dollar" : "pershare";
}

const KIND_LABELS = {
    dollar: "Dollar targets (synergies, cost savings, value creation)",
    pershare: "Per-share earnings targets (FFO, AFFO, accretion)"
};

function statsPercentChange(start, end) {
    return ((end - start) / start) * 100;
}

function stockGap(deal) {
    let perf = deal.performance;
    if (!perf) return null;
    return statsPercentChange(perf.priceClose, perf.priceNow) - statsPercentChange(perf.indexClose, perf.indexNow);
}

function median(numbers) {
    if (numbers.length === 0) return null;
    let sorted = numbers.slice().sort(function (a, b) { return a - b; });
    let mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function baseRates(dealList) {
    let rates = {
        dollar: { total: 0, reported: 0, hit: 0, specific: 0 },
        pershare: { total: 0, reported: 0, hit: 0, specific: 0 }
    };
    dealList.forEach(function (deal) {
        deal.promises.forEach(function (p) {
            let v = statsVerdict(p);
            if (v === "Pending") return;
            let r = rates[promiseKind(p)];
            r.total++;
            if (verdictReported(v)) r.reported++;
            if (v.startsWith("Hit")) r.hit++;
            if (v === "Hit" || v === "Miss") r.specific++;
        });
    });
    return rates;
}

function pct(part, whole) {
    return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

function safeText(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

function fmtValue(n, unit) {
    if (unit === "$M") return "$" + n + "M";
    if (unit === "$/share") return "$" + Number(n).toFixed(2) + "/share";
    if (unit === "%") return n + "%";
    return n + " " + unit;
}

function fmtTarget(p) {
    if (p.low === p.high) return fmtValue(p.low, p.unit);
    return fmtValue(p.low, p.unit) + " to " + fmtValue(p.high, p.unit);
}
