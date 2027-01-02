/* ═══════════════════════════════════════════════════════════════════
   OTS Ullu — Production App Script
   Modules: Theme · Nav · Reveal · Timeline · Videos · Resources · Dispatches
   ═══════════════════════════════════════════════════════════════════ */

/* ── HERO ROTATION ──────────────────────────────────────────────── */
const HERO_PAIRS = [
  {
    headline: '<span class="hero-headline-plain">Wealth is not a privilege.</span><br/><span class="hero-headline-accent">It is a discipline.</span>',
    mission:  'Wealth is not a privilege granted to a few. It is discipline, and the responsibility to build it is your own. OTS Ullu exists to help you meet that responsibility: we shape the mind first, then do the quiet work behind it, drawing from the world\'s universities, from behavioral finance, market science, geopolitics, and technology, and return it as clear, practical knowledge, freely given, teaching the whole structure rather than the instrument at its peak. This is wisdom earned from nothing and shared without price, offered not as charity, but as duty, so that others may build what was built before them.',
    credit:   'Claude'
  },
  {
    headline: '<span class="hero-headline-plain">Wealth is built through</span><br/><span class="hero-headline-accent">discipline, not privilege.</span>',
    mission:  'Wealth is not a privilege bestowed upon a fortunate few. It is a discipline and a responsibility everyone must learn to carry with clarity, patience, and reason. OTS Ullu exists to shape that discipline: distilling the academic, behavioral, economic, technological, and geopolitical forces that govern markets into practical knowledge that can be understood, applied, and lived. Because derivatives do not exist apart from the world around them; to understand markets is to understand business, society, science, politics, and human behavior itself. This was built from earned experience, offered freely so others may build with the same discipline, independence, and long-term conviction.',
    credit:   'ChatGPT'
  },
  {
    headline: '<span class="hero-headline-plain">Wealth is a discipline,</span><br/><span class="hero-headline-accent">your responsibility to build.</span>',
    mission:  'Wealth is not a privilege bestowed by circumstance; it is a discipline, and each of us bears the responsibility to build it. OTS Ullu exists to support the fulfillment of that responsibility. We shape the investor\'s mindset first through unflinching academic and research rigor, drawing from the highest traditions of university scholarship, behavioral finance, market science, geopolitics, technology, and the broader currents of society, then distill this knowledge into clear, practical, and actionable understanding, offered freely to all. What was built from nothing is now shared as earned wisdom. This is not charity. It is duty.',
    credit:   'Grok'
  },
  {
    headline: '<span class="hero-headline-plain">Wealth is a discipline.</span><br/><span class="hero-headline-accent">We engineer the architecture.</span>',
    mission:  'Wealth is not a privilege; it is a discipline and a deliberate responsibility. True mastery demands an understanding of the entire cascade, from the geopolitical and societal currents that shape business, down to the precise mechanics of equities and derivatives. We honor this reality by distilling complex global research into clear, open wisdom, forging the mindset required to navigate these forces. Once that foundation is set, we engineer the software tools that translate this understanding into systematic execution. Sharing this earned experience is not an act of charity, but a duty to equip those ready to build.',
    credit:   'Gemini'
  },
  {
    headline: '<span class="hero-headline-plain">Wealth is a discipline,</span><br/><span class="hero-headline-accent">and your responsibility to build.</span>',
    mission:  'Wealth is not a privilege; it is a discipline and a responsibility each person must claim for themselves. OTS Ullu exists to help you fulfill that responsibility with clarity and rigor. We shape the mind before the method, distilling the work of academia, behavioral finance, market science, geopolitics, technology, and culture into knowledge that is practical, precise, and freely given. Derivatives sit at the top of a long intellectual cascade, from equities to business, from business to society, from society to the forces that shape it, and we teach that full stack with honesty and depth. This platform was built from nothing, through earned experience, and that wisdom is shared not as charity, but as duty.',
    credit:   'Copilot'
  },
];

function setupHero() {
  const pair = HERO_PAIRS[Math.floor(Math.random() * HERO_PAIRS.length)];
  const h    = document.getElementById('heroHeadline');
  const m    = document.getElementById('heroMission');
  const a    = document.getElementById('heroAttribution');
  if (h) h.innerHTML = pair.headline;
  if (m) m.textContent = pair.mission;
  if (a) a.textContent = 'inspired by ' + pair.credit;
}

'use strict';

/* ── MOCK DATA ──────────────────────────────────────────────────── */

const TIMELINE_DATA = [
  {
    date: 'Jun 25, 2025',
    title: 'Reactivated — First Covered Call Placed',
    desc: 'The origin trade that restarted a decades-long options journey and triggered the entire system build.',
    live: false,
  },
  {
    date: 'Jun – Dec 2025',
    title: 'Manual Phase: Spreadsheet Engine',
    desc: 'All trade data collected manually via file exports from eTrade and Fidelity. Core workflow established on spreadsheets.',
    live: false,
  },
  {
    date: 'Jan – Feb 2026',
    title: 'Broker Feed Normalization',
    desc: 'Resolved Fidelity feed gaps (missing transaction IDs, format inconsistencies, and rounding errors) via custom normalization logic.',
    live: false,
  },
  {
    date: 'Feb – Mar 2026',
    title: 'Roll Chaining Algorithm — Solved',
    desc: 'Split and batched order executions broke trade lineage. The chaining problem, which all available AI tools were unable to solve, was resolved through first-principles database engineering.',
    live: false,
  },
  {
    date: 'Apr 2026',
    title: 'POC "Equity Market" — Live',
    desc: 'First operational system deployed. Running production workload — the core engine processing real trade data end-to-end.',
    live: false,
  },
  {
    date: 'Apr 2026',
    title: 'Pushover Notification Integration',
    desc: 'Real-time push notifications integrated into the trade workflow. Alerts delivered at key trade events without manual monitoring.',
    live: false,
  },
  {
    date: 'May 2026',
    title: 'Proprietary Charts, Graphs & Recommendation Engine',
    desc: 'Bespoke visualisations and a proprietary analytics engine built with AI assistance. Recommendation engine launched covering MVP-1\'s two core strategies.',
    live: false,
  },
  {
    date: 'May 2026',
    title: 'MVP-1 Live: Short Covered Call and Short Cash-Secured Put',
    desc: 'Short Covered Call: retain the underlying stock and maximise premium income in minimum time. Short Cash-Secured Put: avoid assignment and collect maximum premium.',
    live: false,
  },
  {
    date: 'Jun 2026',
    title: 'Position Detail & Assignment Risk',
    desc: 'A dedicated page for every open position: scenario tiles, Black-Scholes charts, a "show the math" view behind every figure, an assignment-risk panel on the dashboard, a DTE map, and row-level security on account data.',
    live: false,
  },
  {
    date: 'Jul 2026',
    title: 'Roll Chains Rebuilt on Broker Order Numbers',
    desc: 'Roll chains now follow the broker\'s own order numbers, with no orphaned legs anywhere in the book. Both broker feeds gained crash-safe ETL, a correction layer for broker data errors, real-time balances, and a cash-aware liquidation view.',
    live: false,
  },
  {
    date: 'Aug – Sep 2026',
    title: 'P&L Explorer, Premium per Day & CAGR',
    desc: 'P&L Explorer page added. Premium per day (PPD) and annualised return on capital at stake (CAGR) became the core measures across positions, rolls and daily notifications, with break-even columns throughout.',
    live: false,
  },
  {
    date: 'Oct 2026',
    title: 'Live Order Management & AI Market Outlook',
    desc: 'Orders are now built, previewed, placed, changed and cancelled from inside the platform, and order status and fills reconcile automatically. Also new: a News tab with an AI outlook for covered calls and cash-secured puts, time-bound suppression, and holdings synced with the broker.',
    live: false,
  },
  {
    date: 'Nov 2026',
    title: 'Scanners, Heat Maps & Early-Assignment Checks',
    desc: 'Covered call and cash-secured put scanners with Greeks, company events and one-click sell-to-open. Portfolio heat maps, early-assignment tests using live Treasury rates and dividends, and a new market-data feed. The automatic roll ranking was retired: every roll is now the trader\'s own choice, and each one is recorded as training data.',
    live: false,
  },
  {
    date: 'Dec 2026',
    title: 'Chain Efficiency Engine & Roll Action Page',
    summary: 'Every order now gets a severity score before it is placed, and rolls are placed from a new Roll Action page.',
    desc: 'Every order is given a severity score before it is placed, based on expiry, roll value, delta at sale and churn. Volatility signals (realised vs implied volatility, skew, term structure) feed the same score. Also new: exit comparison, better-roll alternatives, a daily Scoreboard, a redesigned Position Detail page, a dedicated Roll Action page and a 5-minute health watchdog.',
    live: true,
  },
  {
    date: 'MVP-2 — Roadmap',
    title: 'Next: Wheel Strategy, Directional Bias, Logarithmic Scale & More Users',
    desc: 'Join cash-secured puts and covered calls into one continuous Wheel income cycle, add a Directional Bias layer that brings market trend into every roll decision, replace linear with logarithmic scale, and open the platform to more users, each with their own trading consent.',
    live: false,
  },
];


/* Tickers never shown in "Most Traded Underlyings" (still counted in Others). */
const HIDDEN_TICKERS = [];
const TOP_TICKER_COUNT = 12;   /* 12 tiles = two full rows of 5 + 2 */

/* Ranked by contracts traded, with share of all contracts (fallback; replaced from stats.json). */
const TICKER_DATA = [
  { sym: 'TSLA',  contracts: 3634, pct: 33.2 },
  { sym: 'NVDA',  contracts: 1201, pct: 11.0 },
  { sym: 'COIN',  contracts: 1163, pct: 10.6 },
  { sym: 'SPCX',  contracts: 1127, pct: 10.3 },
  { sym: 'PLTR',  contracts:  816, pct:  7.5 },
  { sym: 'AMZN',  contracts:  567, pct:  5.2 },
  { sym: 'META',  contracts:  521, pct:  4.8 },
  { sym: 'MSFT',  contracts:  464, pct:  4.2 },
  { sym: 'GOOGL', contracts:  420, pct:  3.8 },
  { sym: 'QQQ',   contracts:  201, pct:  1.8 },
  { sym: 'AAPL',  contracts:  193, pct:  1.8 },
  { sym: 'AMD',   contracts:  117, pct:  1.1 },
];

