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
        summary: "AFFO per share cleared the 10% accretion bar company-wide, but the $45-55M of cost savings wasn't reported.",
        announced: "April 29, 2021",
        closed: "November 1, 2021",
        checked: "December 2026",
        value: "All-stock, ~$50B combined enterprise value",
        exchangeRatio: "0.705 Realty Income shares per VEREIT share",
        source: "https://www.sec.gov/Archives/edgar/data/726728/000110465921056901/tm2114533d1_ex99-1.htm",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/726728/000072672823000038/realtyincomeex991q42022.htm",
        performance: { priceClose: 68.66, priceNow: 58.28, indexClose: 109.58, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Cleared its accretion bar on company-wide numbers: 2022 AFFO per share of $3.92 is 13% above the $3.465 baseline the promise was measured against. Realty Income also made large other acquisitions in 2022, so not all of that is VEREIT. The $45-55M cost synergy target wasn't reported as achieved in the 2022 results.",
        takeKey: "not all of that is VEREIT",
        promises: [
            { name: "At least: AFFO per share accretion (annualized)", low: 10, high: 10, unit: "%", actual: 13.1, note: "Proxy: FY2022 AFFO/share $3.92 vs the $3.465 2021 guidance midpoint the promise was measured against. Peer NNN REIT's AFFO/share grew 4.9% in 2022 ($3.21 vs $3.06), against Realty Income's 9.2% ($3.92 vs $3.59). About 4 pts ahead, short of the 10% promised, and Realty Income also bought other properties that year", ownChange: 9.2, peer: { name: "NNN REIT", change: 4.9 } },
            { name: "Annualized corporate cost synergies", low: 45, high: 55, unit: "$M", actual: null, disclosed: false, note: "FY2022 results report merger costs ($13.9M) but no synergies achieved" }
        ]
    },
    {
        acquirer: "Kimco Realty",
        ticker: "KIM",
        sector: "Shopping centers",
        target: "Weingarten Realty",
        summary: "FFO per share rose 14.5% in the first full year, but the $35-38M synergy target wasn't reported.",
        announced: "April 15, 2021",
        closed: "August 3, 2021",
        checked: "December 2026",
        value: "Stock and cash, ~$20.5B combined enterprise value",
        exchangeRatio: "1.408 Kimco shares + $2.89 cash per Weingarten share",
        source: "https://www.sec.gov/Archives/edgar/data/879101/000114036121012872/nt10023151x1_ex99-1.htm",
        resultsSource: "https://investors.kimcorealty.com/news/detail/61/kimco-realty-announces-fourth-quarter-and-full-year-2022-results",
        performance: { priceClose: 20.78, priceNow: 24.34, indexClose: 106.19, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "FFO per share rose in the first full year, which Kimco credited mainly to Weingarten. But the $35-38M cost synergy target, which was supposed to be substantially realized in that same year, wasn't reported in the 2022 results.",
        takeKey: "wasn't reported in the 2022 results",
        promises: [
            { name: "Annualized cost synergies (GAAP)", low: 35, high: 38, unit: "$M", actual: null, disclosed: false, note: "FY2022 results credit Weingarten for FFO growth but give no synergy figure" },
            { name: "Immediately accretive to earnings", low: 0, high: 0, unit: "%", actual: 14.5, note: "Proxy: FY2022 FFO/share $1.58 vs $1.38 in 2021. 2021 included ~$0.09 of merger-related costs, so underlying growth was ~7.5%. Peer Regency Centers' Nareit FFO/share grew 2.0% in 2022 ($4.10 vs $4.02), so Kimco was well ahead even after the merger-cost adjustment", ownChange: 14.5, peer: { name: "Regency Centers", change: 2.0 } }
        ]
    },
    {
        acquirer: "Prologis",
        ticker: "PLD",
        sector: "Industrial",
        target: "Liberty Property Trust",
        summary: "Core FFO grew well past the promised accretion, but neither synergy target was ever broken out.",
        announced: "October 27, 2019",
        closed: "February 4, 2020",
        checked: "December 2026",
        value: "$12.6B all-stock, incl. debt",
        exchangeRatio: "0.675 Prologis shares per Liberty share",
        source: "https://ir.prologis.com/press-releases/detail/95/prologis-to-acquire-liberty-property-trust-for-12-6-billion",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/1045609/000156459021002199/pld-ex992_7.htm",
        performance: { priceClose: 93.42, priceNow: 128.19, indexClose: 95.21, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Same pattern as Prologis-Duke three years later: Core FFO per share grew well past the promised accretion, but the $120M of immediate synergies and $60M of future synergies weren't broken out. The FY2020 results release doesn't mention Liberty at all.",
        takeKey: "The FY2020 results release doesn't mention Liberty at all.",
        promises: [
            { name: "Immediate cost synergies", low: 120, high: 120, unit: "$M", actual: null, disclosed: false, note: "FY2020 results release doesn't mention Liberty" },
            { name: "Initial Core FFO per share accretion", low: 0.10, high: 0.12, unit: "$/share", actual: 0.45, note: "Proxy: FY2020 Core FFO/share ex promotes $3.58 vs $3.13 in 2019. Includes organic growth, not just Liberty. Peer Duke Realty's Core FFO/share grew 5.6% in 2020 ($1.52 vs $1.44) against Prologis's 14.4%. Prologis also bought Industrial Property Trust in January 2020, so not all of the lead is Liberty", ownChange: 14.4, peer: { name: "Duke Realty", change: 5.6 } },
            { name: "Future synergies (revenue + development value)", low: 60, high: 60, unit: "$M", actual: null, disclosed: false, note: "Not reported in FY2020 results" }
        ]
    },
    {
        acquirer: "Healthpeak",
        ticker: "DOC",
        sector: "Healthcare",
        target: "Physicians Realty Trust",
        summary: "The clearest receipt in the dataset: about $50M of synergies reported against a $40M+ target.",
        announced: "October 30, 2023",
        closed: "March 1, 2024",
        checked: "December 2026",
        value: "All-stock merger, ~$21B combined",
        exchangeRatio: "0.674 Healthpeak shares per Physicians Realty share",
        source: "https://www.sec.gov/Archives/edgar/data/1574540/000110465923112348/tm2329142d1_ex99-1.htm",
        resultsSource: "https://www.businesswire.com/news/home/20250203326969/en",
        performance: { priceClose: 17.1, priceNow: 19.89, indexClose: 86.57, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "One of only three promises in this dataset confirmed in the company's own words: Healthpeak reported its synergies directly, about $50M achieved in 2024 against a promise of at least $40M by the end of year one. Healthpeak now trades under Physicians Realty's old ticker, DOC.",
        takeKey: "Healthpeak reported its synergies directly",
        promises: [
            { name: "At least: run-rate synergies by end of year one", low: 40, high: 40, unit: "$M", actual: 50, mergerSpecific: true, note: "FY2024 results: 'Achieved approximately $50 million of merger-related synergies during 2024'" },
            { name: "Accretive to run-rate AFFO per share", low: 0, high: 0, unit: "%", actual: 4.6, note: "Proxy: FY2024 AFFO/share $1.60 vs $1.53 in 2023. Peer Healthcare Realty, the other big medical office REIT, saw Normalized FFO/share slip 0.6% ($1.56 vs $1.57)", ownChange: 4.6, peer: { name: "Healthcare Realty", change: -0.6 } }
        ]
    },
    {
        acquirer: "Kite Realty",
        ticker: "KRG",
        sector: "Shopping centers",
        target: "Retail Properties of America",
        summary: "FFO per share jumped 29%, flattered by a short 2021 base, and the $27-29M synergies only appear as a risk factor.",
        announced: "July 19, 2021",
        closed: "October 22, 2021",
        checked: "December 2026",
        value: "All-stock, ~$7.5B combined enterprise value",
        exchangeRatio: "0.623 Kite shares per RPAI share",
        source: "https://www.sec.gov/Archives/edgar/data/1286043/000110465921093231/tm2122510d2_ex99-1.htm",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/1286043/000128604323000010/exhibit99_1xq42022.htm",
        performance: { priceClose: 21.13, priceNow: 23.89, indexClose: 109.04, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "FFO per share jumped 29% in the first full year, though 2021 only included about two months of RPAI, which flatters the comparison. The FY2022 results mention the $27-29M synergy target only as a risk factor, not as a result.",
        takeKey: "only as a risk factor, not as a result",
        promises: [
            { name: "Cash expense synergies", low: 27, high: 29, unit: "$M", actual: null, disclosed: false, note: "FY2022 results mention synergies only as a forward-looking risk" },
            { name: "Accretive to earnings once synergies realized", low: 0, high: 0, unit: "%", actual: 28.7, note: "Proxy: FY2022 FFO as adjusted/share $1.93 vs $1.50. 2021 had only ~2 months of RPAI. Peer Regency Centers grew Nareit FFO/share 2.0% in 2022, so most of the jump is the partial 2021 base, not the market", ownChange: 28.7, peer: { name: "Regency Centers", change: 2.0 } }
        ]
    },
    {
        acquirer: "Regency Centers",
        ticker: "REG",
        sector: "Shopping centers",
        target: "Urstadt Biddle",
        summary: "A small deal for Regency: earnings rose 4.6%, and the roughly $9M of cost savings wasn't reported.",
        announced: "May 18, 2023",
        closed: "August 18, 2023",
        checked: "December 2026",
        value: "~$1.4B all-stock, incl. debt and preferred",
        exchangeRatio: "0.347 Regency shares per Urstadt Biddle share",
        source: "https://www.sec.gov/Archives/edgar/data/910606/000119312523147670/d506295dex991.htm",
        resultsSource: "https://investors.regencycenters.com/node/26186",
        performance: { priceClose: 61.31, priceNow: 72.8, indexClose: 80.44, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "A small deal for Regency, so its effect on per-share earnings is hard to isolate. Core Operating Earnings per share grew 4.6% in the first full year. The roughly $9M of annual cost savings wasn't reported in the 2024 results.",
        takeKey: "its effect on per-share earnings is hard to isolate",
        promises: [
            { name: "Annual cost savings", low: 9, high: 9, unit: "$M", actual: null, disclosed: false, note: "FY2024 results don't mention Urstadt Biddle beyond merger transition costs" },
            { name: "Immediately accretive to Core Operating Earnings", low: 0, high: 0, unit: "%", actual: 4.6, note: "Proxy: FY2024 Core Operating Earnings/share $4.13 vs $3.95. Peer Federal Realty's FFO/share grew 3.4% in 2024 ($6.77 vs $6.55), so Regency was about 1 pt ahead", ownChange: 4.6, peer: { name: "Federal Realty", change: 3.4 } }
        ]
    },
    {
        acquirer: "Kimco Realty",
        ticker: "KIM",
        sector: "Shopping centers",
        target: "RPT Realty",
        summary: "FFO per share rose 5.1% with RPT credited for the growth, but the roughly $34M synergy target wasn't reported.",
        announced: "August 28, 2023",
        closed: "January 2, 2024",
        checked: "December 2026",
        value: "~$2B all-stock, incl. debt and preferred",
        exchangeRatio: "0.6049 Kimco shares per RPT share",
        source: "https://www.sec.gov/Archives/edgar/data/879101/000114036123041382/brhc20058058_ex99-1.htm",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/879101/000095017025015841/kim-ex99_1.htm",
        performance: { priceClose: 21.28, priceNow: 24.34, indexClose: 89.12, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Kimco's second deal in the dataset, and the same pattern as Weingarten: FFO per share grew 5.1%, with RPT named as the main driver of higher revenue, but the roughly $34M of cost synergies wasn't reported in the 2024 results.",
        takeKey: "the same pattern as Weingarten",
        promises: [
            { name: "Initial cost synergies", low: 34, high: 34, unit: "$M", actual: null, disclosed: false, note: "FY2024 results credit RPT for revenue growth but give no synergy figure" },
            { name: "Immediately accretive to FFO", low: 0, high: 0, unit: "%", actual: 5.1, note: "Proxy: FY2024 FFO/share $1.65 vs $1.57. Peer Brixmor's Nareit FFO/share grew 4.4% in 2024 ($2.13 vs $2.04), so the lead attributable to RPT looks small", ownChange: 5.1, peer: { name: "Brixmor", change: 4.4 } }
        ]
    },
    {
        acquirer: "Independence Realty Trust",
        ticker: "IRT",
        sector: "Apartments",
        target: "Steadfast Apartment REIT",
        summary: "Core FFO jumped 29% in a strong year for rents, but the $28M synergy target wasn't reported.",
        announced: "July 26, 2021",
        closed: "December 16, 2021",
        checked: "December 2026",
        value: "All-stock, ~$7B combined enterprise value",
        exchangeRatio: "0.905 IRT shares per Steadfast share",
        source: "https://www.sec.gov/Archives/edgar/data/1466085/000156459021037931/irt-ex991_29.htm",
        resultsSource: "https://investors.irtliving.com/press-releases/press-release/2023/Independence-Realty-Trust-Announces-Fourth-Quarter-and-Full-Year-2022-Financial-Results/default.aspx",
        performance: { priceClose: 24.15, priceNow: 15.31, indexClose: 111.88, indexNow: 95.6, asOf: "December 17, 2026" },
        take: "Core FFO per share rose 29% in 2022, helped by a strong year for apartment rents and a 2021 base that included Steadfast for only two weeks. The $28M of annual synergies wasn't reported in the 2022 results.",
        takeKey: "wasn't reported in the 2022 results",
        promises: [
            { name: "Annual gross synergies", low: 28, high: 28, unit: "$M", actual: null, disclosed: false, note: "FY2022 results report merger costs ($5.5M) but no synergies achieved" },
            { name: "Immediately accretive to Core FFO per share", low: 0, high: 0, unit: "%", actual: 28.6, note: "Proxy: FY2022 Core FFO/share $1.08 vs $0.84. 2021 had Steadfast for ~2 weeks. Peer MAA's Core FFO/share grew 21.3% in 2022 ($8.50 vs $7.01), so much of IRT's jump was the apartment market", ownChange: 28.6, peer: { name: "MAA", change: 21.3 } }
        ]
    },
    {
        acquirer: "Global Net Lease",
        ticker: "GNL",
        sector: "Net lease",
        target: "Necessity Retail REIT",
        summary: "One promise beaten in the company's own words, $85M of savings against $75M. The other missed: quarterly AFFO per share came in well under the forecast.",
        announced: "May 23, 2023",
        closed: "September 12, 2023",
        checked: "December 2026",
        value: "All-stock, ~$9.6B combined real estate",
        exchangeRatio: "0.670 GNL shares per RTL share",
        source: "https://prnewswire.com/news-releases/global-net-lease-and-the-necessity-retail-reit-to-merge-creating-sector-leading-diversified-net-lease-reit-301832891.html",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/1526113/000152611325000005/ex991-gnlearningsrelease12.htm",
        take: "The only deal here with both a confirmed promise and a missed one. GNL named its savings number and beat it, though most of the $75M came from ending its external management contract, which was part of the same deal. The per-share forecast went the other way: Q4 2023 AFFO was $0.31 against the $0.42 promised. It's also the weakest stock here by a wide margin: GNL fell about 19% after closing while the REIT index rose about 34%. That stretch includes the dividend cut GNL announced in February 2024, down to $1.10 a year.",
        takeKey: "Q4 2023 AFFO was $0.31 against the $0.42 promised",
        promises: [
            { name: "Cost synergies and internalization savings", low: 75, high: 75, unit: "$M", actual: 85, mergerSpecific: true, note: "FY2024 results: 'Exceeded projected cost synergies, reaching $85.0 million versus the expected $75.0 million.' The $75M target was ~$21M from the merger plus ~$54M from internalizing management" },
            { name: "Q4 2023 AFFO per share", low: 0.42, high: 0.42, unit: "$/share", actual: 0.31, mergerSpecific: true, note: "Promised 'more than 9% accretive', with Q4 2023 AFFO 'expected to be $0.42 per share'. Reported Q4 2023 AFFO: $0.31 per share (FY2023 results). FY2024 AFFO was $1.32/share, about $0.33 a quarter. Checked directly because the promise named the combined company's figure for a specific quarter" }
        ]
    },
    {
        acquirer: "Healthcare Realty",
        ticker: "HR",
        sector: "Healthcare",
        target: "Healthcare Trust of America",
        summary: "One promise, and it came true: about $35M of annual savings reported against a $33-36M target, ahead of schedule.",
        announced: "February 28, 2022",
        closed: "July 20, 2022",
        checked: "December 2026",
        value: "~$18B combined enterprise value",
        exchangeRatio: "1:1, plus a $4.82 per share special dividend for HTA holders",
        source: "https://www.sec.gov/Archives/edgar/data/1495491/000119312522058320/d275110dex991.htm",
        resultsSource: "https://www.sec.gov/Archives/edgar/data/1360604/000136060424000038/a2023annualreporta02pdf.htm",
        returnsFrom: "2022-07-22",
        take: "A clean receipt: one dollar target, reported in the company's own words. The release also said the deal would be accretive per share once synergies were realized, but gave no number to check. Whether shareholders came out ahead is a separate question, shown in the stock comparison below. That comparison starts on July 22, 2022, just after HTA's special dividend, so the payout doesn't distort it.",
        takeKey: "A clean receipt",
        promises: [
            { name: "Annual run-rate cost synergies within 12 months", low: 33, high: 36, unit: "$M", actual: 35, mergerSpecific: true, note: "2023 annual report: 'we achieved our targeted annual synergies of $35 million well ahead of schedule.' Legally HTA was the surviving company, renamed Healthcare Realty" }
        ]
    }
);

// Saved total returns (dividends included) from the live lookup, so first paint matches what the
// live numbers will say. Live figures replace these as soon as they load. Update when refreshing data.
const TOTAL_SNAPSHOT_DATE = "December 18, 2026";
const TOTAL_SNAPSHOT = {
    "Prologis+Duke Realty": [41.1, 38.4],
    "Realty Income+Spirit Realty Capital": [22.0, 25.0],
    "Extra Space Storage+Life Storage": [22.9, 27.1],
    "Realty Income+VEREIT": [10.4, 6.4],
    "Kimco Realty+Weingarten Realty": [51.5, 10.5],
    "Prologis+Liberty Property Trust": [68.1, 30.1],
    "Healthpeak+Physicians Realty Trust": [41.2, 23.2],
    "Kite Realty+Retail Properties of America": [43.2, 6.9],
    "Regency Centers+Urstadt Biddle": [36.6, 35.5],
    "Kimco Realty+RPT Realty": [33.1, 19.7],
    "Independence Realty Trust+Steadfast Apartment REIT": [-23.9, 4.2],
    "Global Net Lease+Necessity Retail REIT": [-19.1, 33.7],
    "Healthcare Realty+Healthcare Trust of America": [9.9, 20.8]
};
deals.forEach(function (deal) {
    let s = TOTAL_SNAPSHOT[deal.acquirer + "+" + deal.target];
    if (s) deal.totalSnapshot = { own: s[0], index: s[1], asOf: TOTAL_SNAPSHOT_DATE };
});
