function drawInsights() {
    let rates = baseRates(deals);
    let promiseTotal = rates.dollar.total + rates.pershare.total;

    let specificTotal = rates.dollar.specific + rates.pershare.specific;
    // Numbers only (nothing typed by a visitor), so innerHTML is safe here.
    // Pink = promises, blue = reported, same as the homepage.
    let confirmedTotal = 0;
    deals.forEach(function (deal) { confirmedTotal += dealCounts(deal).confirmed; });
    document.getElementById("insight-intro").innerHTML =
        "Across " + deals.length + " REIT mergers, <span class=\"mark\">" + promiseTotal + " promises</span> were checked, and only <span class=\"mark ok\">" + specificTotal +
        (specificTotal === 1 ? " was" : " were") + " ever reported</span> as the merger's own result: " + confirmedTotal + " confirmed and " + (specificTotal - confirmedTotal) + " missed. Reported earnings cleared " + rates.pershare.hit + " of " +
        rates.pershare.reported + " per-share targets, but that growth includes the market and other deals. Only " +
        pct(rates.dollar.reported, rates.dollar.total) + "% of dollar targets were reported at all.";

    // Two receipts: one per kind of promise
    let cards = "";
    ["dollar", "pershare"].forEach(function (kind) {
        let r = rates[kind];
        let reportedPct = pct(r.reported, r.total);
        let title = kind === "dollar" ? "Dollar targets" : "Per-share targets";
        let examples = kind === "dollar" ? "Synergies, cost savings, value creation" : "FFO, AFFO, accretion";
        let big = kind === "dollar" ? r.reported + " of " + r.total : r.hit + " of " + r.reported;
        let bigLabel = kind === "dollar" ? "reported after closing" : "cleared on company-wide numbers";
        cards += `
            <div class="glass kind-receipt">
                <div class="r-title">${title}</div>
                <div class="r-date">${examples}</div>
                <div class="r-big"><em>${big}</em></div>
                <div class="r-big-label">${bigLabel}</div>
                <div class="r-row"><span>Promises checked</span><span>${r.total}</span></div>
                <div class="r-row"><span>Reported after closing</span><span>${r.reported}</span></div>
                <div class="r-row"><span>Never reported</span><span class="${r.total - r.reported > 0 ? "down" : ""}">${r.total - r.reported}</span></div>
                <div class="r-row"><span>Met, where reported</span><span class="up">${r.hit} of ${r.reported}</span></div>
                <div class="r-row"><span>Measured on the merger itself</span><span>${r.specific}</span></div>
                <div class="bar"><div class="bar-fill" style="width: ${reportedPct}%"></div></div>
                <div class="r-foot">${reportedPct}% reported, ${100 - reportedPct}% never reported</div>
            </div>
        `;
    });
    document.getElementById("kind-cards").innerHTML = cards;

    // Stock performance
    let gaps = [];
    let asOf = "";
    deals.forEach(function (deal) {
        let gap = stockGap(deal);
        if (gap !== null) {
            gaps.push(gap);
            if (deal.performance && deal.performance.asOf) asOf = deal.performance.asOf;
        }
    });
    let beat = gaps.filter(function (g) { return g >= 0; }).length;
    let med = median(gaps);
    let total = returnKind() === "total";
    let medText = med === null ? "–" : (med >= 0 ? "+" : "−") + Math.abs(med).toFixed(1) + " pts";
    document.getElementById("stock-summary").innerHTML = gaps.length === 0
        ? "<p>No price data yet.</p>"
        : `<div class="eq-tile"><div class="lbl">Beat the REIT index</div><div class="big">${beat} of ${gaps.length}</div><div class="note">buyers' stocks since closing</div></div>
           <div class="eq-tile"><div class="lbl">Median buyer vs VNQ</div><div class="big no-gloss ${med >= 0 ? "up" : "down"}">${medText}</div><div class="note">half did better, half worse</div></div>
           <div class="eq-tile"><div class="lbl">Measured as</div><div class="big" style="font-size:1.35rem;line-height:1.25">${total ? "Total return" : "Price return"}</div><div class="note">${total ? "share price plus dividends" : "share price only, dividends left out"}</div></div>`;
    document.getElementById("prices-asof").innerText = statsAsOf() || "n/a";

    drawGapChart();

    // By sector
    let sectors = {};
    deals.forEach(function (deal) {
        let name = deal.sector || "Other";
        if (!sectors[name]) {
            sectors[name] = { deals: 0, promises: 0, reported: 0, gaps: [] };
        }
        let s = sectors[name];
        s.deals++;
        deal.promises.forEach(function (p) {
            let v = statsVerdict(p);
            if (v === "Pending") return;
            s.promises++;
            if (verdictReported(v)) s.reported++;
        });
        let gap = stockGap(deal);
        if (gap !== null) s.gaps.push(gap);
    });
    document.getElementById("sector-rows").innerHTML = Object.keys(sectors).sort().map(function (name) {
        let s = sectors[name];
        let m = median(s.gaps);
        let mText = m === null ? "N/A" : (m >= 0 ? "+" : "") + m.toFixed(1) + " pts";
        let mClass = m === null ? "" : (m >= 0 ? "up" : "down");
        return `<tr><td data-label="Sector">${safeText(name)}</td><td data-label="Deals">${s.deals}</td><td data-label="Promises">${s.promises}</td>
            <td data-label="Reported after closing" data-v="${s.promises ? s.reported / s.promises : 0}">${cellBar(s.reported, s.promises)}</td>
            <td data-label="Median stock vs VNQ" data-v="${m === null ? "" : m}">${cellGap(m)}</td></tr>`;
    }).join("");
    sortTable(document.getElementById("sector-rows").closest("table"));

    // Phones: By sector as a bar per sector (share of promises reported), stock gap alongside
    document.getElementById("sector-bars").innerHTML = Object.keys(sectors).sort(function (a, b) {
        return sectors[b].reported / Math.max(1, sectors[b].promises) - sectors[a].reported / Math.max(1, sectors[a].promises);
    }).map(function (name) {
        let s = sectors[name];
        let m = median(s.gaps);
        let mText = m === null ? "" : (m >= 0 ? "+" : "−") + Math.abs(m).toFixed(1) + " pts vs VNQ";
        return `<div class="bl-row">
            <div class="bl-top"><span><b>${safeText(name)}</b> ${s.deals} deal${s.deals > 1 ? "s" : ""}</span><span>${s.reported} of ${s.promises} reported</span></div>
            <div class="bl-track"><div class="bl-fill" style="width:${pct(s.reported, s.promises)}%"></div></div>
            ${mText ? `<div class="bl-note ${m >= 0 ? "up" : "down"}">Median stock ${mText}</div>` : ""}
        </div>`;
    }).join("");

    // Every deal, linking into the scorecard
    document.getElementById("deal-rows").innerHTML = deals.map(function (deal, i) {
        let checked = 0;
        let reported = 0;
        deal.promises.forEach(function (p) {
            let v = statsVerdict(p);
            if (v !== "Pending") checked++;
            if (verdictReported(v)) reported++;
        });
        let gap = stockGap(deal);
        let gText = gap === null ? "N/A" : (gap >= 0 ? "+" : "") + gap.toFixed(1) + " pts";
        let gClass = gap === null ? "" : (gap >= 0 ? "up" : "down");
        return `<tr>
            <td data-label="Deal"><a href="tracker.html?deal=${i}">${safeText(deal.acquirer)} + ${safeText(deal.target)}</a></td>
            <td data-label="Closed" data-v="${Date.parse(deal.closed) || 0}">${safeText(deal.closed)}</td>
            <td data-label="Promises">${checked}</td>
            <td data-label="Reported" data-v="${checked ? reported / checked : 0}">${cellBar(reported, checked)}</td>
            <td data-label="Stock vs VNQ" data-v="${gap === null ? "" : gap}">${cellGap(gap)}</td>
        </tr>`;
    }).join("");
    sortTable(document.getElementById("deal-rows").closest("table"));

    // Phones: every deal as a small card with a 2x2 grid
    document.getElementById("deal-cards").innerHTML = deals.map(function (deal, i) {
        let checked = 0, reported = 0;
        deal.promises.forEach(function (p) {
            let v = statsVerdict(p);
            if (v !== "Pending") checked++;
            if (verdictReported(v)) reported++;
        });
        let gap = stockGap(deal);
        let gText = gap === null ? "N/A" : (gap >= 0 ? "+" : "−") + Math.abs(gap).toFixed(1) + " pts";
        return `<a class="kv-card" href="tracker.html?deal=${i}">
            <span class="kv-title">${safeText(deal.acquirer)} + ${safeText(deal.target)}</span>
            <span class="kv-grid">
                <span><small>Closed</small>${safeText(deal.closed)}</span>
                <span><small>Promises</small>${checked}</span>
                <span><small>Reported</small>${reported} of ${checked}</span>
                <span><small>Stock vs VNQ</small><b class="${gap === null ? "" : gap >= 0 ? "up" : "down"}">${gText}</b></span>
            </span>
        </a>`;
    }).join("");
}