const VIDEO_DATA = [
  { id: 'o-1VRq2GCmo', lang: 'Bengali',   title: 'Indian Stock Market Basics — Bengali' },
  { id: 'sR4cDLvJIhc', lang: 'English',   title: 'Indian Stock Market Basics — English' },
  { id: '0kDb7Qnjx9E', lang: 'Gujarati',  title: 'Indian Stock Market Basics — Gujarati' },
  { id: 'NbVIdEArUDM', lang: 'Hindi',     title: 'Indian Stock Market Basics — Hindi' },
  { id: 'LGLo30W4-MA', lang: 'Kannada',   title: 'Indian Stock Market Basics — Kannada' },
  { id: 'S0eSn_aS0P0', lang: 'Malayalam', title: 'Indian Stock Market Basics — Malayalam' },
  { id: '1WX3uf99VH4', lang: 'Marathi',   title: 'Indian Stock Market Basics — Marathi' },
  { id: 'vwz0cZ4KmOI', lang: 'Odia',      title: 'Indian Stock Market Basics — Odia' },
  { id: 'gcKGy-36_qQ', lang: 'Punjabi',   title: 'Indian Stock Market Basics — Punjabi' },
  { id: 'jrDLWNBTyqQ', lang: 'Tamil',     title: 'Indian Stock Market Basics — Tamil' },
  { id: 'NKA6Jtmu11g', lang: 'Telugu',    title: 'Indian Stock Market Basics — Telugu' },
  { id: 'uiLuxb33jZ0', lang: 'Urdu',      title: 'Indian Stock Market Basics — Urdu' },
];

const RESOURCE_DATA = [
  {
    type: 'TOOL',
    title: "Dhurandhar's Dilemma: Payoff vs. Invest",
    desc: 'Compare mortgage prepayment against market investment with inflation-adjusted projections, real versus nominal returns, and live benchmark data. Runs entirely in your browser.',
    readTime: 'Interactive',
    url: 'https://fintech.samvishwas.com/Calculators/payoff-vs-invest.html',
    contributor: 'Sam Vishwas, Founder',
  },
];

const FOUNDER_QUOTES = [
  'Compounding builds wealth; derivatives, when mastered, reveal the deeper rhythm of financial growth, where logic meets imagination.',
  'Diversification matters, but early portfolios often grow faster when one strong equity, amplified smartly through derivatives, takes center stage instead of being spread too thin.',
  'We\'re often so busy minting pennies that we forget to pause and explore the paths that could make us dollars.',
  'Success has no map; it appears to those who walk the unknown with purpose.',
];

const DISPATCH_DATA = [
  {
    title: 'Trading Anthropic in Public',
    excerpt: 'Sam Vishwas is working toward 500 shares of Anthropic with cash-secured puts, and every trade goes on the record: the screens, the reasoning, the doubts, the wins and the losses. Season 1 starts with the December 2026 review.',
    series: 'Trading in Public · Season 1',
    url: '/trading-in-public/ant/',
  },
  {
    title: '23x5 Overnight Stock Trading: What Options Sellers Need to Know',
    excerpt: 'From December 6, 2026, US stocks trade nearly 23 hours a day, five days a week, but your single-stock and ETF options still don\'t trade overnight. What covered call and cash-secured put sellers need to know about overnight gaps, the expiration evening and assignment, why TPD must be frozen when options aren\'t trading, and a ten-point checklist.',
    series: 'Options Education · Market Structure',
    url: '/articles/23x5-trading-options-sellers/',
  },
  {
    title: 'Systematic Roll Triggers',
    excerpt: 'When does rolling a covered call or cash-secured put help, and when does it hurt? Using Colin Bennett\'s Trading Volatility: the small-sample noise in realized volatility, the four volatility regimes and the delta your screen doesn\'t show, skew theta and vanna, and the square-root-of-time calendar test, ending in a three-step roll protocol.',
    series: 'Options Education · Rolling',
    url: '/articles/systematic-roll-triggers/',
  },
  {
    title: 'I Just Need to Get Back to Even',
    excerpt: 'Mike had learned to distrust his research. What he had not learned was to stop keeping score. Fifteen thousand dollars was his normal size; twenty-eight thousand was the number that made his "Recovery" tab disappear. The trade worked, and that was the problem. A story about the break-even effect and mental accounting.',
    series: 'The Mind Against the Market · Part 5',
    url: '/articles/the-mind-against-the-market/article-5/',
  },
  {
    title: 'What Derivative Trading Actually Requires',
    excerpt: 'Why options are a serious discipline, not a shortcut. The history and mathematics behind the instrument, the seven areas a disciplined trader has to master, what SEBI\'s data shows about undisciplined trading, and the careers that pay for this same knowledge.',
    series: 'Options Education',
    url: '/articles/what-derivative-trading-actually-requires/',
  },
  {
    title: 'Wash Away Wash Sale Worries',
    excerpt: 'Guest article by Abhi Vishwas. What IRS Publication 550 and the tax code actually say about wash sales, in plain English: the 61-day window that looks backward too, partial wash sales, IRAs, spouses, RSUs, dividend reinvestment and options, and what really happens to the loss. Educational only, not tax advice.',
    series: 'Guest Article · Tax Education',
    url: '/articles/wash-away-wash-sale-worries/',
  },
  {
    title: 'What Really Changes When You Trade Options',
    excerpt: 'Sell a covered call, watch the stock run, and someone says you "lost the upside." But a stock and a stock-plus-sold-call are different instruments with different terms, payoffs and clocks. What a derivative really is, what changes when you write the call, and four questions to ask before judging the outcome.',
    series: 'Options Education · Covered Calls',
    url: '/articles/what-really-changes-when-you-trade-options/',
  },
  {
    title: 'What\'s Really at Stake When You Sell an Option',
    excerpt: 'Why the strike price isn\'t the capital you\'re actually risking, and what to measure instead. Ten positions on one stock show the strike overstating what\'s at stake in a winning put and understating it in an in-the-money call.',
    series: 'Options Education · Capital at Stake',
    url: '/articles/short-options-capital-at-stake/',
  },
  {
    title: 'PPD Part Two: Putting the Number to Work',
    excerpt: 'Part One explained the idea; Part Two locks the definition so two people computing PPD get the same number. PPD = MIN(Opening/(Tenor+1), Current/(DTE+1)): the +1, the pace line, what a zero means, and the edge cases, with a worked ten-day example.',
    series: 'OTS Ullu · Options Education',
    url: '/articles/ppd-part-two-putting-the-number-to-work/',
  },
  {
    title: 'PPD: A Cleaner Way to Measure What You\'re Actually Collecting Per Day',
    excerpt: 'Theta and daily-decay columns reward you on paper at the exact moment your short option position is at its worst. A practitioner\'s definition of Premium Per Day (PPD): two cases, two formulas, and one figure that stays honest whether the trade is winning or losing.',
    series: 'OTS Ullu · Options Education',
    url: '/articles/ppd-premium-per-day/',
  },
  {
    title: 'AI CapEx 2026: Scale, Structure, and Return Paths',
    excerpt: 'Four hyperscalers have guided to roughly $720-765B in combined 2026 CapEx. A practical map of the build-out for retail investors: the four economic models, quarterly cash-flow impact, interdependence risk across hyperscalers and frontier labs, and the observable signals worth tracking each quarter.',
    series: 'OTS Ullu · Capital Allocation Series',
    url: '/articles/ai-capex-2026/',
  },
  {
    title: 'The Research Confirmed It',
    excerpt: 'Mike swore he would never guess again — he would do the work. Ten sources minimum, a 14-tab workbook, a nine-page thesis. It looked like rigor. It was confirmation bias wearing the costume of discipline — and the harder he worked, the harder it was to see.',
    series: 'The Mind Against the Market · Part 4',
    url: '/articles/the-mind-against-the-market/article-4/',
  },
  {
    title: 'The $100 Billion Out-of-Office Reply',
    excerpt: 'A comedic thriller about the invisible plumbing of the options market. When the machine that guarantees every option in America takes a month off, a responsible trader in Ohio, a naked hedge fund, and a pension full of retirees all discover what novation, margin, and gamma really do — the day they stop.',
    series: 'OTS Ullu · Story',
    url: '/articles/the-100-billion-out-of-office-reply/',
  },
  {
    title: 'The Trader\'s Guide to Option Adjustments',
    excerpt: 'When the underlying splits, pays a surprise dividend, or gets bought out, the OCC quietly rewrites your contract. How every adjustment works — traced to the By-Laws, with every example sourced to its OCC memo — and what it means when you are short the call.',
    series: 'OTS Ullu · Guide',
    url: '/articles/option-adjustments-guide/',
  },
  {
    title: 'I Bought Life360 Near the Top. I Was Ready for the Fall.',
    excerpt: 'A case study in how a sound company, disciplined sizing, and a covered-call process turned a 44% equity drawdown into a net-profitable position. The shares fell 43.9%; the position is up 9.37%.',
    series: 'OTS Ullu · Case Study',
    url: '/articles/life360-covered-call-case-study/',
  },
  {
    title: 'I Knew This Would Happen',
    excerpt: 'Mike stayed out of the bubble — and watched it collapse exactly as he\'d expected. For the first time, his restraint felt less like caution and more like insight, like a real edge. It was the most dangerous thing that happened to him all year, and he had no idea.',
    series: 'The Mind Against the Market · Part 3',
    url: '/articles/the-mind-against-the-market/article-3/',
  },
  {
    title: 'Everyone Was Getting Rich Except Me',
    excerpt: 'Mike had one hand on the Buy button, $10,000 ready, and ninety-one rocket emojis lighting up the company Slack. What stopped him — and what the science of herd mentality says about why FOMO is nearly impossible to resist.',
    series: 'The Mind Against the Market · Part 2',
    url: '/articles/the-mind-against-the-market/article-2/',
  },
  {
    title: 'The Rule I Never Believed: Why Counting Rolls Is the Wrong Way to Manage Short Options',
    excerpt: 'She had rolled the position six times, every roll a winner, and was about to close it for the only reason that should never count: the number six.',
    series: 'OTS Ullu · Strategy',
    url: '/articles/when-to-roll-or-stop/',
  },
  {
    title: 'The Stock Kept Rising After I Sold It',
    excerpt: 'Mike locked in a 69% gain on a semiconductor stock and celebrated. Two years later it had risen another 380%. The science of why our brains sabotage our best investments — and the three-step system to stop it.',
    series: 'The Mind Against the Market · Part 1',
    url: '/articles/the-mind-against-the-market/article-1/',
  },
];

