// Homepage: the headline numbers, the searchable deal list, compare, and deals to watch.

let showAll = false; // the list starts with the first few deals; "Show all" opens the rest
const FIRST_FEW = 4;
let picked = [];   // up to two deals ticked for comparing (their positions in the deals list)

function closedTime(deal) {
    let t = Date.parse(deal.closed);
    return isNaN(t) ? 0 : t;
}

function shortDate(text) {
    let d = new Date(text);
    if (isNaN(d)) return text || "";
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function numberWord(n) {
    let words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
    return n < words.length ? words[n] : String(n);
}

function set0(id, v) { let el = document.getElementById(id); if (el) el.textContent = v; }

function drawHeadline() {
    let promiseCount = 0;
    let confirmed = 0;
    deals.forEach(function (deal) {
        let c = dealCounts(deal);
        promiseCount += deal.promises.length;
        confirmed += c.confirmed;
    });
    document.getElementById("n-deals").textContent = deals.length;
    document.getElementById("n-promises").textContent = promiseCount;
    document.getElementById("n-confirmed").textContent = "only " + numberWord(confirmed) + (confirmed === 1 ? " was" : " were");

    // Key findings strip under the hero
    let rates = baseRates(deals);
    set0("kf-dollar", Math.round(100 - pct(rates.dollar.reported, rates.dollar.total)) + "%");
    set0("kf-confirmed", confirmed + " of " + promiseCount);
    let returns = deals.map(dealReturns).filter(Boolean);
    let beat = returns.filter(function (r) { return r.own > r.index; }).length;
    set0("kf-beat", beat + " of " + returns.length);

    // The receipt card in "Why I built this"
    let peers = 0;
    deals.forEach(function (deal) { deal.promises.forEach(function (p) { if (p.peer) peers++; }); });
    let set = function (id, v) { let el = document.getElementById(id); if (el) el.textContent = v; };
    set("rc-deals", deals.length);
    set("rc-promises", promiseCount);
    set("rc-peers", peers);
    set("rc-confirmed", confirmed);
    set("rc-unproven", promiseCount - confirmed);
    set("rc-filings", deals.filter(function (d) { return d.resultsSource; }).length);
}

function fillSectors() {
    let sectors = [...new Set(deals.map(function (d) { return d.sector || "Other"; }))].sort();
    let select = document.getElementById("sector");
    sectors.forEach(function (s) {
        let opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s;
        select.appendChild(opt);
    });
}

function visibleDeals() {
    let q = document.getElementById("q").value.trim().toLowerCase();
    let sector = document.getElementById("sector").value;
    let onlyConfirmed = document.getElementById("only-confirmed").checked;
    let sort = document.getElementById("sort").value;

    let list = deals.map(function (deal, i) { return { deal: deal, i: i }; }).filter(function (item) {
        let d = item.deal;
        let name = (d.acquirer + " " + d.target + " " + (d.ticker || "")).toLowerCase();
        if (q && !name.includes(q)) return false;
        if (sector && (d.sector || "Other") !== sector) return false;
        if (onlyConfirmed && dealCounts(d).confirmed === 0) return false;
        return true;
    });

    list.sort(function (a, b) {
        if (sort === "best" || sort === "worst") {
            let ga = stockGap(a.deal), gb = stockGap(b.deal);
            ga = ga === null ? -Infinity : ga;
            gb = gb === null ? -Infinity : gb;
            return sort === "best" ? gb - ga : ga - gb;
        }
        if (sort === "promises") return b.deal.promises.length - a.deal.promises.length;
        return closedTime(b.deal) - closedTime(a.deal);
    });
    return list;
}

function drawDeals() {
    let list = visibleDeals();
    // Searching or filtering always shows every match; otherwise just the first few until "Show all"
    let filtering = document.getElementById("q").value.trim() !== "" ||
        document.getElementById("sector").value !== "" ||
        document.getElementById("only-confirmed").checked;
    let collapsed = !filtering && !showAll && list.length > FIRST_FEW;

    let rows = list.map(function (item, n) {
        let d = item.deal;
        let i = item.i;
        let g = dealGapText(d);
        let checked = picked.includes(i);
        let full = picked.length >= 2 && !checked;
        let name = safeText(d.acquirer) + " + " + safeText(d.target);
        let extra = collapsed && n >= FIRST_FEW && !picked.includes(item.i);
        return `<tr${extra ? ' class="extra"' : ""}>
            <td class="deal-name">
                <a href="tracker.html?deal=${i}">${name}</a>
                <span class="deal-meta">${safeText(d.sector || "Other")}, closed ${shortDate(d.closed)}</span>
                ${d.summary ? `<span class="deal-summary">${safeText(d.summary)}</span>` : ""}
            </td>
            <td data-label="Promises">${countBadges(dealCounts(d))}</td>
            <td data-label="Stock vs REIT index"><span class="gap-num ${g.cls}">${g.text}</span></td>
            <td><label class="cmp-check"><input type="checkbox" data-i="${i}" ${checked ? "checked" : ""} ${full ? "disabled" : ""} aria-label="Compare ${name}"> Compare</label></td>
        </tr>`;
    }).join("");

    document.getElementById("deal-rows").innerHTML = rows ||
        `<tr><td colspan="4" class="empty">No deals match that. Try a different company name or clear the filters.</td></tr>`;
    let shown = collapsed ? document.querySelectorAll("#deal-rows tr:not(.extra)").length : list.length;
    document.getElementById("result-count").textContent =
        shown === deals.length ? "Showing all " + deals.length + " deals" : "Showing " + shown + " of " + deals.length + " deals";

    let more = document.getElementById("show-all");
    more.hidden = filtering || list.length <= FIRST_FEW;
    more.textContent = showAll ? "Show fewer deals" : "Show all " + list.length + " deals";
    more.setAttribute("aria-expanded", showAll ? "true" : "false");

    document.querySelectorAll("#deal-rows input[type=checkbox]").forEach(function (box) {
        box.addEventListener("change", function () {
            let i = Number(box.dataset.i);
            if (box.checked && !picked.includes(i)) picked.push(i);
            if (!box.checked) picked = picked.filter(function (x) { return x !== i; });
            drawDeals();
            drawCompareBar();
            let again = document.querySelector('#deal-rows input[data-i="' + i + '"]');
            if (again) again.focus();
        });
    });
}

function drawCompareBar() {
    let bar = document.getElementById("compare-bar");
    let go = document.getElementById("compare-go");
    if (picked.length === 0) { bar.hidden = true; return; }
    bar.hidden = false;
    let names = picked.map(function (i) { return deals[i].acquirer + " + " + deals[i].target; });
    if (picked.length === 1) {
        document.getElementById("compare-text").textContent = names[0] + ". Tick one more deal to compare.";
        go.setAttribute("aria-disabled", "true");
        go.style.opacity = "0.45";
        go.href = "#deals";
    } else {
        document.getElementById("compare-text").textContent = names[0] + " vs " + names[1];
        go.removeAttribute("aria-disabled");
        go.style.opacity = "";
        go.href = "compare.html?a=" + picked[0] + "&b=" + picked[1];
    }
}

function drawPricesDate() {
    let asOf = "";
    deals.forEach(function (d) { if (d.performance && d.performance.asOf) asOf = d.performance.asOf; });
    document.getElementById("prices-asof").textContent = asOf;
}

async function loadWatchTeaser() {
    let box = document.getElementById("watch-teaser");
    try {
        let response = await fetch(API_BASE + "/api/recent-deals");
        let data = await response.json();
        if (!response.ok || !data.deals || data.deals.length === 0) throw new Error("none");
        box.innerHTML = data.deals.slice(0, 3).map(function (d) {
            let link = "check.html?a=" + encodeURIComponent(d.a) + "&b=" + encodeURIComponent(d.b) + "&since=" + d.date;
            return `<li><div><div class="w-name">${safeText(d.a)} &amp; ${safeText(d.b)}</div><div class="w-meta">First merger filing ${shortDate(d.date)}</div></div><a class="btn ghost small" href="${link}">Check its promises</a></li>`;
        }).join("");
    } catch (error) {
        box.innerHTML = `<li class="w-meta">Recent mergers can't be loaded right now. <a href="watchlist.html">Try the watchlist page</a>.</li>`;
    }
}

function drawAll() {
    drawHeadline();
    drawDeals();
    drawPricesDate();
}

["q", "sector", "sort", "only-confirmed"].forEach(function (id) {
    document.getElementById(id).addEventListener(id === "q" ? "input" : "change", drawDeals);
});

document.getElementById("show-all").addEventListener("click", function () {
    showAll = !showAll;
    drawDeals();
    if (!showAll) document.getElementById("deals").scrollIntoView({ block: "start" });
});

// A link like index.html?q=Prologis#deals opens the list already searched
try {
    let startQuery = new URLSearchParams(location.search).get("q");
    if (startQuery) document.getElementById("q").value = startQuery.slice(0, 60);
} catch (error) {}

fillSectors();
drawAll();
loadWatchTeaser();
loadLivePrices().then(drawAll);
