// Where the behind-the-scenes functions (prices, SEC search, AI) live.
// The pages are hosted on GitHub Pages, which can't run functions, so they call Netlify.
// When testing locally with netlify dev, the functions run on the same address.
const API_BASE = window.location.hostname.endsWith("github.io") ? "https://reitscorecard.netlify.app" : "";
