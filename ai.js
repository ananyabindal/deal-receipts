// "Import from SEC filings": search EDGAR, let Gemini draft the promises,
// and let the person review them before anything is saved.

let edgarResults = [];
let extractedPromises = [];

// Text from filings and from the AI is shown on the page, so we make it safe first
function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

function setStatus(message) {
    document.getElementById("ai-status").innerText = message;
}

async function searchEdgar() {
    let q = document.getElementById("edgar-q").value.trim();
    let box = document.getElementById("edgar-results");
    box.innerHTML = "";

    if (q.length < 3) {
        setStatus("Type at least 3 characters.");
        return;
    }

    setStatus("Searching EDGAR...");
    try {
        let response = await fetch(API_BASE + "/api/edgar?q=" + encodeURIComponent(q));
        let data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "Search failed.");
        }

        edgarResults = data.results;
        if (edgarResults.length === 0) {
            setStatus("No press releases found. Try the target company's name.");
            return;
        }

        setStatus("Pick the press release that announced the deal:");
        box.innerHTML = edgarResults.map(function (r, i) {
            let description = r.description ? `<span class="hit-meta">${escapeHtml(r.description)}</span>` : "";
            return `
                <div class="edgar-hit">
                    <div>
                        <strong>${escapeHtml(r.company)}</strong>
                        <span class="hit-meta">${escapeHtml(r.date)} · FORM ${escapeHtml(r.form)} · ${escapeHtml(r.exhibit)}</span>
                        ${description}
                    </div>
                    <div class="hit-actions">
                        <a href="${escapeHtml(r.url)}" target="_blank">Open</a>
                        <button onclick="extractFromFiling(${i})">Extract promises</button>
                    </div>
                </div>
            `;
        }).join("");
    } catch (error) {
        setStatus(error.message);
    }
}

function extractFromFiling(i) {
    runExtraction({ url: edgarResults[i].url }, edgarResults[i].url);
}

function extractFromText() {
    let text = document.getElementById("paste-text").value;
    runExtraction({ text: text }, "");
}

async function runExtraction(payload, sourceUrl) {
    setStatus("Gemini is reading the press release. This can take 10 to 30 seconds...");
    document.getElementById("extracted").innerHTML = "";

    try {
        let response = await fetch(API_BASE + "/api/extract", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        let data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || "Extraction failed.");
        }

        fillDealForm(data.deal, sourceUrl);
        extractedPromises = data.promises;
        showExtracted();
    } catch (error) {
        setStatus(error.message);
    }
}

function fillDealForm(deal, sourceUrl) {
    let fields = {
        "new-acquirer": deal.acquirer,
        "new-target": deal.target,
        "new-announced": deal.announced,
        "new-value": deal.value,
        "new-ratio": deal.exchangeRatio,
        "new-source": sourceUrl
    };
    Object.keys(fields).forEach(function (id) {
        if (fields[id]) {
            document.getElementById(id).value = fields[id];
        }
    });
}

function showExtracted() {
    let box = document.getElementById("extracted");

    if (extractedPromises.length === 0) {
        setStatus("Gemini didn't find any numbered promises. You can still add the deal and enter promises by hand.");
        box.innerHTML = "";
        return;
    }

    setStatus("Found " + extractedPromises.length + (extractedPromises.length === 1 ? " promise." : " promises.") + " Check each one against its quote, untick anything wrong, then review the deal details below and click Add deal.");
    box.innerHTML = extractedPromises.map(function (p, i) {
        return `
            <label class="extracted-item">
                <input type="checkbox" id="ex-${i}" checked>
                <span>
                    <strong>${escapeHtml(p.name)}</strong> · ${escapeHtml(formatTarget(p))}
                    <span class="quote">"${escapeHtml(p.quote)}"</span>
                </span>
            </label>
        `;
    }).join("");
}

// Called by addDeal in script.js: only the ticked promises are saved
function getSelectedPromises() {
    let chosen = [];
    extractedPromises.forEach(function (p, i) {
        let box = document.getElementById("ex-" + i);
        if (box && box.checked) {
            chosen.push({
                name: p.name,
                low: p.low,
                high: p.high,
                unit: p.unit,
                actual: null,
                note: "AI-extracted from the announcement. Verify against the source."
            });
        }
    });
    return chosen;
}

function clearExtraction() {
    edgarResults = [];
    extractedPromises = [];
    document.getElementById("edgar-results").innerHTML = "";
    document.getElementById("extracted").innerHTML = "";
    document.getElementById("edgar-q").value = "";
    document.getElementById("paste-text").value = "";
    setStatus("");
}
