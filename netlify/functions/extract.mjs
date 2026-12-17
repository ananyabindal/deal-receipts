// Reads a merger press release (from an SEC link or pasted text)
// and asks Gemini to pull out every quantified promise.
// The result is only a draft: the person reviews it before saving.

const MAX_CHARS = 60000;

function htmlToText(html) {
    return html
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
        .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d)>/gi, "\n")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;|&#160;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&#8217;|&rsquo;/gi, "'")
        .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/gi, '"')
        .replace(/&#8211;|&#8212;|&ndash;|&mdash;/gi, "-")
        .replace(/&#\d+;|&[a-z]+;/gi, " ")
        .replace(/[ \t]+/g, " ")
        .replace(/\n\s*\n+/g, "\n")
        .trim();
}

function buildPrompt(text) {
    return `You extract the quantified promises a company made when announcing a REIT merger or acquisition.

Return ONLY a JSON object, no other text, in exactly this shape:
{"deal":{"acquirer":"","target":"","announced":"","value":"","exchangeRatio":""},"promises":[{"name":"","low":0,"high":0,"unit":"","quote":""}]}

Rules:
- "announced" uses the format "June 13, 2022". Use "" for any deal field the text doesn't state.
- "value" is short text, e.g. "$21 billion all-stock, including debt". "exchangeRatio" is short text, e.g. "0.674 Healthpeak shares per Physicians Realty share".
- Only include forward-looking promises that have a number: synergies, cost savings, accretion, FFO or AFFO per share impact, development value, and similar.
- "unit" must be one of "$M", "%", "$/share". Convert billions to millions ($1.2 billion = 1200 with unit "$M").
- For a single number, set low and high to the same value. For "at least" or "over" a number, use that number for both and start the name with "At least".
- List each promise once. If one sentence gives a floor and a range for the same thing (e.g. "at least $40 million in year one and up to $60 million in year two"), return ONE promise with low 40 and high 60.
- "quote" is the exact sentence from the text that the number comes from.
- Never invent or estimate numbers. If there are no quantified promises, return an empty promises list.

PRESS RELEASE:
${text}`;
}

function parseJson(raw) {
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("No JSON in AI response");
    return JSON.parse(raw.slice(start, end + 1));
}

function clean(result) {
    const d = result.deal || {};
    const str = (v) => (typeof v === "string" ? v.slice(0, 200) : "");
    const units = ["$M", "%", "$/share"];

    const promises = (Array.isArray(result.promises) ? result.promises : [])
        .filter((p) => p && typeof p.low === "number" && typeof p.high === "number" && units.includes(p.unit))
        .slice(0, 20)
        .map((p) => ({
            name: str(p.name),
            low: Math.min(p.low, p.high),
            high: Math.max(p.low, p.high),
            unit: p.unit,
            quote: typeof p.quote === "string" ? p.quote.slice(0, 500) : ""
        }));

    return {
        deal: {
            acquirer: str(d.acquirer),
            target: str(d.target),
            announced: str(d.announced),
            value: str(d.value),
            exchangeRatio: str(d.exchangeRatio)
        },
        promises
    };
}

const handler = async (request) => {
    if (request.method !== "POST") {
        return Response.json({ error: "Use POST." }, { status: 405 });
    }

    const geminiKey = Netlify.env.get("GEMINI_KEY");
    const userAgent = Netlify.env.get("SEC_USER_AGENT");
    const model = Netlify.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";
    if (!geminiKey || !userAgent) {
        return Response.json({ error: "Missing GEMINI_KEY or SEC_USER_AGENT" }, { status: 500 });
    }

    let body;
    try {
        body = await request.json();
    } catch (error) {
        return Response.json({ error: "Bad request." }, { status: 400 });
    }

    let text = "";
    if (body.url) {
        // Only allow SEC filing links, so nobody can use this to fetch other sites
        if (!/^https:\/\/www\.sec\.gov\/Archives\/edgar\/data\/[\w\/.-]+$/.test(body.url)) {
            return Response.json({ error: "Only SEC EDGAR filing links are allowed." }, { status: 400 });
        }
        const res = await fetch(body.url, { headers: { "User-Agent": userAgent } });
        console.log("SEC document", res.status, body.url);
        if (!res.ok) {
            return Response.json({ error: "Couldn't open that filing (" + res.status + ")." }, { status: 502 });
        }
        text = htmlToText(await res.text());
    } else if (typeof body.text === "string") {
        text = body.text;
    }

    text = text.trim().slice(0, MAX_CHARS);
    if (text.length < 200) {
        return Response.json({ error: "That text is too short to be a press release." }, { status: 400 });
    }

    try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
            body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: buildPrompt(text) }] }],
                generationConfig: { temperature: 0 }
            })
        });
        const data = await res.json();
        console.log("Gemini", model, res.status);

        if (res.status === 429) {
            return Response.json({ error: "The AI has hit its free limit for now. Try again later." }, { status: 429 });
        }
        if (!res.ok) {
            console.log("Gemini error:", JSON.stringify(data).slice(0, 500));
            return Response.json({ error: "The AI couldn't read that one (" + res.status + ")." }, { status: 502 });
        }

        const raw = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
        return Response.json(clean(parseJson(raw)));
    } catch (error) {
        console.log("Extraction failed:", error.message);
        return Response.json({ error: "The AI's answer couldn't be read. Try again." }, { status: 502 });
    }
};

// ---------- Who may call this function from a browser ----------
// The site itself lives on GitHub Pages, so its address has to be allowed here.
const ALLOWED_ORIGINS = [
    "https://ananyabindal.github.io",
    "https://reitscorecard.netlify.app",
    "http://localhost:8888"
];

function corsHeaders(origin) {
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Vary": "Origin"
    };
}

export default async (request) => {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.includes(origin);
    if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: allowed ? corsHeaders(origin) : {} });
    }
    const response = await handler(request);
    if (allowed) {
        Object.entries(corsHeaders(origin)).forEach(([key, value]) => response.headers.set(key, value));
    }
    return response;
};

export const config = {
    path: "/api/extract"
};
