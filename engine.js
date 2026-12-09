/* ScamLens engine — the rule set and the scorer, with no DOM.
 * Loaded by index.html (the UI) and by tests.html (the test harness).
 * Everything runs in the browser; nothing here touches the network. */
(function (global) {
  "use strict";

  const RULES = [
    { id:"payment", w:24, icon:"💸", title:"It asks for money",
      re:/\b(gift\s?cards?|wire\s?transfer|western\s?union|moneygram|bitcoin|btc|usdt|crypto|zelle|venmo|cash\s?app|paypal|bank\s?transfer|send\s+(the\s+)?money|transfer\s+fee|customs\s+fee|clearance\s+fee|processing\s+fee|small\s+fee|deposit)\b/gi,
      why:"Scams most often end with a payment you cannot reverse.",
      tip:"No bank, courier, tax office or employer asks for gift cards, crypto or a wire transfer. Real fees are paid on an official site you type yourself." },

    { id:"codes", w:28, icon:"🔑", title:"It wants a code or password",
      re:/\b(password|passcode|one[- ]?time\s?(code|password|pin)|otp|verification\s?code|security\s?code|2fa\s?code|pin\s?number|social\s?security|ssn|card\s?number|cvv|login\s?details|credential)\b/gi,
      why:"A code is the last lock on your account. Anyone who has it is you.",
      tip:"Never share a code — not with ‘support’, not with a ‘bank officer’, not with a family member who says they are in trouble." },

    { id:"urgency", w:14, icon:"⏱️", title:"It rushes you",
      re:/\b(urgent(ly)?|immediately|within\s+\d+\s*(hours?|minutes?|hrs?)|final\s+(notice|warning)|last\s+chance|act\s+now|expires?\s+(today|tonight|in\s+\d+)|account\s+will\s+be\s+(suspended|closed|locked|deactivated)|right\s+away)\b/gi,
      why:"Pressure is used to stop you from checking.",
      tip:"Slow down on purpose. A real deadline survives ten minutes of verification." },

    { id:"threat", w:15, icon:"⚠️", title:"It threatens you",
      re:/\b(legal\s+action|police|arrest|court|lawsuit|fine|penalt(y|ies)|suspend(ed|ing)?|terminate|blocked|deleted\s+account|debt\s+collector|warrant)\b/gi,
      why:"Fear makes people act before they think.",
      tip:"Agencies do not negotiate by text message. Look up the organisation's official number and call it yourself." },

    { id:"prize", w:18, icon:"🎁", title:"You 'won' something",
      re:/\b(you('ve|\s+have)?\s+won|congratulations[!,]?|you\s+are\s+(a\s+)?(winner|selected)|lottery|sweepstake|prize|claim\s+your|unclaimed|reward\s+of|gift\s+card\s+worth)\b/gi,
      why:"Unexpected prizes are bait for a fee or a form.",
      tip:"You cannot win a lottery you never entered. Legitimate prizes never require an upfront payment." },

    { id:"impersonation", w:12, icon:"🏦", title:"It plays a familiar brand",
      re:/\b(your\s+bank|hsbc|chase|barclays|wells\s?fargo|citi|santander|paypal|amazon|apple|microsoft|netflix|dhl|fedex|ups|usps|royal\s?mail|irs|hmrc|social\s?security\s+administration|police\s+department)\b/gi,
      why:"Recognisable names lower your guard.",
      tip:"Open the company's own app or type its address — never use a link that arrives in a message." },

    { id:"channel", w:11, icon:"📱", title:"It moves you to another app",
      re:/\b(whats\s?app|telegram|signal|wechat|dm\s+me|text\s+me\s+at|message\s+me\s+on|add\s+me\s+on|contact\s+me\s+on)\b/gi,
      why:"Moving the conversation off-platform makes it harder to check and easier to disappear.",
      tip:"Keep first contact inside the platform you already trust." },

    { id:"secrecy", w:13, icon:"🤫", title:"It asks you to keep quiet",
      re:/\b(do\s+not\s+tell|don'?t\s+tell|keep\s+(this\s+)?(confidential|secret|between\s+us)|don'?t\s+contact|do\s+not\s+discuss|private\s+and\s+confidential)\b/gi,
      why:"Secrecy stops the one thing that defeats a scam: a second opinion.",
      tip:"Tell someone you trust before you do anything. That is the whole defence." },

    { id:"job", w:12, icon:"🧑‍💼", title:"Easy money for no work",
      re:/\b(work\s+from\s+home|earn\s+(up\s+to\s+)?\$?\d+\s*(per|a|each)?\s*(day|week|hour)|easy\s+money|no\s+experience\s+(needed|required)|part[- ]?time\s+(job|work)\s+offer|hiring\s+immediately)\b/gi,
      why:"Job scams monetise hope and then ask for ‘training’ or ‘equipment’ fees.",
      tip:"A real employer never asks you to pay to start, and never pays you in crypto." },

    { id:"reply", w:9, icon:"↩️", title:"It wants you to reply or confirm",
      re:/\b(reply\s+(stop|yes|y|confirm)|confirm\s+your\s+(details|identity|account|information)|verify\s+your\s+(account|identity|details)|click\s+(here|below|this\s+link))\b/gi,
      why:"A reply confirms a live person and keeps the conversation going.",
      tip:"Delete without replying. Replying can also confirm your number is active." },

    { id:"shouting", w:6, icon:"🔊", title:"It shouts",
      re:/\b[A-Z]{7,}\b|!{3,}|\${3,}/g,
      why:"Panic formatting is a pressure tactic, not a brand style.",
      tip:"Compare it with a genuine message from the same sender — the tone will not match." }
  ];

  const SHORTENERS = /^(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|rebrand\.ly|cutt\.ly|shorturl\.at|rb\.gy)$/i;
  const RISKY_TLDS = /\.(top|xyz|click|link|zip|mov|country|loan|work|support|rest|buzz|icu|cyou|sbs|cfd)$/i;
  const BRANDS = ["paypal","amazon","apple","microsoft","bank","netflix","dhl","fedex","ups","usps","irs","hmrc","coinbase","binance","whatsapp","meta","google","outlook"];

  function findUrls(text) {
    const re = /\b((?:https?:\/\/|www\.)[^\s<>"')]+)/gi;
    return [...text.matchAll(re)].map(m => m[0].replace(/[.,;!?]+$/, ""));
  }

  function analyzeUrl(raw) {
    let host = "";
    try { host = new URL(raw.startsWith("http") ? raw : "http://" + raw).hostname.replace(/^www\./, ""); }
    catch { return null; }
    const findings = [];
    if (SHORTENERS.test(host)) findings.push({ label: "shortened link", detail: `${host} hides where it really goes` });
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) findings.push({ label: "raw IP address", detail: "real services use names, not numbers" });
    if (host.startsWith("xn--") || /xn--/.test(host)) findings.push({ label: "look-alike characters", detail: "punycode can imitate a real domain" });
    if (RISKY_TLDS.test(host)) findings.push({ label: "high-risk domain", detail: `.${host.split(".").pop()} is cheap and disposable` });
    const brand = BRANDS.find(b => host.includes(b));
    if (brand && !host.endsWith(brand + ".com")) findings.push({ label: "brand in a foreign domain", detail: `${brand} does not live on ${host}` });
    if ((host.match(/-/g) || []).length >= 2) findings.push({ label: "stacked hyphens", detail: "typical of throwaway phishing hosts" });
    if (host.length > 32) findings.push({ label: "very long host", detail: "long random hosts are built to look official at a glance" });
    return { host, findings };
  }

  function run(text) {
    const hits = [];
    for (const r of RULES) {
      const m = text.match(r.re);
      if (m && m.length) hits.push(Object.assign({}, r, { count: m.length, quote: m.slice(0, 2).join(" / ").slice(0, 120) }));
    }

    const urls = findUrls(text).map(analyzeUrl).filter(Boolean);
    const urlFindings = urls.flatMap(u => u.findings.map(f => Object.assign({}, f, { host: u.host })));
    if (urlFindings.length) {
      hits.push({ id: "link", w: Math.min(26, 12 + urlFindings.length * 4), icon: "🔗", title: "The link does not go where it claims",
        why: "A link can display one thing and open another.",
        tip: "Type the organisation's address yourself, or open its app. Do not tap the link.",
        quote: urlFindings.map(f => `${f.host} → ${f.label} (${f.detail})`).slice(0, 3).join(" · ") });
    } else if (urls.length === 0 && /\b(click|link|tap)\b/i.test(text)) {
      hits.push({ id: "linkless", w: 6, icon: "🔗", title: "It tells you to click something that is missing",
        why: "Broken or stripped links are often used to test who replies.",
        tip: "Ignore it and check the sender through a channel you already trust.", quote: "“click” with no visible address" });
    }

    hits.sort((a, b) => b.w - a.w);

    let score = 0;
    for (const h of hits) score += h.w * (h.count > 1 ? 1.15 : 1);
    score = Math.max(0, Math.min(100, Math.round(score)));

    const intents = [];
    const has = (id) => hits.some(h => h.id === id);
    if (has("payment")) intents.push("get money out of you");
    if (has("codes")) intents.push("take over an account");
    if (has("prize")) intents.push("make you chase a reward");
    if (has("link") || has("linkless")) intents.push("get you onto a fake page");
    if (has("job")) intents.push("sell you a fake opportunity");
    if (!intents.length && score >= 30) intents.push("keep you in a rushed conversation");
    if (!intents.length) intents.push("nothing obvious — but that is not proof of safety");

    return { score, hits, intents, urls, urlFindings };
  }

  function level(score) {
    if (score >= 75) return { cls: "lv-high", label: "CRITICAL", verdict: "This has the shape of a scam.", sub: "Several high-weight signals appear together — the combination scams rely on." };
    if (score >= 50) return { cls: "lv-high", label: "HIGH RISK", verdict: "Treat this as a scam until proven otherwise.", sub: "Multiple pressure and extraction patterns are present." };
    if (score >= 25) return { cls: "lv-med", label: "SUSPICIOUS", verdict: "Slow down and verify before you respond.", sub: "Some patterns are present, but context decides." };
    return { cls: "lv-low", label: "LOW SIGNAL", verdict: "Nothing obvious jumped out.", sub: "Absence of patterns is not proof of safety. Trust your discomfort." };
  }

  global.ScamLens = { run, level, RULES, findUrls, analyzeUrl };
})(window);
