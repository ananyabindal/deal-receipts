// Runs on every page.
// 1. Applies the visitor's saved theme and text size straight away (before the page draws).
// 2. Wires up the light-mode switch, the text-size button and the phone menu.

(function () {
    var root = document.documentElement;
    try {
        var theme = localStorage.getItem("theme");
        var text = localStorage.getItem("textSize");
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
                saveSetting("textSize", "normal");
            } else {
                root.setAttribute("data-text", "large");
                saveSetting("textSize", "large");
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