function csvCell(value) {
    let text = value === null || value === undefined ? "" : String(value);
    return '"' + text.replace(/"/g, '""') + '"';
}

function downloadCsv() {
    let rows = [["Acquirer", "Target", "Sector", "Announced", "Closed", "Promise", "Type", "Unit", "Low", "High", "Actual", "Verdict", "Note", "Announcement source", "Results source"]];
    deals.forEach(function (deal) {
        deal.promises.forEach(function (p) {
            rows.push([deal.acquirer, deal.target, deal.sector, deal.announced, deal.closed, p.name, promiseKind(p), p.unit, p.low, p.high, p.actual, statsVerdict(p), p.note, deal.source, deal.resultsSource]);
        });
    });
    let csv = rows.map(function (row) { return row.map(csvCell).join(","); }).join("\n");
    let blob = new Blob([csv], { type: "text/csv" });
    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "deal-receipts.csv";
    link.click();
}

async function renderInsights() {
    drawInsights();
    await loadLivePrices();
    drawInsights();
}

renderInsights();

// One bar per deal: how far the buyer's stock is ahead of (right) or behind (left) VNQ since closing.
// Sorted best to worst. Each row links to the deal's scorecard; hover or focus shows the two returns.
function drawGapChart() {
    let rows = deals.map(function (deal, i) {
        let r = dealReturns(deal);
        let gap = r ? r.own - r.index : null;
        return gap === null || isNaN(gap) ? null : { i: i, deal: deal, gap: gap, own: r.own, index: r.index };
    }).filter(Boolean).sort(function (a, b) { return b.gap - a.gap; });

    document.getElementById("gc-note").textContent = "Each bar is the buyer's return since closing minus VNQ's over the same dates. Tap a bar to open that deal.";

    let box = document.getElementById("gap-chart");
    if (rows.length === 0) { box.innerHTML = ""; return; }
    let max = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.gap); }));

    function signed(n) { return (n >= 0 ? "+" : "−") + Math.abs(n).toFixed(1); }

    let firstDown = rows.findIndex(function (r) { return r.gap < 0; });
    box.innerHTML = `<div class="gc-axis" aria-hidden="true"><span>Behind VNQ</span><span>Ahead of VNQ</span></div>` +
        rows.map(function (r, n) {
            // On phones the chart splits into two plain lists; these headings only show there
            let heading = "";
            if (n === 0 && r.gap >= 0) heading = `<p class="gc-group" aria-hidden="true">Ahead of VNQ</p>`;
            if (n === firstDown) heading = `<p class="gc-group" aria-hidden="true">Behind VNQ</p>`;
            let share = (Math.abs(r.gap) / max).toFixed(3); // 0 to 1; CSS turns it into a width
            let side = r.gap >= 0 ? "up" : "down";
            let name = safeText(r.deal.acquirer) + " + " + safeText(r.deal.target);
            let detail = `Buyer ${signed(r.own)}%, VNQ ${signed(r.index)}% since closing`;
            return heading + `<a class="gc-row ${side}" href="tracker.html?deal=${r.i}" aria-label="${name}: ${signed(r.gap)} points vs VNQ. ${detail}">
                <span class="gc-name">${name}</span>
                <span class="gc-track">
                    <span class="gc-bar" style="--w:${share};--i:${n}"></span>
                    <span class="gc-val ${side}" style="--w:${share};--i:${n}">${signed(r.gap)} pts</span>
                </span>
                <span class="gc-tip" aria-hidden="true">${detail}</span>
            </a>`;
        }).join("");
}

