// Watchlist: recent REIT mergers, pulled live from SEC filings by the recent-deals function.

function safe(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

function monthYear(iso) {
    let d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

async function loadWatchlist() {
    let box = document.getElementById("watch-full");
    try {
        let response = await fetch(API_BASE + "/api/recent-deals");
        let data = await response.json();
        if (!response.ok || !data.deals || data.deals.length === 0) throw new Error("none");
        box.innerHTML = data.deals.map(function (d) {
            let link = "check.html?a=" + encodeURIComponent(d.a) + "&b=" + encodeURIComponent(d.b) + "&since=" + d.date;
            return `<li>
                <div>
                    <div class="w-name">${safe(d.a)} &amp; ${safe(d.b)}</div>
                    <div class="w-meta">First merger filing ${monthYear(d.date)}. Results to watch: the first full year after closing.</div>
                </div>
                <a class="btn ghost small" href="${link}" aria-label="Check the promises of ${safe(d.a)} and ${safe(d.b)}">Check its promises</a>
            </li>`;
        }).join("");
    } catch (error) {
        box.innerHTML = `<li class="w-meta">Recent mergers can't be loaded right now. You can still <a href="check.html">search for any deal</a>.</li>`;
    }
}

loadWatchlist();
