let deals = [
    {
        acquirer: "Prologis",
        sector: "Industrial",
        ticker: "PLD",
        target: "Duke Realty",
        summary: "Six promises, and none was reported on its own. Earnings grew past the target, but a peer with no big deal grew almost as fast.",
        announced: "June 13, 2022",
        closed: "October 3, 2022",
        checked: "December 2026",
        value: "$26B all-stock, incl. debt",
        exchangeRatio: "0.475 Prologis shares per Duke share",
        source: "https://ir.prologis.com/press-releases/detail/5/prologis-to-combine-with-duke-realty-in-26-billion",
        resultsSource: "https://ir.prologis.com/press-releases/detail/979/prologis-reports-fourth-quarter-and-full-year-2023-results",
        performance: { priceClose: 104.36, priceNow: 128.19, indexClose: 81.60, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Promised six things and reported a number on only one. That one hit looks mostly like the 2023 industrial rent boom (only +0.6 pts ahead of EastGroup). Even so, the stock has beaten VNQ since closing. Unproven on the receipts, fine for shareholders so far.",
        takeKey: "Unproven on the receipts, fine for shareholders so far.",
        promises: [
            { name: "Immediate accretion", low: 310, high: 370, unit: "$M", actual: null, disclosed: false, note: "FY2023 10-K: G&A had 'minimal increases' despite adding Duke's portfolio, but no $ figure given" },
            { name: "Year-one Core FFO per share increase", low: 0.20, high: 0.25, unit: "$/share", actual: 0.49, note: "FY2023 vs FY2022 Core FFO/share ex promotes: $5.10 vs $4.61. Peer EastGroup grew 10.0% with no big deal, so most of the gain was likely the industrial rent boom, not the merger. Peer-adjusted, Prologis grew only ~$0.03/share more than EastGroup, well short of the $0.20-0.25 promised", ownChange: 10.6, peer: { name: "EastGroup", change: 10.0 }},
            { name: "Year-one Core AFFO per share (neutral)", low: 0, high: 0, unit: "$/share", actual: null, disclosed: false, note: "No Duke-specific AFFO figure in FY2023 results or 10-K" },
            { name: "Property cash flow and Essentials income", low: 70, high: 90, unit: "$M", actual: null, disclosed: false, note: "No $ figure. Q1 2023 call: CEO said Duke portfolio leasing '4% to 5% higher' than expected" },
            { name: "Cost of capital savings", low: 5, high: 10, unit: "$M", actual: null, disclosed: false, note: "No Duke-specific figure in FY2023 10-K" },
            { name: "Development value creation", low: 300, high: 300, unit: "$M", actual: null, disclosed: false, note: "Prologis reports total development value ($917M in 2023) but doesn't split out Duke's land" },
        ]
    },
    {
        acquirer: "Realty Income",
        sector: "Net lease",
        ticker: "O",
        target: "Spirit Realty Capital",
        summary: "AFFO per share rose 4.8%, a little short of the promised lead over its closest peer, and the $50M savings target was never reported.",
        announced: "October 30, 2023",
        closed: "January 23, 2024",
        checked: "December 2026",
        value: "~$9.3B all-stock, incl. debt",
        exchangeRatio: "0.762 Realty Income shares per Spirit share",
        source: "https://www.sec.gov/Archives/edgar/data/726728/000110465923112361/tm2329370d1_ex99-1.htm",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/726728/000072672825000049/o-991q42024.htm",
        performance: { priceClose: 59.22, priceNow: 58.28, indexClose: 85.32, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Best fundamentals of the three: AFFO per share up 4.8%, about 2 pts ahead of NNN REIT and close to the promised 2.5%. Its stock has still trailed VNQ since closing, even counting its big dividend. Delivered on paper, not yet in the share price.",
        takeKey: "Delivered on paper, not yet in the share price.",
        promises: [
            { name: "Annualized AFFO per share accretion (over)", low: 2.5, high: 2.5, unit: "%", actual: 4.8, ownChange: 4.8, peer: { name: "NNN REIT", change: 2.8 }, note: "FY2024 vs FY2023 AFFO/share: $4.19 vs $4.00. Also bought other properties in 2024, so not all Spirit. The ~2 pt lead over NNN REIT is a bit short of the 2.5% promised" },
            { name: "Annualized G&A synergies", low: 50, high: 50, unit: "$M", actual: null, disclosed: false, note: "No synergy figure. Total G&A rose $144.5M to $176.9M as the company grew, so this can't confirm or rule out savings. $86.7M of Spirit integration costs in 2024" }
        ]
    },
    {
        acquirer: "Extra Space Storage",
        sector: "Self-storage",
        ticker: "EXR",
        target: "Life Storage",
        summary: "Earnings edged up while storage peers fell, which is real evidence, but the $100M synergy target was never reported as achieved.",
        announced: "April 3, 2023",
        closed: "July 20, 2023",
        checked: "December 2026",
        value: "All-stock, ~$47B combined enterprise value",
        exchangeRatio: "0.895 Extra Space shares per Life Storage share",
        source: "https://www.sec.gov/Archives/edgar/data/1289490/000119312523089776/d487333dex991.htm",
        resultsSource: "https://extraspace.gcs-web.com/node/20996",
        performance: { priceClose: 146.82, priceNow: 154.69, indexClose: 85.78, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Grew Core FFO per share slightly while storage peers shrank (+1.5 pts vs Public Storage), which is real evidence in a tough year. But 'accretive' was an easy bar, the $100M synergy target was never reported as achieved, and the stock has lagged VNQ since closing.",
        takeKey: "the $100M synergy target was never reported as achieved",
        promises: [
            { name: "Annual run-rate operating synergies (at least)", low: 100, high: 100, unit: "$M", actual: null, disclosed: false, note: "2023 annual report repeats the $100M as a projection; FY2024 results don't report synergies achieved" },
            { name: "Core FFO per share accretion within year one", low: 0, high: 0, unit: "%", actual: 0.2, note: "Proxy: FY2024 vs FY2023 Core FFO/share +0.2% ($8.12 vs $8.10), while peers fell (Public Storage -1.3%, CubeSmart -1.9%). Suggests the deal helped, but YoY growth is not true accretion vs standalone", ownChange: 0.2, peer: { name: "Public Storage", change: -1.3 } }
        ]
    }
];