function drawInsights() {
    let rates = baseRates(deals);
    let promiseTotal = rates.dollar.total + rates.pershare.total;

    let specificTotal = rates.dollar.specific + rates.pershare.specific;
    document.getElementById("insight-intro").innerText =
        "Across " + deals.length + " REIT mergers and " + promiseTotal + " checked promises, only " + specificTotal +
        " was ever reported as the merger's own result. Company-wide earnings cleared " + rates.pershare.hit + " of " +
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
            <div class="receipt kind-receipt">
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
            asOf = deal.performance.asOf;
        }
    });
    let beat = gaps.filter(function (g) { return g >= 0; }).length;
    let med = median(gaps);
    document.getElementById("stock-summary").innerHTML = gaps.length === 0
        ? "No price data yet."
        : `<strong>${beat} of ${gaps.length}</strong> acquirers' stocks have beaten VNQ since closing. The median acquirer is <strong>${med >= 0 ? "+" : ""}${med.toFixed(1)} percentage points</strong> vs the index (price return, dividends excluded).`;
    document.getElementById("prices-asof").innerText = asOf || "n/a";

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
        return `<tr><td>${safeText(name)}</td><td>${s.deals}</td><td>${s.promises}</td><td>${s.reported} (${pct(s.reported, s.promises)}%)</td><td class="${mClass}">${mText}</td></tr>`;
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
            <td><a href="tracker.html?deal=${i}">${safeText(deal.acquirer)} + ${safeText(deal.target)}</a></td>
            <td>${safeText(deal.closed)}</td>
            <td>${checked}</td>
            <td>${reported} of ${checked}</td>
            <td class="${gClass}">${gText}</td>
        </tr>`;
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
