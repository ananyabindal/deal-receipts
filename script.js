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

// The take, with its one key phrase highlighted so a skim still gets the point
function takeHtml(deal) {
    let text = safeText(deal.take);
    if (!deal.takeKey) return text;
    let key = safeText(deal.takeKey);
    return text.replace(key, '<span class="mark">' + key + "</span>");
}

function showDeal(deal) {
    let facts = [];
    if (deal.announced) facts.push("Announced " + deal.announced + ".");
    if (deal.closed) facts.push("Closed " + deal.closed + ".");
    if (deal.checked) facts.push("Last checked " + deal.checked + ".");
    if (deal.value) facts.push(deal.value + ".");
    if (deal.exchangeRatio) facts.push(deal.exchangeRatio + ".");

    let sources = "";
    if (deal.source) sources += `<a href="${safeText(deal.source)}" target="_blank" rel="noopener">Announcement press release ↗</a>`;
    if (deal.resultsSource) sources += `<a href="${safeText(deal.resultsSource)}" target="_blank" rel="noopener">Results after closing ↗</a>`;

    document.getElementById("deal-info").innerHTML = `
        <h2>${safeText(deal.acquirer)} + ${safeText(deal.target)}</h2>
        ${deal.summary ? `<p class="summary-line">${safeText(deal.summary)}</p>` : ""}
        ${deal.take ? `<p class="take"><strong>My take:</strong> ${takeHtml(deal)}</p>` : ""}
        <div class="tally">${countBadges(dealCounts(deal))}</div>
        <p class="facts">${safeText(facts.join(" "))} <span id="deal-updated"></span></p>
        ${sources ? `<div class="sources">${sources}</div>` : ""}
    `;
}

function showPromises(deal) {
    let rows = "";
    let counts = dealCounts(deal);

    deal.promises.forEach(function (p) {
        let verdict = getVerdict(p);

        let actualText = "Not checked yet";
        if (verdict === "Not disclosed") {
            actualText = "No figure given";
        } else if (p.actual !== null && p.actual !== undefined) {
            actualText = formatValue(p.actual, p.unit);
        }

        let peerText = "";
        if (p.peer) {
            let gap = p.ownChange - p.peer.change;
            let sign = gap >= 0 ? "+" : "−";
            peerText = `<span class="peer">${sign}${Math.abs(gap).toFixed(1)} pts vs ${safeText(p.peer.name)}</span>`;
        }

        rows += `
            <tr>
                <td data-label="Promise">${safeText(p.name)}</td>
                <td data-label="Target">${formatTarget(p)}</td>
                <td data-label="Reported">${actualText}</td>
                <td data-label="Result">${verdictBadge(verdict)}${peerText}</td>
                <td class="note" data-label="Notes">${safeText(p.note || "")}</td>
            </tr>`;
    });

    // Phones: one card per promise, Target and Reported side by side
    document.getElementById("promise-cards").innerHTML = deal.promises.map(function (p) {
        let verdict = getVerdict(p);
        let actual = verdict === "Not disclosed" ? "No figure given"
            : (p.actual !== null && p.actual !== undefined ? formatValue(p.actual, p.unit) : "Not checked yet");
        let peer = "";
        if (p.peer) {
            let gap = p.ownChange - p.peer.change;
            peer = `<p class="pc-peer">${gap >= 0 ? "+" : "−"}${Math.abs(gap).toFixed(1)} pts vs ${safeText(p.peer.name)}</p>`;
        }
        return `<div class="pcard">
            <p class="pc-name">${safeText(p.name)}</p>
            <div class="pc-two"><div class="pc-t"><small>Target</small><b>${formatTarget(p)}</b></div><div class="pc-r"><small>Reported</small><b>${actual}</b></div></div>
            ${verdictBadge(verdict)}${peer}
            ${p.note ? `<details class="pc-notes"><summary>Notes</summary><p>${safeText(p.note)}</p></details>` : ""}
        </div>`;
    }).join("") || `<p class="empty">No promises recorded yet.</p>`;

    document.getElementById("promises").innerHTML = rows ||
        `<tr><td colspan="5" class="empty">No promises recorded yet.</td></tr>`;
    document.getElementById("score").textContent =
        scoreLine(deal.promises.length, counts);
}

// "2 promises: 1 confirmed, 1 missed." Every bucket that has a promise is named, so the parts add up
function scoreLine(n, counts) {
    let parts = [
        [counts.confirmed, "confirmed"],
        [counts.companyWide, "company-wide only"],
        [counts.missed, "missed"],
        [counts.notReported, "not reported"],
        [counts.pending, "not checked yet"]
    ].filter(function (x) { return x[0] > 0; }).map(function (x) { return x[0] + " " + x[1]; });
    return n + (n === 1 ? " promise" : " promises") + (parts.length ? ": " + parts.join(", ") : "") + ".";
}

function fillPicker() {
    let options = "";
    deals.forEach(function (deal, i) {
        options += `<option value="${i}">${deal.acquirer} + ${deal.target}</option>`;
    });
    options += `<option value="new">Add a deal of your own…</option>`;
    document.getElementById("deal-picker").innerHTML = options;
}

let dealLinkInUse = false;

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

    // Once someone has picked a deal, or arrived on a deal link, the address names it so the link can be shared.
    // Opening Receipts from the menu keeps the address clean.
    if (dealLinkInUse) {
        try { history.replaceState(null, "", dealLink(Number(choice))); } catch (error) {}
    }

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

