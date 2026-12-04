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
  #amyRitual { position: fixed; z-index: 60; width: 356px; border-radius: 16px; overflow: hidden; background: rgba(20,10,13,.94); border: 1px solid rgba(214,168,92,.55); box-shadow: 0 18px 50px rgba(0,0,0,.5); color: #f3e6cf; right: 20px; bottom: 20px; }
  body.in-portal #amyRitual { right: auto; left: 50%; transform: translateX(-50%); bottom: 16px; }
  #amyRitual[hidden] { display: none; }
  #amyRitual .rt-head { display: flex; align-items: center; gap: 8px; padding: 8px 10px 8px 14px; font-size: 12px; letter-spacing: .06em; }
  #amyRitual .rt-head b { font-weight: 400; color: #e8c27a; flex: 1; }
  #amyRitual .rt-head button { font: inherit; font-size: 12px; padding: 3px 10px; border-radius: 99px; border: 1px solid rgba(214,168,92,.45); background: transparent; color: #e8c27a; cursor: pointer; }
  #amyRitual .rt-vid { width: 356px; height: 200px; background: #000; }
  #amyRitual .rt-vid iframe { width: 100%; height: 100%; border: 0; display: block; }
  #amyRitual .rt-foot { padding: 7px 14px 9px; font-size: 12px; line-height: 1.45; color: rgba(243,230,207,.75); text-align: center; letter-spacing: .03em; }
  #amyRitual .rt-foot i { font-style: normal; color: rgba(243,230,207,.45); font-size: 10.5px; display: block; margin-top: 2px; }
  @media (max-width: 760px) {
    #amyRitual, body.in-portal #amyRitual { left: 50%; right: auto; transform: translateX(-50%); top: 58px; bottom: auto; width: min(356px, calc(100vw - 20px)); }
    #amyRitual .rt-vid { width: 100%; height: 200px; }
  }
  .rt-card .rt-phr { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; }
  .rt-card .rt-phr span { padding: 7px 8px; border-radius: 10px; border: 1px solid rgba(214,168,92,.25); background: rgba(214,168,92,.07); text-align: center; font-size: 14px; }
  `;

  function mount() {
    if (box) return;
    box = document.createElement("div"); box.id = "amyRitual"; box.hidden = true; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Ho'oponopono prayer");
    box.innerHTML = `<div class="rt-head"><b>&#9835;&#xFE0E; Ho'oponopono prayer</b><button type="button" data-a="close" aria-label="Stop the prayer and close">Close</button></div>
      <div class="rt-vid"><div id="amyRitualPlayer"></div></div>
      <div class="rt-foot">I'm sorry · Please forgive me · Thank you · I love you<i>A Hawaiian practice of reconciliation and forgiveness. Song by Wakes, from YouTube.</i></div>`;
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

  async function play() {
    mount(); box.hidden = false;
    try { await loadAPI(); } catch (e) { fallback(); return; }
    if (player && player.playVideo) { try { player.seekTo(0); player.playVideo(); } catch (e) { /* ignore */ } return; }
    player = new YT.Player("amyRitualPlayer", {
      host: "https://www.youtube-nocookie.com", videoId: VIDEO, width: "100%", height: "100%",
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: (e) => { try { e.target.setVolume(volume()); e.target.playVideo(); } catch (x) { /* ignore */ } },
        onStateChange: (e) => { if (e.data === 0) setTimeout(() => { if (box) box.hidden = true; }, 1500); }, // ended: fold away quietly
        onError: () => fallback(),
      },
    });
  }

  function stop() { try { if (player && player.stopVideo) player.stopVideo(); } catch (e) { /* ignore */ } if (box) box.hidden = true; }

  function asked() { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function markAsked() { try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* ignore */ } }

  // The card AMY shows while she asks.
  function cardHTML() {
    return `<div class="rt-card"><div class="eyebrow">A Hawaiian practice · Ho'oponopono</div><div class="rv-big">Clearing the cords</div>
      <div class="rv-sub">Four phrases of reconciliation and forgiveness, for you and for the people around you.</div>
      <div class="rt-phr"><span>I'm sorry</span><span>Please forgive me</span><span>Thank you</span><span>I love you</span></div></div>`;
  }

  (function styleNow() { if (!document.getElementById("amy-ritual-style")) { const st = document.createElement("style"); st.id = "amy-ritual-style"; st.textContent = css; document.head.appendChild(st); } })();
  window.AMYRitual = { play, stop, asked, markAsked, cardHTML };
})();
