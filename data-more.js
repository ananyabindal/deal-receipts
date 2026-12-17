// Eight more REIT mergers, added December 2026.
// Promises come from each announcement press release. Results come from the
// first full-year results release after closing (a lighter check than the
// first three deals, which also used 10-Ks, calls and peer comparisons).
// Closing-date prices come from Yahoo Finance. "Now" prices are a saved snapshot,
// shown instantly and then replaced by live prices when the page loads.

deals.push(
    {
        acquirer: "Realty Income",
        ticker: "O",
        sector: "Net lease",
        target: "VEREIT",
        announced: "April 29, 2021",
        closed: "November 1, 2021",
        value: "All-stock, ~$50B combined enterprise value",
        exchangeRatio: "0.705 Realty Income shares per VEREIT share",
        source: "https://www.sec.gov/Archives/edgar/data/726728/000110465921056901/tm2114533d1_ex99-1.htm",
        resultsSource: "https://www.stocktitan.net/news/O/realty-income-announces-operating-results-for-the-three-months-and-9jmfqelye939.html",
        performance: { priceClose: 68.66, priceNow: 58.28, indexClose: 109.58, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Cleared its accretion bar on company-wide numbers: 2022 AFFO per share of $3.92 is 13% above the $3.465 baseline the promise was measured against. Realty Income also made large other acquisitions in 2022, so not all of that is VEREIT. The $45-55M cost synergy target wasn't reported as achieved in the 2022 results.",
        promises: [
            { name: "At least: AFFO per share accretion (annualized)", low: 10, high: 10, unit: "%", actual: 13.1, note: "Proxy: FY2022 AFFO/share $3.92 vs the $3.465 2021 guidance midpoint the promise was measured against" },
            { name: "Annualized corporate cost synergies", low: 45, high: 55, unit: "$M", actual: null, disclosed: false, note: "FY2022 results report merger costs ($13.9M) but no synergies achieved" }
        ]
    },
    {
        acquirer: "Kimco Realty",
        ticker: "KIM",
        sector: "Shopping centers",
        target: "Weingarten Realty",
        announced: "April 15, 2021",
        closed: "August 3, 2021",
        value: "Stock and cash, ~$20.5B combined enterprise value",
        exchangeRatio: "1.408 Kimco shares + $2.89 cash per Weingarten share",
        source: "https://www.sec.gov/Archives/edgar/data/879101/000114036121012872/nt10023151x1_ex99-1.htm",
        resultsSource: "https://investors.kimcorealty.com/news/detail/61/kimco-realty-announces-fourth-quarter-and-full-year-2022-results",
        performance: { priceClose: 20.78, priceNow: 24.34, indexClose: 106.19, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "FFO per share rose in the first full year, which Kimco credited mainly to Weingarten. But the $35-38M cost synergy target, which was supposed to be substantially realized in that same year, wasn't reported in the 2022 results.",
        promises: [
            { name: "Annualized cost synergies (GAAP)", low: 35, high: 38, unit: "$M", actual: null, disclosed: false, note: "FY2022 results credit Weingarten for FFO growth but give no synergy figure" },
            { name: "Immediately accretive to earnings", low: 0, high: 0, unit: "%", actual: 14.5, note: "Proxy: FY2022 FFO/share $1.58 vs $1.38 in 2021. 2021 included ~$0.09 of merger-related costs, so underlying growth was ~7.5%" }
        ]
    },
    {
        acquirer: "Prologis",
        ticker: "PLD",
        sector: "Industrial",
        target: "Liberty Property Trust",
        announced: "October 27, 2019",
        closed: "February 4, 2020",
        value: "$12.6B all-stock, incl. debt",
        exchangeRatio: "0.675 Prologis shares per Liberty share",
        source: "https://ir.prologis.com/press-releases/detail/95/prologis-to-acquire-liberty-property-trust-for-12-6-billion",
        resultsSource: "https://prologis.com/node/46751",
        performance: { priceClose: 93.42, priceNow: 128.19, indexClose: 95.21, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Same pattern as Prologis-Duke three years later: Core FFO per share grew well past the promised accretion, but the $120M of immediate synergies and $60M of future synergies weren't broken out. The FY2020 results release doesn't mention Liberty at all.",
        promises: [
            { name: "Immediate cost synergies", low: 120, high: 120, unit: "$M", actual: null, disclosed: false, note: "FY2020 results release doesn't mention Liberty" },
            { name: "Initial Core FFO per share accretion", low: 0.10, high: 0.12, unit: "$/share", actual: 0.45, note: "Proxy: FY2020 Core FFO/share ex promotes $3.58 vs $3.13 in 2019. Includes organic growth, not just Liberty" },
            { name: "Future synergies (revenue + development value)", low: 60, high: 60, unit: "$M", actual: null, disclosed: false, note: "Not reported in FY2020 results" }
        ]
    },
    {
        acquirer: "Healthpeak",
        ticker: "DOC",
        sector: "Healthcare",
        target: "Physicians Realty Trust",
        announced: "October 30, 2023",
        closed: "March 1, 2024",
        value: "All-stock merger, ~$21B combined",
        exchangeRatio: "0.674 Healthpeak shares per Physicians Realty share",
        source: "https://www.sec.gov/Archives/edgar/data/1574540/000110465923112348/tm2329142d1_ex99-1.htm",
        resultsSource: "https://www.businesswire.com/news/home/20250203326969/en",
        performance: { priceClose: 17.1, priceNow: 19.89, indexClose: 86.57, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "The exception in this dataset: Healthpeak reported its synergies directly, about $50M achieved in 2024 against a promise of at least $40M by the end of year one. Healthpeak now trades under Physicians Realty's old ticker, DOC.",
        promises: [
            { name: "At least: run-rate synergies by end of year one", low: 40, high: 40, unit: "$M", actual: 50, mergerSpecific: true, note: "FY2024 results: 'Achieved approximately $50 million of merger-related synergies during 2024'" },
            { name: "Accretive to run-rate AFFO per share", low: 0, high: 0, unit: "%", actual: 4.6, note: "Proxy: FY2024 AFFO/share $1.60 vs $1.53 in 2023" }
        ]
    },
    {
        acquirer: "Kite Realty",
        ticker: "KRG",
        sector: "Shopping centers",
        target: "Retail Properties of America",
        announced: "July 19, 2021",
        closed: "October 22, 2021",
        value: "All-stock, ~$7.5B combined enterprise value",
        exchangeRatio: "0.623 Kite shares per RPAI share",
        source: "https://www.sec.gov/Archives/edgar/data/1286043/000110465921093231/tm2122510d2_ex99-1.htm",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/1286043/000128604323000010/exhibit99_1xq42022.htm",
        performance: { priceClose: 21.13, priceNow: 23.89, indexClose: 109.04, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "FFO per share jumped 29% in the first full year, though 2021 only included about two months of RPAI, which flatters the comparison. The FY2022 results mention the $27-29M synergy target only as a risk factor, not as a result.",
        promises: [
            { name: "Cash expense synergies", low: 27, high: 29, unit: "$M", actual: null, disclosed: false, note: "FY2022 results mention synergies only as a forward-looking risk" },
            { name: "Accretive to earnings once synergies realized", low: 0, high: 0, unit: "%", actual: 28.7, note: "Proxy: FY2022 FFO as adjusted/share $1.93 vs $1.50. 2021 had only ~2 months of RPAI" }
        ]
    },
    {
        acquirer: "Regency Centers",
        ticker: "REG",
        sector: "Shopping centers",
        target: "Urstadt Biddle",
        announced: "May 18, 2023",
        closed: "August 18, 2023",
        value: "~$1.4B all-stock, incl. debt and preferred",
        exchangeRatio: "0.347 Regency shares per Urstadt Biddle share",
        source: "https://www.sec.gov/Archives/edgar/data/910606/000119312523147670/d506295dex991.htm",
        resultsSource: "https://investors.regencycenters.com/node/26186",
        performance: { priceClose: 61.31, priceNow: 72.8, indexClose: 80.44, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "A small deal for Regency, so its effect on per-share earnings is hard to isolate. Core Operating Earnings per share grew 4.6% in the first full year. The roughly $9M of annual cost savings wasn't reported in the 2024 results.",
        promises: [
            { name: "Annual cost savings", low: 9, high: 9, unit: "$M", actual: null, disclosed: false, note: "FY2024 results don't mention Urstadt Biddle beyond merger transition costs" },
            { name: "Immediately accretive to Core Operating Earnings", low: 0, high: 0, unit: "%", actual: 4.6, note: "Proxy: FY2024 Core Operating Earnings/share $4.13 vs $3.95" }
        ]
    },
    {
        acquirer: "Kimco Realty",
        ticker: "KIM",
        sector: "Shopping centers",
        target: "RPT Realty",
        announced: "August 28, 2023",
        closed: "January 2, 2024",
        value: "~$2B all-stock, incl. debt and preferred",
        exchangeRatio: "0.6049 Kimco shares per RPT share",
        source: "https://www.sec.gov/Archives/edgar/data/879101/000114036123041382/brhc20058058_ex99-1.htm",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/879101/000095017025015841/kim-ex99_1.htm",
        performance: { priceClose: 21.28, priceNow: 24.34, indexClose: 89.12, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Kimco's second deal in the dataset, and the same pattern as Weingarten: FFO per share grew 5.1%, with RPT named as the main driver of higher revenue, but the roughly $34M of cost synergies wasn't reported in the 2024 results.",
        promises: [
            { name: "Initial cost synergies", low: 34, high: 34, unit: "$M", actual: null, disclosed: false, note: "FY2024 results credit RPT for revenue growth but give no synergy figure" },
            { name: "Immediately accretive to FFO", low: 0, high: 0, unit: "%", actual: 5.1, note: "Proxy: FY2024 FFO/share $1.65 vs $1.57" }
        ]
    },
    {
        acquirer: "Independence Realty Trust",
        ticker: "IRT",
        sector: "Apartments",
        target: "Steadfast Apartment REIT",
        announced: "July 26, 2021",
        closed: "December 16, 2021",
        value: "All-stock, ~$7B combined enterprise value",
        exchangeRatio: "0.905 IRT shares per Steadfast share",
        source: "https://www.sec.gov/Archives/edgar/data/1466085/000156459021037931/irt-ex991_29.htm",
        resultsSource: "https://investors.irtliving.com/press-releases/press-release/2023/Independence-Realty-Trust-Announces-Fourth-Quarter-and-Full-Year-2022-Financial-Results/default.aspx",
        performance: { priceClose: 24.15, priceNow: 15.31, indexClose: 111.88, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Core FFO per share rose 29% in 2022, helped by a strong year for apartment rents and a 2021 base that included Steadfast for only two weeks. The $28M of annual synergies wasn't reported in the 2022 results.",
        promises: [
            { name: "Annual gross synergies", low: 28, high: 28, unit: "$M", actual: null, disclosed: false, note: "FY2022 results report merger costs ($5.5M) but no synergies achieved" },
            { name: "Immediately accretive to Core FFO per share", low: 0, high: 0, unit: "%", actual: 28.6, note: "Proxy: FY2022 Core FFO/share $1.08 vs $0.84. 2021 had Steadfast for ~2 weeks" }
        ]
    }
);
