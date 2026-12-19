// "Spotted something wrong?" form on the Method page.
// Submissions go to Netlify Forms on the Netlify copy of the site, which emails them to Ananya.
// Sent in the background so the visitor stays on this page.

(function () {
    let form = document.getElementById("contact-form");
    if (!form) return;
    let status = document.getElementById("c-status");

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        let message = form.querySelector("#c-msg").value.trim();
        if (message.length < 3) {
            status.textContent = "Add a few words before sending.";
            return;
        }
        let button = form.querySelector("button[type=submit]");
        button.disabled = true;
        button.textContent = "Sending…";
        status.textContent = "";
        try {
            // Netlify Forms takes a normal form post at the site root. "no-cors" because the
            // GitHub copy of the site posts to the Netlify address; the answer can't be read, only sent.
            await fetch((API_BASE || "") + "/forms/contact.html", {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams(new FormData(form)).toString()
            });
            form.reset();
            status.textContent = "Sent. Thank you, I read every note.";
            button.textContent = "Sent";
        } catch (error) {
            status.textContent = "That didn't go through. Check your connection and try again.";
            button.disabled = false;
            button.textContent = "Send note";
        }
    });
})();
