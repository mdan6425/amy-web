/* AMY "Your space": two rails beside the conversation.
   Left: everything AMY has recommended (practices, Light Work, candles, sessions, readings),
   which the visitor can save and label. Saved items live in this browser only.
   Right: their soul card and "Your sky right now": today's real Moon and Sun read against
   their own chart, plus good moments and gentle moments from the traditional planetary hours.
   Loaded after app.js and soul-card.js; uses app.js globals (S, L, save, askAmy, openPanel, RITUALS). */
(function () {
  "use strict";
  const KEY = "amy_space_v1";
  const T = "︎";
  const GLYPH = { Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋", Leo: "♌", Virgo: "♍", Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓" };
  const ELEMENT = { Aries: "Fire", Leo: "Fire", Sagittarius: "Fire", Taurus: "Earth", Virgo: "Earth", Capricorn: "Earth", Gemini: "Air", Libra: "Air", Aquarius: "Air", Cancer: "Water", Scorpio: "Water", Pisces: "Water" };
  const KIN = { Fire: "Air", Air: "Fire", Earth: "Water", Water: "Earth" };
  const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  const HOUSE = ["", "self and how you show up", "money, comfort and what you value", "conversations, siblings and short trips", "home, family and roots", "joy, creativity and romance", "work, health and daily rhythm", "partners and one-to-one bonds", "intimacy, shared resources and change", "faith, learning and far horizons", "career and reputation", "friends, community and hopes", "rest, retreat and the unseen"];
  const GOOD = { Jupiter: "asking, generosity, big-picture plans", Venus: "love, beauty, making peace", Sun: "being seen, leading, clarity", Mercury: "talks, writing, signing, study", Moon: "home, feelings, caring for others" };
  const GENTLE = { Saturn: "heavy and slow: be patient, avoid forcing", Mars: "heated: avoid arguments, move your body instead" };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (s) => (GLYPH[s] ? GLYPH[s] + T : "");
  const ord = (n) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");

  /* ---------- storage (this browser only) ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "null") || { profile: null, saved: {} }; } catch (e) { return { profile: null, saved: {} }; } }
  function store(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage unavailable */ } }

  /* ---------- what AMY has recommended ---------- */
  function recommended() {
    const out = [], seen = new Set();
    const add = (it) => { if (!seen.has(it.id)) { seen.add(it.id); out.push(it); } };
    if (typeof S === "undefined") return out;
    if (S.readingPractice && S.readingPractice.days && S.readingPractice.days.length) add({ id: "lightdays:" + S.readingPractice.intent, kind: "Light Work", title: `Seven days for ${String(S.readingPractice.intent).toLowerCase()}`, detail: "From your reading", steps: S.readingPractice.days });
    if (S.freeReading) { const t = String(S.freeReading).split(".")[0]; add({ id: "portrait", kind: "Your portrait", title: t, detail: String(S.freeReading).slice(t.length + 1).replace(/\*\*/g, "").trim().slice(0, 150) + "…" }); }
    if (S.intention && S.intention.text) add({ id: "intention:" + S.intention.text, kind: "Intention", title: S.intention.text, detail: "What you are calling in" });
    const R = typeof RITUALS !== "undefined" ? RITUALS : [];
    for (const m of S.messages || []) for (const p of m.parts || []) {
      const d = p.data || {};
      if (p.type === "card" && p.kind === "rituals") for (const slug of d.slugs || []) { const r = R.find((x) => x.slug === slug); if (r) add({ id: "ritual:" + slug, kind: "Practice", title: r.name, detail: "Free practice AMY suggested", steps: r.steps }); }
      if (p.type === "card" && p.kind === "light") add({ id: "light:" + (S.light && S.light.intention), kind: "Light Work", title: S.light ? S.light.intention : "Seven days of Light Work", detail: "Your seven days, in progress", open: "light-work" });
      if (p.type === "widget" && p.kind === "panel" && ["candles", "sessions", "meditate", "library", "today"].includes(d.kind)) add({ id: "offer:" + d.kind + ":" + d.label, kind: { candles: "Candle", sessions: "Session", meditate: "Meditation", library: "Library", today: "Today" }[d.kind], title: d.label, detail: "AMY recommended this", open: d.kind });
    }
    return out.reverse();
  }

  /* ---------- your sky right now ---------- */
  function place() { const p = (S.p && (S.p.homePlace || S.p.birthPlace)) || null; return p && p.lat != null ? p : null; }
  function skyNow() {
    const now = new Date(), r = S.birth, out = {};
    try {
      out.phase = L.Sky.moonPhase(now);
      out.moonSign = L.Sky.signOf(L.Sky.tropicalLongitude("Moon", now));
      out.sunSign = L.Sky.signOf(L.Sky.tropicalLongitude("Sun", now));
    } catch (e) { return null; }
    if (r && r.moon && r.moon.tropical && r.timeKnown) {
      const a = ELEMENT[out.moonSign], b = ELEMENT[r.moon.tropical];
      out.feel = out.moonSign === r.moon.tropical ? ["Lunar return", `The Moon is back in ${r.moon.tropical}, where it sat when you were born. Astrologers call this your lunar return: a tender day to tend your own needs first.`, "good"]
        : a === b ? ["Flowing", `Today's ${out.moonSign} Moon shares an element (${a}) with your natal ${r.moon.tropical} Moon. Astrology reads this as feelings flowing more easily.`, "good"]
        : KIN[a] === b ? ["Supportive", `Today's ${out.moonSign} Moon (${a}) supports your natal ${r.moon.tropical} Moon (${b}). A good day to reach out and ask.`, "good"]
        : ["Tender", `Today's ${out.moonSign} Moon (${a}) rubs against your natal ${r.moon.tropical} Moon (${b}). Astrology would say go gently with quick reactions today.`, "gentle"];
    }
    if (r && r.rising && r.timeKnown) { const h = ((SIGNS.indexOf(out.moonSign) - SIGNS.indexOf(r.rising.sign) + 12) % 12) + 1; out.house = [h, HOUSE[h]]; }
    try { if (S.p.birthDate) { const pl = place(), zone = pl ? pl.tz : undefined; const day = now.toLocaleDateString("en-CA", { timeZone: zone }); out.pday = L.Sky.personalDay(S.p.birthDate, day); out.pdayText = (AMYLib.Daily.PERSONAL_DAY || {})[out.pday] || ""; } } catch (e) { /* skip */ }
    const pl = place();
    if (pl) {
      try {
        const hours = [];
        for (const offset of [0, 1]) { const d = new Date(now.getTime() + offset * 864e5).toLocaleDateString("en-CA", { timeZone: pl.tz }); (L.Sky.planetaryHours(d, pl.tz, pl.lat, pl.lng) || []).forEach((h) => hours.push(h)); }
        const ahead = hours.filter((h) => new Date(h.end) > now && new Date(h.start) < new Date(now.getTime() + 864e5));
        const tf = (d) => new Date(d).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: pl.tz });
        const day = (d) => new Date(d).toLocaleDateString(undefined, { weekday: "short", timeZone: pl.tz });
        const today = now.toLocaleDateString(undefined, { weekday: "short", timeZone: pl.tz });
        const fmt = (h) => `${day(h.start) === today ? "" : day(h.start) + " "}${tf(h.start)}–${tf(h.end)}`;
        out.good = ahead.filter((h) => h.ruler === "Jupiter" || h.ruler === "Venus").slice(0, 3).map((h) => ({ when: fmt(h), ruler: h.ruler, what: GOOD[h.ruler], now: new Date(h.start) <= now }));
        out.gentle = ahead.filter((h) => GENTLE[h.ruler]).slice(0, 2).map((h) => ({ when: fmt(h), ruler: h.ruler, what: GENTLE[h.ruler], now: new Date(h.start) <= now }));
        const cur = ahead.find((h) => new Date(h.start) <= now);
        if (cur) out.hourNow = cur.ruler;
        out.where = pl.name;
      } catch (e) { /* skip hours */ }
    }
    return out;
  }

  /* ---------- rendering ---------- */
  const css = `
  .sp-rail { position: absolute; top: 72px; bottom: 16px; width: clamp(250px, calc((100vw - 840px) / 2), 320px); overflow: auto; padding: 4px 10px 24px; z-index: 3; scrollbar-width: thin; }
  .sp-left { left: 14px; } .sp-right { right: 14px; }
  .sp-rail[hidden], .sp-sheet[hidden] { display: none !important; }
  .sp-h { font-size: 10.5px; letter-spacing: .22em; text-transform: uppercase; color: #d6a85c; margin: 14px 2px 8px; display: flex; align-items: center; gap: 6px; }
  .sp-box { border: 1px solid rgba(214,168,92,.25); background: rgba(24,11,17,.72); border-radius: 14px; padding: 12px; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
  .sp-conf { font-size: 12.5px; line-height: 1.5; color: rgba(243,230,207,.78); }
  .sp-conf b { color: #f3e6cf; font-weight: 500; }
  .sp-item { padding: 10px 11px; border-radius: 12px; border: 1px solid rgba(214,168,92,.18); background: rgba(214,168,92,.05); margin-bottom: 8px; }
  .sp-item.saved { border-color: rgba(214,168,92,.5); background: rgba(214,168,92,.1); }
  .sp-kind { font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; color: #b9a07a; display: flex; justify-content: space-between; gap: 6px; }
  .sp-label { color: #f5d690; letter-spacing: .06em; text-transform: none; font-size: 11px; }
  .sp-title { font-size: 15px; line-height: 1.3; margin: 3px 0 2px; color: #f3e6cf; }
  .sp-detail { font-size: 12px; line-height: 1.45; color: rgba(243,230,207,.62); }
  .sp-steps { margin: 6px 0 0; padding-left: 18px; font-size: 12.5px; line-height: 1.5; color: rgba(243,230,207,.85); }
  .sp-acts { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
  .sp-acts button { font: inherit; font-size: 11.5px; padding: 4px 9px; border-radius: 99px; border: 1px solid rgba(214,168,92,.4); background: transparent; color: #e8c27a; cursor: pointer; }
  .sp-acts button.on { background: rgba(214,168,92,.2); }
  .sp-empty { font-size: 12.5px; line-height: 1.5; color: rgba(243,230,207,.55); font-style: italic; }
  .sp-prof input { width: 100%; box-sizing: border-box; margin-top: 8px; padding: 8px 10px; border-radius: 10px; border: 1px solid rgba(214,168,92,.35); background: rgba(16,8,13,.7); color: inherit; font: inherit; font-size: 13px; }
  .sp-prof button { margin-top: 8px; width: 100%; padding: 8px; border-radius: 99px; border: 0; background: #d6a85c; color: #1a0d12; font: inherit; font-size: 13px; cursor: pointer; }
  .sp-sky .sp-row { display: flex; justify-content: space-between; gap: 10px; font-size: 13px; padding: 5px 0; border-bottom: 1px solid rgba(214,168,92,.1); }
  .sp-sky .sp-row span { color: rgba(243,230,207,.6); } .sp-sky .sp-row b { font-weight: 400; color: #f3e6cf; text-align: right; }
  .sp-feel { margin: 10px 0 4px; padding: 9px 10px; border-radius: 10px; font-size: 12.5px; line-height: 1.5; }
  .sp-feel.good { background: rgba(120,170,120,.12); border: 1px solid rgba(150,200,150,.28); }
  .sp-feel.gentle { background: rgba(180,110,90,.13); border: 1px solid rgba(220,140,120,.3); }
  .sp-feel i { font-style: normal; font-size: 10px; letter-spacing: .16em; text-transform: uppercase; display: block; color: #e8c27a; margin-bottom: 2px; }
  .sp-mom { font-size: 12.5px; line-height: 1.45; padding: 6px 0; border-bottom: 1px dashed rgba(214,168,92,.15); }
  .sp-mom b { font-weight: 500; color: #f3e6cf; } .sp-mom span { color: rgba(243,230,207,.6); display: block; }
  .sp-mom .nowtag { display: inline-block; margin-left: 6px; font-size: 9.5px; letter-spacing: .14em; color: #1a0d12; background: #e8c27a; border-radius: 99px; padding: 1px 6px; }
  .sp-note { font-size: 11px; color: rgba(243,230,207,.45); margin-top: 8px; line-height: 1.45; }
  .sp-ask { margin-top: 10px; width: 100%; padding: 8px; border-radius: 99px; border: 1px solid rgba(214,168,92,.5); background: transparent; color: #e8c27a; font: inherit; font-size: 13px; cursor: pointer; }
  .sp-toggle { font: inherit; font-size: 13px; padding: 6px 12px; border-radius: 99px; border: 1px solid rgba(214,168,92,.45); background: transparent; color: #e8c27a; cursor: pointer; margin-right: 8px; white-space: nowrap; }
  .sp-sheet { position: fixed; inset: 64px 0 0 0; z-index: 45; overflow: auto; background: rgba(18,8,13,.97); padding: 8px 14px 40px; display: grid; gap: 4px; align-content: start; }
  .sp-sheet .sp-close { justify-self: end; }
  @media (max-width: 1299px) { .sp-rail { display: none !important; } }
  @media (min-width: 1300px) { .sp-toggle { display: none; } }
  @media (max-width: 760px) { .sp-toggle { padding: 5px 10px; margin-right: 4px; } .sp-toggle .t { display: none; } }
  .app.panel-open .sp-right { display: none !important; }
  `;

  let left, right, sheet, toggle, timer;

  function itemHTML(it, saved) {
    const s = saved[it.id];
    return `<div class="sp-item${s ? " saved" : ""}" data-id="${esc(it.id)}">
      <div class="sp-kind"><span>${esc(it.kind)}</span>${s && s.label ? `<span class="sp-label">${esc(s.label)}</span>` : ""}</div>
      <div class="sp-title">${esc(it.title)}</div>${it.detail ? `<div class="sp-detail">${esc(it.detail)}</div>` : ""}
      ${it.steps && it.steps.length ? `<details><summary class="sp-detail" style="cursor:pointer;margin-top:4px">Show the steps</summary><ol class="sp-steps">${it.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></details>` : ""}
      <div class="sp-acts"><button data-a="save" class="${s ? "on" : ""}">${s ? "★ Saved" : "☆ Save"}</button>${s ? `<button data-a="label">${s.label ? "Rename label" : "Add a label"}</button>` : ""}${it.open ? `<button data-a="open">Open</button>` : ""}</div></div>`;
  }

  function leftHTML() {
    const d = load(), rec = recommended();
    const savedList = Object.values(d.saved).sort((a, b) => b.at - a.at);
    const recNew = rec.filter((it) => !d.saved[it.id]);
    const prof = d.profile;
    return `<div class="sp-box sp-conf"><div class="sp-h" style="margin-top:0">&#128274;&#xFE0E; AMY Confidential</div>
        <b>${prof ? esc(prof.name) + "'s space." : "Your space."}</b> Everything you save stays in this browser. AMY never sells what you share. <a href="#me" style="color:#e8c27a">How we keep it private</a></div>
      <div class="sp-h">Saved${savedList.length ? ` · ${savedList.length}` : ""}</div>
      ${savedList.length ? savedList.map((it) => itemHTML(it, d.saved)).join("") : `<p class="sp-empty">Tap ☆ Save on anything AMY recommends, and give it a label, like “for the court date” or “Sunday nights.”</p>`}
      <div class="sp-h">Recommended for you</div>
      ${recNew.length ? recNew.map((it) => itemHTML(it, d.saved)).join("") : `<p class="sp-empty">As you talk with AMY, the practices, candles, sessions and readings she suggests will gather here.</p>`}
      ${prof ? "" : `<div class="sp-box sp-prof" style="margin-top:14px"><div class="sp-h" style="margin-top:0">Create your profile</div><div class="sp-detail">Name your space so your saved practices and labels are waiting when you come back on this device.</div>
        <input placeholder="Your first name" maxlength="40" aria-label="Your first name"><button type="button" data-a="profile">Create my profile</button></div>`}`;
  }

  function rightHTML() {
    const card = window.AMYCard && AMYCard.fromProfile();
    const k = skyNow();
    let sky = "";
    if (k) {
      sky = `<div class="sp-h">Your sky right now</div><div class="sp-box sp-sky">
        <div class="sp-row"><span>Moon</span><b>${esc(k.phase.name)} in ${g(k.moonSign)} ${esc(k.moonSign)}</b></div>
        <div class="sp-row"><span>Sun</span><b>${g(k.sunSign)} ${esc(k.sunSign)}</b></div>
        ${k.house ? `<div class="sp-row"><span>Moon in your</span><b>${ord(k.house[0])} house</b></div>` : ""}
        ${k.pday ? `<div class="sp-row"><span>Personal day</span><b>${esc(k.pday)}</b></div>` : ""}
        ${k.hourNow ? `<div class="sp-row"><span>Planetary hour</span><b>${esc(k.hourNow)}</b></div>` : ""}
        ${k.feel ? `<div class="sp-feel ${k.feel[2]}"><i>${esc(k.feel[0])}</i>${esc(k.feel[1])}${k.house ? ` The Moon is lighting your ${esc(k.house[1])}.` : ""}</div>` : `<p class="sp-note">Add your birth time to see how today's Moon meets your own.</p>`}
        ${k.pdayText ? `<div class="sp-detail" style="margin-top:6px">Personal day ${esc(k.pday)} in numerology: ${esc(k.pdayText)}.</div>` : ""}
        ${k.good && k.good.length ? `<div class="sp-h">Good moments</div>${k.good.map((m) => `<div class="sp-mom"><b>${esc(m.when)}</b>${m.now ? '<span class="nowtag">NOW</span>' : ""}<span>Hour of ${esc(m.ruler)}: ${esc(m.what)}</span></div>`).join("")}` : ""}
        ${k.gentle && k.gentle.length ? `<div class="sp-h">Go gently</div>${k.gentle.map((m) => `<div class="sp-mom"><b>${esc(m.when)}</b>${m.now ? '<span class="nowtag">NOW</span>' : ""}<span>Hour of ${esc(m.ruler)}: ${esc(m.what)}</span></div>`).join("")}` : ""}
        <p class="sp-note">${k.where ? `Times for ${esc(k.where)}. ` : "Add your city to see good moments. "}From the traditional planetary hours and your chart: a symbolic tradition for reflection, not a prediction.</p>
        <button class="sp-ask" data-a="ask">Ask AMY what today holds for me</button></div>`;
    }
    return (card ? `<div class="amy-sc">${card.html}</div>` : `<div class="sp-box sp-detail">Your soul card appears here once you share your birth date.</div>`) + sky;
  }

  function wire(root) {
    root.querySelectorAll(".sp-item").forEach((node) => {
      const id = node.dataset.id;
      node.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => {
        const d = load();
        if (b.dataset.a === "save") {
          if (d.saved[id]) delete d.saved[id];
          else { const it = recommended().find((x) => x.id === id); if (it) d.saved[id] = { ...it, label: "", at: Date.now() }; }
          store(d); render();
        } else if (b.dataset.a === "label") {
          if (!d.saved[id]) return;
          const f = document.createElement("form"); f.className = "sp-prof";
          f.innerHTML = `<input maxlength="40" placeholder="e.g. for the court date, Sunday nights, for Mom" aria-label="Label"><button type="submit">Save label</button>`;
          f.querySelector("input").value = d.saved[id].label || "";
          f.onsubmit = (e) => { e.preventDefault(); const dd = load(); if (dd.saved[id]) { dd.saved[id].label = f.querySelector("input").value.trim().slice(0, 40); store(dd); } render(); };
          b.closest(".sp-acts").replaceWith(f); f.querySelector("input").focus();
        } else if (b.dataset.a === "open") {
          const it = (d.saved[id]) || recommended().find((x) => x.id === id); if (it && it.open && typeof openPanel === "function") { closeSheet(); openPanel(it.open); }
        }
      }));
    });
    const pb = root.querySelector("[data-a=profile]");
    if (pb) pb.onclick = () => { const v = (root.querySelector(".sp-prof input").value || "").trim(); if (v.length < 1) return; const d = load(); d.profile = { name: v.slice(0, 40), at: Date.now() }; store(d); render(); };
    const ask = root.querySelector("[data-a=ask]");
    if (ask) ask.onclick = () => { closeSheet(); if (typeof askAmy === "function") askAmy("How might today's Moon and Sun be meeting my own chart, and what are good and gentle moments for me today?"); };
  }

  function render() {
    try {
      if (!left) return;
      left.innerHTML = leftHTML(); right.innerHTML = rightHTML();
      wire(left); wire(right);
      if (sheet && !sheet.hidden) { sheet.querySelector(".sp-sheet-body").innerHTML = rightHTML() + leftHTML(); wire(sheet); }
    } catch (e) { /* decorative; never break the conversation */ }
  }
  function closeSheet() { if (sheet) sheet.hidden = true; }

  function mount() {
    const app = document.getElementById("app"); if (!app || left) return;
    if (window.AMYCard && AMYCard.ensureStyle) AMYCard.ensureStyle();
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    left = document.createElement("aside"); left.className = "sp-rail sp-left"; left.setAttribute("aria-label", "Your space: saved and recommended");
    right = document.createElement("aside"); right.className = "sp-rail sp-right"; right.setAttribute("aria-label", "Your soul card and today's sky");
    app.appendChild(left); app.appendChild(right);
    sheet = document.createElement("div"); sheet.className = "sp-sheet"; sheet.hidden = true;
    sheet.innerHTML = `<button class="sp-toggle sp-close" type="button">Close</button><div class="sp-sheet-body"></div>`;
    sheet.querySelector(".sp-close").onclick = closeSheet;
    app.appendChild(sheet);
    toggle = document.createElement("button"); toggle.className = "sp-toggle"; toggle.type = "button"; toggle.innerHTML = `✦<span class="t"> Your space</span>`; toggle.setAttribute("aria-label", "Your space");
    toggle.onclick = () => { sheet.hidden = !sheet.hidden; render(); };
    const so = document.getElementById("startOver"); if (so && so.parentNode) so.parentNode.insertBefore(toggle, so);
    // Re-render whenever AMY saves state, and every minute so the sky stays current.
    if (typeof save === "function" && !save.__space) { const orig = save; window.save = save = function () { const r = orig.apply(this, arguments); clearTimeout(timer); timer = setTimeout(render, 300); return r; }; save.__space = true; }
    setInterval(render, 60000);
    render();
  }

  window.AMYSpace = { render, mount };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
