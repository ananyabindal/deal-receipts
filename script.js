function formatValue(n, unit) {
    if (unit === "$M") {
        return "$" + n + "M";
    }
    if (unit === "$/share") {
        return "$" + n.toFixed(2) + "/share";
    }
    if (unit === "%") {
        return n + "%";
    }
    return n + " " + unit;
}

function formatTarget(p) {
    if (p.low === p.high) {
        return formatValue(p.low, p.unit);
    }
    return formatValue(p.low, p.unit) + " to " + formatValue(p.high, p.unit);
}

// Verdict rules live in stats.js so every page agrees
function getVerdict(p) {
    return statsVerdict(p);
}

function showDeal(deal) {
    let details = [];
    if (deal.announced) {
        details.push("Announced " + deal.announced);
    }
    if (deal.closed) {
        details.push("Closed " + deal.closed);
    }
    if (deal.value) {
        details.push(deal.value);
    }
    if (deal.exchangeRatio) {
        details.push(deal.exchangeRatio);
    }

    let sourceLink = "";
    if (deal.source) {
        sourceLink = `<p><a href="${deal.source}" target="_blank">Source: announcement press release</a></p>`;
    }
    if (deal.resultsSource) {
    sourceLink += `<p><a href="${deal.resultsSource}" target="_blank">Source: post-close results</a></p>`;
    }

    let takeText = "";
    if (deal.take) {
        takeText = `<p class="take"><strong>Our take:</strong> ${deal.take}</p>`;
    }

    document.getElementById("deal-info").innerHTML = `
        <h2>${deal.acquirer} acquires ${deal.target}</h2>
        <p>${details.join(" | ")}</p>
        ${sourceLink}
        ${takeText}
    `;
}

function showPromises(deal) {
    let rows = "";
    let hits = 0;
    let checked = 0;
    let specific = 0;
    let notDisclosed = 0;

    deal.promises.forEach(function (p) {
        let verdict = getVerdict(p);

        if (verdictReported(verdict)) {
            checked = checked + 1;
        }
        if (verdict.startsWith("Hit")) {
            hits = hits + 1;
        }
        if (verdict === "Hit" || verdict === "Miss") {
            specific = specific + 1;
        }
        if (verdict === "Not disclosed") {
        notDisclosed = notDisclosed + 1;
        }
        
        let actualText = "Not checked yet";
        if (verdict === "Not disclosed") {
            actualText = "Not reported";
        } else if (p.actual !== null) {
            actualText = formatValue(p.actual, p.unit);
        }

        let peerText = "";
        if (p.peer) {
        let gap = p.ownChange - p.peer.change;
        let sign = gap >= 0 ? "+" : "";
        peerText = `<span class="peer">${sign}${gap.toFixed(1)} pts vs ${p.peer.name}</span>`;
        }

        rows += `
            <tr>
                <td>${p.name}</td>
                <td>${formatTarget(p)}</td>
                <td>${actualText}</td>
                <td class="${verdictClass(verdict)}">${verdict}${peerText}</td>
                <td class="note">${p.note || ""}</td>
            </tr>
            `;
    });

    document.getElementById("promises").innerHTML = rows;
    document.getElementById("score").innerText =
        "Score: " + hits + " of " + checked + " checked promises met | " + specific + " measured on the merger itself | " +
        notDisclosed + " not reported (" + deal.promises.length + " total)";
}

function fillPicker() {
    let options = "";
    deals.forEach(function (deal, i) {
        options += `<option value="${i}">${deal.acquirer} + ${deal.target}</option>`;
    });
    options += `<option value="new">+ Add a new deal</option>`;
    document.getElementById("deal-picker").innerHTML = options;
}

function showSelectedDeal() {
    let choice = document.getElementById("deal-picker").value;

    if (choice === "new") {
        document.getElementById("deal-view").style.display = "none";
        document.getElementById("new-deal-form").style.display = "block";
        document.getElementById("add-deal-msg").innerText = ""; 
        return;
    }

    document.getElementById("deal-view").style.display = "block";
    document.getElementById("new-deal-form").style.display = "none";

    // Keep the address bar pointing at this deal, so the link can be shared
    try { history.replaceState(null, "", "?deal=" + choice); } catch (error) {}

    let deal = deals[Number(choice)];
    try { localStorage.setItem("lastDeal", choice); } catch (error) {}
    showDeal(deal);
    showPromises(deal);
    showPerformance(deal);

    if (deal.custom === true) {
        document.getElementById("add-promise").style.display = "block";
    } else {
        document.getElementById("add-promise").style.display = "none";
    }
}

function percentChange(start, end) {
    return ((end - start) / start) * 100;
}

function performanceText(acquirer, priceClose, priceNow, indexClose, indexNow) {
    let stockReturn = percentChange(priceClose, priceNow);
    let indexReturn = percentChange(indexClose, indexNow);
    let gap = stockReturn - indexReturn;

    let verdict = "";
    if (gap >= 0) {
        verdict = "beat the index by " + gap.toFixed(1) + " percentage points";
    } else {
        verdict = "lagged the index by " + Math.abs(gap).toFixed(1) + " percentage points";
    }

    return acquirer + ": " + stockReturn.toFixed(1) + "% vs VNQ " + indexReturn.toFixed(1) + "%. It " + verdict + ".";
}

