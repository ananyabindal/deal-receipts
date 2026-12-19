// REITs page: the globe, the detail card and the list of REITs to know.
// Data lives in reits-data.js. Live prices come from /api/quotes (Yahoo, via Netlify).

let quotes = {};          // ticker -> { price, currency, change1y }
let selected = reits[0];  // the REIT shown in the card
let region = "All";
let world = null;         // the globe, once it has loaded

// ---------- Prices ----------

function money(q) {
    if (!q || q.price == null) return "–";
    let price = q.price;
    let currency = q.currency || "USD";
    if (currency === "GBp") { price = price / 100; currency = "GBP"; } // London prices come in pence
    try {
        return new Intl.NumberFormat("en", { style: "currency", currency: currency, maximumFractionDigits: price >= 1000 ? 0 : 2 }).format(price);
    } catch (error) {
        return price.toFixed(2) + " " + currency;
    }
}

function change(q) {
    if (!q || q.change1y == null) return { text: "–", cls: "" };
    let v = q.change1y;
    return { text: (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "%", cls: v >= 0 ? "up" : "down" };
}

async function loadQuotes() {
    try {
        let symbols = reits.map(function (r) { return r.ticker; }).join(",");
        let response = await fetch(API_BASE + "/api/quotes?symbols=" + encodeURIComponent(symbols));
        quotes = await response.json();
    } catch (error) {
        console.log("REIT prices unavailable:", error.message);
    }
    drawList();
    drawCard();
}

// ---------- The card for the selected REIT ----------

function drawCard() {
    let r = selected;
    let q = quotes[r.ticker];
    let c = change(q);
    let news = "https://news.google.com/search?q=" + encodeURIComponent('"' + r.name + '"');
    let chart = "https://finance.yahoo.com/quote/" + encodeURIComponent(r.ticker);
    let onSite = "";
    if (r.onSite) {
        onSite = `<p class="r-owns">${safeText(r.onSite.text)} <a href="./?q=${encodeURIComponent(r.onSite.q)}#deals">See the deals</a></p>`;
    }
    document.getElementById("reit-card").innerHTML = `
        <span class="r-tag sector-tag">${safeText(r.sector)}</span>
        <h3>${safeText(r.name)}</h3>
        <p class="r-where">Based in ${safeText(r.city)}${r.city === r.country ? "" : ", " + safeText(r.country)}. Ticker ${safeText(r.ticker)}.</p>
        <p class="r-owns">${safeText(r.owns)}</p>
        ${onSite}
        <div class="r-price">
            <div><div class="big">${money(q)}</div><div class="lbl">Share price</div></div>
            <div><div class="big ${c.cls}">${c.text}</div><div class="lbl">Past year</div></div>
        </div>
        <div class="r-links">
            <a class="btn ghost small" href="${news}" target="_blank" rel="noopener">What it's doing now ↗</a>
            <a class="btn ghost small" href="${chart}" target="_blank" rel="noopener">Price chart ↗</a>
        </div>`;
}

// ---------- The list ----------

function drawFilters() {
    let regions = ["All"].concat([...new Set(reits.map(function (r) { return r.region; }))]);
    document.getElementById("reit-filters").innerHTML = regions.map(function (name) {
        return `<button class="pill-btn" type="button" data-region="${safeText(name)}" aria-pressed="${name === region}">${safeText(name)}</button>`;
    }).join("");
    document.querySelectorAll("#reit-filters button").forEach(function (b) {
        b.addEventListener("click", function () {
            region = b.dataset.region;
            drawFilters();
            drawList();
            updateGlobePoints();
        });
    });
}

function shownReits() {
    return reits.filter(function (r) { return region === "All" || r.region === region; });
}

function drawList() {
    drawPhoneList();
    document.getElementById("reit-rows").innerHTML = shownReits().map(function (r) {
        let q = quotes[r.ticker];
        let c = change(q);
        let i = reits.indexOf(r);
        return `<tr class="${r === selected ? "on" : ""}">
            <td class="r-name" data-v="${safeText(r.name)}"><button type="button" data-i="${i}" aria-controls="reit-card">${safeText(r.name)}</button>
                <span class="deal-meta">${safeText(r.city)}${r.city === r.country ? "" : ", " + safeText(r.country)}</span></td>
            <td data-label="What it owns" class="r-owns-cell" title="${safeText(r.owns)}">${safeText(r.owns)}</td>
            <td data-label="Share price">${money(q)}</td>
            <td data-label="Past year" data-v="${q && q.change1y != null ? q.change1y : ""}"><span class="${c.cls}">${c.text}</span></td>
        </tr>`;
    }).join("");
    sortTable(document.getElementById("reit-rows").closest("table"));
    document.querySelectorAll("#reit-rows button").forEach(function (b) {
        b.addEventListener("click", function () {
            select(reits[Number(b.dataset.i)], true);
        });
    });
}

// Phones: one line per REIT, tap to open what it owns
function drawPhoneList() {
    document.getElementById("reit-list").innerHTML = shownReits().map(function (r) {
        let q = quotes[r.ticker];
        let c = change(q);
        return `<details class="rl-row">
            <summary><span class="rl-l"><b>${safeText(r.name)}</b><small>${safeText(r.city)}${r.city === r.country ? "" : ", " + safeText(r.country)}</small></span>
            <span class="rl-r">${money(q)}<small class="${c.cls}">${c.text}</small></span></summary>
            <p>${safeText(r.owns)}</p>
            <button class="btn ghost small" type="button" data-i="${reits.indexOf(r)}">Show on the globe</button>
        </details>`;
    }).join("");
    document.querySelectorAll("#reit-list button[data-i]").forEach(function (b) {
        b.addEventListener("click", function () { select(reits[Number(b.dataset.i)], true); });
    });
}

function step(by) {
    let list = shownReits();
    let i = list.indexOf(selected);
    select(list[(i + by + list.length) % list.length], false);
}

function select(r, fromList) {
    selected = r;
    drawCard();
    let list = shownReits();
    let at = list.indexOf(r);
    document.getElementById("reit-pos").textContent = at < 0 ? "" : (at + 1) + " of " + list.length;
    drawList();
    updateGlobePoints();
    if (world) world.pointOfView({ lat: r.lat, lng: r.lng, altitude: 1.9 }, 900);
    if (fromList) document.getElementById("globe-title").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
}

// ---------- The globe ----------

function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function globeColors() {
    let light = document.documentElement.getAttribute("data-theme") === "light";
    return light
        ? { sphere: "#F3E3EA", land: "rgba(160, 40, 90, 0.55)", point: "#C2185B", picked: "#1565C0", glow: "#E9A9C3" }
        : { sphere: "#26121B", land: "rgba(244, 166, 198, 0.5)", point: "#F4A6C6", picked: "#A8DBFF", glow: "#F4A6C6" };
}

function updateGlobePoints() {
    if (!world) return;
    let colors = globeColors();
    let list = shownReits();
    world.pointsData(list)
        .pointColor(function (r) { return r === selected ? colors.picked : colors.point; })
        .pointAltitude(function (r) { return r === selected ? 0.14 : 0.05; })
        .ringsData(list.includes(selected) ? [selected] : []);
}

function paintGlobe() {
    if (!world) return;
    let colors = globeColors();
    world.globeMaterial().color.set(colors.sphere);
    world.atmosphereColor(colors.glow).hexPolygonColor(function () { return colors.land; });
    updateGlobePoints();
}

async function startGlobe() {
    let box = document.getElementById("globe");          // the frame, with the loading text and hint
    let stage = document.getElementById("globe-canvas"); // the globe draws in here (it clears whatever is inside)
    try {
        if (typeof Globe !== "function") throw new Error("globe library missing");
        let land = await (await fetch("vendor/land.json")).json();
        let colors = globeColors();

        world = Globe()(stage)
            .width(stage.clientWidth)
            .height(stage.clientHeight)
            .backgroundColor("rgba(0,0,0,0)")
            .showAtmosphere(true)
            .atmosphereAltitude(0.16)
            .hexPolygonsData(land.features)
            .hexPolygonResolution(3)
            .hexPolygonMargin(0.4)
            .pointLat("lat")
            .pointLng("lng")
            .pointRadius(window.matchMedia("(pointer: coarse)").matches ? 1.6 : 0.7)
            .pointLabel(function (r) {
                return `<div class="globe-label">${safeText(r.name)}</div>`;
            })
            .onPointClick(function (r) { select(r, false); })
            .ringLat("lat")
            .ringLng("lng")
            .ringColor(function () { return function (t) { return "rgba(168, 219, 255," + (1 - t) + ")"; }; })
            .ringMaxRadius(4)
            .ringPropagationSpeed(2)
            .ringRepeatPeriod(1400);

        world.globeMaterial().shininess = 4;
        world.controls().enableZoom = false;
        world.controls().autoRotate = !reducedMotion();
        world.controls().autoRotateSpeed = 0.45;
        // Stop spinning once someone grabs it
        stage.addEventListener("pointerdown", function () { world.controls().autoRotate = false; });

        paintGlobe();
        world.pointOfView({ lat: 25, lng: -40, altitude: 2.3 });
        let loading = box.querySelector(".g-loading");
        if (loading) loading.remove();

        window.addEventListener("resize", function () {
            world.width(stage.clientWidth).height(stage.clientHeight);
        });
        // Recolour when the light-mode switch changes
        new MutationObserver(paintGlobe).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    } catch (error) {
        console.log("Globe unavailable:", error.message);
        let msg = box.querySelector(".g-loading");
        if (msg) msg.textContent = "The globe couldn't load on this device. Every REIT is in the list below.";
    }
}

// The globe library is about 2MB, so it only downloads when the globe is close to scrolling into view
function loadGlobeWhenNear() {
    let box = document.getElementById("globe");
    let started = false;
    function begin() {
        if (started) return;
        started = true;
        let script = document.createElement("script");
        script.src = "vendor/globe.gl.min.js";
        script.onload = startGlobe;
        script.onerror = function () {
            let msg = box.querySelector(".g-loading");
            if (msg) msg.textContent = "The globe couldn't load. Every REIT is in the list below.";
        };
        document.head.appendChild(script);
    }
    function near() {
        let r = box.getBoundingClientRect();
        return r.top < window.innerHeight + 300 && r.bottom > -300;
    }
    // Already on screen (or linked straight to it): load now
    if (near() || !("IntersectionObserver" in window)) { begin(); return; }
    let watcher = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
            watcher.disconnect();
            begin();
        }
    }, { rootMargin: "300px 0px" });
    watcher.observe(box);
    // Backup for browsers that pause the observer: check on scroll too
    window.addEventListener("scroll", function onScroll() {
        if (near()) { window.removeEventListener("scroll", onScroll); watcher.disconnect(); begin(); }
    }, { passive: true });
}

drawFilters();
drawList();
drawCard();
document.getElementById("reit-prev").addEventListener("click", function () { step(-1); });
document.getElementById("reit-next").addEventListener("click", function () { step(1); });
document.getElementById("reit-pos").textContent = "1 of " + reits.length;
loadGlobeWhenNear();
loadQuotes();
