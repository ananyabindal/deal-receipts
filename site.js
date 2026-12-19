// Runs on every page.
// 1. Applies the visitor's saved theme and text size straight away (before the page draws).
// 2. Wires up the light-mode switch, the text-size button and the phone menu.

(function () {
    var root = document.documentElement;
    try {
        var theme = localStorage.getItem("theme");
        // Larger text lasts for this visit only, so it never sticks around by accident
        localStorage.removeItem("textSize");
        var text = sessionStorage.getItem("textSize");
        if (theme === "light") root.setAttribute("data-theme", "light");
        if (text === "large") root.setAttribute("data-text", "large");
    } catch (error) {
        // Storage blocked (some in-app browsers): the page just uses the defaults
    }
})();

function saveSetting(key, value) {
    try { localStorage.setItem(key, value); } catch (error) {}
}

function syncControls() {
    var root = document.documentElement;
    var light = root.getAttribute("data-theme") === "light";
    var large = root.getAttribute("data-text") === "large";

    var themeBtn = document.getElementById("theme-btn");
    if (themeBtn) {
        // A switch: on = light mode. The label stays the same; aria-checked says the state.
        themeBtn.setAttribute("aria-checked", light ? "true" : "false");
        themeBtn.title = light ? "Light mode is on" : "Light mode";
    }

    var textBtn = document.getElementById("text-btn");
    if (textBtn) {
        textBtn.setAttribute("aria-pressed", large ? "true" : "false");
    }
}

document.addEventListener("DOMContentLoaded", function () {
    var root = document.documentElement;

    var themeBtn = document.getElementById("theme-btn");
    if (themeBtn) {
        themeBtn.addEventListener("click", function () {
            var light = root.getAttribute("data-theme") === "light";
            if (light) {
                root.removeAttribute("data-theme");
                saveSetting("theme", "dark");
            } else {
                root.setAttribute("data-theme", "light");
                saveSetting("theme", "light");
            }
            syncControls();
        });
    }

    var textBtn = document.getElementById("text-btn");
    if (textBtn) {
        textBtn.addEventListener("click", function () {
            var large = root.getAttribute("data-text") === "large";
            if (large) {
                root.removeAttribute("data-text");
                try { sessionStorage.setItem("textSize", "normal"); } catch (error) {}
            } else {
                root.setAttribute("data-text", "large");
                try { sessionStorage.setItem("textSize", "large"); } catch (error) {}
            }
            syncControls();
        });
    }

    var menuBtn = document.getElementById("menu-btn");
    if (menuBtn) {
        menuBtn.addEventListener("click", function () {
            var bar = document.querySelector(".topbar");
            var open = bar.classList.toggle("open");
            menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
            menuBtn.textContent = open ? "Close" : "Menu";
        });
    }

    syncControls();
    setUpHeader();
});

// The header tucks away while reading down the page, and comes back when the reader
// scrolls up, moves the cursor to the top edge, or tabs into it with the keyboard.
function setUpHeader() {
    var header = document.getElementById("site-header");
    if (!header) return;
    // Phones: a floating Menu button, always within thumb reach, opens the full menu at the top
    var fab = document.getElementById("fab-menu");
    if (fab) fab.addEventListener("click", function () {
        header.classList.remove("tucked");
        var bar = header.querySelector(".topbar");
        bar.classList.add("open");
        var btn = document.getElementById("menu-btn");
        if (btn) { btn.setAttribute("aria-expanded", "true"); btn.textContent = "Close"; }
        var first = header.querySelector(".menu a");
        if (first) first.focus({ preventScroll: true });
    });
    var lastY = window.scrollY;
    function show() { header.classList.remove("tucked"); }
    function hide() {
        if (header.querySelector(".topbar.open")) return; // phone menu is open
        if (header.contains(document.activeElement)) return;
        header.classList.add("tucked");
    }
    window.addEventListener("scroll", function () {
        var y = window.scrollY;
        header.classList.toggle("scrolled", y > 10);
        if (y < 120 || y < lastY - 4) show();
        else if (y > lastY + 4) hide();
        lastY = y;
    }, { passive: true });
    document.addEventListener("mousemove", function (e) {
        if (e.clientY < 80) show();
    }, { passive: true });
    header.addEventListener("focusin", show);
}

// ---------- Sortable tables ----------
// Headings with a .th-sort button sort the rows below by that column.
// Cells can carry data-v (a number or text) to sort by; otherwise their text is used.
function sortTable(table) {
    var key = table.dataset.sortKey, dir = table.dataset.sortDir;
    if (key === undefined) return;
    var btn = table.querySelector('.th-sort[data-key="' + key + '"]');
    var numeric = btn && btn.dataset.kind !== "text";
    var body = table.tBodies[0];
    var rows = Array.prototype.slice.call(body.rows);
    function value(row) {
        var cell = row.cells[Number(key)];
        if (!cell) return numeric ? -Infinity : "";
        var v = cell.dataset.v !== undefined ? cell.dataset.v : cell.textContent.trim();
        return numeric ? (v === "" || isNaN(Number(v)) ? -Infinity : Number(v)) : v.toLowerCase();
    }
    rows.sort(function (a, b) {
        var x = value(a), y = value(b);
        var c = numeric ? x - y : (x < y ? -1 : x > y ? 1 : 0);
        return dir === "asc" ? c : -c;
    });
    rows.forEach(function (r) { body.appendChild(r); });
    table.querySelectorAll("th[aria-sort]").forEach(function (th) {
        var b = th.querySelector(".th-sort");
        th.setAttribute("aria-sort", b && b.dataset.key === key ? (dir === "asc" ? "ascending" : "descending") : "none");
    });
}
document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".th-sort");
    if (!btn) return;
    var table = btn.closest("table");
    var same = table.dataset.sortKey === btn.dataset.key;
    table.dataset.sortKey = btn.dataset.key;
    table.dataset.sortDir = same && table.dataset.sortDir === "desc" ? "asc" : (same ? "desc" : (btn.dataset.kind === "text" ? "asc" : "desc"));
    sortTable(table);
});