// Grow the bars once the chart is on screen (only the first time, and not if the visitor prefers less motion)
(function () {
    let box = document.getElementById("gap-chart");
    if (!box || !("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.classList.add("animate");
    let watcher = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
            watcher.disconnect();
            requestAnimationFrame(function () { box.classList.add("in"); });
        }
    }, { threshold: 0.35 });
    watcher.observe(box);
})();

// Small bars inside table cells, so a column can be scanned without reading every number
function cellBar(part, whole) {
    let share = whole ? part / whole : 0;
    return `<span class="ib"><span class="ib-t" aria-hidden="true"><span class="ib-f" style="width:${Math.round(share * 100)}%"></span></span>${part} of ${whole}</span>`;
}

function cellGap(gap) {
    if (gap === null || isNaN(gap)) return "N/A";
    let w = Math.min(50, Math.abs(gap) / 40 * 50); // the bar is full at 40 points
    let side = gap >= 0 ? "left:50%" : "right:50%";
    let cls = gap >= 0 ? "up" : "down";
    return `<span class="dg"><span class="dg-z" aria-hidden="true"><span class="dg-f ${cls}" style="${side};width:${w.toFixed(1)}%"></span></span><span class="${cls}">${gap >= 0 ? "+" : "−"}${Math.abs(gap).toFixed(1)} pts</span></span>`;
}
