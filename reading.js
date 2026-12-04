/* AMY · The free reading.
   After someone sees their birth sky, they get a short personal reading,
   then three ways to go deeper (each with a price and a Book button),
   or they can simply keep talking with AMY.
   Prices and wording for the three offers live in OFFERS below. */
(function () {
  "use strict";

  const OFFERS = [
    { id: "reading", kind: "session", type: "Reader", tag: "Most chosen", title: "Your full soul reading", price: "$45", length: "30 minutes, by video or phone",
      text: "One of our readers goes deep into your sky, your numbers and your soul type, and answers the questions you bring.",
      button: "Book my reading" },
    { id: "pastor", kind: "session", type: "Pastor", tag: "Spiritual care", title: "A private session with our pastor", price: "$60", length: "45 minutes, by video or phone",
      text: "Prayer, counsel and a blessing for whatever you are carrying. Spiritual care, not therapy, medical or legal advice.",
      button: "Book with the pastor" },
    { id: "candle", kind: "candle", tag: "Candle work", title: "A candle for your intention", price: "from $25", length: "Prepared and dressed for you, with a seven-day ritual",
      text: "Choose the candle that matches what you are calling in: love, work and money, protection, peace at home, or clarity.",
      button: "Choose my candle" },
  ];

  const css = `
  #reading { position: fixed; inset: 0; z-index: 60; overflow-y: auto; background: radial-gradient(ellipse at 50% 0%, rgba(44,20,33,.82), rgba(16,8,13,.97) 65%); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); color: var(--ink, #f3e6d0); }
  body.in-reading #portal { visibility: hidden; }
  #reading[hidden] { display: none; }
  #reading .rd-wrap { max-width: 980px; margin: 0 auto; padding: 28px 20px 60px; }
  #reading .rd-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 26px; }
  #reading .rd-mark { font: 400 26px/1 var(--display, serif); letter-spacing: .28em; }
  #reading .rd-mark span { font-size: 11px; letter-spacing: .3em; color: var(--gold, #d6a85c); margin-left: 14px; }
  #reading .rd-link { background: none; border: 0; color: var(--mist, #cbb9a6); text-decoration: underline; font: inherit; cursor: pointer; }
  #reading .rd-eyebrow { font: 400 12px/1 var(--display, serif); letter-spacing: .3em; text-transform: uppercase; color: var(--gold, #d6a85c); }
  #reading h1 { font: 400 clamp(30px, 5vw, 46px)/1.1 var(--display, serif); margin: 12px 0 8px; }
  #reading .rd-sub { color: var(--mist, #cbb9a6); margin: 0 0 26px; }
  #reading .rd-tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }
  #reading .rd-tile { border: 1px solid rgba(214,168,92,.35); border-radius: 16px; padding: 14px 16px; background: rgba(30,14,22,.6); }
  #reading .rd-tile span { display: block; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--mist, #cbb9a6); }
  #reading .rd-tile b { display: block; font: 400 22px/1.2 var(--display, serif); margin: 6px 0 2px; color: #f6ead6; }
  #reading .rd-tile i { font-style: normal; font-size: 13px; color: var(--mist, #cbb9a6); }
  #reading .rd-amy { display: flex; gap: 16px; align-items: flex-start; border: 1px solid rgba(214,168,92,.5); border-radius: 20px; padding: 20px 22px; background: rgba(34,16,26,.78); margin-bottom: 34px; }
  #reading .rd-amy img { width: 54px; height: 54px; border-radius: 50%; object-fit: cover; flex: none; border: 1px solid var(--gold, #d6a85c); }
  #reading .rd-amy h2 { font: 400 22px/1.2 var(--display, serif); margin: 0 0 8px; color: var(--gold, #d6a85c); }
  #reading .rd-amy p { margin: 0 0 10px; line-height: 1.6; font-size: 17px; }
  #reading .rd-amy .rd-wait { color: var(--mist, #cbb9a6); font-style: italic; }
  #reading .rd-offers h3 { font: 400 26px/1.2 var(--display, serif); margin: 8px 0 6px; }
  #reading .rd-offers > p { color: var(--mist, #cbb9a6); margin: 0 0 18px; }
  #reading .rd-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  #reading .rd-card { position: relative; display: flex; flex-direction: column; border: 1px solid rgba(214,168,92,.35); border-radius: 18px; padding: 18px; background: rgba(30,14,22,.72); }
  #reading .rd-card.best { border-color: var(--gold, #d6a85c); box-shadow: 0 0 0 1px rgba(214,168,92,.35), 0 12px 40px rgba(214,168,92,.12); }
  #reading .rd-card .tag { font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: var(--gold, #d6a85c); }
  #reading .rd-card h4 { font: 400 21px/1.25 var(--display, serif); margin: 8px 0 4px; }
  #reading .rd-card .price { font: 400 26px/1 var(--display, serif); margin: 6px 0 2px; color: #f6ead6; }
  #reading .rd-card .len { font-size: 13px; color: var(--mist, #cbb9a6); margin-bottom: 10px; }
  #reading .rd-card p { font-size: 15px; line-height: 1.5; margin: 0 0 16px; flex: 1; }
  #reading .rd-btn { display: block; width: 100%; padding: 13px 16px; border-radius: 99px; border: 1px solid var(--gold, #d6a85c); background: transparent; color: var(--gold, #d6a85c); font: 400 16px/1 var(--display, serif); letter-spacing: .04em; cursor: pointer; }
  #reading .rd-card.best .rd-btn, #reading .rd-btn.solid { background: var(--gold, #d6a85c); color: #1b0d14; }
  #reading .rd-free { text-align: center; margin-top: 26px; }
  #reading .rd-free .rd-btn { display: inline-block; width: auto; padding: 13px 28px; }
  #reading .rd-fine { text-align: center; font-size: 13px; color: var(--mist, #cbb9a6); margin-top: 18px; }
  #reading .rd-book { margin-top: 12px; display: grid; gap: 10px; }
  #reading .rd-book input, #reading .rd-book textarea { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(214,168,92,.35); background: rgba(16,8,13,.7); color: inherit; font: inherit; }
  #reading .rd-book .ok { color: #cfe8c8; } #reading .rd-book .err { color: #f2b8b0; font-size: 14px; }
  #reading .rd-traits { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 22px; }
  #reading .rd-trait { border: 1px solid var(--gold, #d6a85c); color: #f6e7c8; border-radius: 99px; padding: 6px 14px; font-size: 14px; background: rgba(214,168,92,.08); }
  #reading .rd-sec { margin: 34px 0 0; }
  #reading .rd-sec h3 { font: 400 26px/1.2 var(--display, serif); margin: 8px 0 6px; }
  #reading .rd-sec > p { color: var(--mist, #cbb9a6); margin: 0 0 16px; }
  #reading .rd-ints { display: flex; flex-wrap: wrap; gap: 10px; }
  #reading .rd-int { border: 1px solid rgba(214,168,92,.55); background: rgba(30,14,22,.7); color: #f3e6d0; border-radius: 99px; padding: 11px 18px; font: 400 16px/1 var(--display, serif); cursor: pointer; }
  #reading .rd-int:hover, #reading .rd-int.on { background: var(--gold, #d6a85c); color: #1b0d14; }
  #reading .rd-own { display: flex; gap: 8px; margin-top: 12px; max-width: 560px; }
  #reading .rd-own input { flex: 1; padding: 11px 14px; border-radius: 99px; border: 1px solid rgba(214,168,92,.35); background: rgba(16,8,13,.7); color: inherit; font: inherit; }
  #reading .rd-own .rd-btn { width: auto; padding: 11px 18px; }
  #reading .rd-blue { margin: 22px 0 6px; }
  #reading .rd-bprow { display: flex; gap: 12px; overflow-x: auto; padding: 4px 2px 10px; scroll-snap-type: x mandatory; }
  #reading .rd-bp { flex: 0 0 210px; scroll-snap-align: start; padding: 14px; border-radius: 14px; background: rgba(214,168,92,.07); border: 1px solid rgba(214,168,92,.22); }
  #reading .rd-bph { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
  #reading .rd-bph b { font-size: 1.15rem; font-weight: 400; color: #f3e6cf; }
  #reading .rd-bph span, #reading .rd-bps { font-size: .78rem; letter-spacing: .08em; color: #e8c27a; }
  #reading .rd-bps { margin: 2px 0 10px; }
  #reading .rd-bpl { font-size: .86rem; line-height: 1.45; margin: 4px 0; opacity: .9; }
  #reading .rd-bpl i { display: block; font-style: normal; font-size: .68rem; letter-spacing: .16em; text-transform: uppercase; color: #b9a07a; }
  #reading .rd-bpshift { margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(214,168,92,.2); font-size: .88rem; line-height: 1.4; color: #f3e6cf; }
  #reading .rd-bpshift span { color: #e8c27a; }
  #reading .rd-bpnote { font-size: .8rem; opacity: .65; margin: 4px 0 0; }
  #reading .rd-dhead { margin: 16px 0 6px; color: #e8c27a; }
  #reading .rd-days { list-style: none; padding: 0; margin: 0 0 8px; display: grid; gap: 8px; }
  #reading .rd-days li { padding: 10px 14px; border-radius: 12px; background: rgba(214,168,92,.08); border: 1px solid rgba(214,168,92,.18); line-height: 1.5; }
  #reading .rd-days li b { color: #e8c27a; margin-right: 6px; }
  #reading .rd-crisis { margin: 12px 0; padding: 14px 16px; border-radius: 12px; background: rgba(140,40,40,.25); border: 1px solid rgba(230,120,120,.45); line-height: 1.55; }
  #reading .rd-answer { margin-top: 18px; }
  #reading .rd-next { display: grid; grid-template-columns: 1.2fr 1fr; gap: 14px; align-items: stretch; margin-top: 18px; }
  #reading .rd-more { background: none; border: 0; color: var(--mist, #cbb9a6); text-decoration: underline; cursor: pointer; font: inherit; margin-top: 14px; }
  #reading .rd-all[hidden] { display: none; }
  #reading .rd-all { margin-top: 16px; }
  @media (max-width: 760px) { #reading .rd-tiles { grid-template-columns: repeat(2, 1fr); } #reading .rd-cards, #reading .rd-next { grid-template-columns: 1fr; } #reading .rd-amy { padding: 16px; flex-direction: column; gap: 10px; } #reading .rd-amy img { width: 44px; height: 44px; } #reading .rd-mark span { display: none; } }
  `;

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (n) => { try { return AMYLib.Numbers.meaningOf(n); } catch (e) { return null; } };
  const label = (n) => { try { return AMYLib.Numbers.numberLabel(n); } catch (e) { return String(n); } };

  // Vedic (Jyotisha) karmic arc of each graha: its drive, its familiar shadow, and the attitude shift it invites.
  const KARMA = {
    Sun: { v: "Surya", light: "purpose, vitality, authentic self-expression", shadow: "pride, ego, needing recognition", shift: ["Self-glorification", "selfless leadership"] },
    Moon: { v: "Chandra", light: "emotional safety, intuition, nurturing", shadow: "reactivity, insecurity, over-dependence", shift: ["Emotional reactivity", "calm self-soothing"] },
    Mars: { v: "Mangala", light: "courage, decisive action, protection", shadow: "impatience, anger, impulsive conflict", shift: ["Destructive friction", "strategic courage"] },
    Mercury: { v: "Budha", light: "discernment, curiosity, clear dialogue", shadow: "overthinking, nervous chatter, criticism", shift: ["Mental noise", "grounded discernment"] },
    Jupiter: { v: "Guru", light: "wisdom, meaning, generous expansion", shadow: "dogmatism, over-indulgence, hollow optimism", shift: ["Rigid preaching", "tolerant wisdom"] },
    Venus: { v: "Shukra", light: "harmony, beauty, devotion, connection", shadow: "attachment, people-pleasing, vanity", shift: ["Clinging attachment", "unconditional grace"] },
    Saturn: { v: "Shani", light: "discipline, endurance, sacred boundaries", shadow: "fear, heaviness, self-doubt, rigidity", shift: ["Heavy resistance", "patient mastery"] },
    Rahu: { v: "North Node", light: "uncharted growth, the soul's hunger for the future", shadow: "obsession, restlessness, illusion", shift: ["Compulsive chasing", "conscious exploration"] },
    Ketu: { v: "South Node", light: "past mastery, detachment, spiritual release", shadow: "withdrawal, apathy, old ruts", shift: ["Avoidance", "living that old wisdom every day"] },
  };
  const ZOD = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  const RASHI = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena"];
  // Sidereal (Lahiri) signs for the karmic blueprint, and the mean lunar nodes, which classical Jyotisha uses.
  function vedicGrahas(r) {
    try {
      const when = new Date(r.instant), aya = AMYLib.Sky.lahiriAyanamsa(when);
      const sid = (lon) => { const x = (((lon - aya) % 360) + 360) % 360; const i = Math.floor(x / 30); return { sign: ZOD[i], rashi: RASHI[i] }; };
      const out = {};
      for (const p of r.planets || []) { const i = ZOD.indexOf(p.sign); if (i >= 0) out[p.planet] = sid(i * 30 + p.degree); }
      const T = (when.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
      const node = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000;
      out.Rahu = sid(node); out.Ketu = sid(node + 180);
      return out;
    } catch (e) { return {}; }
  }

  function facts(r) {
    const lp = r.numbers && r.numbers.lifePath;
    const m = lp != null ? num(lp) : null;
    const p = (typeof S !== "undefined" && S.p) || {};
    let su = null, py = null, pyText = "", todayMoon = "";
    try { if (p.fullName) su = AMYLib.Sky.soulUrge(p.fullName); } catch (e) { su = null; }
    try { if (p.birthDate) { py = AMYLib.Sky.personalYear(p.birthDate, new Date().getFullYear()); pyText = (AMYLib.Daily.PERSONAL_YEAR || {})[py] || ""; } } catch (e) { py = null; }
    try { const tm = AMYLib.Sky.moonPhase(new Date()); todayMoon = /moon$/i.test(tm.name) ? tm.name : tm.name + " Moon"; } catch (e) { todayMoon = ""; }
    const sm = su != null ? num(su) : null;
    return {
      city: (p.birthPlace && p.birthPlace.name) || "",
      soulUrge: su != null ? label(su) : null, suTitle: sm ? sm.title : "", suGift: sm ? sm.gift : "", suShadow: sm ? sm.shadow : "",
      personalYear: py != null ? label(py) : null, pyText, todayMoon, grahas: vedicGrahas(r),
      name: (typeof S !== "undefined" && S.p && S.p.firstName) || "",
      sun: r.sun.tropical, vedicSun: r.sun.sidereal,
      moon: r.timeKnown ? r.moon.rashi : null, nakshatra: r.timeKnown ? r.moon.nakshatra : null,
      rising: r.rising ? r.rising.sign : null,
      weekday: r.weekday, phase: /moon$/i.test(r.moonPhase.name) ? r.moonPhase.name : r.moonPhase.name + " Moon",
      lifePath: lp != null ? label(lp) : null, lpTitle: m ? m.title : "", lpGift: m ? m.gift : "", lpShadow: m ? m.shadow : "",
      westernMoon: r.moon.tropical || null, phaseName: r.moonPhase.name, illum: Math.round(r.moonPhase.illumination * 100),
      birthday: r.numbers && r.numbers.birthday != null ? label(r.numbers.birthday) : null, awakening: r.numbers && r.numbers.awakeningAges && r.numbers.awakeningAges[0],
      planets: (r.planets || []).filter((p) => !["Sun", "Moon"].includes(p.planet)).map((p) => `${p.planet} in ${p.sign}${house(r, p.sign) ? ` (${ord(house(r, p.sign))} house)` : ""}`).join(", "),
      sunHouse: house(r, r.sun.tropical), retro: (r.retrogrades || []).join(", "), hour: r.planetaryHour ? r.planetaryHour.ruler : null, dayRuler: r.weekdayRuler,
    };
  }

  const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  const house = (r, sign) => (!r.rising ? null : ((SIGNS.indexOf(sign) - SIGNS.indexOf(r.rising.sign) + 12) % 12) + 1);
  const ord = (n) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
  const factLine = (f) => [
    `Western Sun ${f.sun}${f.sunHouse ? ` in the ${ord(f.sunHouse)} house` : ""}`, `Vedic Sun ${f.vedicSun}`,
    f.westernMoon ? `Western Moon ${f.westernMoon}` : null, f.moon ? `Vedic Moon ${f.moon} in the nakshatra ${f.nakshatra}` : null,
    `born under a ${f.phaseName} (${f.illum}% lit)`, f.rising ? `${f.rising} rising` : "birth time unknown, so no rising sign",
    f.planets ? `planets: ${f.planets}` : null, f.retro ? `retrograde: ${f.retro}` : null,
    `born on a ${f.weekday}, the ${f.dayRuler}'s day${f.hour ? `, in the hour of ${f.hour}` : ""}`,
    f.lifePath ? `numerology Life Path ${f.lifePath}, ${f.lpTitle} (gift: ${f.lpGift}; shadow: ${f.lpShadow})` : null,
    f.soulUrge ? `numerology Soul Urge ${f.soulUrge}, ${f.suTitle} (gift: ${f.suGift}; shadow: ${f.suShadow})` : null,
    f.personalYear ? `this year is their numerology Personal Year ${f.personalYear}, ${f.pyText}` : null,
    f.todayMoon ? `tonight's real Moon is a ${f.todayMoon}` : null,
    karmaLine(f),
    f.city ? `born in ${f.city}` : null,
    f.birthday ? `birthday number ${f.birthday}` : null, f.awakening ? `awakening age ${f.awakening}` : null, f.name ? `name ${f.name}` : null,
  ].filter(Boolean).join("; ");

  const BLUEPRINT = ["Sun", "Moon", "Saturn", "Rahu", "Ketu"];
  function karmaLine(f) {
    const g = f.grahas || {};
    const parts = BLUEPRINT.filter((k) => g[k]).map((k) => { const K = KARMA[k]; return `${k} (${K.v}) in sidereal ${g[k].sign} (${g[k].rashi}): drive ${K.light}; shadow ${K.shadow}; attitude shift from ${K.shift[0].toLowerCase()} to ${K.shift[1]}`; });
    return parts.length ? `Vedic karmic blueprint (Jyotisha, Lahiri sidereal, mean nodes): ${parts.join(" | ")}` : null;
  }

  const INTENTIONS = [
    { id: "love", area: "love", label: "Love and relationships", offer: "candle", candle: "Love and Renewal" },
    { id: "money", area: "money", label: "Work and money", offer: "reading" },
    { id: "peace", area: "peace", label: "Healing and peace", offer: "pastor" },
    { id: "purpose", area: "purpose", label: "Purpose and direction", offer: "reading" },
    { id: "protection", area: "protection", label: "Protection", offer: "candle", candle: "Saint Michael" },
    { id: "family", area: "family", label: "Family and home", offer: "pastor" },
    { id: "exploring", area: "purpose", label: "I'm just exploring", offer: "reading" },
  ];

  const DISTRESS = /\b(kill(ing)? (myself|me)|suicid|end (it all|my life|things)|want(ed)? to die|don'?t want to (live|be here|wake up)|self[- ]?harm|hurt(ing)? myself|cut(ting)? myself|no reason to live|can'?t go on|better off without me|hopeless|worthless|overdose)/i;
  function distress(text) {
    try { if (AMYLib.screen(String(text || "")).length) return true; } catch (e) { /* ignore */ }
    return DISTRESS.test(String(text || ""));
  }

  function parsePortrait(text) {
    const raw = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
    const clean = (l) => String(l || "").replace(/^[#*\s"]+|[*"]+$/g, "").trim();
    const title = clean(raw[0]);
    const traits = clean(raw[1]).split(/\s*[·•|,]\s*/).filter(Boolean).slice(0, 4);
    const body = raw.slice(2).join("\n\n");
    return { title, traits, body };
  }

  async function streamAMY(msg, onText) {
    const sample = await window.claude.use("sample");
    const out = await sample([{ role: "user", content: msg }], { modelTier: "default", onText: (u) => onText && onText(u && u.text) });
    return String((out && out.text) || "").trim();
  }

  function fallback(f) {
    return {
      title: "A soul that came here to grow",
      reading: `You arrived on a ${f.weekday} under a ${f.phase}, with the Sun in ${f.sun}${f.moon ? " and the Moon in " + f.moon : ""}${f.rising ? ", " + f.rising + " rising" : ""}. In astrology that is a blend of what you shine, what you need, and how you meet the world.\n\n` +
        (f.lifePath ? `Numerology calls your Life Path ${f.lifePath} ${f.lpTitle}: a gift for ${f.lpGift}, and a lesson around ${f.lpShadow}. ` : "") +
        `Read together, they describe someone who feels more than they show.\n\nThere is much more in your chart than a first look can hold.`,
    };
  }

  function bookingForm(offer, f, intent) {
    const box = document.createElement("form");
    box.className = "rd-book";
    box.innerHTML = `<input name="name" placeholder="Your name" autocomplete="name">
      <input name="contact" placeholder="Email or phone, so we can confirm" autocomplete="email" required>
      <input name="times" placeholder="Good days and times for you (optional)">
      <textarea name="note" rows="2" placeholder="Anything you'd like them to know (optional)"></textarea>
      <button class="rd-btn solid" type="submit">Request this ${offer.id === "pastor" ? "session" : "reading"}</button>
      <div class="err" role="status"></div>`;
    box.onsubmit = async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(box));
      if (!String(fd.contact || "").trim()) { box.querySelector(".err").textContent = "Add an email or phone number so we can confirm your time."; return; }
      fd.type = offer.type; fd.offer = offer.title; fd.price = offer.price; if (intent) fd.intention = intent.text || intent.label;
      fd.sky = `${f.sun} Sun${f.moon ? ", " + f.moon + " Moon" : ""}${f.rising ? ", " + f.rising + " rising" : ""}${f.lifePath ? ", Life Path " + f.lifePath : ""}`;
      box.querySelector("button").disabled = true;
      let err = null;
      try { err = typeof submitRequest === "function" ? await submitRequest(offer.kind, fd) : "Booking is not available here yet."; } catch (x) { err = "Your request couldn't be sent just now. Please try again in a moment."; }
      if (err) { box.querySelector(".err").textContent = err; box.querySelector("button").disabled = false; return; }
      box.innerHTML = `<p class="ok">Thank you. Your request is in, and we'll write to you to confirm a time and payment. Nothing is charged until you confirm.</p>`;
    };
    return box;
  }

  function blueprintHtml(f) {
    const g = f.grahas || {};
    const cards = BLUEPRINT.filter((k) => g[k]).map((k) => { const K = KARMA[k]; return `<div class="rd-bp"><div class="rd-bph"><b>${esc(k)}</b><span>${esc(K.v)}</span></div><div class="rd-bps">in ${esc(g[k].sign)} · ${esc(g[k].rashi)}</div>
      <div class="rd-bpl"><i>Light</i>${esc(K.light)}</div><div class="rd-bpl"><i>Shadow</i>${esc(K.shadow)}</div><div class="rd-bpshift">${esc(K.shift[0])} <span>→</span> ${esc(K.shift[1])}</div></div>`; });
    if (!cards.length) return "";
    return `<div class="rd-blue"><div class="rd-eyebrow">Your karmic blueprint · Vedic astrology</div><div class="rd-bprow">${cards.join("")}</div>
      <p class="rd-bpnote">In Jyotisha each planet carries a gift, a familiar shadow, and an attitude shift it invites. Sidereal signs (Lahiri), mean lunar nodes. For reflection, not prediction.</p></div>`;
  }

  async function show(r, onTalk) {
    if (!document.getElementById("rd-style")) { const st = document.createElement("style"); st.id = "rd-style"; st.textContent = css; document.head.appendChild(st); }
    let root = document.getElementById("reading");
    if (!root) { root = document.createElement("div"); root.id = "reading"; document.body.appendChild(root); }
    const f = facts(r);
    const tiles = [
      ["Sun", f.sun, `Vedic: ${f.vedicSun}`],
      ["Moon", f.westernMoon || f.moon || "Add your birth time", f.moon ? `Vedic: ${f.moon} · ${f.nakshatra}` : f.phaseName],
      ["Rising", f.rising || "Add your birth time", f.rising ? "how you meet the world" : "for your rising sign"],
      ["Life Path", f.lifePath || "", f.lpTitle],
    ];
    const card = (o, extra) => `<div class="rd-card best" data-id="${o.id}"><span class="tag">${esc(extra && extra.tag || o.tag)}</span><h4>${esc(extra && extra.title || o.title)}</h4><div class="price">${esc(o.price)}</div><div class="len">${esc(o.length)}</div><p>${esc(extra && extra.text || o.text)}</p><button class="rd-btn" data-a="offer">${esc(o.button)}</button><div class="rd-slot"></div></div>`;
    root.innerHTML = `<div class="rd-wrap">
      <div class="rd-top"><div class="rd-mark">AMY<span>ASK ME YOUR…</span></div><button class="rd-link" data-a="talk">Talk with AMY instead</button></div>
      <div class="rd-eyebrow">The universe, speaking you</div>
      <h1 class="rd-title">Listening to your sky…</h1>
      <div class="rd-traits"></div>
      <div class="rd-tiles">${tiles.map(([a, b, c]) => `<div class="rd-tile"><span>${esc(a)}</span><b>${esc(b)}</b><i>${esc(c)}</i></div>`).join("")}</div>
      ${blueprintHtml(f)}
      <div class="rd-amy"><img src="portrait.jpg" alt=""><div><h2 class="rd-h">Your soul portrait</h2><div class="rd-text"><p class="rd-wait">AMY is reading how your Sun, Moon, rising and numbers speak to each other.</p></div></div></div>
      <div class="rd-sec rd-intent"><div class="rd-eyebrow">Now you speak to the universe</div><h3>What are you calling into your life right now?</h3>
        <p>The sky and your numbers have spoken to where you stand. Now tell the universe what you are seeking, and I'll show you what your sky says about it.</p>
        <div class="rd-ints">${INTENTIONS.map((x) => `<button class="rd-int" data-i="${x.id}">${esc(x.label)}</button>`).join("")}</div>
        <form class="rd-own"><input name="own" placeholder="Or say it in your own words" maxlength="160"><button class="rd-btn solid" type="submit">Ask the sky</button></form>
        <div class="rd-answer" hidden><div class="rd-amy"><img src="portrait.jpg" alt=""><div><h2 class="rd-ah">The sky answers</h2><div class="rd-atext"><p class="rd-wait">Reading your chart for this…</p></div></div></div>
          <div class="rd-eyebrow rd-nexthead">If you would like a real person beside you</div><div class="rd-next"></div>
          <button class="rd-more" type="button">See every way to go deeper</button>
          <div class="rd-all" hidden><div class="rd-cards">${OFFERS.map((o) => card(o).replace(' best"', '"')).join("")}</div></div>
        </div>
      </div>
      <div class="rd-free"><button class="rd-btn" data-a="talk">Keep talking with AMY, free</button></div>
      <p class="rd-fine"><b>AMY Confidential.</b> What you share here is never sold. AMY is an AI guide, and her thoughts are offered for reflection and entertainment. Our pastor and readers are real people.</p>
    </div>`;
    root.hidden = false; root.scrollTop = 0;
    document.body.classList.add("in-reading");

    let closed = false, chosen = null, portrait = null, shaken = false;
    const fmt = (x) => esc(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*\*/g, "");
    const DAY = /^\**\s*Day\s*(\d)\s*\**\s*[:.\-\u2013]?\s*\**\s*(.*)$/i;
    const paras = (t) => String(t || "").replace(/\n\s*\n(?=\s*\**\s*Day\s*\d)/gi, "\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((block) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      const days = lines.filter((l) => DAY.test(l));
      if (!days.length) return `<p>${fmt(block)}</p>`;
      const head = lines.filter((l) => !DAY.test(l));
      return head.map((h) => `<p class="rd-dhead">${fmt(h)}</p>`).join("") + `<ol class="rd-days">${days.map((d) => { const m = d.match(DAY); return `<li><b>Day ${m[1]}</b> ${fmt(m[2])}</li>`; }).join("")}</ol>`;
    }).join("");
    const close = () => {
      if (closed) return; closed = true; root.hidden = true; document.body.classList.remove("in-reading");
      try { if (window.claude && typeof caps !== "undefined" && caps.tts) caps.tts.stop(); } catch (e) { /* ignore */ }
      try { if (typeof S !== "undefined") { if (portrait) S.freeReading = `${portrait.title}. ${portrait.body}`; if (chosen) S.freeReading = (S.freeReading || "") + ` They chose the intention: ${chosen.label}.`; if (typeof save === "function") save(); } } catch (e) { /* ignore */ }
      return Promise.resolve(onTalk && onTalk());
    };
    root.querySelectorAll("[data-a=talk]").forEach((b) => (b.onclick = () => close()));
    const voiceOut = (t) => { try { if (typeof speak === "function" && typeof S !== "undefined" && S.voiceOn && !closed) speak(t); } catch (e) { /* ignore */ } };
    try { if (typeof voiceToggle === "function") { const vt = voiceToggle(); vt.style.marginLeft = "auto"; vt.style.marginRight = "10px"; const top = root.querySelector(".rd-top"); top.insertBefore(vt, top.querySelector("[data-a=talk]")); } } catch (e) { /* ignore */ }
    const wireOffers = (scope) => scope.querySelectorAll(".rd-card").forEach((c) => {
      const offer = OFFERS.find((o) => o.id === c.dataset.id), btn = c.querySelector("[data-a=offer]");
      if (!offer || !btn || btn.dataset.wired) return; btn.dataset.wired = "1";
      btn.onclick = () => {
        if (offer.id === "candle") { close().then(() => setTimeout(() => { location.hash = "candles"; }, 500)); return; }
        const slot = c.querySelector(".rd-slot");
        if (!slot.firstChild) { slot.appendChild(bookingForm(offer, f, chosen)); slot.querySelector("input[name=contact]").focus(); }
      };
    });
    root.querySelector(".rd-more").onclick = () => { const a = root.querySelector(".rd-all"); a.hidden = !a.hidden; wireOffers(a); };

    async function answer(intent) {
      chosen = intent;
      root.querySelectorAll(".rd-int").forEach((b) => b.classList.toggle("on", b.dataset.i === intent.id));
      const box = root.querySelector(".rd-answer"); box.hidden = false;
      const at = root.querySelector(".rd-atext");
      const said = intent.text || intent.label;
      const care = shaken || distress(said);
      if (care) shaken = true;
      root.querySelector(".rd-more").hidden = care; root.querySelector(".rd-nexthead").hidden = care; root.querySelector(".rd-all").hidden = true;
      if (care) {
        // Safety first: no astrology, no offers. A person, not a product.
        root.querySelector(".rd-ah").textContent = "I hear you";
        at.innerHTML = `<p>I'm really glad you told me. What you wrote sounds heavy, and right now you deserve a real person with you, not a reading.</p><div class="rd-crisis" role="alert">If you are thinking about ending your life or hurting yourself, please call or text <b>988</b> now (Suicide and Crisis Lifeline, US and Canada). Call <b>911</b> if you are in immediate danger. Elsewhere, please contact your local emergency services.</div><p>If you can, reach out to someone you trust and let them know how you are feeling. I'm here to keep talking with you too.</p>`;
        root.querySelector(".rd-next").innerHTML = `<div class="rd-card"><h4>Stay and talk with AMY</h4><p>No reading, nothing to buy. Just a quiet place to say what is on your heart.</p><button class="rd-btn" data-a="talk">Talk with AMY</button></div>`;
        root.querySelector(".rd-next [data-a=talk]").onclick = () => close();
        try { if (typeof S !== "undefined") { S.distressed = true; if (typeof save === "function") save(); } } catch (e) { /* ignore */ }
        return;
      } at.innerHTML = `<p class="rd-wait">Reading your chart for ${esc(intent.label.toLowerCase())}…</p>`;
      root.querySelector(".rd-ah").textContent = intent.id === "exploring" ? "The sky answers your curiosity" : `The sky answers: ${intent.label.toLowerCase()}`;
      const o = OFFERS.find((x) => x.id === intent.offer) || OFFERS[0];
      const tailored = o.id === "candle" ? { tag: "For this intention", title: `A ${intent.candle} candle`, text: `Prepared and dressed for ${intent.label.toLowerCase()}, with a seven-day ritual AMY walks you through.` }
        : o.id === "pastor" ? { tag: "For this intention", text: `Prayer, counsel and a blessing for ${intent.label.toLowerCase()}. Spiritual care, not therapy, medical or legal advice.` }
        : { tag: "For this intention", title: intent.id === "exploring" ? "Your full soul reading" : `A soul reading on ${intent.label.toLowerCase()}`, text: `One of our readers goes deep into what your sky, your numbers and your soul type say about ${intent.id === "exploring" ? "who you are" : intent.label.toLowerCase()}.` };
      root.querySelector(".rd-next").innerHTML = card(o, tailored) + `<div class="rd-card"><span class="tag">Free</span><h4>Keep going with AMY</h4><p>Your seven days of Light Work are complete on their own. Talk it through with AMY whenever you like, and come back tomorrow for your daily check-in.</p><button class="rd-btn" data-a="talk">Talk with AMY</button></div>`;
      root.querySelector(".rd-next [data-a=talk]").onclick = () => close();
      wireOffers(root.querySelector(".rd-next"));
      try { if (typeof S !== "undefined") { S.intention = { area: intent.area, mode: intent.id === "protection" ? "protect" : "call", text: intent.text || intent.label }; if (typeof setDiscovery === "function") setDiscovery("intention", (intent.text || intent.label).slice(0, 40)); } } catch (e) { /* ignore */ }
      const msg = `[The visitor has just seen their soul portrait${portrait && portrait.title ? ` ("${portrait.title}")` : ""} and now names an intention: "${said}". From these facts only: ${factLine(f)}. Reply in this exact shape. First, two short paragraphs, about 110 words: mirror their intention back with warmth, then show which threads of their chart speak to it (for love look to Venus, the Moon and the 7th house; for work and money the Sun's house, the 10th and 2nd houses, Jupiter, Saturn and the Life Path; for healing the Moon and the birth star; for purpose the Sun, the rising sign, the Life Path and the Soul Urge; for protection Mars and Saturn; for family the Moon and the 4th house). Read it through the Soul Curriculum: what this intention may be teaching them, with its light and its shadow. Attribute each tradition. Then a blank line, the line **Your seven days of Light Work**, and seven lines beginning "Day 1:" to "Day 7:", each one small free practice of one sentence (a breath, a journaling question, a moment of stillness, a short prayer, or a candle if they wish), shaped to this intention and to tonight's ${f.todayMoon || "Moon"}. The seven days must feel complete on their own. No products, no prices, no urgency, no question at the end, no tools.]`;
      let text = "";
      try { text = await streamAMY(msg, (t) => { if (t && chosen === intent) at.innerHTML = paras(t); }); } catch (e) { text = ""; }
      try { const src = text || ""; const days = src.split("\n").map((l) => l.trim()).filter((l) => DAY.test(l)).map((l) => l.match(DAY)[2].replace(/\*\*/g, "")); if (days.length && typeof S !== "undefined") { S.readingPractice = { intent: intent.label, days }; if (typeof save === "function") save(); } } catch (e) { /* ignore */ }
      if (chosen === intent && text) voiceOut(text.replace(/^\s*\**\s*Day\s*(\d)\s*\**\s*[:.\-\u2013]?/gim, "Day $1. "));
      if (chosen === intent) at.innerHTML = paras(text || `Your ${f.sun} Sun and ${f.lifePath ? "Life Path " + f.lifePath : "your chart"} both speak to this. In numerology and astrology alike, an intention is less a wish than a lesson you choose to practise.\n\n**Your seven days of Light Work**\nDay 1: Say your intention out loud once, slowly, and notice how it feels in your body.\nDay 2: Write one sentence about why it matters to you.\nDay 3: Sit for one quiet minute and breathe in for four, out for six.\nDay 4: Do one small, real thing that moves toward it.\nDay 5: Write down what has felt hard about it, without judging yourself.\nDay 6: Offer a short prayer, or light a candle, for what you are calling in.\nDay 7: Look back over the week and write what you have learned.`);
    }
    root.querySelectorAll(".rd-int").forEach((b) => (b.onclick = () => answer(INTENTIONS.find((x) => x.id === b.dataset.i))));
    root.querySelector(".rd-own").onsubmit = (e) => { e.preventDefault(); const v = String(new FormData(e.target).get("own") || "").trim(); if (v) answer({ id: "own", area: "purpose", label: v, text: v, offer: "reading" }); };

    // The universe speaks: the soul portrait.
    const msg = `[The visitor has just seen their birth sky. Write their First Light soul portrait from these facts only, never inventing other placements: ${factLine(f)}. Read it through AMY's Soul Curriculum lens (some call it Earth School): the birth sky is the weather they arrived under, the Life Path is the curriculum of lessons that keep returning, the Soul Urge is the heart's quiet craving, and the Personal Year and tonight's Moon show what is in season now. Format exactly: first line, an archetype name of two to four words beginning with "The" (for example The Radiant Builder). Second line, three short traits separated by " · ". Then a blank line and three short paragraphs, about 190 words in total, each starting with its label in bold. **The sky you arrived under.** Paint the real sky over their birth city at that minute, grounded only in the facts. **Your Earth School blueprint.** Choose the two most telling placements from the Vedic karmic blueprint (often the Moon, Saturn or the nodes) and give each its arc of light, shadow and attitude shift, then weave in their Life Path${f.soulUrge ? " and Soul Urge" : ""} as one thread, so sky and numbers read as one story. Frame the struggles they may recognise as the curriculum, never as flaws, and never say "you are" a shadow trait. **The turning point.** What their Personal Year and tonight's Moon invite them to release or begin now. Attribute each tradition (numerology, Western or Vedic astrology), speak to them as you, warm and tender, no predictions and no fate. No question at the end and no tools.]`;
    const paint = (t) => { if (closed) return; const p = parsePortrait(t); if (p.title) root.querySelector(".rd-title").textContent = p.title; if (p.traits.length) root.querySelector(".rd-traits").innerHTML = p.traits.map((x) => `<span class="rd-trait">${esc(x)}</span>`).join(""); if (p.body) root.querySelector(".rd-text").innerHTML = paras(p.body); };
    let text = "";
    try { text = await streamAMY(msg, paint); } catch (e) { text = ""; }
    portrait = parsePortrait(text);
    if (!portrait.title || !portrait.body) { const fb = fallback(f); portrait = { title: fb.title, traits: [], body: fb.reading }; }
    if (closed) return;
    root.querySelector(".rd-title").textContent = portrait.title;
    root.querySelector(".rd-text").innerHTML = paras(portrait.body);
    try { if (typeof S !== "undefined") { S.freeReading = `${portrait.title}. ${portrait.body}`; if (typeof save === "function") save(); } } catch (e) { /* ignore */ }
    voiceOut(`${portrait.title}. ${portrait.body}`);
  }

  window.AMYReading = { show, OFFERS };
})();