function signed(n) {
    return (n >= 0 ? "+" : "−") + Math.abs(n).toFixed(1) + "%";
}

function drawPerformance(acquirer, priceClose, priceNow, indexClose, indexNow, asOf, totals) {
    // totals = { own, index } in % when total returns (dividends included) are available
    let stockReturn = totals ? totals.own : percentChange(priceClose, priceNow);
    let indexReturn = totals ? totals.index : percentChange(indexClose, indexNow);
    let gap = stockReturn - indexReturn;
    let basis = document.getElementById("perf-basis");
    if (basis) {
        basis.textContent = totals
            ? "Total return: share price change plus dividends paid, for both the buyer and VNQ."
            : "Price return only, so dividends are left out. That understates returns for high-yield REITs.";
    }

    document.getElementById("perf-stock").textContent = signed(stockReturn);
    document.getElementById("perf-index").textContent = signed(indexReturn);
    let gapBox = document.getElementById("perf-gap");
    gapBox.textContent = (gap >= 0 ? "+" : "−") + Math.abs(gap).toFixed(1) + " pts";
    gapBox.className = "big no-gloss " + (gap >= 0 ? "up" : "down");
    document.getElementById("perf-result-tile").className = "eq-tile result " + (gap >= 0 ? "up" : "down");
    document.getElementById("perf-gap-word").textContent = gap >= 0 ? "ahead of the index" : "behind the index";

    let verdict = gap >= 0
        ? "beat the REIT index by " + gap.toFixed(1) + " percentage points"
        : "trailed the REIT index by " + Math.abs(gap).toFixed(1) + " percentage points";
    document.getElementById("perf-result").textContent =
        acquirer + "'s shares " + verdict + " since the deal closed." + (asOf ? " Figures as of " + asOf + "." : "");
}

function clearPerformance(message) {
    ["perf-stock", "perf-index", "perf-gap"].forEach(function (id) {
        document.getElementById(id).textContent = "–";
    });
    document.getElementById("perf-gap").className = "big no-gloss";
    document.getElementById("perf-result-tile").className = "eq-tile result";
    document.getElementById("perf-gap-word").textContent = "percentage points";
    document.getElementById("perf-result").textContent = message || "";
}

function comparePerformance() {
    let priceClose = Number(document.getElementById("price-close").value);
    let priceNow = Number(document.getElementById("price-now").value);
    let indexClose = Number(document.getElementById("index-close").value);
    let indexNow = Number(document.getElementById("index-now").value);

    let out = document.getElementById("perf-custom");
    if (priceClose <= 0 || priceNow <= 0 || indexClose <= 0 || indexNow <= 0) {
        out.hidden = false;
        out.textContent = "Fill in all four prices to recalculate.";
        return;
    }

    // Shown under the calculator, so the receipt's own figure above never changes
    let own = percentChange(priceClose, priceNow);
    let index = percentChange(indexClose, indexNow);
    let gap = own - index;
    out.hidden = false;
    out.innerHTML = `<b>With your numbers:</b> buyer ${signed(own)}, VNQ ${signed(index)}, so
        <span class="${gap >= 0 ? "up" : "down"}">${(gap >= 0 ? "+" : "−") + Math.abs(gap).toFixed(1)} pts</span> ${gap >= 0 ? "ahead of" : "behind"} the index.
        <span class="pc-note">Price only, so dividends are left out. The figure above stays as the receipt.</span>`;
}

function clearCustom() {
    let out = document.getElementById("perf-custom");
    if (out) { out.hidden = true; out.textContent = ""; }
}

function showPerformance(deal) {
    clearCustom();
    let perf = deal.performance;
    let totals = deal.totalReturn || deal.totalSnapshot || null;
    if (perf || totals) {
        perf = perf || { priceClose: "", priceNow: "", indexClose: "", indexNow: "", asOf: "" };
        document.getElementById("price-close").value = perf.priceClose;
        document.getElementById("price-now").value = perf.priceNow;
        document.getElementById("index-close").value = perf.indexClose;
        document.getElementById("index-now").value = perf.indexNow;
        let asOfText = deal.totalReturn ? (perf.asOf || "today") : (deal.totalSnapshot ? deal.totalSnapshot.asOf : perf.asOf);
        drawPerformance(deal.acquirer, perf.priceClose, perf.priceNow, perf.indexClose, perf.indexNow, asOfText, totals);
        let asof = document.getElementById("prices-asof");
        if (asof) asof.textContent = asOfText;
        let upd = document.getElementById("deal-updated");
        if (upd) upd.textContent = "Stock figures updated " + asOfText + ".";
    } else {
        ["price-close", "price-now", "index-close", "index-now"].forEach(function (id) {
            document.getElementById(id).value = "";
        });
        clearPerformance(deal.ticker ? "Prices for " + deal.ticker + " aren't available yet." : "Add the buyer's ticker to see stock performance, or try your own numbers below.");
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

    // Which deal to open: the link (tracker?deal=3) wins, then the last one viewed
    let fromLink = dealIndexFrom(new URLSearchParams(window.location.search).get("deal"));
    let last = null;
    try { last = localStorage.getItem("lastDeal"); } catch (error) {}
    let pick = fromLink >= 0 ? fromLink : dealIndexFrom(last);
    dealLinkInUse = fromLink >= 0;
    if (pick >= 0) {
        document.getElementById("deal-picker").value = String(pick);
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
