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

// The buyer's return and VNQ's since closing, in %.
// Prefers total return (dividends included, from /api/total); falls back to price only.
function dealReturns(deal) {
    if (deal.totalReturn) {
        return { own: deal.totalReturn.own, index: deal.totalReturn.index, kind: "total" };
    }
    if (deal.totalSnapshot) {
        return { own: deal.totalSnapshot.own, index: deal.totalSnapshot.index, kind: "total", asOf: deal.totalSnapshot.asOf };
    }
    let perf = deal.performance;
    if (!perf) return null;
    return {
        own: statsPercentChange(perf.priceClose, perf.priceNow),
        index: statsPercentChange(perf.indexClose, perf.indexNow),
        kind: "price"
    };
}

// The date the stock figures on screen are from, so every footer matches the receipts
function statsAsOf() {
    let live = deals.some(function (d) { return d.totalReturn; });
    if (live) {
        let dated = deals.find(function (d) { return d.totalReturn && d.performance && d.performance.asOf; });
        return dated ? dated.performance.asOf : new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });
    }
    if (deals.some(function (d) { return d.totalSnapshot; }) && typeof TOTAL_SNAPSHOT_DATE !== "undefined") return TOTAL_SNAPSHOT_DATE;
    let asOf = "";
    deals.forEach(function (d) { if (d.performance && d.performance.asOf) asOf = d.performance.asOf; });
    return asOf;
}

// Readable link name for a deal: tracker?deal=healthpeak-physicians-realty-trust
function dealSlug(deal) {
    return (deal.acquirer + " " + deal.target).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function dealLink(i) {
    return "tracker?deal=" + (deals[i] && !deals[i].custom ? dealSlug(deals[i]) : i);
}

// Turns ?deal= (a readable name, or an old number link) back into a position in the list
function dealIndexFrom(value) {
    if (value === null || value === undefined || value === "") return -1;
    if (/^\d+$/.test(value)) return Number(value) < deals.length ? Number(value) : -1;
    return deals.findIndex(function (d) { return dealSlug(d) === value; });
}

function stockGap(deal) {
    let r = dealReturns(deal);
    return r ? r.own - r.index : null;
}

// "dividends included" or "price only", for labels. Total if every scored deal has it.
function returnKind() {
    let kinds = deals.map(dealReturns).filter(Boolean).map(function (r) { return r.kind; });
    return kinds.length > 0 && kinds.every(function (k) { return k === "total"; }) ? "total" : "price";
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

// ---------- Status labels: an icon and words, so color is never the only signal ----------
const STATUS = {
    confirmed:   { cls: "ok",      icon: "✓", one: "Confirmed",          many: "confirmed" },
    companyWide: { cls: "partial", icon: "≈", one: "Company-wide only",  many: "company-wide only" },
    notReported: { cls: "none",    icon: "○", one: "Not reported",       many: "not reported" },
    missed:      { cls: "miss",    icon: "✕", one: "Missed",             many: "missed" },
    pending:     { cls: "pending", icon: "…", one: "Not checked yet",    many: "not checked yet" }
};

function statusKey(verdict) {
    if (verdict === "Hit") return "confirmed";
    if (verdict === "Miss") return "missed";
    if (verdict.startsWith("Hit") || verdict.startsWith("Miss")) return "companyWide";
    if (verdict === "Not disclosed") return "notReported";
    return "pending";
}

function badge(key, count) {
    let s = STATUS[key];
    let text = count === undefined ? s.one : count + " " + s.many;
    return `<span class="st ${s.cls}"><span class="i" aria-hidden="true">${s.icon}</span>${text}</span>`;
}

function verdictBadge(verdict) {
    return badge(statusKey(verdict));
}

function dealCounts(deal) {
    let c = { confirmed: 0, companyWide: 0, notReported: 0, missed: 0, pending: 0 };
    deal.promises.forEach(function (p) { c[statusKey(statsVerdict(p))]++; });
    return c;
}

function countBadges(counts) {
    return ["confirmed", "companyWide", "missed", "notReported", "pending"]
        .filter(function (k) { return counts[k] > 0; })
        .map(function (k) { return badge(k, counts[k]); })
        .join("");
}

function dealGapText(deal) {
    let gap = stockGap(deal);
    if (gap === null) return { text: "No price data", cls: "" };
    return { text: (gap >= 0 ? "+" : "−") + Math.abs(gap).toFixed(1) + " pts", cls: gap >= 0 ? "up" : "down", gap: gap };
}
