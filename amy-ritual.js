/* AMY's opening ritual: before any questions, AMY asks whether it is okay to clear the
   energetic cords of whatever the visitor is carrying while Ho'oponopono music plays.
   The music is original and made live in the browser (handpan notes in D Kurd, a soft drone,
   a singing bowl at each of the four phrases), so it is music only: no video, no download,
   no third party, and nothing to license. */
(function () {
  "use strict";
  const KEY = "amy_ritual_asked";
  const PHRASES = ["I'm sorry", "Please forgive me", "Thank you", "I love you"];
  // D Kurd handpan: the classic calm, slightly melancholy scale.
  const SCALE = [146.83, 220.0, 233.08, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0];
  const LIMIT_MS = 12 * 60 * 1000; // a gentle fade after twelve minutes
  let box = null, ctx = null, master = null, bus = null, timers = [], playing = false, step = 0, phrase = 0, startedAt = 0, droneNodes = [];

  const css = `
  #amyRitual { position: fixed; z-index: 60; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 8px; padding: 7px 8px 7px 12px; border-radius: 99px; background: rgba(20,10,13,.92); border: 1px solid rgba(214,168,92,.5); box-shadow: 0 10px 30px rgba(0,0,0,.45); color: #f3e6cf; font-size: 12.5px; max-width: calc(100vw - 32px); }
  #amyRitual[hidden] { display: none; }
  #amyRitual .rt-note { color: #e8c27a; animation: rtpulse 2.4s ease-in-out infinite; }
  #amyRitual.paused .rt-note { animation: none; opacity: .5; }
  @keyframes rtpulse { 50% { opacity: .35; } }
  #amyRitual .rt-text { display: grid; line-height: 1.25; min-width: 118px; }
  #amyRitual .rt-text b { font-weight: 400; letter-spacing: .04em; }
  #amyRitual .rt-text span { font-size: 10.5px; color: rgba(243,230,207,.5); }
  #amyRitual .rt-ph { transition: opacity .8s ease; }
  #amyRitual button { font: inherit; font-size: 12px; line-height: 1; width: 26px; height: 26px; padding: 0; border-radius: 50%; border: 1px solid rgba(214,168,92,.45); background: transparent; color: #e8c27a; cursor: pointer; flex: none; }
  @media (max-width: 760px) { #amyRitual { right: 10px; bottom: auto; top: 60px; } }
  .rt-card .rt-phr { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; }
  .rt-card .rt-phr span { padding: 7px 8px; border-radius: 10px; border: 1px solid rgba(214,168,92,.25); background: rgba(214,168,92,.07); text-align: center; font-size: 14px; }
  .rt-offer { margin-top: 14px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 14px; color: rgba(243,230,207,.75); }
  .rt-offer button { font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 99px; border: 1px solid rgba(214,168,92,.5); background: transparent; color: #e8c27a; cursor: pointer; }
  `;

  function mount() {
    if (box) return;
    box = document.createElement("div"); box.id = "amyRitual"; box.hidden = true; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Ho'oponopono music");
    box.innerHTML = `<span class="rt-note" aria-hidden="true">&#9835;&#xFE0E;</span><div class="rt-text"><b class="rt-ph">${PHRASES[0]}</b><span>Ho'oponopono · music</span></div>
      <button type="button" data-a="pause" aria-label="Pause the music" title="Pause">&#10074;&#10074;&#xFE0E;</button><button type="button" data-a="close" aria-label="Stop the music" title="Stop">&#10005;&#xFE0E;</button>`;
    box.querySelector("[data-a=close]").onclick = stop;
    box.querySelector("[data-a=pause]").onclick = togglePause;
    document.body.appendChild(box);
    window.addEventListener("amy-voice", () => setLevel(0.8));
  }

  // Softer under AMY's voice so the two never compete.
  const level = () => (typeof S !== "undefined" && S.voiceOn ? 0.32 : 0.6);
  function setLevel(sec) { if (master && ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(level(), ctx.currentTime, sec || 0.8); } }

  // A soft hall: a decaying noise impulse.
  function reverb() {
    const len = Math.floor(ctx.sampleRate * 4.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const cv = ctx.createConvolver(); cv.buffer = ir; return cv;
  }

  function setup() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.0001;
    const tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 3200;
    const wet = ctx.createGain(); wet.gain.value = 0.55; const dry = ctx.createGain(); dry.gain.value = 0.7;
    bus = ctx.createGain(); const rv = reverb();
    bus.connect(dry); bus.connect(rv); rv.connect(wet); dry.connect(tone); wet.connect(tone); tone.connect(master); master.connect(ctx.destination);
    return true;
  }

  // One handpan note: a warm fundamental, its octave and a soft fifth, struck and left to ring.
  function pan(freq, when, vel) {
    const out = ctx.createGain(); out.connect(bus);
    [[1, 1], [2, 0.32], [3, 0.08]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = freq * mult; o.detune.value = (Math.random() - 0.5) * 6;
      g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(0.22 * vel * amp, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + (mult === 1 ? 3.8 : 1.8));
      o.connect(g); g.connect(out); o.start(when); o.stop(when + 4);
    });
  }

  // A singing bowl: inharmonic partials with a long, slow bloom.
  function bowl(when) {
    const base = 196, out = ctx.createGain(); out.connect(bus);
    [[1, 0.16], [2.76, 0.07], [5.4, 0.03], [8.93, 0.012]].forEach(([r, amp]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = base * r;
      const wob = ctx.createOscillator(), wg = ctx.createGain(); wob.frequency.value = 3.2 + Math.random(); wg.gain.value = amp * 0.25; wob.connect(wg); wg.connect(g.gain);
      g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(amp, when + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, when + 9);
      o.connect(g); g.connect(out); o.start(when); o.stop(when + 9.2); wob.start(when); wob.stop(when + 9.2);
    });
  }

  function drone() {
    [[73.42, 0.05], [110.0, 0.03], [146.83, 0.018]].forEach(([f, amp]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = "sine"; o.frequency.value = f; g.gain.value = amp; lfo.frequency.value = 0.05 + Math.random() * 0.05; lg.gain.value = amp * 0.6;
      lfo.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(bus); o.start(); lfo.start(); droneNodes.push(o, lfo);
    });
  }

  // A slow, wandering melody; every sixteen notes a bowl and the next of the four phrases.
  let idx = 4;
  function tick() {
    if (!playing || !ctx) return;
    if (Date.now() - startedAt > LIMIT_MS) { fadeOut(); return; }
    const t = ctx.currentTime + 0.05;
    if (step % 16 === 0) { bowl(t); showPhrase(); }
    idx = Math.max(0, Math.min(SCALE.length - 1, idx + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
    pan(SCALE[idx], t, 0.7 + Math.random() * 0.3);
    if (Math.random() < 0.22) pan(SCALE[Math.max(0, idx - 2)], t + 0.18, 0.45);
    if (step % 8 === 0) pan(SCALE[0], t, 0.5); // the ding, the low centre note
    step++;
    timers.push(setTimeout(tick, 900 + Math.random() * 900 + (step % 4 === 0 ? 900 : 0)));
  }

  function showPhrase() {
    const el = box && box.querySelector(".rt-ph"); if (!el) return;
    el.style.opacity = 0; setTimeout(() => { el.textContent = PHRASES[phrase % 4]; el.style.opacity = 1; phrase++; }, 500);
  }

  function play() {
    mount(); box.hidden = false; box.classList.remove("paused");
    try {
      if (!ctx && !setup()) { box.querySelector(".rt-text span").textContent = "Music is not supported here"; return; }
      if (ctx.state === "suspended") ctx.resume(); // must happen inside the tap
    } catch (e) { return; }
    if (playing) return;
    playing = true; startedAt = Date.now(); step = 0; phrase = 0;
    if (!droneNodes.length) drone();
    setLevel(1.5); tick();
    const pb = box.querySelector("[data-a=pause]"); pb.innerHTML = "&#10074;&#10074;&#xFE0E;"; pb.setAttribute("aria-label", "Pause the music");
  }

  function togglePause() {
    if (!ctx) return;
    const pb = box.querySelector("[data-a=pause]");
    if (ctx.state === "running") { ctx.suspend(); box.classList.add("paused"); pb.innerHTML = "&#9654;&#xFE0E;"; pb.setAttribute("aria-label", "Play the music"); }
    else { ctx.resume(); box.classList.remove("paused"); pb.innerHTML = "&#10074;&#10074;&#xFE0E;"; pb.setAttribute("aria-label", "Pause the music"); }
  }

  function halt() { playing = false; timers.forEach(clearTimeout); timers = []; }
  function fadeOut() {
    halt(); if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.0001, ctx.currentTime, 2.5);
    setTimeout(() => { try { droneNodes.forEach((n) => n.stop()); } catch (e) { /* ignore */ } droneNodes = []; if (box) box.hidden = true; try { ctx.suspend(); } catch (e) { /* ignore */ } }, 9000);
  }
  function stop() {
    halt(); if (box) box.hidden = true;
    if (ctx) { try { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3); droneNodes.forEach((n) => n.stop(ctx.currentTime + 1.5)); } catch (e) { /* ignore */ } droneNodes = []; }
  }

  function asked() { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function markAsked() { try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* ignore */ } }

  // The card AMY shows while she asks.
  function cardHTML() {
    return `<div class="rt-card"><div class="eyebrow">A Hawaiian practice · Ho'oponopono</div><div class="rv-big">Clearing the cords</div>
      <div class="rv-sub">Four phrases of reconciliation and forgiveness, for you and for the people around you.</div>
      <div class="rt-phr"><span>I'm sorry</span><span>Please forgive me</span><span>Thank you</span><span>I love you</span></div></div>`;
  }

  // For visitors who go straight to the conversation: the same invitation on the welcome screen,
  // and the music is always one tap away in the menu.
  function offerInChat() {
    try {
      const menu = document.getElementById("menu");
      if (menu && !document.getElementById("menuRitual")) {
        const b = document.createElement("button"); b.id = "menuRitual"; b.textContent = "Ho'oponopono music";
        b.onclick = () => { menu.classList.remove("open"); play(); };
        const hr = menu.querySelector("hr"); menu.insertBefore(b, hr || null);
      }
      const lead = document.querySelector("#welcome .lead");
      if (lead && !asked() && !document.getElementById("rtOffer")) {
        const o = document.createElement("div"); o.id = "rtOffer"; o.className = "rt-offer";
        o.innerHTML = `<span>Before we begin, would you like to clear the energetic cords of what you are carrying?</span><button type="button" data-a="yes">Yes, play the Ho'oponopono music</button><button type="button" data-a="no">Not now</button>`;
        o.querySelector("[data-a=yes]").onclick = () => { markAsked(); o.remove(); play(); };
        o.querySelector("[data-a=no]").onclick = () => { markAsked(); o.remove(); };
        lead.insertAdjacentElement("afterend", o);
      }
    } catch (e) { /* never block the conversation */ }
  }

  (function styleNow() { if (!document.getElementById("amy-ritual-style")) { const st = document.createElement("style"); st.id = "amy-ritual-style"; st.textContent = css; document.head.appendChild(st); } })();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", offerInChat); else offerInChat();
  window.AMYRitual = { play, stop, asked, markAsked, cardHTML, preload: () => {} };
})();
