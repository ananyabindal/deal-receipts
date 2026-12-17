function percentChange(start, end) {
    return ((end - start) / start) * 100;
}

function drawHome() {
    let promiseCount = 0;
    let silentCount = 0;
    let confirmedCount = 0;
    let beatCount = 0;
    let pricedCount = 0;
    let asOf = "";
    let cards = "";

    deals.forEach(function (deal, i) {
        let silent = 0;
        let confirmed = 0;
        deal.promises.forEach(function (p) {
            promiseCount++;
            if (p.disclosed === false) {
                silent++;
            }
            // "Confirmed" = the company reported a number for the merger itself
            let v = statsVerdict(p);
            if (v === "Hit" || v === "Miss") {
                confirmedCount++;
                confirmed++;
            }
        });
        silentCount += silent;

        let stockText = "N/A";
        let stockClass = "";
        if (deal.performance) {
            let perf = deal.performance;
            let gap = percentChange(perf.priceClose, perf.priceNow) - percentChange(perf.indexClose, perf.indexNow);
            pricedCount++;
            asOf = perf.asOf;
            if (gap >= 0) {
                beatCount++;
                stockText = "+" + gap.toFixed(1) + " PTS";
                stockClass = "up";
            } else {
                stockText = gap.toFixed(1) + " PTS";
                stockClass = "down";
            }
        }

        cards += `
            <a class="receipt" href="tracker.html?deal=${i}">
                <div class="r-title">${deal.acquirer} + ${deal.target}</div>
                <div class="r-date">Closed ${deal.closed}</div>
                <div class="r-row"><span>Promises</span><span>${deal.promises.length}</span></div>
                <div class="r-row"><span>Confirmed by company</span><span class="${confirmed > 0 ? "up" : ""}">${confirmed}</span></div>
                <div class="r-row"><span>Stock vs REIT index</span><span class="${stockClass}">${stockText}</span></div>
                <div class="r-foot">View receipt →</div>
            </a>
        `;
    });

    document.getElementById("headline-stat").innerText = confirmedCount + " of " + promiseCount;
    document.getElementById("headline-verb").innerText = confirmedCount === 1 ? "was" : "were";
    document.getElementById("stat-deals").innerText = deals.length;
    document.getElementById("stat-promises").innerText = promiseCount;
    document.getElementById("stat-beat").innerHTML = `<em>${beatCount}</em> of ${pricedCount}`;
    document.getElementById("receipts").innerHTML = cards;
    document.getElementById("prices-asof").innerText = asOf;
}

async function renderHome() {
    drawHome();
    await loadLivePrices();
    drawHome();
}

renderHome();
