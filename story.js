// "Why I built this": the clickable timeline.
// Clicking a milestone opens a card in the middle of the screen that follows one real deal
// (Healthpeak + Physicians Realty) from announcement to receipt. Each card stays a few seconds,
// then moves on to the next milestone by itself; after the receipt it closes.
// Visitors who prefer less motion get the same cards without the automatic advance.

(function () {
    const STEPS = [
        {
            title: "1 of 4. The announcement",
            html: `<div class="story-src"><span><b>Healthpeak</b>, merger announcement</span><span>Oct 30, 2023</span></div>
                   <p class="story-quote">"The merger is expected to generate run-rate synergies of <span class="mark">at least $40 million</span> by the end of year one and up to $60 million by the end of year two."</p>
                   <div class="story-chips"><span>All-stock merger</span><span>~$21B combined</span><span>2 promises logged</span></div>`
        },
        {
            title: "2 of 4. Closing",
            html: `<p class="story-big">Closed March 1, 2024</p>
                   <p class="story-text">Physicians Realty shareholders received 0.674 Healthpeak shares for each share they held. The deal is done, and the news moves on to the next one.</p>`
        },
        {
            title: "3 of 4. Results, a year on",
            html: `<div class="story-src"><span><b>Healthpeak</b>, full-year results</span><span>Feb 3, 2025</span></div>
                   <p class="story-quote">"Achieved <span class="mark ok">approximately $50 million</span> of merger-related synergies during 2024."</p>
                   <p class="story-text">Most companies never publish a sentence like this. Healthpeak did.</p>`
        },
        {
            title: "4 of 4. The receipt",
            html: `<p class="story-stamp"><span aria-hidden="true">✓</span> Confirmed</p>
                   <p class="story-big">Promised $40M, reported $50M</p>
                   <p class="story-text">One of only three promises on this site confirmed in the company's own words.</p>
                   <a class="btn primary small" href="tracker?deal=healthpeak-physicians-realty-trust">Open the full receipt</a>`
        }
    ];
    const STAY = 5200; // ms each card stays before moving on

    const story = document.getElementById("story");
    if (!story) return;
    const body = document.getElementById("story-body");
    const title = document.getElementById("story-title");
    const bars = story.querySelectorAll(".story-bars i");
    const buttons = document.querySelectorAll(".life button[data-step]");
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0, timer = null, opener = null, paused = false;

    function show(i) {
        current = i;
        title.textContent = STEPS[i].title;
        body.innerHTML = STEPS[i].html;
        body.classList.remove("in"); void body.offsetWidth; body.classList.add("in");
        bars.forEach(function (b, n) {
            b.className = n < i ? "done" : (n === i ? "now" : "");
        });
        story.style.setProperty("--stay", STAY + "ms");
        buttons.forEach(function (b, n) { b.classList.toggle("on", n === i); });
        document.getElementById("story-prev").disabled = i === 0;
        document.getElementById("story-next").textContent = i === STEPS.length - 1 ? "Done" : "Next →";
        schedule();
    }

    function schedule() {
        clearTimeout(timer);
        if (calm || paused) return;
        timer = setTimeout(next, STAY);
    }

    function next() { current < STEPS.length - 1 ? show(current + 1) : close(); }
    function prev() { if (current > 0) show(current - 1); }

    function open(i, from) {
        opener = from;
        story.hidden = false;
        document.body.classList.add("story-open");
        requestAnimationFrame(function () { story.classList.add("open"); });
        show(i);
        document.getElementById("story-close").focus({ preventScroll: true });
    }

    function close() {
        clearTimeout(timer);
        story.classList.remove("open");
        document.body.classList.remove("story-open");
        setTimeout(function () { story.hidden = true; }, calm ? 0 : 250);
        buttons.forEach(function (b) { b.classList.remove("on"); });
        if (opener) opener.focus({ preventScroll: true });
    }

    buttons.forEach(function (b) {
        b.addEventListener("click", function () { open(Number(b.dataset.step), b); });
    });
    document.getElementById("story-close").addEventListener("click", close);
    document.getElementById("story-next").addEventListener("click", next);
    document.getElementById("story-prev").addEventListener("click", prev);
    story.addEventListener("click", function (e) { if (e.target === story) close(); });
    // Hovering the card pauses it, so there's time to read
    const card = story.querySelector(".story-card");
    card.addEventListener("mouseenter", function () { paused = true; clearTimeout(timer); story.classList.add("paused"); });
    card.addEventListener("mouseleave", function () { paused = false; story.classList.remove("paused"); show(current); });
    document.addEventListener("keydown", function (e) {
        if (story.hidden) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
    });
})();
