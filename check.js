let edgarResults = [];

function setStatus(message) {
    document.getElementById("ai-status").innerText = message;
}

async function searchEdgar(since) {
    let acquirer = document.getElementById("edgar-acquirer").value.trim();
    let target = document.getElementById("edgar-target").value.trim();
    let box = document.getElementById("edgar-results");
    box.innerHTML = "";
    if (acquirer.length < 3 && target.length < 3) {
        setStatus("Type at least one company name.");
        return;
    }

    setStatus("Searching EDGAR...");
    try {
        let response = await fetch(API_BASE + "/api/edgar?acquirer=" + encodeURIComponent(acquirer) + "&target=" + encodeURIComponent(target) + (since ? "&since=" + since : ""));
        let data = await response.json();
        if (!response.ok) throw new Error(data.error || "Search failed.");

        edgarResults = data.results;
        if (edgarResults.length === 0) {
            setStatus("Nothing found. Try shorter names (\"Prologis\", not \"Prologis Inc.\"). Non-US filers like Brookfield, and private companies, don't file these forms, so they won't show up. You can paste the press release below instead.");
            return;
        }

        // The announcement is almost always the first press release filed (exhibit 99.1 on the earliest date).
        // Put it on top, labelled, and tuck the follow-up filings away.
        let order = edgarResults.map(function (r, i) { return i; });
        let earliest = edgarResults.reduce(function (m, r) { return r.date && r.date < m ? r.date : m; }, "9999");
        let pick = order.filter(function (i) { return edgarResults[i].date === earliest; })
            .sort(function (x, y) { return (edgarResults[x].exhibit === "EX-99.1" ? 0 : 1) - (edgarResults[y].exhibit === "EX-99.1" ? 0 : 1); })[0];
        let rest = order.filter(function (i) { return i !== pick; });

        function hitHtml(i, isPick) {
            let r = edgarResults[i];
            let description = r.description ? `<span class="hit-meta">${safeText(r.description)}</span>` : "";
            return `
                <div class="edgar-hit${isPick ? " pick" : ""}">
                    <div>
                        ${isPick ? '<span class="pick-tag">The announcement</span>' : ""}
                        <strong>${safeText(r.company)}</strong>
                        <span class="hit-meta">Filed ${safeText(r.date)} (${safeText(r.form)}, ${safeText(r.exhibit)})</span>
                        ${description}
                    </div>
                    <div class="hit-actions">
                        <a href="${safeText(r.url)}" target="_blank" rel="noopener">Open</a>
                        <button onclick="checkFiling(${i}, this)">${isPick ? "Read the promises" : "Check this one"}</button>
                    </div>
                </div>`;
        }

        setStatus("This looks like the press release that announced the deal:");
        box.innerHTML = hitHtml(pick, true) + (rest.length
            ? `<details class="more-hits"><summary>Other filings about this deal (${rest.length})</summary>${rest.map(function (i) { return hitHtml(i, false); }).join("")}</details>`
            : "");
    } catch (error) {
        setStatus(error.message);
    }
}

function checkFiling(i, button) {
    runCheck({ url: edgarResults[i].url }, edgarResults[i].url, button);
}

function extractFromText() {
    runCheck({ text: document.getElementById("paste-text").value }, "");
}