const MEDIUM_ARTICLES = [
  {
    title: 'The Fallacy of Bitcoin as a Solution to Inflation',
    excerpt: 'A critical examination of the popular narrative that Bitcoin is an effective inflation hedge — and why the data tells a different story.',
    url: 'https://samvishwas.medium.com/the-fallacy-of-bitcoin-as-a-solution-to-inflation-384f820190e9',
  },
  {
    title: 'Unraveling the Intricacies of Business Ecosystems: A Deep Dive into the Robo-Advisor Landscape',
    excerpt: 'How robo-advisors reshaped wealth management — a systems-level analysis of the competitive dynamics, moats, and fragility points in the robo-advisor ecosystem.',
    url: 'https://samvishwas.medium.com/unraveling-the-intricacies-of-business-ecosystems-a-deep-dive-into-the-robo-advisor-landscape-23e34e716784',
  },
  {
    title: 'Comparing the Best Layer 1 Blockchain Networks: Bitcoin, Ethereum, Binance, Solana, Cardano, and Polkadot',
    excerpt: 'A structured comparison of the major Layer-1 blockchains across throughput, decentralisation, security, and ecosystem depth — a framework for investors evaluating crypto exposure.',
    url: 'https://samvishwas.medium.com/comparing-the-best-layer-1-blockchain-networks-bitcoin-ethereum-binance-solana-cardano-and-de48ad181ced',
  },
  {
    title: 'Crypto vs. Regulators: Is the Situation Worse Than the UK Red Flag Act of 1865?',
    excerpt: 'Drawing a sharp parallel between crypto regulatory overreach and the Victorian-era law that nearly strangled the automobile industry — history as a lens for today\'s investor risk.',
    url: 'https://samvishwas.medium.com/crypto-vs-the-sec-is-situation-worst-than-the-uk-red-flag-act-of-1865-7c33064edd9a',
  },
  {
    title: 'Crypto Lingo: 30 Terms You Need to Know',
    excerpt: 'The essential vocabulary of crypto — from wallets and gas fees to DeFi and consensus mechanisms. Know the language before you deploy the capital.',
    url: 'https://samvishwas.medium.com/crypto-lingo-30-terms-you-need-to-know-if-you-want-to-sound-like-a-pro-or-just-confuse-your-738200d73da2',
  },
  {
    title: 'How to Frame Your Work in Frameworks: A Guide for Business Managers',
    excerpt: 'Structured thinking is a competitive edge. This guide breaks down how to use strategic frameworks to cut through complexity — a skill as relevant to investors as to managers.',
    url: 'https://samvishwas.medium.com/how-to-frame-your-work-in-frameworks-a-guide-for-business-managers-39dc25ec2de2',
  },
];

/* ── PALETTE + CONFIG ───────────────────────────────────────────── */
const PALETTES = [
  { id: 'teal',     name: 'Teal Ledger',    accent: '#0DC9C9' },
  { id: 'gold',     name: 'Gold',           accent: '#FFD700' },
  { id: 'blue',     name: 'Slate Blue',     accent: '#5B8DD6' },
  { id: 'indigo',   name: 'Ink Indigo',     accent: '#7C7CE0' },
  { id: 'forest',   name: 'Forest Capital', accent: '#4FA86B' },
  { id: 'copper',   name: 'Copper',         accent: '#C58A4E' },
  { id: 'burgundy', name: 'Burgundy',       accent: '#C25A6B' },
  { id: 'graphite', name: 'Graphite',       accent: '#9AA0A8' },
  { id: 'cyan',     name: 'Steel Cyan',     accent: '#48B5C4' },
  { id: 'amber',    name: 'Amber Signal',   accent: '#D49A3A' },
];
const VALID_PALETTE_IDS = PALETTES.map(p => p.id);

function setupConfig() {
  const trigger  = document.getElementById('configTrigger');
  const panel    = document.getElementById('configPanel');
  const scrim    = document.getElementById('configScrim');
  const closeBtn = document.getElementById('configClose');
  const grid     = document.getElementById('paletteGrid');
  const nameEl   = document.getElementById('paletteActiveName');
  if (!trigger || !panel) return;

  const html = document.documentElement;

  /* Build palette swatches (excludes the special Ullu button) */
  const activePalette = VALID_PALETTE_IDS.includes(html.getAttribute('data-palette'))
    ? html.getAttribute('data-palette') : 'gold';

  const swatchPalettes = PALETTES.filter(p => p.id !== 'ots' && p.id !== 'ullu');
  if (grid) {
    grid.innerHTML = swatchPalettes.map(p => `
      <button
        class="palette-swatch"
        data-palette-id="${p.id}"
        style="background:${p.accent}"
        aria-label="${p.name}"
        aria-pressed="${p.id === activePalette ? 'true' : 'false'}"
        title="${p.name}"
      ></button>
    `).join('');
  }
  if (nameEl) {
    const active = PALETTES.find(p => p.id === activePalette);
    nameEl.textContent = active ? active.name : '';
  }

  /* Signature buttons */
  const otsBtn  = document.getElementById('otsPaletteBtn');
  const ulluBtn = document.getElementById('ulluPaletteBtn');
  if (otsBtn)  otsBtn.setAttribute('aria-pressed',  activePalette === 'ots'  ? 'true' : 'false');
  if (ulluBtn) ulluBtn.setAttribute('aria-pressed', activePalette === 'ullu' ? 'true' : 'false');

  function syncThemeButtons() {
    const theme = html.getAttribute('data-theme') || 'dark';
    panel.querySelectorAll('.theme-seg-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', btn.dataset.themeSet === theme ? 'true' : 'false');
    });
  }
  syncThemeButtons();

  /* Open / close */
  function openPanel() {
    panel.hidden = false;
    if (scrim) scrim.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    syncThemeButtons();
    const first = panel.querySelector('button:not([hidden])');
    if (first) first.focus();
  }

  function closePanel() {
    panel.hidden = true;
    if (scrim) scrim.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  }

  trigger.addEventListener('click', () => panel.hidden ? openPanel() : closePanel());
  if (closeBtn) closeBtn.addEventListener('click', closePanel);
  if (scrim)    scrim.addEventListener('click', closePanel);

  document.addEventListener('pointerdown', (e) => {
    if (panel.hidden) return;
    if (panel.contains(e.target) || trigger.contains(e.target)) return;
    closePanel();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) closePanel();
  });

  /* Theme switching */
  panel.addEventListener('click', (e) => {
    const themeBtn = e.target.closest('[data-theme-set]');
    if (themeBtn) {
      const next = themeBtn.dataset.themeSet;
      html.setAttribute('data-theme', next);
      localStorage.setItem('ots-theme', next);
      syncThemeButtons();
      return;
    }

    /* Palette switching — swatches + Ullu button */
    const swatch = e.target.closest('[data-palette-id]');
    if (swatch) {
      const id = swatch.dataset.paletteId;
      html.setAttribute('data-palette', id);
      localStorage.setItem('ots-palette', id);
      /* Update all swatch buttons */
      if (grid) {
        grid.querySelectorAll('[data-palette-id]').forEach(b => {
          b.setAttribute('aria-pressed', b.dataset.paletteId === id ? 'true' : 'false');
        });
      }
      /* Update signature buttons */
      const otsBtn2  = document.getElementById('otsPaletteBtn');
      const ulluBtn2 = document.getElementById('ulluPaletteBtn');
      if (otsBtn2)  otsBtn2.setAttribute('aria-pressed',  id === 'ots'  ? 'true' : 'false');
      if (ulluBtn2) ulluBtn2.setAttribute('aria-pressed', id === 'ullu' ? 'true' : 'false');
      /* Update active name */
      if (nameEl) {
        const active = PALETTES.find(p => p.id === id);
        nameEl.textContent = active ? (id === 'ullu' ? 'Ullu — Signature Scheme' : active.name) : '';
      }
    }
  });

  /* Roving tabindex on palette swatches */
  if (grid) {
    grid.addEventListener('keydown', (e) => {
      const swatches = [...grid.querySelectorAll('.palette-swatch')];
      const idx = swatches.indexOf(document.activeElement);
      if (idx === -1) return;
      let next = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % swatches.length;
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   next = (idx - 1 + swatches.length) % swatches.length;
      if (next !== -1) { e.preventDefault(); swatches[next].focus(); }
    });
  }
}

/* ── AUTO-HIDE NAV ──────────────────────────────────────────────── */
function setupNav() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  let lastY = 0;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;

    if (y > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (y > lastY && y > 80) {
      header.classList.add('hidden');
    } else {
      header.classList.remove('hidden');
    }

    lastY = y;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
}

