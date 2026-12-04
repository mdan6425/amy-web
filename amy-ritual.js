/* AMY's opening ritual: before any questions, AMY asks whether it is okay to clear the
   energetic cords of whatever the visitor is carrying while the Ho'oponopono prayer plays.
   The song is the official YouTube embed ("Ho'oponopono - Full Song, Meditation, Prayer for
   Forgiveness" by Wakes). YouTube's terms require the video itself to stay visible, so it plays
   in a small card the visitor can close at any time. It loads only after they say yes, from
   YouTube's privacy-enhanced domain. */
(function () {
  "use strict";
  const VIDEO = "CMl2T4-oq5U";
  const KEY = "amy_ritual_asked";
  let box = null, player = null, apiP = null;

  const css = `
  #amyRitual { position: fixed; z-index: 60; width: 212px; box-sizing: border-box; border-radius: 14px; overflow: hidden; background: rgba(20,10,13,.94); border: 1px solid rgba(214,168,92,.5); box-shadow: 0 12px 36px rgba(0,0,0,.5); color: #f3e6cf; right: 16px; bottom: 16px; }
  #amyRitual[hidden] { display: none; }
  #amyRitual .rt-head { display: flex; align-items: center; gap: 6px; padding: 5px 6px 5px 10px; font-size: 11px; letter-spacing: .05em; }
  #amyRitual .rt-head b { font-weight: 400; color: #e8c27a; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #amyRitual .rt-head button { font: inherit; font-size: 13px; line-height: 1; width: 22px; height: 22px; padding: 0; border-radius: 50%; border: 1px solid rgba(214,168,92,.45); background: transparent; color: #e8c27a; cursor: pointer; }
  #amyRitual .rt-vid { position: relative; width: 210px; height: 210px; background: #000; } /* YouTube needs at least 200 x 200 fully visible to play */
  #amyRitual .rt-vid iframe { width: 100%; height: 100%; border: 0; display: block; }
  #amyRitual .rt-wait { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; padding: 14px; font-size: 12px; line-height: 1.5; color: rgba(243,230,207,.85); background: radial-gradient(circle at 50% 45%, rgba(232,194,122,.18), #0b0508 70%); pointer-events: none; transition: opacity .6s ease; }
  #amyRitual .rt-wait.gone { opacity: 0; }
  #amyRitual .rt-foot { padding: 4px 8px 5px; font-size: 9.5px; line-height: 1.35; color: rgba(243,230,207,.5); text-align: center; }
  /* Keep the corner clear: lift what normally sits there while the prayer plays. */
  body.rt-on .sky-caption { bottom: calc(clamp(16px, 3vw, 32px) + 274px) !important; }
  body.rt-on .sp-right { bottom: 292px !important; }
  @media (max-width: 760px) { #amyRitual { right: 10px; bottom: auto; top: 62px; } }
  .rt-offer { margin-top: 14px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 14px; color: rgba(243,230,207,.75); }
  .rt-offer button { font: inherit; font-size: 13px; padding: 6px 14px; border-radius: 99px; border: 1px solid rgba(214,168,92,.5); background: transparent; color: #e8c27a; cursor: pointer; }
  .rt-card .rt-phr { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; }
  .rt-card .rt-phr span { padding: 7px 8px; border-radius: 10px; border: 1px solid rgba(214,168,92,.25); background: rgba(214,168,92,.07); text-align: center; font-size: 14px; }
  `;

  function mount() {
    if (box) return;
    box = document.createElement("div"); box.id = "amyRitual"; box.hidden = true; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Ho'oponopono prayer");
    box.innerHTML = `<div class="rt-head"><b title="I'm sorry · Please forgive me · Thank you · I love you">&#9835;&#xFE0E; Ho'oponopono</b><button type="button" data-a="close" aria-label="Stop the prayer and close" title="Stop and close">&#10005;&#xFE0E;</button></div>
      <div class="rt-vid"><div id="amyRitualPlayer"></div><div class="rt-wait">&#9835;&#xFE0E; The prayer is starting…</div></div>
      <div class="rt-foot">Hawaiian prayer of forgiveness · Song by Wakes</div>`;
    box.querySelector("[data-a=close]").onclick = stop;
    document.body.appendChild(box);
    window.addEventListener("amy-voice", () => { try { if (player && player.setVolume) player.setVolume(volume()); } catch (e) { /* ignore */ } });
  }

  // Softer under AMY's voice so the two never compete.
  const volume = () => (typeof S !== "undefined" && S.voiceOn ? 30 : 60);

  function loadAPI() {
    if (apiP) return apiP;
    apiP = new Promise((resolve, reject) => {
      if (window.YT && window.YT.Player) return resolve();
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { try { if (prev) prev(); } catch (e) { /* ignore */ } resolve(); };
      const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => reject(new Error("youtube")); document.head.appendChild(s);
    });
    return apiP;
  }

  function fallback() {
    const v = box.querySelector(".rt-vid");
    v.innerHTML = `<div style="height:100%;display:grid;place-items:center;text-align:center;padding:16px;font-size:13px;line-height:1.5">The prayer could not play here.<br><a href="https://www.youtube.com/watch?v=${VIDEO}" target="_blank" rel="noopener" style="color:#e8c27a">Open it on YouTube</a></div>`;
  }

  const waitEl = () => box && box.querySelector(".rt-wait");
  const started = () => { const w = waitEl(); if (w) w.classList.add("gone"); };
  // Load YouTube's player while AMY is still asking, so "yes" starts the prayer quickly.
  function preload() { loadAPI().catch(() => {}); }

  async function play() {
    mount(); box.hidden = false; document.body.classList.add("rt-on");
    try { await loadAPI(); } catch (e) { fallback(); return; }
    if (player && player.playVideo) { try { player.seekTo(0); player.playVideo(); } catch (e) { /* ignore */ } return; }
    setTimeout(() => { const w = waitEl(); if (w && !w.classList.contains("gone")) w.innerHTML = "Tap the video to start the prayer."; w && (w.style.pointerEvents = "none"); }, 9000);
    player = new YT.Player("amyRitualPlayer", {
      host: "https://www.youtube-nocookie.com", videoId: VIDEO, width: "100%", height: "100%",
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: (e) => { try { e.target.setVolume(volume()); e.target.playVideo(); } catch (x) { /* ignore */ }
          setTimeout(() => { try { if (e.target.getPlayerState() !== 1) { const w = waitEl(); if (w) { w.classList.remove("gone"); w.innerHTML = "Tap &#9654;&#xFE0E; to start the prayer"; w.style.background = "rgba(11,5,8,.55)"; w.style.alignItems = "end"; w.style.paddingBottom = "18px"; } } } catch (x) { /* ignore */ } }, 3500); },
        onStateChange: (e) => { if (e.data === 1) started(); if (e.data === 0) setTimeout(() => { if (box) box.hidden = true; document.body.classList.remove("rt-on"); }, 1500); }, // playing: clear the veil; ended: fold away quietly
        onError: () => fallback(),
      },
    });
  }

  function stop() { try { if (player && player.stopVideo) player.stopVideo(); } catch (e) { /* ignore */ } if (box) box.hidden = true; document.body.classList.remove("rt-on"); }

  function asked() { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function markAsked() { try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* ignore */ } }

  // The card AMY shows while she asks.
  function cardHTML() {
    return `<div class="rt-card"><div class="eyebrow">A Hawaiian practice · Ho'oponopono</div><div class="rv-big">Clearing the cords</div>
      <div class="rv-sub">Four phrases of reconciliation and forgiveness, for you and for the people around you.</div>
      <div class="rt-phr"><span>I'm sorry</span><span>Please forgive me</span><span>Thank you</span><span>I love you</span></div></div>`;
  }

  (function styleNow() { if (!document.getElementById("amy-ritual-style")) { const st = document.createElement("style"); st.id = "amy-ritual-style"; st.textContent = css; document.head.appendChild(st); } })();
  // For visitors who go straight to the conversation: the same invitation on the welcome screen,
  // and the prayer is always one tap away in the menu.
  function offerInChat() {
    try {
      const menu = document.getElementById("menu");
      if (menu && !document.getElementById("menuRitual")) {
        const b = document.createElement("button"); b.id = "menuRitual"; b.textContent = "Ho'oponopono prayer";
        b.onclick = () => { menu.classList.remove("open"); play(); };
        const hr = menu.querySelector("hr"); menu.insertBefore(b, hr || null);
      }
      const lead = document.querySelector("#welcome .lead");
      if (lead && !asked() && !document.getElementById("rtOffer")) {
        const o = document.createElement("div"); o.id = "rtOffer"; o.className = "rt-offer";
        o.innerHTML = `<span>Before we begin, would you like to clear the energetic cords of what you are carrying?</span><button type="button" data-a="yes">Yes, play the Ho'oponopono prayer</button><button type="button" data-a="no">Not now</button>`;
        o.querySelector("[data-a=yes]").onclick = () => { markAsked(); o.remove(); play(); };
        o.querySelector("[data-a=no]").onclick = () => { markAsked(); o.remove(); };
        o.addEventListener("pointerenter", preload, { once: true });
        lead.insertAdjacentElement("afterend", o);
      }
    } catch (e) { /* never block the conversation */ }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", offerInChat); else offerInChat();

  window.AMYRitual = { play, stop, asked, markAsked, cardHTML, preload };
})();
