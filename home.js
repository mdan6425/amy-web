/* AMY homepage: the candle scenes, the three offers and the daily ritual band.
   Visuals come from AMYStudio so the homepage candle is the same candle the studio builds.
   If the visitor already shaped a candle on this device, the homepage shows theirs. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const PROMPTS = [
    "What one door am I willing to open today?",
    "What am I ready to set down this evening?",
    "Who could use a little of my light today?",
    "What small brave thing can I do before tonight?",
    "Where did I feel peace today, even for a moment?",
    "What am I grateful for that I almost missed?",
    "What would I do today if I trusted myself fully?",
  ];

  function saved() {
    try { const v = JSON.parse(localStorage.getItem("amy_candle_v1") || "null"); return v && v.state && v.state.candle ? v.state : null; } catch (e) { return null; }
  }

  function scene(st, opts) {
    const C = window.AMYCandle, S = window.AMYStudio;
    let glass = "#e8ddd0", wax = "#f7efe4", label = "New Beginnings";
    let card = { name: "New Beginnings", candle: "Courage and Open Roads", dedication: "May the right doors open, and may I walk through them with confidence.", light: "Your lighting day", sky: "" };
    if (st && C && C.CANDLES[st.candle]) {
      try {
        const b = C.build({ candle: st.candle, intentionText: st.text, dedication: st.dedication, name: st.name, forWhom: st.forWhom });
        glass = b.candle.glass; wax = b.candle.wax; label = b.candle.name; card = b.card;
      } catch (e) { /* fall back to the example */ }
    }
    return `<span class="${opts.c}">${S.candleSVG(glass, wax, label, true, { tray: true, crystals: true })}</span><span class="${opts.k}">${S.cardSVG(card)}</span>`;
  }

  function goHome(then) {
    const w = $("#welcome");
    if (w && w.hidden) { const h = $("#home"); if (h) h.click(); }
    setTimeout(then, 30);
  }

  function mount() {
    if (!window.AMYStudio) return;
    const st = saved();
    const hc = $("#heroCandle"); if (hc) hc.innerHTML = scene(st, { c: "hc-c", k: "hc-card" });
    const ya = $("#yoursArt"); if (ya) { ya.innerHTML = scene(st, { c: "ya-c", k: "ya-card" }); ya.onclick = () => AMYStudio.open(); }
    document.querySelectorAll(".offer-art").forEach((n) => (n.innerHTML = AMYStudio.lightsHTML(+n.dataset.n, st ? st.candle : null)));
    document.querySelectorAll("[data-bundle]").forEach((b) => (b.onclick = () => AMYStudio.open({ bundle: b.dataset.bundle })));

    const day = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
    const tp = $("#todayPrompt"); if (tp) tp.textContent = PROMPTS[day % PROMPTS.length];
    const dr = $("#doRitual"); if (dr) dr.onclick = () => { if (typeof openPanel === "function") openPanel("checkin"); };

    const img = $("#portraitImg");
    const setFaces = () => { if (img && img.src) document.querySelectorAll("[data-face]").forEach((f) => (f.src = img.src)); };
    if (img) { img.addEventListener("load", setFaces); setFaces(); }

    // Voice: the hero button drives the same dictation as the small microphone, when the browser supports it.
    const homeMic = document.querySelector("#homeForm [data-mic]"), speak = $("#speakAmy");
    if (homeMic && speak) {
      const sync = () => { speak.hidden = homeMic.hidden; speak.classList.toggle("listening", homeMic.classList.contains("listening")); speak.setAttribute("aria-pressed", String(homeMic.classList.contains("listening"))); };
      new MutationObserver(sync).observe(homeMic, { attributes: true, attributeFilter: ["hidden", "class"] }); sync();
      speak.onclick = () => homeMic.click();
    }
    const tryEx = $("#tryExample"); if (tryEx) tryEx.onclick = () => { const i = $("#homeInput"); if (i) { i.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => i.focus(), 300); } };

    const talking = () => { const w = $("#welcome"); return w && w.hidden; };
    const scrollTo = (id) => goHome(() => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); });
    const on = (id, fn) => { const b = $(id); if (b) b.onclick = fn; };
    // While a conversation is open, the menu never throws it away: it opens the studio or the check-in on top.
    on("#navTalk", () => { if (talking()) { const c = $("#chatInput"); if (c) c.focus(); return; } const i = $("#homeInput"); if (i) { i.scrollIntoView({ block: "center" }); i.focus(); } });
    on("#navCreate", () => AMYStudio.open());
    on("#navLights", () => talking() ? AMYStudio.open({ stage: "buy" }) : scrollTo("ourLights"));
    on("#navRitual", () => talking() ? (typeof openPanel === "function" && openPanel("checkin")) : scrollTo("dailyRitual"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
