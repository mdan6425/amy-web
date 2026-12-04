/* AMY's opening ritual: before any questions, AMY asks whether it is okay to clear the
   energetic cords of whatever the visitor is carrying, using the four Ho'oponopono phrases.
   Underneath, a soft tone is made right here in the browser with the Web Audio API (no audio
   files, nothing sent anywhere): 417 Hz for the release, then a gentle shift to 528 Hz for the
   integration. In sound-healing traditions 417 Hz is linked to release and 528 Hz to love and
   renewal; AMY offers them as tradition, not as science. It is always quiet, and one tap mutes it. */
(function () {
  "use strict";
  const KEY = "amy_ritual_asked";
  const MUTE_KEY = "amy_tone_muted";
  const TONES = {
    417: { name: "the release", note: "In sound-healing traditions, 417 Hz is linked to letting go." },
    528: { name: "the integration", note: "In sound-healing traditions, 528 Hz is linked to love and renewal." },
    396: { name: "grounding", note: "In sound-healing traditions, 396 Hz is linked to grounding through grief and guilt." },
  };

  const css = `
  #amyTone { position: fixed; z-index: 70; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 8px; padding: 7px 8px 7px 12px; border-radius: 99px; background: rgba(20,10,13,.9); border: 1px solid rgba(214,168,92,.45); box-shadow: 0 10px 30px rgba(0,0,0,.45); color: #f3e6cf; font: 13px/1.2 Newsreader, Georgia, serif; backdrop-filter: blur(6px); transition: opacity .8s ease, transform .8s ease; }
  #amyTone[hidden] { display: none; }
  #amyTone.fading { opacity: 0; transform: translateY(6px); }
  #amyTone .tn-orb { width: 12px; height: 12px; border-radius: 50%; background: radial-gradient(circle, #f6d38c, #c98f3e 70%); box-shadow: 0 0 10px rgba(246,196,94,.7); animation: tnBreath 10s ease-in-out infinite; }
  #amyTone.muted .tn-orb { animation: none; opacity: .35; box-shadow: none; }
  #amyTone .tn-txt { display: grid; gap: 1px; }
  #amyTone .tn-txt b { font-weight: 400; color: #e8c27a; letter-spacing: .04em; }
  #amyTone .tn-txt small { font-size: 11px; color: rgba(243,230,207,.6); }
  #amyTone button { font: inherit; font-size: 12px; line-height: 1; height: 26px; min-width: 26px; padding: 0 8px; border-radius: 99px; border: 1px solid rgba(214,168,92,.45); background: transparent; color: #e8c27a; cursor: pointer; }
  #amyTone button:hover { background: rgba(214,168,92,.12); }
  @keyframes tnBreath { 0%,100% { transform: scale(.8); } 40% { transform: scale(1.25); } }
  @media (prefers-reduced-motion: reduce) { #amyTone .tn-orb { animation: none; } }
  body.rt-on .sky-caption { opacity: 0; pointer-events: none; } /* a calmer screen: one thing in the corner at a time */
  body.rt-on .sp-right { bottom: 76px !important; }
  @media (max-width: 760px) { #amyTone { right: 10px; bottom: auto; top: 58px; } }
  .rt-offer { margin-top: 14px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 14px; color: rgba(243,230,207,.75); }
  .rt-offer button { font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 99px; border: 1px solid rgba(214,168,92,.5); background: transparent; color: #e8c27a; cursor: pointer; }
  .rt-offer .rt-phr { flex-basis: 100%; }
  .rt-card .rt-phr, .rt-offer .rt-phr { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; }
  .rt-phr span { padding: 8px; border-radius: 10px; border: 1px solid rgba(214,168,92,.25); background: rgba(214,168,92,.07); text-align: center; font-size: 15px; color: #f3e6cf; }
  .rt-phr.flow span { opacity: .25; transition: opacity 1.2s ease, background 1.2s ease, border-color 1.2s ease; }
  .rt-phr.flow span.on { opacity: 1; background: rgba(214,168,92,.16); border-color: rgba(214,168,92,.6); }
  .rt-card .rt-note { margin-top: 10px; font-size: 12px; color: rgba(243,230,207,.55); }
  `;

  /* ---------- The tone, made in the browser ---------- */
  let ctx = null, master = null, voices = [], pill = null, timers = [], current = null;
  const muted = () => { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } };
  // Quiet always; quieter still under AMY's voice so the two never compete.
  const level = () => (muted() ? 0 : (typeof S !== "undefined" && S.voiceOn ? 0.045 : 0.07));

  function audio() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.3;
    master.connect(lp); lp.connect(ctx.destination);
    // A slow breath in the volume: about ten seconds in and out, the pace of an unhurried breath.
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.1; lg.gain.value = 0.22;
    const breath = ctx.createGain(); breath.gain.value = 0.78; lfo.connect(lg); lg.connect(breath.gain); lfo.start();
    breath.connect(master); audio.breath = breath;
    return ctx;
  }

  // One tone: the pure note, a whisper of a slow beat beside it, a soft octave below and a faint fifth above.
  function voice(hz) {
    const c = ctx, out = c.createGain(); out.gain.value = 0; out.connect(audio.breath);
    const parts = [[hz, 0.55, "sine"], [hz * 1.0011, 0.3, "sine"], [hz / 2, 0.42, "sine"], [hz * 1.5, 0.05, "sine"], [hz * 2, 0.03, "triangle"]];
    const oscs = parts.map(([f, g, type]) => { const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = f; og.gain.value = g; o.connect(og); og.connect(out); o.start(); return o; });
    return { hz, out, oscs };
  }
  function fadeIn(v, secs) { const t = ctx.currentTime; v.out.gain.cancelScheduledValues(t); v.out.gain.setValueAtTime(v.out.gain.value, t); v.out.gain.linearRampToValueAtTime(1, t + secs); }
  function fadeOut(v, secs) {
    const t = ctx.currentTime; v.out.gain.cancelScheduledValues(t); v.out.gain.setValueAtTime(v.out.gain.value, t); v.out.gain.linearRampToValueAtTime(0, t + secs);
    setTimeout(() => { v.oscs.forEach((o) => { try { o.stop(); } catch (e) { /* ignore */ } }); try { v.out.disconnect(); } catch (e) { /* ignore */ } voices = voices.filter((x) => x !== v); }, secs * 1000 + 200);
  }
  function setLevel(secs = 1.5) { if (!ctx) return; const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(level(), t + secs); }
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function to(hz, secs = 6) {
    if (!audio()) return;
    voices.forEach((v) => fadeOut(v, secs));
    const v = voice(hz); voices.push(v); fadeIn(v, secs); current = hz;
    showPill(hz); setLevel(2);
  }

  /* A sequence of [hz, seconds] steps, crossfading between them, then a slow fade to silence. */
  function sequence(steps) {
    clearTimers();
    let at = 0;
    steps.forEach(([hz, secs], i) => { later(at * 1000, () => to(hz, i === 0 ? 5 : 7)); at += secs; });
    later(at * 1000, () => stop(10));
  }

  /** The clearing: 417 Hz while they let go, then 528 Hz to settle. About a minute and a half in all. */
  function play() { document.body.classList.add("rt-on"); sequence([[417, 42], [528, 50]]); }
  /** After a reading or candle reflection: 528 Hz, so they leave calm rather than raw. */
  function integrate() { if (current) return; document.body.classList.add("rt-on"); sequence([[528, 45]]); }
  /** For heavy grief or guilt: a deeper 396 Hz, then 528 Hz. */
  function ground() { document.body.classList.add("rt-on"); sequence([[396, 40], [528, 40]]); }

  function stop(secs = 2) {
    clearTimers(); current = null;
    voices.slice().forEach((v) => fadeOut(v, secs));
    if (pill) { pill.classList.add("fading"); setTimeout(() => { if (!current && pill) { pill.hidden = true; pill.classList.remove("fading"); document.body.classList.remove("rt-on"); } }, secs * 1000); }
  }

  function toggleMute() {
    try { localStorage.setItem(MUTE_KEY, muted() ? "0" : "1"); } catch (e) { /* ignore */ }
    setLevel(0.6); paintPill();
  }

  function showPill(hz) {
    if (!pill) {
      pill = document.createElement("div"); pill.id = "amyTone"; pill.setAttribute("role", "region"); pill.setAttribute("aria-label", "Clearing tone");
      pill.innerHTML = `<span class="tn-orb" aria-hidden="true"></span><span class="tn-txt"><b></b><small></small></span><button type="button" data-a="mute"></button><button type="button" data-a="stop" aria-label="Stop the tone" title="Stop">&#10005;&#xFE0E;</button>`;
      pill.querySelector("[data-a=mute]").onclick = toggleMute;
      pill.querySelector("[data-a=stop]").onclick = () => stop(1.5);
      document.body.appendChild(pill);
      window.addEventListener("amy-voice", () => setLevel(1));
    }
    pill.hidden = false; pill.classList.remove("fading"); pill.dataset.hz = hz; paintPill();
  }
  function paintPill() {
    if (!pill) return;
    const hz = +pill.dataset.hz, t = TONES[hz] || TONES[417], m = muted();
    pill.classList.toggle("muted", m);
    pill.querySelector("b").textContent = `${hz} Hz · ${t.name}`;
    pill.querySelector("small").textContent = m ? "Muted" : "Soft tone, made in your browser";
    pill.title = t.note;
    const mb = pill.querySelector("[data-a=mute]"); mb.textContent = m ? "Unmute" : "Mute"; mb.setAttribute("aria-pressed", String(m));
  }

  /* ---------- The words ---------- */
  function asked() { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function markAsked() { try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* ignore */ } }
  // Unlock audio on the tap itself, so mobile browsers allow the tone.
  function preload() { try { audio(); } catch (e) { /* ignore */ } }

  const PHRASES = ["I'm sorry", "Please forgive me", "Thank you", "I love you"];
  const phrasesHTML = (flow) => `<div class="rt-phr${flow ? " flow" : ""}">${PHRASES.map((p) => `<span>${p}</span>`).join("")}</div>`;

  // The card AMY shows while she asks.
  function cardHTML() {
    return `<div class="rt-card"><div class="eyebrow">A Hawaiian practice · Ho'oponopono</div><div class="rv-big">Clearing the cords</div>
      <div class="rv-sub">One breath and four simple phrases, for you and for the people around you.</div>${phrasesHTML(false)}</div>`;
  }
  // The card while they clear: the phrases light one at a time, at the pace of a slow breath.
  function clearingHTML() {
    return `<div class="rt-card"><div class="eyebrow">Breathe in · say them softly as you breathe out</div><div class="rv-big">Let go of what is not yours</div>${phrasesHTML(true)}
      <div class="rt-note">${TONES[417].note} Tap Mute in the corner any time.</div></div>`;
  }
  function lightPhrases(root) {
    const spans = [...(root || document).querySelectorAll(".rt-phr.flow span")]; if (!spans.length) return;
    spans.forEach((s, i) => setTimeout(() => s.classList.add("on"), 900 + i * 2600));
  }

  (function styleNow() { if (!document.getElementById("amy-ritual-style")) { const st = document.createElement("style"); st.id = "amy-ritual-style"; st.textContent = css; document.head.appendChild(st); } })();

  // For visitors who go straight to the conversation: the same invitation on the welcome screen,
  // and the clearing is always one tap away in the menu.
  function offerInChat() {
    try {
      const menu = document.getElementById("menu");
      if (menu && !document.getElementById("menuRitual")) {
        const b = document.createElement("button"); b.id = "menuRitual"; b.textContent = "Clear the cords";
        b.onclick = () => { menu.classList.remove("open"); preload(); play(); };
        const hr = menu.querySelector("hr"); menu.insertBefore(b, hr || null);
      }
      const lead = document.querySelector("#welcome .lead");
      if (lead && !asked() && !document.getElementById("rtOffer")) {
        const o = document.createElement("div"); o.id = "rtOffer"; o.className = "rt-offer";
        o.innerHTML = `<span>Before we begin, would you like to gently clear the energetic cords of what you are carrying? It takes one breath.</span><button type="button" data-a="yes">Yes, let's clear</button><button type="button" data-a="no">Not now</button>`;
        o.querySelector("[data-a=yes]").onclick = () => {
          markAsked(); preload(); play();
          o.innerHTML = `<span>Breathe in. As you breathe out, say softly:</span>${phrasesHTML(true)}`; lightPhrases(o);
          setTimeout(() => o.remove(), 16000);
        };
        o.querySelector("[data-a=no]").onclick = () => { markAsked(); o.remove(); };
        lead.insertAdjacentElement("afterend", o);
      }
    } catch (e) { /* never block the conversation */ }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", offerInChat); else offerInChat();

  window.AMYRitual = { play, stop, integrate, ground, asked, markAsked, cardHTML, clearingHTML, lightPhrases, preload, playing: () => !!current };
})();