async function runCheck(payload, sourceUrl, button) {
    // Show that something is happening, right where the person clicked
    let buttons = document.querySelectorAll("#edgar-results button");
    buttons.forEach(function (b) { b.disabled = true; });
    let oldLabel = button ? button.innerText : "";
    if (button) button.innerText = "Reading...";
    setStatus("Gemini is reading the press release. This can take 10 to 30 seconds...");
    document.getElementById("check-results").innerHTML = "";

    try {
        let response = await fetch(API_BASE + "/api/extract", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        let data = await response.json();
        if (!response.ok) throw new Error(data.error || "Extraction failed.");

        setStatus("Done. Results are below the search list.");
        showCheck(data, sourceUrl);
        let top = document.getElementById("check-results").getBoundingClientRect().top + window.scrollY - 20;
        window.scrollTo(0, top);
    } catch (error) {
        setStatus(error.message);
    }
    buttons.forEach(function (b) { b.disabled = false; });
    if (button) button.innerText = oldLabel;
}

function showCheck(data, sourceUrl) {
    let rates = baseRates(deals);
    let deal = data.deal;
    let title = deal.acquirer && deal.target ? `${safeText(deal.acquirer)} + ${safeText(deal.target)}` : "This deal";
    let details = [deal.announced ? "Announced " + deal.announced : "", readableValue(deal.value), deal.exchangeRatio].filter(Boolean).map(safeText).join(" | ");
    let source = sourceUrl ? `<p><a href="${safeText(sourceUrl)}" target="_blank">Announcement press release ↗</a></p>` : "";

    if (data.promises.length === 0) {
        document.getElementById("check-results").innerHTML = `
            <section id="deal-info" class="glass"><h2>${title}</h2><p>${details}</p>${source}
            <p class="take"><strong>No numbered promises found.</strong> Gemini didn't find any quantified targets in this text. That can mean the release only uses words like "accretive", or that this isn't the announcement release.</p></section>`;
        return;
    }

    let dollarCount = 0;
    let cards = [];
    let rows = data.promises.map(function (p) {
        let kind = promiseKind(p);
        let r = rates[kind];
        let history;
        if (kind === "dollar") {
            dollarCount++;
            history = `Reported after closing in <strong>${r.reported} of ${r.total}</strong> past dollar targets (${pct(r.reported, r.total)}%)`;
        } else {
            history = `Company-wide earnings cleared <strong>${r.hit} of ${r.reported}</strong> past per-share targets, but ${r.specific === 0 ? "none was" : "only " + r.specific + " was"} reported as the merger's own result`;
        }
        cards.push(`<div class="pcard">
            <p class="pc-name">${safeText(p.name)}</p>
            <div class="pc-two one"><div class="pc-t"><small>Target</small><b>${safeText(fmtTarget(p))}</b></div></div>
            <p class="pc-history">${history}</p>
            <details class="pc-notes"><summary>The sentence it came from</summary><p>"${safeText(p.quote)}"</p></details>
        </div>`);
        return `
            <tr>
                <td data-label="Promise">${safeText(p.name)}<span class="quote">"${safeText(p.quote)}"</span></td>
                <td data-label="Target">${safeText(fmtTarget(p))}</td>
                <td data-label="How past promises like this played out" class="history">${history}</td>
            </tr>
        `;
    }).join("");

    let d = rates.dollar;
    let summary = dollarCount > 0
        ? `This deal makes <strong>${dollarCount} dollar promise${dollarCount > 1 ? "s" : ""}</strong>. In past REIT mergers, only ${pct(d.reported, d.total)}% of dollar targets were ever reported on after closing, so don't expect to see these confirmed. Per-share promises are easier to follow, because FFO and AFFO are reported every quarter, but only for the whole company, so they can't isolate the merger.`
        : `Every promise here is a per-share target. Those are easier to follow, because FFO and AFFO are reported every quarter, but only for the whole company: in past deals, earnings cleared the target, yet no company reported how much came from the merger.`;

    document.getElementById("check-results").innerHTML = `
        <section id="deal-info" class="glass">
            <h2>${title}</h2>
            <p>${details}</p>
            ${source}
            <p class="take"><strong>What history suggests:</strong> ${summary}</p>
        </section>
        <div class="table-wrap d-only">
            <table class="data">
                <thead><tr><th>Promise</th><th>Target</th><th>How past promises like this played out</th></tr></thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
        <div class="m-only promise-cards">${cards.join("")}</div>
        <p class="sub">Based on ${deals.length} past REIT mergers in this dataset. A small sample: read it as a pattern, not a prediction.</p>
    `;
}

// Gemini sometimes gives the deal value as a bare number of millions, like "21000"
function readableValue(value) {
    if (!/^\d+(\.\d+)?$/.test(String(value).trim())) return value;
    let millions = Number(value);
    return millions >= 1000 ? "$" + (millions / 1000).toFixed(1) + "B" : "$" + millions + "M";
}

// ---------- Recent REIT mergers, pulled live from SEC filings ----------
let recentDeals = [];

async function loadRecentDeals() {
    let picker = document.getElementById("recent-deals");
    try {
        let response = await fetch(API_BASE + "/api/recent-deals");
        let data = await response.json();
        if (!response.ok) throw new Error(data.error);
        recentDeals = data.deals;
        if (recentDeals.length === 0) throw new Error("none found");

        picker.innerHTML = '<option value="">Choose a deal (newest first)</option>' +
            recentDeals.map(function (d, i) {
                let month = new Date(d.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", year: "numeric" });
                return `<option value="${i}">${safeText(d.a)} & ${safeText(d.b)} (${month})</option>`;
            }).join("");
    } catch (error) {
        picker.innerHTML = '<option value="">Recent mergers unavailable right now. Search below instead.</option>';
    }
}

function pickRecentDeal() {
    let choice = document.getElementById("recent-deals").value;
    if (choice === "") return;
    let d = recentDeals[Number(choice)];
    document.getElementById("edgar-acquirer").value = d.a;
    document.getElementById("edgar-target").value = d.b;
    searchEdgar(d.date);
}

loadRecentDeals();

// Arriving from the watchlist or homepage (check.html?a=...&b=...&since=...): search straight away
(function () {
    let params = new URLSearchParams(window.location.search);
    if (params.get("a") && params.get("b")) {
        document.getElementById("edgar-acquirer").value = params.get("a");
        document.getElementById("edgar-target").value = params.get("b");
        searchEdgar(params.get("since") || "");
    }
})();