/* ── INTERSECTION REVEAL ────────────────────────────────────────── */
function setupReveal() {
  const els = document.querySelectorAll('.reveal-up');
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

/* ── ENGINEERING TIMELINE ───────────────────────────────────────── */
function renderTimeline() {
  const container = document.getElementById('engineeringTimeline');
  if (!container) return;

  const html = TIMELINE_DATA.map((item, i) => {
    const isLive = item.live;
    return `
      <div class="timeline-item${isLive ? ' is-live' : ''}">
        <div class="timeline-date">${item.date}</div>
        <div class="timeline-title">${item.title}</div>
        <div class="timeline-desc">${item.desc}</div>
        ${isLive ? `
          <div class="timeline-live-panel">
            <span class="live-dot"></span>
            Now Building
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  container.innerHTML = html;

  const summary = document.getElementById('timelineSummary');
  const latest = TIMELINE_DATA.find(i => i.live) || TIMELINE_DATA[TIMELINE_DATA.length - 1];
  if (summary && latest) {
    summary.innerHTML = `
      <span class="timeline-summary-main">
        <span class="timeline-summary-tag"><span class="live-dot"></span>Latest · ${latest.date}</span>
        <span class="timeline-summary-title">${latest.title}</span>
        <span class="timeline-summary-line">${latest.summary || latest.desc}</span>
      </span>
      <span class="timeline-summary-toggle">
        <span class="when-closed">Show full timeline</span>
        <span class="when-open">Hide timeline</span>
        <span class="timeline-chevron" aria-hidden="true"></span>
      </span>`;
  }
}

/* ── TICKER SHELF ───────────────────────────────────────────────── */
function renderTickers() {
  const list = document.getElementById('tickerList');
  if (!list) return;

  list.innerHTML = TICKER_DATA.map(({ sym, contracts, pct }) => {
    const n = Number(contracts).toLocaleString();
    const share = Number(pct).toFixed(1) + '%';
    return `<a
      class="ticker-chip ticker-chip-link"
      href="https://finance.yahoo.com/quote/${sym}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="${sym}: ${n} contracts, ${share} of all contracts traded. Opens Yahoo Finance"
    >
      <span class="ticker-sym">${sym}</span>
      <span class="ticker-contracts">${n} <span class="ticker-pct">· ${share}</span></span>
    </a>`;
  }).join('');
}


/* ── INDIAN RADAR CAROUSEL ──────────────────────────────────────── */
/* ── FREE LIBRARY ───────────────────────────────────────────────── */
function renderLibrary(data) {
  const FEATURED_PLAYLISTS = ['wealth-academy', 'options-academy', 'knowledge-radar', 'news-radar'];

  /* Featured video — highest views from non-indian-radar playlists */
  const candidates = (data.videos || []).filter(v => v.playlist !== 'indian-radar' && v.playlist !== 'infomercials');
  const top5 = candidates.sort((a, b) => parseInt(b.views) - parseInt(a.views)).slice(0, 5);
  const featured = top5[Math.floor(Math.random() * top5.length)];

  const featWrap = document.getElementById('featuredVideo');
  if (featWrap && featured) {
    featWrap.innerHTML = `
      <div class="featured-video">
        <div class="featured-video-embed">
          <iframe
            src="https://www.youtube.com/embed/${featured.id}?rel=0&modestbranding=1"
            title="${featured.title}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            loading="lazy"
          ></iframe>
        </div>
        <div class="featured-video-meta">
          <span class="featured-video-label">Featured</span>
          <h3 class="featured-video-title">${featured.title}</h3>
          <p class="featured-video-stats">${Number(featured.views).toLocaleString()} views &middot; ${featured.published}</p>
          <a href="https://www.youtube.com/watch?v=${featured.id}" target="_blank" rel="noopener" class="featured-video-link">Watch on YouTube</a>
        </div>
      </div>
    `;
  }

  /* Playlist grid — 4 core playlists */
  const playlistGrid = document.getElementById('playlistGrid');
  if (playlistGrid && data.playlists) {
    const toShow = data.playlists.filter(p => FEATURED_PLAYLISTS.includes(p.id));
    playlistGrid.innerHTML = toShow.map(p => `
      <a href="https://www.youtube.com/playlist?list=${p.ytId}" target="_blank" rel="noopener" class="playlist-card">
        <div class="playlist-card-thumb" style="background-image:url('${p.thumb}')">
          <div class="playlist-card-overlay"></div>
          <span class="playlist-card-badge" style="background:${p.color}">${p.label}</span>
        </div>
        <div class="playlist-card-body">
          <p class="playlist-card-desc">${p.desc}</p>
        </div>
      </a>
    `).join('');
  }

  /* Channel stats bar */
  const statsBar = document.getElementById('channelStatsBar');
  if (statsBar) {
    const ch = data.channel   || {};
    const en = data.engagement || {};
    const fmt = n => Number(n || 0).toLocaleString();
    const updated = ch.updated ? new Date(ch.updated).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'America/Los_Angeles', timeZoneName: 'short' }) : '';

    const stats = [
      { label: 'Subscribers',     value: fmt(ch.subscribers) },
      { label: 'Total Views',     value: fmt(ch.totalViews)  },
      { label: 'Videos',          value: fmt(ch.videoCount)  },
      { label: 'Likes',           value: fmt(en.totalLikes)  },
      { label: 'Comments',        value: fmt(en.totalComments) },
      { label: 'Engagement Rate', value: (en.engagementRate || 0) + '%' },
    ];

    statsBar.innerHTML = `
      <div class="yt-stats-grid">
        ${stats.map(s => `
          <div class="yt-stat">
            <span class="yt-stat-value">${s.value}</span>
            <span class="yt-stat-label">${s.label}</span>
          </div>
        `).join('')}
      </div>
      ${updated ? `<p class="yt-stats-updated">Data refreshed ${updated}</p>` : ''}
    `;
  }
}

/* ── INSIGHT SHELF ──────────────────────────────────────────────── */
function buildCarousel(cards, label, desc) {
  const inner = cards.join('');
  const arrowPrev = `<button class="shelf-carousel-arrow prev" aria-label="Previous" disabled><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2L4 7l5 5"/></svg></button>`;
  const arrowNext = `<button class="shelf-carousel-arrow next" aria-label="Next"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2l5 5-5 5"/></svg></button>`;
  return `
    <div class="shelf-row">
      <div class="shelf-row-label">${label}</div>
      ${desc ? `<p class="shelf-row-desc">${desc}</p>` : ''}
      <div class="shelf-carousel-wrap">
        ${arrowPrev}
        <div class="shelf-carousel-track-outer">
          <div class="shelf-carousel-track">${inner}</div>
        </div>
        ${arrowNext}
      </div>
    </div>
  `;
}

function renderResources() {
  const grid = document.getElementById('resourceGrid');
  if (!grid) return;

  const toolCards = RESOURCE_DATA.filter(r => !r.comingSoon).map(r => {
    const isExternal = r.url && r.url !== '#';
    const attrs = isExternal ? `target="_blank" rel="noopener noreferrer"` : '';
    return `
      <a href="${r.url}" class="resource-card${r.contributor ? ' resource-card-contributed' : ''} reveal-up" ${attrs} aria-label="${r.title}">
        <span class="resource-type-badge badge-${r.type.toLowerCase()}">${r.type}</span>
        <p class="resource-title">${r.title}</p>
        ${r.desc ? `<p class="resource-desc">${r.desc}</p>` : ''}
        <div class="resource-meta">
          <span class="resource-dot"></span>
          ${r.readTime}
        </div>
        ${r.contributor ? `<div class="resource-contributor">Contributed by ${r.contributor}</div>` : ''}
      </a>
    `;
  });

  if (toolCards.length > 0) {
    fetch('data/tools-descriptions.json')
      .then(r => r.json())
      .then(data => {
        const descs = data.descriptions || [];
        const desc = descs.length ? descs[Math.floor(Math.random() * descs.length)] : '';
        grid.insertAdjacentHTML('beforeend', buildCarousel(toolCards, 'Tools', desc));
        const wraps = grid.querySelectorAll('.shelf-carousel-wrap');
        initShelfCarousel(wraps[wraps.length - 1]);
      })
      .catch(() => {
        grid.insertAdjacentHTML('beforeend', buildCarousel(toolCards, 'Tools'));
        const wraps = grid.querySelectorAll('.shelf-carousel-wrap');
        initShelfCarousel(wraps[wraps.length - 1]);
      });
  }
}

/* ── READER FEEDBACK HOOKS (js/feedback.js; inert until configured) ── */
function feedback() {
  return window.OTSFeedback && window.OTSFeedback.enabled ? window.OTSFeedback : null;
}

function feedbackSlotHtml(id, title, label) {
  if (!feedback()) return '';
  const attr = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<div class="fb-slot" data-fb-slot="panel" data-fb-id="${attr(id)}"
               data-fb-title="${attr(title)}" data-fb-url="/#observatory" data-fb-label="${label}"></div>`;
}

/* ── PDF SHELF LOADER ───────────────────────────────────────────── */
const AGI_PDF_ID = 'agi-blueprint';
const WM_PDF_ID  = 'wealth-mgmt-tech-trends';

function renderShelfPdfs(pdfs, baseUrl) {
  let list = [...pdfs];
  const hasAgi = list.some(p => p.id === AGI_PDF_ID);
  const hasWm  = list.some(p => p.id === WM_PDF_ID);
  if (hasAgi && hasWm) {
    const drop = Math.random() < 0.5 ? AGI_PDF_ID : WM_PDF_ID;
    list = list.filter(p => p.id !== drop);
  }
  return list.map(pdf => {
    const url  = baseUrl + encodeURIComponent(pdf.file);
    const tags = (pdf.tags || []).map(t => `<span class="pdf-tag">${t}</span>`).join('');
    const safeTitle = pdf.title.replace(/"/g,'&quot;');
    return `
      <div class="resource-card resource-card-pdf reveal-up"
           role="button" tabindex="0"
           aria-label="${pdf.title}"
           data-pdf-url="${url}"
           data-pdf-title="${safeTitle}">
        <div class="resource-card-pdf-top">
          <span class="resource-type-badge badge-pdf">PDF</span>
          <button type="button" class="pdf-share-btn"
                  data-share-url="${url}"
                  title="Copy a shareable link to this PDF"
                  aria-label="Copy a shareable link to ${safeTitle}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            <span class="pdf-share-label">Copy link</span>
          </button>
          <span class="resource-card-date">${pdf.date}</span>
        </div>
        <p class="resource-title">${pdf.title}</p>
        <p class="resource-desc">${pdf.description}</p>
        <div class="pdf-tags">${tags}</div>
        ${feedbackSlotHtml('deck:' + pdf.id, pdf.title, 'views')}
      </div>
    `;
  });
}

/* ── SHARE / COPY LINK ──────────────────────────────────────────── */
function absolutePdfUrl(u) {
  try { return new URL(u, window.location.href).href; }
  catch (e) { return u; }
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  /* Fallback for non-secure contexts (e.g. plain http) */
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    ok ? resolve() : reject(new Error('copy failed'));
  });
}

function copyShareLink(url, btn) {
  const abs   = absolutePdfUrl(url);
  const label = btn && btn.querySelector('.pdf-share-label');

  function flash(msg) {
    if (!label || btn.dataset.flashing) return;
    btn.dataset.flashing = '1';
    const original = label.textContent;
    label.textContent = msg;
    btn.classList.add('copied');
    setTimeout(() => {
      label.textContent = original;
      btn.classList.remove('copied');
      delete btn.dataset.flashing;
    }, 1800);
  }

  copyTextToClipboard(abs)
    .then(() => flash('Link copied'))
    .catch(() => { window.prompt('Copy this link to share:', abs); });
}

function initShelfCarousel(wrap) {
  const track = wrap.querySelector('.shelf-carousel-track');
  const prev  = wrap.querySelector('.shelf-carousel-arrow.prev');
  const next  = wrap.querySelector('.shelf-carousel-arrow.next');
  const cards = Array.from(track.children);

  function visibleCount() {
    const w = wrap.offsetWidth;
    if (w < 640) return 1;
    if (w < 1024) return 2;
    return 3;
  }

  if (cards.length <= visibleCount()) {
    prev.style.display = 'none';
    next.style.display = 'none';
    return;
  }

  let idx = 0;

  function update() {
    const n = visibleCount();
    const maxIdx = Math.max(0, cards.length - n);
    idx = Math.min(idx, maxIdx);
    const cardWidth = cards[0].offsetWidth + 16;
    track.style.transform = `translateX(-${idx * cardWidth}px)`;
    prev.disabled = idx === 0;
    next.disabled = idx >= maxIdx;
  }

  function bump(btn) {
    if (btn.dataset.bumping) return;
    btn.dataset.bumping = '1';
    btn.classList.add('shelf-arrow-bump');
    btn.addEventListener('animationend', () => {
      btn.classList.remove('shelf-arrow-bump');
      delete btn.dataset.bumping;
    }, { once: true });
  }

  prev.addEventListener('click', e => {
    e.stopPropagation();
    if (idx === 0) { bump(prev); return; }
    idx = Math.max(0, idx - 1);
    update();
  });
  next.addEventListener('click', e => {
    e.stopPropagation();
    const n = visibleCount();
    const maxIdx = Math.max(0, cards.length - n);
    if (idx >= maxIdx) { bump(next); return; }
    idx += 1;
    update();
  });
  window.addEventListener('resize', update);
  update();
}

function openPdfModal(url, title, fbItem) {
  const existing = document.getElementById('pdfModalOverlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'pdfModalOverlay';
  overlay.className = 'pdf-modal-overlay';
  overlay.innerHTML = `
    <div class="pdf-modal" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="pdf-modal-header">
        <span class="pdf-modal-title">${title}</span>
        <button class="pdf-modal-close" aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="2" y1="2" x2="12" y2="12"/><line x1="12" y1="2" x2="2" y2="12"/></svg>
        </button>
      </div>
      <div class="pdf-modal-body">
        <div class="pdf-modal-loading">Loading…</div>
        <canvas class="pdf-page-canvas" id="pdfCanvas"></canvas>
      </div>
      <div class="pdf-modal-footer">
        <div class="pdf-modal-actions">
          <a href="${url}" download class="pdf-modal-download">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 1v7M3.5 5.5l3 3 3-3"/><path d="M1 10h11"/></svg>
            Download
          </a>
          <button type="button" class="pdf-share-btn pdf-modal-copy"
                  data-share-url="${url}"
                  title="Copy a shareable link to this PDF"
                  aria-label="Copy a shareable link to this PDF">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            <span class="pdf-share-label">Copy link</span>
          </button>
          ${feedback() && fbItem ? `<button type="button" class="pdf-share-btn pdf-modal-feedback" title="Rate this deck or leave a comment">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span class="pdf-share-label">Rate &amp; comment</span>
          </button>` : ''}
        </div>
        <div class="pdf-nav" aria-label="Page navigation">
          <button class="pdf-nav-btn" id="pdfFirst" title="First page" disabled>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="2" x2="2" y2="11"/><path d="M11 2L5 6.5l6 4.5"/></svg>
          </button>
          <button class="pdf-nav-btn" id="pdfPrev" title="Previous page" disabled>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2L3 6.5l5 4.5"/></svg>
          </button>
          <span class="pdf-nav-counter" id="pdfCounter">—</span>
          <button class="pdf-nav-btn" id="pdfNext" title="Next page" disabled>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2l5 4.5L5 11"/></svg>
          </button>
          <button class="pdf-nav-btn" id="pdfLast" title="Last page" disabled>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="11" y1="2" x2="11" y2="11"/><path d="M2 2l6 4.5L2 11"/></svg>
          </button>
        </div>
      </div>
    </div>
  `;

  const close = () => overlay.remove();
  overlay.querySelector('.pdf-modal-close').addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  const modalCopyBtn = overlay.querySelector('.pdf-modal-copy');
  if (modalCopyBtn) {
    modalCopyBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      copyShareLink(modalCopyBtn.dataset.shareUrl, modalCopyBtn);
    });
  }

  const modalFeedbackBtn = overlay.querySelector('.pdf-modal-feedback');
  if (modalFeedbackBtn) {
    modalFeedbackBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      feedback().openPanel(fbItem);
    });
  }
  if (feedback() && fbItem) feedback().trackView(fbItem);

  document.body.appendChild(overlay);

  if (!window.pdfjsLib) {
    overlay.querySelector('.pdf-modal-loading').textContent = 'PDF viewer not available. Use the Download button.';
    return;
  }

  pdfjsLib.getDocument({ url }).promise.then(pdf => {
    const loadingEl = overlay.querySelector('.pdf-modal-loading');
    const canvas    = overlay.querySelector('#pdfCanvas');
    const counter   = overlay.querySelector('#pdfCounter');
    const btnFirst  = overlay.querySelector('#pdfFirst');
    const btnPrev   = overlay.querySelector('#pdfPrev');
    const btnNext   = overlay.querySelector('#pdfNext');
    const btnLast   = overlay.querySelector('#pdfLast');
    const total     = pdf.numPages;
    let current     = 1;
    let rendering   = false;

    async function renderPage(n) {
      if (rendering) return;
      rendering = true;
      const page     = await pdf.getPage(n);
      const bodyW    = canvas.parentElement.clientWidth - 24;
      const bodyH    = canvas.parentElement.clientHeight - 24;
      const vp0      = page.getViewport({ scale: 1 });
      const scale    = Math.min(bodyW / vp0.width, bodyH / vp0.height, 2);
      const vp       = page.getViewport({ scale });
      canvas.width   = vp.width;
      canvas.height  = vp.height;
      canvas.style.display = 'block';
      loadingEl.style.display = 'none';
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      rendering = false;
      counter.textContent = `${n} / ${total}`;
      btnFirst.disabled = btnPrev.disabled = n === 1;
      btnNext.disabled  = btnLast.disabled  = n === total;
    }

    function goTo(n) { current = n; renderPage(current); }

    btnFirst.addEventListener('click', e => { e.stopPropagation(); goTo(1); });
    btnPrev.addEventListener ('click', e => { e.stopPropagation(); goTo(Math.max(1, current - 1)); });
    btnNext.addEventListener ('click', e => { e.stopPropagation(); goTo(Math.min(total, current + 1)); });
    btnLast.addEventListener ('click', e => { e.stopPropagation(); goTo(total); });

    document.addEventListener('keydown', function navKeys(e) {
      if (!document.getElementById('pdfModalOverlay')) {
        document.removeEventListener('keydown', navKeys);
        return;
      }
      if (e.key === 'Escape')       { close(); document.removeEventListener('keydown', navKeys); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown')  goTo(Math.min(total, current + 1));
      else if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')    goTo(Math.max(1, current - 1));
      else if (e.key === 'Home')    goTo(1);
      else if (e.key === 'End')     goTo(total);
    });

    counter.textContent = `— / ${total}`;
    renderPage(1);
  }).catch(() => {
    overlay.querySelector('.pdf-modal-loading').textContent = 'Could not load PDF. Use the Download button.';
  });
}

function cardFeedbackItem(card) {
  return feedback() ? feedback().itemFromSlot(card.querySelector('[data-fb-slot]')) : null;
}

function loadShelf() {
  fetch('data/pdfs.json')
    .then(r => r.json())
    .then(data => {
      const grid = document.getElementById('resourceGrid');
      if (!grid) return;
      const pdfCards = renderShelfPdfs(data.pdfs || [], data.baseUrl || '');
      if (pdfCards.length > 0) {
        grid.insertAdjacentHTML('afterbegin', buildCarousel(pdfCards, 'Research &amp; Reference'));
        initShelfCarousel(grid.querySelector('.shelf-carousel-wrap'));
        if (feedback()) feedback().mountBars(grid);
      }

      grid.addEventListener('click', e => {
        const shareBtn = e.target.closest('.pdf-share-btn');
        if (shareBtn) {
          e.preventDefault();
          e.stopPropagation();
          copyShareLink(shareBtn.dataset.shareUrl, shareBtn);
          return;
        }
        const card = e.target.closest('[data-pdf-url]');
        if (card) openPdfModal(card.dataset.pdfUrl, card.dataset.pdfTitle, cardFeedbackItem(card));
      });
      grid.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          const shareBtn = e.target.closest('.pdf-share-btn');
          if (shareBtn) {
            e.preventDefault();
            e.stopPropagation();
            copyShareLink(shareBtn.dataset.shareUrl, shareBtn);
            return;
          }
          const card = e.target.closest('[data-pdf-url]');
          if (card) { e.preventDefault(); openPdfModal(card.dataset.pdfUrl, card.dataset.pdfTitle, cardFeedbackItem(card)); }
        }
      });

      requestAnimationFrame(() => setupReveal());
    })
    .catch(() => {});
}

function showResourceNotice(el) {
  if (el.dataset.active) return;
  el.dataset.active = 'true';
  const meta = el.querySelector('.resource-meta');
  const original = meta.innerHTML;
  meta.innerHTML = '<span style="color:var(--accent)">We are building this. Thank you for your interest.</span>';
  setTimeout(() => {
    meta.innerHTML = original;
    delete el.dataset.active;
  }, 3000);
}

/* ── ANALYTICAL DISPATCHES ──────────────────────────────────────── */
const DISPATCH_HOME_LIMIT = 3;

function shareBtnHtml(url) {
  return `
    <button type="button" class="pdf-share-btn article-share-btn"
            data-share-url="${url}"
            title="Copy a shareable link to this article"
            aria-label="Copy a shareable link to this article">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
      <span class="pdf-share-label">Copy link</span>
    </button>
  `;
}

function dispatchCardHtml(d, reveal = true) {
  return `
    <article class="dispatch-card dispatch-card-live${reveal ? ' reveal-up' : ''}">
      <div class="dispatch-left">
        ${d.series ? `<span class="dispatch-source-badge">${d.series}</span>` : ''}
        <h3 class="dispatch-title"><a href="${d.url}" class="dispatch-title-link">${d.title}</a></h3>
        <p class="dispatch-excerpt">${d.excerpt}</p>
      </div>
      <div class="dispatch-right">
        <a href="${d.url}" class="dispatch-read-link">Read →</a>
        ${shareBtnHtml(d.url)}
      </div>
    </article>
  `;
}

function renderDispatches() {
  const feed = document.getElementById('dispatchFeed');
  if (!feed) return;

  const mediumPick = MEDIUM_ARTICLES[Math.floor(Math.random() * MEDIUM_ARTICLES.length)];

  const mediumCard = `
    <article class="dispatch-card dispatch-card-live reveal-up">
      <div class="dispatch-left">
        <span class="dispatch-source-badge">Medium · Sam Vishwas</span>
        <h3 class="dispatch-title"><a href="${mediumPick.url}" target="_blank" rel="noopener noreferrer" class="dispatch-title-link">${mediumPick.title}</a></h3>
        <p class="dispatch-excerpt">${mediumPick.excerpt}</p>
      </div>
      <div class="dispatch-right">
        <a href="${mediumPick.url}" target="_blank" rel="noopener noreferrer" class="dispatch-read-link">Read →</a>
      </div>
    </article>
  `;

  const liveCards = DISPATCH_DATA.filter(d => d.url).slice(0, DISPATCH_HOME_LIMIT).map(dispatchCardHtml).join('');

  const viewAllCard = `
    <article class="dispatch-card dispatch-view-all reveal-up">
      <a href="/articles/" class="dispatch-view-all-link">View all articles →</a>
    </article>
  `;

  feed.innerHTML = liveCards + mediumCard + viewAllCard;
}

function renderArticlesHub() {
  const feed = document.getElementById('articlesHub');
  if (!feed) return;
  feed.innerHTML = DISPATCH_DATA.filter(d => d.url).map(d => dispatchCardHtml(d, false)).join('');
}

function renderSeriesHub() {
  const feed = document.getElementById('seriesHub');
  if (!feed) return;
  const items = DISPATCH_DATA.filter(d => d.url && d.series && d.series.indexOf('The Mind Against the Market') === 0);
  items.sort((a, b) => {
    const pa = parseInt((a.series.match(/Part (\d+)/) || [])[1] || '0', 10);
    const pb = parseInt((b.series.match(/Part (\d+)/) || [])[1] || '0', 10);
    return pa - pb;
  });
  // Prepend published parts before the static "coming soon" cards already in the page.
  feed.insertAdjacentHTML('afterbegin', items.map(d => dispatchCardHtml(d, false)).join(''));
}

/* ── FOUNDER QUOTE STRIP ────────────────────────────────────────── */
function renderFounderQuote() {
  const el = document.getElementById('founderQuote');
  if (!el) return;
  const quote = FOUNDER_QUOTES[Math.floor(Math.random() * FOUNDER_QUOTES.length)];
  el.querySelector('.fq-text').textContent = '“' + quote + '”';
}

/* ── FOOTER YEAR ────────────────────────────────────────────────── */
function setFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
}

/* ── TRADING CALENDAR HEATMAP ───────────────────────────────────── */
// One square per day from first trade to today, in week columns (Mon–Sun rows).
// Splits into stacked bands when all weeks won't fit at a readable size,
// so it never needs sideways scrolling.
const CAL_MIN_CELL = 9;    // px, smallest square before a band split
const CAL_GAP      = 3;
const CAL_WD_COL   = 30;   // px, weekday label column
const CAL_DAY_MS   = 86400000;
let calData = null;
let calAnimated = false;

function calIso(t) { return new Date(t).toISOString().slice(0, 10); }

function renderCalendar() {
  const wrap = document.getElementById('calGrid');
  if (!wrap || !calData) return;
  const c = calData;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const start = Date.parse(c.start + 'T00:00:00Z');
  const end   = Date.parse(c.end   + 'T00:00:00Z');
  const holidays = new Set(c.holidays || []);
  const traded   = new Set(c.tradedDates || Object.keys(c.traded || {}));
  // Monday on or before the first day
  const mon0 = start - ((new Date(start).getUTCDay() + 6) % 7) * CAL_DAY_MS;
  const weeks = Math.floor((end - mon0) / CAL_DAY_MS / 7) + 1;

  const width   = wrap.clientWidth || 1000;
  const perBand = Math.max(8, Math.floor((width - CAL_WD_COL) / (CAL_MIN_CELL + CAL_GAP)));
  const bands   = Math.ceil(weeks / perBand);
  const cols    = Math.ceil(weeks / bands);     // even out band widths

  const WD = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];
  const fmt = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  let html = '';

  for (let b = 0; b < bands; b++) {
    const w0 = b * cols, w1 = Math.min(weeks, w0 + cols);
    let cells = '';
    // month labels: first column of each month in the band; a partial month at the
    // band start gives way when the next month begins within 3 columns
    const labels = [];
    let lastMonth = -1;
    for (let w = w0; w < w1; w++) {
      const wkStart = Math.max(mon0 + w * 7 * CAL_DAY_MS, start);
      const d = new Date(wkStart), m = d.getUTCMonth();
      if (m === lastMonth) continue;
      lastMonth = m;
      const prev = labels[labels.length - 1];
      let withYear = m === 0 || w === 0;
      if (prev && w - w0 + 2 - prev.col < 3) {
        if (labels.length !== 1) continue;
        labels.pop();
        withYear = withYear || prev.withYear;   // keep the year when the start label gives way
      }
      const text = d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })
        + (withYear ? ' ’' + String(d.getUTCFullYear()).slice(2) : '');
      labels.push({ col: w - w0 + 2, text, withYear });
    }
    labels.forEach(l => { cells += `<span class="cal-month" style="grid-row:1;grid-column:${l.col} / span 3">${l.text}</span>`; });
    WD.forEach((d, r) => { if (d) cells += `<span class="cal-wd" style="grid-row:${r + 2};grid-column:1">${d}</span>`; });

    for (let w = w0; w < w1; w++) {
      for (let r = 0; r < 7; r++) {
        const t = mon0 + (w * 7 + r) * CAL_DAY_MS;
        const pos = `grid-row:${r + 2};grid-column:${w - w0 + 2};--i:${w}`;
        if (t < start || t > end) { cells += `<span class="cal-cell cal-blank" style="${pos}"></span>`; continue; }
        const iso = calIso(t);
        let cls, tip;
        if (traded.has(iso)) {
          cls = 'cal-traded';
          tip = `${fmt(t)} · Traded`;
        } else if (r >= 5) {
          cls = 'cal-weekend'; tip = `${fmt(t)} · Weekend`;
        } else if (holidays.has(iso)) {
          cls = 'cal-holiday'; tip = `${fmt(t)} · Market holiday`;
        } else {
          cls = 'cal-open'; tip = `${fmt(t)} · Market open, no trade`;
        }
        cells += `<span class="cal-cell ${cls}" style="${pos}" data-tip="${tip}"></span>`;
      }
    }
    html += `<div class="cal-band" style="grid-template-columns:${CAL_WD_COL - 6}px repeat(${cols}, minmax(0, 1fr))" aria-hidden="true">${cells}</div>`;
  }

  wrap.innerHTML = html;
  if (calAnimated || reduce) wrap.classList.add('is-live');
}

function calCountUp() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  ['calDays', 'calSessions', 'calTraded', 'calPct'].forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    const target = Number(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';
    if (reduce) { el.textContent = target.toLocaleString() + suffix; return; }
    const delay = i * 350, dur = 1300;
    el.textContent = '0' + suffix;
    const t0 = performance.now() + delay;
    const step = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

function setupCalendar(c) {
  const shelf = document.getElementById('calShelf');
  const wrap  = document.getElementById('calGrid');
  if (!shelf || !wrap || !c) return;
  calData = c;

  const pct = c.marketSessions ? Math.round(c.tradedDays / c.marketSessions * 100) : 0;
  const vals = { calDays: c.calendarDays, calSessions: c.marketSessions, calTraded: c.tradedDays, calPct: pct };
  Object.entries(vals).forEach(([id, v]) => {
    const el = document.getElementById(id);
    if (el) { el.dataset.target = v; el.textContent = Number(v).toLocaleString() + (el.dataset.suffix || ''); }
  });
  const fmt = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  wrap.setAttribute('aria-label', `Trading calendar from ${fmt(c.start)} to ${fmt(c.end)}: ${c.calendarDays} calendar days, ${c.marketSessions} NYSE market sessions, ${c.tradedDays} days traded (${pct}% of sessions).`);
  const note = document.getElementById('calNote');
  if (note) note.textContent = `Every square is one day, from the first live trade on ${fmt(c.start)} to ${fmt(c.end)}. Market sessions follow the official NYSE calendar. A day counts as traded when at least one contract was sold to open or bought to close.`;

  renderCalendar();

  // Sweep + count-up once, when the grid scrolls into view
  if (!calAnimated) {
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      calAnimated = true;
      calCountUp();
      requestAnimationFrame(() => wrap.classList.add('is-live'));
    }, { threshold: 0.3 });
    io.observe(wrap);
  }

  // Re-band when the grid's width changes, including when its hidden tab opens (0 → real width)
  let lastW = wrap.clientWidth, timer;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const w = wrap.clientWidth;
      if (w && w !== lastW) { lastW = w; renderCalendar(); }
    }, 100);
  }).observe(wrap);

  // Tooltip (pointer + tap)
  const tip = document.getElementById('calTip');
  const show = e => {
    const cell = e.target.closest('.cal-cell[data-tip]');
    if (!cell || !tip) { if (tip) tip.hidden = true; return; }
    const sr = shelf.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    tip.textContent = cell.dataset.tip;
    tip.hidden = false;
    const half = tip.offsetWidth / 2;
    const x = Math.min(Math.max(cr.left + cr.width / 2 - sr.left, half + 4), sr.width - half - 4);
    tip.style.left = x + 'px';
    tip.style.top  = (cr.top - sr.top) + 'px';
  };
  wrap.addEventListener('pointerover', show);
  wrap.addEventListener('pointerdown', show);
  wrap.addEventListener('pointerleave', () => { if (tip) tip.hidden = true; });
}

/* ── WHERE TIME VALUE EARNS (DTE bands) ─────────────────────────── */
const DTE_ERA_WHY = {
  early: 'Started close to expiry, then began drifting further out.',
  long:  'Tried long-dated options. They tied up capital in slow decay.',
  now:   'Applied the lesson: most contracts back in the ideal zone.',
};
/* Name each period by what we did, not by when. */
const DTE_ERA_NAME = { early: 'Short-dated', long: 'Long-dated', now: 'Short-dated again' };

/* "How far out we sell": one bar per month, eras shaded behind. */
function renderDteEras(phases) {
  const shelf = document.getElementById('dteShelf');
  const chart = document.getElementById('dteTimeline');
  const notes = document.getElementById('dtePhases');
  if (!shelf || !chart || !Array.isArray(phases) || !phases.length || !phases[0].months) return;

  const months = phases.flatMap(p => p.months.map(m => ({ ...m, era: p.key })));
  const monTxt = (ym, withYear) => new Date(ym + '-01T00:00:00Z')
    .toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC', ...(withYear ? { year: '2-digit' } : {}) });
  const inMonths = d => d < 45 ? `about ${Math.round(d / 7)} weeks` : `about ${Math.round(d / 30)} months`;

  // Era labels row (each spans its months), then the bars, then month labels.
  let col = 1, eraRow = '';
  phases.forEach(p => {
    const n = p.months.length;
    eraRow += `<span class="dte-tl-era dte-tl-era--${p.key}" style="grid-column:${col} / span ${n}">${DTE_ERA_NAME[p.key] || p.label}</span>`;
    col += n;
  });
  // 100% stacked: ideal (<=40d) at the bottom, borderline (41-90d), beyond (>90d) on top.
  const bars = months.map((m, i) => {
    const label = `${monTxt(m.month, true)}: ${m.pctIdeal}% ideal, ${m.pctRamp}% borderline, ${m.pctBeyond}% beyond 90 days`;
    return `<div class="dte-tl-col dte-tl-col--${m.era}" style="grid-column:${i + 1}" title="${label}" aria-label="${label}">
      <span class="dte-tl-val">${m.pctIdeal}%</span>
      <div class="dte-tl-stack">
        <div class="dte-tl-seg dte-tl-seg--beyond" style="height:${m.pctBeyond}%"></div>
        <div class="dte-tl-seg dte-tl-seg--ramp" style="height:${m.pctRamp}%"></div>
        <div class="dte-tl-seg dte-tl-seg--ideal" style="height:${m.pctIdeal}%"></div>
      </div></div>`;
  }).join('');
  // Every third month (plus the last); the year appears whenever it changes.
  let lastYear = '';
  const labels = months.map((m, i) => {
    const show = i % 3 === 0 || (i === months.length - 1 && i % 3 === 2);
    let txt = '';
    if (show) {
      const yr = m.month.slice(0, 4);
      txt = monTxt(m.month, yr !== lastYear);
      lastYear = yr;
    }
    return `<span class="dte-tl-mon" style="grid-column:${i + 1}">${txt}</span>`;
  }).join('');
  chart.style.setProperty('--n', months.length);
  chart.innerHTML = `<div class="dte-tl-grid">${eraRow}${bars}${labels}</div>
    <div class="dte-tl-legend" aria-hidden="true">
      <span><i class="dte-tl-key dte-tl-seg--ideal"></i>Ideal: 40 days or less (FIRE · MANAGE · HARVEST)</span>
      <span><i class="dte-tl-key dte-tl-seg--ramp"></i>Borderline: 41–90 days (RAMP)</span>
      <span><i class="dte-tl-key dte-tl-seg--beyond"></i>Beyond 90 days</span>
    </div>`;

  const mon = ym => monTxt(ym, true);
  if (notes) notes.innerHTML = phases.map(p => `
    <div class="dte-era-note dte-era-note--${p.key}">
      <span class="dte-era-name">${DTE_ERA_NAME[p.key] || p.label} · ${mon(p.from)} – ${p.key === 'now' ? 'today' : mon(p.to)}</span>
      <span class="dte-era-avg">${p.pctIdeal}% of contracts opened in the ideal zone · ${p.avgDte} days on average</span>
      <span class="dte-era-why">${DTE_ERA_WHY[p.key] || ''}</span>
    </div>`).join('');

  const now = phases.find(p => p.key === 'now'), long = phases.find(p => p.key === 'long');
  const lead = document.getElementById('dteEraLead');
  if (lead && now && long) {
    const low = Math.min(...long.months.map(m => m.pctIdeal));
    const share = n => n >= 75 ? 'About 4 in 5' : n >= 60 ? 'About 2 in 3' : n >= 45 ? 'About half' : `${n}%`;
    lead.innerHTML = `We now sell options <b>${inMonths(now.avgDte)}</b> out. For most of the past year we sold them <b>${inMonths(long.avgDte)}</b> out, but long-dated options earned too little per day, so we came back. The system and the people building it keep improving from real trades: <b>${share(now.pctIdeal).toLowerCase()}</b> contracts now open in the ideal zone (40 days or less to expiry), up from as low as <b>${low}%</b> in the long-dated period.`;
  }
  shelf.hidden = false;
}
/* Same thresholds as the MVP1 DTE Map (>=28% earning, <10.5% low). */
const dteTier = y => y == null ? 'none' : y >= 28 ? 'earn' : y >= 10.5 ? 'mid' : 'low';
const DTE_TIER_LABEL = { earn: 'Earning', mid: 'Moderate', low: 'Low yield', none: 'No positions' };

function renderDteBands(db) {
  const shelf = document.getElementById('dteBandShelf');
  if (!shelf || !db || !Array.isArray(db.bands) || !db.bands.length) return;
  const bands = db.bands;
  const sum = (keys, f) => bands.filter(b => keys.includes(b.key)).reduce((a, b) => a + (b[f] || 0), 0);
  const r0 = x => Math.round(x);
  const pctTxt = y => y == null ? '—' : (y >= 100 ? r0(y) : y.toFixed(1)) + '%';

  const shortCap = sum(['fire', 'manage', 'harvest'], 'capitalPct');
  const shortTpd = sum(['fire', 'manage', 'harvest'], 'tpdPct');
  const leapCap  = sum(['leap1', 'leap2', 'leap3'], 'capitalPct');
  const leapTpd  = sum(['leap1', 'leap2', 'leap3'], 'tpdPct');
  const lead = document.getElementById('dteBandLead');
  if (lead) lead.innerHTML = `Options with <b>40 days or less</b> to expiry hold <b>${r0(shortCap)}%</b> of the Stake and earn <b>${r0(shortTpd)}%</b> of the daily time value. Options more than a year out hold <b>${r0(leapCap)}%</b> and earn <b>${r0(leapTpd)}%</b>.`;

  const seg = (b, f) => {
    const w = b[f] || 0;
    if (w <= 0) return '';
    return `<span class="dte-seg dte-seg--${dteTier(b.yieldPct)}" style="width:${w}%" title="${b.name} (${b.range}): ${w}%">${w >= 7 ? r0(w) + '%' : ''}</span>`;
  };
  const flow = document.getElementById('dteFlow');
  if (flow) flow.innerHTML = `
    <div class="dte-flow-row"><span class="dte-flow-lbl">Share of Stake</span><div class="dte-flow-bar">${bands.map(b => seg(b, 'capitalPct')).join('')}</div></div>
    <div class="dte-flow-row"><span class="dte-flow-lbl">Share of daily time value</span><div class="dte-flow-bar">${bands.map(b => seg(b, 'tpdPct')).join('')}</div></div>`;

  const grid = document.getElementById('dteBands');
  if (grid) grid.innerHTML = bands.map(b => {
    const t = dteTier(b.yieldPct);
    return `
    <div class="dte-band dte-band--${t}">
      <div class="dte-band-head"><span class="dte-band-name">${b.name}</span><span class="dte-band-range">${b.range}</span></div>
      <span class="dte-band-yield">${pctTxt(b.yieldPct)}<small> yield</small></span>
      <span class="dte-band-sub">${b.capitalPct}% of Stake · ${b.tpdPct}% of time value</span>
      <span class="dte-band-tag">${DTE_TIER_LABEL[t]}</span>
    </div>`;
  }).join('');

  const note = document.getElementById('dteBandNote');
  if (note && db.asOf) {
    const d = new Date(db.asOf + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    note.textContent = `Open short options grouped by days left to expiry, measured ${d}. Yield is annualized time-decay yield: each group's daily time value on its Stake, compounded for a year${db.totalYieldPct != null ? ` (${pctTxt(db.totalYieldPct)} across all groups)` : ''}. It is a projection from today's positions, not a realized return, and it does not account for assignments or losses. Stake (formerly Capital at Stake) has a new definition since Dec 31, 2026: for a put, the lower of the strike and the stock price; for a covered call, the higher of the two. These yields are therefore not directly comparable with earlier ones.`;
  }
  shelf.hidden = false;
}

/* ── STATS FROM JSON ────────────────────────────────────────────── */
function applyStats(s) {
  // PRIVACY: stats.json is public. It carries system numbers, days and
  // percentages, plus total trades and contracts (the owner's choice); never
  // dollar amounts or account counts.
  setupCalendar(s.calendar);

  const a = s.activity || {};
  const v = s.surveillance || {};
  const set = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.textContent = val; };
  const num = x => Number(x).toLocaleString();
  const fmtDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const kilo = x => Math.round(x / 1000).toLocaleString() + 'K';

  /* stat bar */
  set('statTradingDays', a.tradingDays);
  set('statUnderlyings', a.underlyings);
  set('statSymbols',     v.symbolsMonitored);
  set('statRefresh',     v.refreshMinutes != null ? v.refreshMinutes + ' min' : null);

  /* strategy split (percentages only) */
  if (a.ccPct != null) {
    [['.split-bar-cc', a.ccPct], ['.split-bar-csp', a.cspPct]].forEach(([sel, pct]) => {
      const bar = document.querySelector(sel);
      if (!bar) return;
      bar.style.width = pct + '%';
      bar.closest('.split-item').querySelector('.split-pct').textContent = pct + '%';
    });
  }

  /* velocity callout */
  document.querySelectorAll('.vbTradingDays').forEach(el => { el.textContent = a.tradingDays; });
  document.querySelectorAll('.vbRefresh').forEach(el => { el.textContent = v.refreshMinutes; });
  set('vbUnderlyings',   a.underlyings);
  set('vbDataPoints',    v.dataPointsPerCycle != null ? num(Math.round(v.dataPointsPerCycle / 1000) * 1000) : null);
  set('velTrades',       a.trades != null ? num(a.trades) : null);
  set('velContracts',    a.contracts != null ? num(a.contracts) : null);
  set('velTradingDays',  a.tradingDays);
  set('velSymbols',      v.symbolsMonitored);
  set('velOptionFields', v.optionFields);

  renderDteBands(s.dteBands);
  renderDteEras(s.dtePhases);

  /* refreshed-at timestamp */
  const refreshedEl = document.getElementById('statsRefreshedAt');
  if (refreshedEl && s.meta && s.meta.generatedAt) {
    // Older files carried UTC without a zone suffix; without 'Z' the browser reads it as local time.
    const raw = String(s.meta.generatedAt);
    const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(raw) ? raw : raw + 'Z');
    refreshedEl.textContent = d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'America/Los_Angeles', timeZoneName: 'short' });
  }

  /* tickers: contracts and share of all contracts; hidden symbols drop out */
  if (Array.isArray(a.topUnderlyings) && a.topUnderlyings.length && typeof a.topUnderlyings[0] === 'object') {
    TICKER_DATA.length = 0;
    a.topUnderlyings.filter(x => !HIDDEN_TICKERS.includes(x.sym)).slice(0, TOP_TICKER_COUNT)
      .forEach(x => TICKER_DATA.push(x));
    renderTickers();
  }

  /* surveillance: measured from the latest monitoring cycle */
  set('survRowsPerCycle', v.rowsPerCycle != null ? num(v.rowsPerCycle) : null);
  set('survDataPoints',   v.dataPointsPerCycle != null ? kilo(v.dataPointsPerCycle) : null);
  set('survSymbols',      v.symbolsMonitored);
  set('survFields',       v.optionFields != null ? `${v.optionFields} · ${v.stockFields}` : null);
  set('survRefresh',      v.refreshMinutes != null ? v.refreshMinutes + ' min' : null);
  set('survDataStreams',  v.dataStreams);
  if (v.cycleDate) set('survMeasured', `Measured from the most recent full monitoring cycle (${fmtDate(v.cycleDate)}). Rows left over from symbols no longer held are not counted.`);
}

function loadStats() {
  fetch('data/stats.json')
    .then(r => r.json())
    .then(applyStats)
    .catch(() => {});
}

/* ── PODCAST RSS ────────────────────────────────────────────────── */
const PODCAST_RSS    = 'https://anchor.fm/s/113326c98/podcast/rss';
const RSS2JSON_API   = 'https://api.rss2json.com/v1/api.json?rss_url=';

function parsePodcastFeed(items) {
  const now    = Date.now();
  const DAY_MS = 86400000;

  return items.map(item => {
    const pub   = item.pubDate ? new Date(item.pubDate) : null;
    const age   = pub ? now - pub.getTime() : Infinity;
    return {
      title:    item.title    || 'Untitled',
      guid:     item.guid || item.link || item.enclosure?.link || item.title || '',
      pub,
      duration: item.enclosure?.duration || item.duration || '',
      audioUrl: item.enclosure?.link || '',
      thumb:    item.enclosure?.image || '',
      isNew:    age < 7 * DAY_MS,
    };
  });
}

// Map raw RSS XML onto the rss2json item shape parsePodcastFeed expects.
function xmlToFeedItems(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.querySelector('parsererror')) throw new Error('feed parse error');
  const ITUNES = 'http://www.itunes.com/dtds/podcast-1.0.dtd';
  const txt = (node, tag) => node.getElementsByTagName(tag)[0]?.textContent.trim() || '';
  return Array.from(doc.getElementsByTagName('item')).map(item => {
    const enc = item.getElementsByTagName('enclosure')[0];
    const img = item.getElementsByTagNameNS(ITUNES, 'image')[0];
    const dur = item.getElementsByTagNameNS(ITUNES, 'duration')[0]?.textContent.trim() || '';
    return {
      title:   txt(item, 'title'),
      guid:    txt(item, 'guid'),
      link:    txt(item, 'link'),
      pubDate: txt(item, 'pubDate'),
      enclosure: {
        link:     enc ? enc.getAttribute('url') : '',
        image:    img ? img.getAttribute('href') : '',
        // itunes:duration is "hh:mm:ss", "mm:ss" or plain seconds
        duration: dur.includes(':') ? String(dur.split(':').reduce((t, p) => t * 60 + (parseInt(p, 10) || 0), 0)) : dur,
      },
    };
  });
}

function fmtDuration(raw) {
  if (!raw) return '';
  const secs = parseInt(raw, 10);
  if (isNaN(secs)) return '';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s < 10 ? '0' + s : s}s`;
}

function renderPodcastEpisodes(episodes) {
  const el = document.getElementById('podcastEpisodes');
  if (!el) return;

  if (!episodes.length) {
    el.innerHTML = '<div class="podcast-episodes-loading">No episodes yet.</div>';
    return;
  }

  let activeAudio = null;
  let activeBtn   = null;

  function fmtSecs(s) {
    if (!isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return m + ':' + String(sec).padStart(2, '0');
  }

  function resetBtn(btn) {
    btn.querySelector('.play-icon').style.display  = '';
    btn.querySelector('.pause-icon').style.display = 'none';
    const wrap = btn.closest('.podcast-thumb-wrap');
    const tp = wrap && wrap.querySelector('.podcast-thumb-progress');
    if (tp) tp.classList.remove('is-active');
  }

  function wirePodcastPlayers() {
    el.querySelectorAll('.podcast-episode-play').forEach(btn => {
      const wrap    = btn.closest('.podcast-thumb-wrap');
      const audio   = wrap.querySelector('.podcast-audio');
      const tp      = wrap.querySelector('.podcast-thumb-progress');
      const fill    = tp && tp.querySelector('.podcast-progress-fill');
      const pthumb  = tp && tp.querySelector('.podcast-progress-thumb');
      const bar     = tp && tp.querySelector('.podcast-progress-bar');
      const elapsed = tp && tp.querySelector('.podcast-elapsed');
      const remain  = tp && tp.querySelector('.podcast-remaining');

      function setPlaying() {
        btn.querySelector('.play-icon').style.display  = 'none';
        btn.querySelector('.pause-icon').style.display = '';
        if (tp) tp.classList.add('is-active');
      }
      function setPaused() {
        btn.querySelector('.play-icon').style.display  = '';
        btn.querySelector('.pause-icon').style.display = 'none';
      }

      audio.addEventListener('timeupdate', () => {
        if (!audio.duration) return;
        const pct = audio.currentTime / audio.duration * 100;
        if (fill)   fill.style.width  = pct + '%';
        if (pthumb) pthumb.style.left = pct + '%';
        if (bar)    bar.setAttribute('aria-valuenow', Math.round(pct));
        if (elapsed) elapsed.textContent = fmtSecs(audio.currentTime);
        if (remain)  remain.textContent  = fmtSecs(audio.duration - audio.currentTime) + ' left';
      });

      audio.addEventListener('ended', () => { resetBtn(btn); });

      // A "play" counts once someone has actually listened for 30 seconds.
      const fbItem = feedback() && feedback().itemFromSlot(btn.closest('.podcast-card').querySelector('[data-fb-slot]'));
      if (fbItem) {
        const countPlay = () => {
          let heard = 0;
          for (let r = 0; r < audio.played.length; r++) heard += audio.played.end(r) - audio.played.start(r);
          if (heard >= 30) {
            feedback().trackView(fbItem);
            audio.removeEventListener('timeupdate', countPlay);
          }
        };
        audio.addEventListener('timeupdate', countPlay);
      }

      if (bar) {
        function scrub(e) {
          if (!audio.duration) return;
          const rect = bar.getBoundingClientRect();
          const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          audio.currentTime = pct * audio.duration;
        }
        let dragging = false;
        bar.addEventListener('mousedown', e => { dragging = true; scrub(e); });
        document.addEventListener('mousemove', e => { if (dragging) scrub(e); });
        document.addEventListener('mouseup',   () => { dragging = false; });
        bar.addEventListener('touchstart', e => scrub(e.touches[0]), { passive: true });
        bar.addEventListener('touchmove',  e => scrub(e.touches[0]), { passive: true });
        bar.addEventListener('keydown', e => {
          if (!audio.duration) return;
          if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
          if (e.key === 'ArrowLeft')  audio.currentTime = Math.max(0, audio.currentTime - 10);
        });
      }

      btn.addEventListener('click', () => {
        if (activeAudio && activeAudio !== audio) {
          activeAudio.pause();
          resetBtn(activeBtn);
        }
        if (activeAudio === audio && !audio.paused) {
          audio.pause();
          setPaused();
        } else {
          audio.play();
          setPlaying();
          activeAudio = audio;
          activeBtn   = btn;
        }
      });
    });
  }

  const cards = episodes.map((ep, i) => {
    const dateStr = ep.pub
      ? ep.pub.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : '';
    const badge = ep.isNew
      ? '<span class="resource-type-badge badge-podcast badge-podcast--new">New</span>'
      : i === 0
        ? '<span class="resource-type-badge badge-podcast">Latest</span>'
        : '<span class="resource-type-badge badge-podcast">Episode</span>';
    const thumbHtml = ep.thumb
      ? `<img class="podcast-card-thumb" src="${ep.thumb}" alt="" loading="lazy">`
      : `<div class="podcast-card-thumb podcast-card-thumb--fallback"></div>`;
    const thumbWrap = ep.audioUrl
      ? `<div class="podcast-thumb-wrap">
           ${thumbHtml}
           <button class="podcast-episode-play" data-audio="${ep.audioUrl}" aria-label="Play ${ep.title}">
             <svg class="play-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 3.5l13 6.5-13 6.5V3.5z"/></svg>
             <svg class="pause-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" style="display:none"><path d="M5 4h4v12H5V4zm6 0h4v12h-4V4z"/></svg>
           </button>
           <audio class="podcast-audio" preload="none" src="${ep.audioUrl}"></audio>
           <div class="podcast-thumb-progress">
             <div class="podcast-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
               <div class="podcast-progress-fill"></div>
               <div class="podcast-progress-thumb"></div>
             </div>
             <div class="podcast-progress-times">
               <span class="podcast-elapsed">0:00</span>
               <span class="podcast-remaining"></span>
             </div>
           </div>
         </div>`
      : `<div class="podcast-thumb-wrap">${thumbHtml}</div>`;
    return `
      <div class="resource-card podcast-card">
        ${thumbWrap}
        <div class="podcast-card-body">
          <div class="resource-card-pdf-top">${badge}<span class="podcast-duration">${fmtDuration(ep.duration)}</span><span class="resource-card-date">${dateStr}</span></div>
          <p class="resource-title">${ep.title}</p>
          ${ep.guid ? feedbackSlotHtml('podcast:' + ep.guid.replace(/[\s<>"]+/g, '-').slice(0, 300), ep.title, 'plays') : ''}
        </div>
      </div>
    `;
  });

  el.innerHTML = buildCarousel(cards, 'Episodes');
  initShelfCarousel(el.querySelector('.shelf-carousel-wrap'));
  wirePodcastPlayers();
  if (feedback()) feedback().mountBars(el);
}

function loadPodcast() {
  const el = document.getElementById('podcastEpisodes');
  if (!el) return;

  // Anchor serves the feed with CORS (*), so read it directly. rss2json now sits
  // behind a Cloudflare challenge (403), so it is only a fallback.
  fetch(PODCAST_RSS)
    .then(r => { if (!r.ok) throw new Error('feed ' + r.status); return r.text(); })
    .then(xmlToFeedItems)
    .catch(() => fetch(RSS2JSON_API + encodeURIComponent(PODCAST_RSS))
      .then(r => r.json())
      .then(data => {
        if (data.status !== 'ok') throw new Error('feed error');
        return data.items || [];
      }))
    .then(items => renderPodcastEpisodes(parsePodcastFeed(items)))
    .catch(() => {
      el.innerHTML = '<div class="podcast-episodes-loading">Could not load episodes. <a href="' + PODCAST_RSS + '" target="_blank" rel="noopener" style="color:var(--accent)">Open RSS feed</a></div>';
    });
}

function loadLibrary() {
  fetch('data/videos.json')
    .then(r => r.json())
    .then(renderLibrary)
    .catch(() => {});
}

/* ── INIT ───────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  setupHero();
  setupConfig();
  setupNav();
  setupReveal();
  renderTimeline();
  renderTickers();
  loadLibrary();
  loadPodcast();
  renderResources();
  loadShelf();
  renderDispatches();
  renderArticlesHub();
  renderSeriesHub();
  renderFounderQuote();
  setFooterYear();
  loadStats();

  document.body.addEventListener('click', e => {
    const shareBtn = e.target.closest('.article-share-btn');
    if (!shareBtn) return;
    e.preventDefault();
    copyShareLink(shareBtn.dataset.shareUrl, shareBtn);
  });

  // Re-run reveal after dynamic content is injected
  requestAnimationFrame(() => setupReveal());
});
