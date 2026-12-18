// Compare two deals side by side. The link holds the choice: compare.html?a=0&b=6

function fillComparePickers(a, b) {
    ["cmp-a", "cmp-b"].forEach(function (id, n) {
        let select = document.getElementById(id);
        select.innerHTML = deals.map(function (d, i) {
            return `<option value="${i}">${safeText(d.acquirer)} + ${safeText(d.target)}</option>`;
        }).join("");
        select.value = String(n === 0 ? a : b);
        select.addEventListener("change", drawCompare);
    });
}

function compareColumn(deal, i) {
    let g = dealGapText(deal);
    let promises = deal.promises.map(function (p) {
        return `<li><span class="p-name">${safeText(p.name)}: ${safeText(fmtTarget(p))}</span>${verdictBadge(statsVerdict(p))}</li>`;
    }).join("");
    return `<article class="glass cmp-col">
        <h2><a href="tracker.html?deal=${i}" style="text-decoration:none">${safeText(deal.acquirer)} + ${safeText(deal.target)}</a></h2>
        <p class="deal-meta">${safeText(deal.sector || "Other")}, closed ${safeText(deal.closed)}</p>
        ${deal.summary ? `<p class="summary-line">${safeText(deal.summary)}</p>` : ""}
        <div class="tally">${countBadges(dealCounts(deal))}</div>
        <div style="margin-top:16px">
            <div class="cmp-stat"><span>Promises made</span><span class="serif-num">${deal.promises.length}</span></div>
            <div class="cmp-stat"><span>Stock vs REIT index since closing</span><span class="serif-num no-gloss ${g.cls}">${g.text}</span></div>
            <div class="cmp-stat"><span>Deal size</span><span>${safeText(deal.value || "Not recorded")}</span></div>
        </div>
        <ul class="cmp-promises">${promises}</ul>
    </article>`;
}

function drawCompare() {
    let a = Number(document.getElementById("cmp-a").value);
    let b = Number(document.getElementById("cmp-b").value);
    document.getElementById("cmp-grid").innerHTML = compareColumn(deals[a], a) + compareColumn(deals[b], b);
    try { history.replaceState(null, "", "?a=" + a + "&b=" + b); } catch (error) {}
    let asOf = "";
    deals.forEach(function (d) { if (d.performance && d.performance.asOf) asOf = d.performance.asOf; });
    document.getElementById("prices-asof").textContent = asOf;
}

(function () {
    let params = new URLSearchParams(window.location.search);
    let ok = function (v) { return v !== null && /^\d+$/.test(v) && Number(v) < deals.length; };
    let a = ok(params.get("a")) ? Number(params.get("a")) : 0;
    let b = ok(params.get("b")) ? Number(params.get("b")) : (a === 6 ? 0 : 6);
    fillComparePickers(a, b);
    drawCompare();
    loadLivePrices().then(drawCompare);
})();
