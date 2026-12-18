// Tap-to-explain for finance terms on the inner pages.
// Finds the first time each term appears on the page and adds a small ⓘ after it.
// Tapping it (or hovering on a computer) shows a one-line plain-English explanation.

const GLOSSARY = [
    { term: "Core FFO", match: /\bCore FFO\b/, text: "Core FFO is FFO with one-off items such as merger costs removed, which makes it the earnings figure most REITs use when they set targets." },
    { term: "AFFO", match: /\bAFFO\b/, text: "AFFO (adjusted funds from operations) is FFO after subtracting the routine spending needed to maintain the buildings, such as repairs and fitting out space for new tenants, so it shows how much cash a REIT really has left over to pay dividends." },
    { term: "FFO", match: /(?<!Core )\bFFO\b/, text: "FFO (funds from operations) is the standard measure of a REIT's profit: it starts from net income and adds back property depreciation, because buildings usually hold their value even though accounting rules write them down every year." },
    { term: "accretion", match: /\b[Aa]ccreti(ve|on)\b/, text: "A deal is accretive when it increases the buyer's earnings per share, so each existing shareholder ends up owning a bigger slice of profit (the opposite is dilutive)." },
    { term: "synergies", match: /\b[Ss]ynerg(y|ies)\b/, text: "Synergies are the cost savings and extra income that come from combining two companies, for example by closing duplicate offices or sharing staff and systems." },
    { term: "run-rate", match: /\b[Rr]un-rate\b/, text: "A run-rate is the yearly amount once a change is fully in place, rather than the amount actually achieved in a particular year." },
    { term: "VNQ", match: /\bVNQ\b/, text: "VNQ is the Vanguard Real Estate ETF, a fund that owns shares in most US REITs, so this site uses it as the benchmark each stock is compared against." },
    { term: "percentage points", match: /\b(percentage points|pts)\b/, text: "Percentage points (pts) measure the gap between two percentages, so if a stock rose 20% while the index rose 15%, the stock beat the index by 5 points." },
    { term: "not merger-specific", match: /not merger-specific/, text: "Not merger-specific means the company's total earnings grew enough to meet the promise, but it never said how much of that growth came from the merger, so the wider market or other deals may explain it." },
    { term: "company-wide only", match: /[Cc]ompany-wide only/, text: "The company's total earnings grew enough to meet the promise, but it never said how much of that growth came from the merger, so the wider market or other deals may explain it." },
    { term: "price return", match: /\b[Pp]rice return\b/, text: "Price return is the change in a stock's price on its own, without adding the dividends paid along the way." },
    { term: "8-K and 425", match: /\b8-K\b/, text: "8-K and 425 are SEC filings: companies file an 8-K to announce major news and a 425 for communications about a merger, which is where announcement press releases are published." }
];

const SKIP_TAGS = ["SCRIPT", "STYLE", "SELECT", "OPTION", "TEXTAREA", "INPUT", "BUTTON", "A", "LABEL", "TITLE", "NAV"];

function showTip(entry) {
    let tip = document.getElementById("tip");
    if (!tip) {
        tip = document.createElement("div");
        tip.id = "tip";
        tip.setAttribute("role", "status");
        document.body.appendChild(tip);
    }
    tip.innerHTML = "<strong>" + entry.term + "</strong>" + entry.text + '<button type="button" aria-label="Close">×</button>';
    tip.querySelector("button").onclick = hideTip;
    tip.classList.add("show");
}

function hideTip() {
    let tip = document.getElementById("tip");
    if (tip) tip.classList.remove("show");
}

function addGlossary() {
    GLOSSARY.forEach(function (entry) {
        // Already explained somewhere on the page? Skip.
        if (document.querySelector('.info[data-term="' + entry.term + '"]')) return;

        let walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode: function (node) {
                let el = node.parentElement;
                while (el && el !== document.body) {
                    if (SKIP_TAGS.includes(el.tagName) || el.id === "tip" || (el.classList && (el.classList.contains("st") || el.classList.contains("gap-num") || el.classList.contains("no-gloss"))) || el.offsetParent === null && el.tagName !== "BODY" && getComputedStyle(el).position !== "fixed") {
                        return NodeFilter.FILTER_REJECT;
                    }
                    el = el.parentElement;
                }
                return entry.match.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
            }
        });

        let node = walker.nextNode();
        if (!node) return;
        let m = node.nodeValue.match(entry.match);
        let after = node.splitText(m.index + m[0].length);

        let btn = document.createElement("button");
        btn.type = "button";
        btn.className = "info";
        btn.dataset.term = entry.term;
        btn.title = entry.text;
        btn.setAttribute("aria-label", "What does " + entry.term + " mean?");
        btn.textContent = "i";
        btn.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();
            showTip(entry);
        });
        after.parentNode.insertBefore(btn, after);
    });
}

// Pages redraw parts of themselves (switching deals, live prices), so re-check after changes
let glossaryTimer = null;
new MutationObserver(function (changes) {
    if (changes.every(function (c) { return c.target.id === "tip" || (c.target.closest && c.target.closest("#tip")); })) return;
    clearTimeout(glossaryTimer);
    glossaryTimer = setTimeout(addGlossary, 60);
}).observe(document.body, { childList: true, subtree: true });

document.addEventListener("click", function (event) {
    if (!event.target.closest(".info") && !event.target.closest("#tip")) hideTip();
});

addGlossary();