function comparePerformance() {
    let priceClose = Number(document.getElementById("price-close").value);
    let priceNow = Number(document.getElementById("price-now").value);
    let indexClose = Number(document.getElementById("index-close").value);
    let indexNow = Number(document.getElementById("index-now").value);
    let result = document.getElementById("perf-result");

    if (priceClose <= 0 || priceNow <= 0 || indexClose <= 0 || indexNow <= 0) {
        result.innerText = "Please fill in all four numbers.";
        return;
    }

    let deal = deals[Number(document.getElementById("deal-picker").value)];
        result.innerText = performanceText(deal.acquirer, priceClose, priceNow, indexClose, indexNow);
}

function showPerformance(deal) {
    let perf = deal.performance;
    let result = document.getElementById("perf-result");

    if (perf) {
        document.getElementById("price-close").value = perf.priceClose;
        document.getElementById("price-now").value = perf.priceNow;
        document.getElementById("index-close").value = perf.indexClose;
        document.getElementById("index-now").value = perf.indexNow;
        result.innerText = performanceText(deal.acquirer, perf.priceClose, perf.priceNow, perf.indexClose, perf.indexNow) + " Prices as of " + perf.asOf + ".";
    } else {
        ["price-close", "price-now", "index-close", "index-now"].forEach(function (id) {
            document.getElementById(id).value = "";
        });
        result.innerText = "";
    }
}

// Deals a visitor adds stay in their own browser. Some in-app browsers block
// storage, so every read and write is wrapped and the page works without it.
function saveCustomDeals() {
    let custom = deals.filter(function (d) {
        return d.custom === true;
    });
    try { localStorage.setItem("customDeals", JSON.stringify(custom)); } catch (error) {}
}

function loadCustomDeals() {
    try {
        let saved = localStorage.getItem("customDeals");
        if (saved !== null) {
            JSON.parse(saved).forEach(function (d) {
                deals.push(d);
            });
        }
    } catch (error) {
        console.log("Saved deals unavailable:", error.message);
    }
}

function clearCustomDeals() {
    try { localStorage.removeItem("customDeals"); } catch (error) {}
    location.reload();
}

function addDeal() {
    let acquirer = document.getElementById("new-acquirer").value;
    let target = document.getElementById("new-target").value;
    let msg = document.getElementById("add-deal-msg");


    if (acquirer === "" || target === "") {
        msg.innerText = "Acquirer and target are required.";
        return;
    }

    let newDeal = {
        acquirer: acquirer,
        target: target,
        ticker: document.getElementById("new-ticker").value.trim().toUpperCase(),
        announced: document.getElementById("new-announced").value,
        closed: document.getElementById("new-closed").value,
        value: document.getElementById("new-value").value,
        exchangeRatio: document.getElementById("new-ratio").value,
        source: document.getElementById("new-source").value,
        promises: getSelectedPromises(),
        custom: true
    };

    deals.push(newDeal);
    saveCustomDeals();
    fillPicker();
    document.getElementById("deal-picker").value = deals.length - 1;
    showSelectedDeal();

    let fields = ["new-acquirer", "new-target", "new-ticker", "new-announced", "new-closed", "new-value", "new-ratio", "new-source"];
    fields.forEach(function (id) {
    document.getElementById(id).value = "";
    });

    msg.innerText = acquirer + " + " + target + " added. Now add its promises below.";
    clearExtraction();

    // Look up its stock prices in the background
    if (newDeal.ticker) {
        loadLivePrices().then(function () {
            if (deals[Number(document.getElementById("deal-picker").value)] === newDeal) {
                showPerformance(newDeal);
            }
        });
    }
}

function addPromise() {
    let name = document.getElementById("p-name").value;
    let lowBox = document.getElementById("p-low").value;
    let highBox = document.getElementById("p-high").value;
    let msg = document.getElementById("add-promise-msg");

    if (name === "" || lowBox === "") {
        msg.innerText = "Promise name and low end are required.";
        return;
    }

    let low = Number(lowBox);
    let high = low;
    if (highBox !== "") {
        high = Number(highBox);
    }

    if (high < low) {
        msg.innerText = "The high end can't be below the low end.";
        return;
    }

    let deal = deals[Number(document.getElementById("deal-picker").value)];

    if (deal.custom !== true) {
        msg.innerText = "Built-in deals come from verified sources, so they're edited in the code, not here.";
        return;
    }

    deal.promises.push({
        name: name,
        low: low,
        high: high,
        unit: document.getElementById("p-unit").value,
        actual: null,
        note: document.getElementById("p-note").value
    });

    saveCustomDeals();
    showSelectedDeal();
    msg.innerText = "Promise added to " + deal.acquirer + " + " + deal.target + ".";
}

async function start() {
    // 1. Show the page straight away, using the saved prices in data.js
    loadCustomDeals();
    fillPicker();

    // Which deal to open: the link (tracker.html?deal=3) wins, then the last one viewed
    let fromLink = new URLSearchParams(window.location.search).get("deal");
    let last = null;
    try { last = localStorage.getItem("lastDeal"); } catch (error) {}
    let pick = fromLink !== null ? fromLink : last;
    if (pick !== null && /^\d+$/.test(pick) && Number(pick) < deals.length) {
        document.getElementById("deal-picker").value = pick;
    }
    showSelectedDeal();

    // 2. Then fetch live prices, and only refresh the numbers if a deal is on screen.
    //    This never touches the dropdown, so it can't close the Add a new deal form.
    await loadLivePrices();
    let choice = document.getElementById("deal-picker").value;
    if (choice !== "new") {
        showPerformance(deals[Number(choice)]);
    }
}

start();
