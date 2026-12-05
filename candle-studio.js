/* AMY candle studio ("Create my candle"): a quick, intention-first way to build a personal candle.
   The candle and soul card change as the person chooses; birth details are optional and only enrich
   the symbolism; nothing is sold here yet. Orders open in Phase 2, so "Reserve my candle" keeps the
   approved candle on this device. Everything personal stays in this browser. */
(function () {
  "use strict";
  const KEY = "amy_candle_v1";
  const $ = (s, r = document) => r.querySelector(s);
  const escH = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const NEUTRAL = { glass: "#e8ddd0", wax: "#f7efe4" };
  const INTENTS = [
    ["love", "Love and renewal"],
    ["money", "Money and open roads"],
    ["protection", "Protection and clearing"],
    ["peace", "Peace and family"],
  ];

  const css = `
  #studio { position: fixed; inset: 0; z-index: 58; overflow-y: auto; background: radial-gradient(ellipse at 30% 0%, #3a1622, #140a0f 65%); color: #f3e6cf; font-family: Newsreader, Georgia, serif; }
  #studio[hidden] { display: none; }
  #studio .st-top { position: sticky; top: 0; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px clamp(16px, 4vw, 40px); background: rgba(20,10,15,.88); backdrop-filter: blur(8px); border-bottom: 1px solid rgba(214,168,92,.2); }
  #studio .st-top b { font: 400 15px Marcellus, serif; letter-spacing: .22em; color: #e8c27a; }
  #studio .st-top button { font: inherit; font-size: 14px; background: none; border: 1px solid rgba(214,168,92,.45); color: #f0cf88; border-radius: 99px; padding: 7px 14px; cursor: pointer; }
  #studio .st-wrap { max-width: 1180px; margin: 0 auto; padding: 22px clamp(16px, 4vw, 40px) 80px; display: grid; grid-template-columns: minmax(300px, 460px) 1fr; gap: clamp(20px, 4vw, 56px); align-items: start; }
  #studio .st-stage { position: sticky; top: 74px; display: grid; place-items: center; min-height: 520px; }
  #studio .st-scene { position: relative; width: 100%; max-width: 420px; height: 500px; }
  #studio .st-candle { position: absolute; left: 6%; bottom: 0; width: 58%; }
  #studio .st-card { position: absolute; right: 0; bottom: 6px; width: 46%; transform: rotate(5deg); transform-origin: bottom left; filter: drop-shadow(0 18px 30px rgba(0,0,0,.5)); transition: transform .6s ease; }
  #studio .st-ref { margin-top: 10px; font-size: 12.5px; color: rgba(243,230,207,.55); text-align: center; }
  #studio h1 { font: 400 clamp(28px, 3.4vw, 40px)/1.15 'Cormorant Garamond', Marcellus, serif; margin: 0 0 6px; color: #fff4e2; }
  #studio .st-lead { margin: 0 0 22px; color: rgba(243,230,207,.75); font-size: 16px; }
  #studio .st-step { border-top: 1px solid rgba(214,168,92,.2); padding: 18px 0; }
  #studio .st-step h2 { font: 400 13px Marcellus, serif; letter-spacing: .18em; text-transform: uppercase; color: #e8c27a; margin: 0 0 10px; }
  #studio .st-step p.q { margin: 0 0 10px; font-size: 17px; color: #fff4e2; }
  #studio .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  #studio .chip2 { font: inherit; font-size: 15px; padding: 8px 14px; border-radius: 99px; border: 1px solid rgba(214,168,92,.45); background: transparent; color: #f3e6cf; cursor: pointer; }
  #studio .chip2[aria-pressed="true"] { background: rgba(214,168,92,.2); border-color: #e8c27a; color: #fff4e2; }
  #studio label.f { display: block; font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: #c9b49a; margin: 12px 0 4px; }
  #studio input[type=text], #studio input[type=date], #studio input[type=time], #studio textarea { width: 100%; font: inherit; font-size: 16px; color: #f3e6cf; background: rgba(10,5,8,.6); border: 1px solid rgba(214,168,92,.35); border-radius: 12px; padding: 10px 12px; }
  #studio textarea { resize: vertical; min-height: 64px; }
  #studio .cp input { width: 100%; font: inherit; font-size: 16px; color: #f3e6cf; background: rgba(10,5,8,.6); border: 1px solid rgba(214,168,92,.35); border-radius: 12px; padding: 10px 12px; }
  #studio .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  #studio .hint { font-size: 14.5px; color: rgba(243,230,207,.6); margin: 6px 0 0; }
  #studio .sugg { font-size: 14px; color: #f0cf88; margin: 8px 0 0; min-height: 18px; }
  #studio details > summary { cursor: pointer; color: #f0cf88; font-size: 15px; }
  #studio .chk { display: flex; gap: 8px; align-items: flex-start; font-size: 15px; margin-top: 10px; }
  #studio .why { display: grid; gap: 12px; }
  #studio .why div { padding: 12px 14px; border-radius: 14px; border: 1px solid rgba(214,168,92,.3); background: rgba(214,168,92,.06); }
  #studio .why b { display: block; font: 400 12px Marcellus, serif; letter-spacing: .16em; text-transform: uppercase; color: #e8c27a; margin-bottom: 4px; }
  #studio .why p { margin: 4px 0 0; font-size: 15px; line-height: 1.5; }
  #studio .days { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 6px; }
  #studio .days li { font-size: 14.5px; line-height: 1.45; } #studio .days li b { color: #e8c27a; font-weight: 400; }
  #studio .bundles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  #studio .bundle { display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; text-align: left; font: inherit; color: inherit; cursor: pointer; padding: 14px; border-radius: 16px; border: 1px solid rgba(214,168,92,.35); background: rgba(26,12,18,.7); }
  #studio .bundle[aria-pressed="true"] { border-color: #e8c27a; background: rgba(214,168,92,.12); }
  #studio .bundle h3 { margin: 0; font: 400 19px 'Cormorant Garamond', serif; color: #fff4e2; }
  #studio .bundle .pr { font-size: 22px; color: #f0cf88; margin: 4px 0 6px; }
  #studio .bundle ul { margin: 0; padding-left: 16px; font-size: 14.5px; color: rgba(243,230,207,.78); }
  .lights { display: flex; align-items: flex-end; justify-content: center; height: 128px; padding-top: 8px; }
  .lights span { display: block; width: 30%; margin: 0 -7%; filter: drop-shadow(0 10px 14px rgba(0,0,0,.45)); }
  .lights span.mid { width: 36%; }
  .lights.n1 span { width: 44%; } .lights.n5 span { width: 26%; margin: 0 -6%; } .lights.n5 span.mid { width: 31%; }
  #studio .bundle .lights { width: 100%; margin-bottom: 8px; }
  #studio .bundle .sh { font-size: 12.5px; color: rgba(243,230,207,.6); margin: -2px 0 6px; }
  #studio .paths { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  #studio .total { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin: 16px 0 4px; font-size: 17px; }
  #studio .total b { font-size: 24px; color: #fff4e2; font-weight: 400; }
  #studio .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
  #studio .btn1 { font: inherit; font-size: 16px; padding: 12px 22px; border-radius: 99px; border: 0; background: linear-gradient(180deg, #f0cf88, #c9963f); color: #1b0d14; cursor: pointer; }
  #studio .btn2 { font: inherit; font-size: 15px; padding: 11px 18px; border-radius: 99px; border: 1px solid rgba(214,168,92,.5); background: transparent; color: #f0cf88; cursor: pointer; text-decoration: none; }
  #studio .note { margin-top: 14px; padding: 14px; border-radius: 14px; border: 1px solid rgba(214,168,92,.4); background: rgba(214,168,92,.08); font-size: 15px; line-height: 1.5; }
  #studio [hidden] { display: none !important; }
  #studio .st-topr { display: flex; gap: 8px; }
  #studio .st-steps { list-style: none; display: flex; gap: 6px; padding: 0; margin: 0 0 18px; counter-reset: s; }
  #studio .st-steps li { counter-increment: s; font: 400 12px Marcellus, serif; letter-spacing: .16em; text-transform: uppercase; color: rgba(243,230,207,.45); padding: 6px 12px; border-radius: 99px; border: 1px solid rgba(214,168,92,.18); }
  #studio .st-steps li::before { content: counter(s) " · "; }
  #studio .st-steps li.on { color: #f0cf88; border-color: #e8c27a; background: rgba(214,168,92,.1); }
  #studio .st-steps li.done { color: rgba(240,207,136,.75); }
  #studio .st-eyebrow { font: 400 12px Marcellus, serif; letter-spacing: .32em; text-transform: uppercase; color: #e8c27a; margin: 0 0 6px; }
  #studio .st-quote { margin: 8px 0 22px; padding: 18px 22px; border-left: 2px solid #e8c27a; font: italic 500 clamp(22px, 2.2vw, 28px)/1.35 'Cormorant Garamond', serif; color: #fff1dc; background: rgba(214,168,92,.06); border-radius: 0 14px 14px 0; }
  #studio .st-more { margin-top: 14px; } #studio .st-more summary { font-size: 16px; }
  #studio .st-arrives { margin-top: 16px; padding: 14px 16px; border-radius: 14px; border: 1px solid rgba(214,168,92,.3); }
  #studio .st-arrives b { display: block; font: 400 12px Marcellus, serif; letter-spacing: .16em; text-transform: uppercase; color: #e8c27a; margin-bottom: 4px; }
  #studio .st-arrives p { margin: 0; font-size: 15.5px; line-height: 1.5; }
  #studio.revealing .st-scene { transform: scale(1.06); transform-origin: 50% 80%; transition: transform .8s ease; }
  #studio .why p, #studio .days li { font-size: 16px; }
  #studio .coll { margin-top: 18px; padding: 18px; border-radius: 18px; border: 1px solid rgba(232,194,122,.55); background: radial-gradient(ellipse at 50% 0%, rgba(214,168,92,.12), transparent 60%), rgba(26,12,18,.75); }
  #studio .coll h3 { margin: 0 0 4px; font: 500 24px 'Cormorant Garamond', serif; color: #fff4e2; }
  #studio .coll-row { display: flex; justify-content: center; align-items: flex-end; gap: 4px; margin: 14px 0 6px; }
  #studio .coll-row button { flex: 1; max-width: 104px; background: none; border: 1px solid transparent; border-radius: 14px; padding: 6px 4px 8px; color: inherit; font: inherit; cursor: pointer; }
  #studio .coll-row button[aria-pressed="true"] { border-color: #e8c27a; background: rgba(214,168,92,.1); }
  #studio .coll-row small { display: block; font-size: 12.5px; line-height: 1.25; color: rgba(243,230,207,.8); margin-top: 4px; }
  #studio .coll-ed { display: grid; grid-template-columns: 170px 1fr; gap: 18px; align-items: start; margin-top: 10px; }
  #studio .coll-card { filter: drop-shadow(0 12px 22px rgba(0,0,0,.5)); }
  #studio .coll-cards { display: flex; gap: 8px; margin-top: 16px; overflow-x: auto; padding-bottom: 4px; }
  #studio .coll-cards span { flex: 0 0 auto; width: 96px; }
  @media (max-width: 600px) { #studio .coll-ed { grid-template-columns: 1fr; } #studio .coll-ed .coll-card { width: 170px; margin: 0 auto; } #studio .bundles { grid-template-columns: 1fr; } }
  #studio #stBuy { scroll-margin-top: 80px; }
  #studio h1:focus { outline: none; }
  #studio .fine { font-size: 12.5px; color: rgba(243,230,207,.55); margin-top: 18px; line-height: 1.5; }
  .amy-flame { transform-origin: 120px 86px; animation: amyFlick 3.2s ease-in-out infinite; }
  .amy-glow { animation: amyGlow 3.2s ease-in-out infinite; }
  .amy-unlit .amy-flame, .amy-unlit .amy-glow { display: none; }
  .amy-pulse { animation: amyPulse 1.2s ease; }
  @keyframes amyFlick { 0%,100% { transform: scale(1, 1) skewX(0deg); } 30% { transform: scale(.96, 1.05) skewX(1.5deg); } 60% { transform: scale(1.03, .97) skewX(-1.2deg); } }
  @keyframes amyGlow { 0%,100% { opacity: .85; } 50% { opacity: 1; } }
  @keyframes amyPulse { 0% { filter: drop-shadow(0 0 0 rgba(246,211,140,0)); } 40% { filter: drop-shadow(0 0 28px rgba(246,211,140,.6)); } 100% { filter: drop-shadow(0 0 0 rgba(246,211,140,0)); } }
  @media (prefers-reduced-motion: reduce) { .amy-flame, .amy-glow, .amy-pulse { animation: none; } #studio .st-card { transition: none; } }
  @media (max-width: 860px) {
    #studio .st-wrap { grid-template-columns: 1fr; }
    #studio .st-stage { position: static; min-height: 0; }
    #studio .st-scene { height: 330px; max-width: 340px; }
    #studio .bundles { grid-template-columns: 1fr; }
    #studio .st-top b { font-size: 12px; letter-spacing: .14em; }
  }`;

  /* ---------- The candle and the card, drawn in SVG ---------- */
  let uid = 0;
  function candleSVG(glass, wax, name, lit = true, opts = {}) {
    const id = "c" + (++uid), L = labelLines(name || "Your light"), sub = opts.sub == null ? "7-DAY RITUAL" : opts.sub;
    // A poured 7-day candle: thick tinted glass, wax lit from within, a melt pool, a curved paper label, a soft flame.
    return `<svg class="${lit ? "" : "amy-unlit"}" viewBox="0 0 240 390" role="img" aria-label="${escH(name ? name + " candle" : "A seven-day candle")}" style="width:100%;height:auto;overflow:visible">
      <defs>
        <filter id="${id}b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>
        <filter id="${id}b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
        <filter id="${id}b12" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="12"/></filter>
        <radialGradient id="${id}halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset=".4" stop-color="#f6b55a" stop-opacity=".18"/><stop offset="1" stop-color="#f6b55a" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3d6bd8" stop-opacity=".85"/><stop offset=".14" stop-color="#ff9b3d"/><stop offset=".5" stop-color="#ffc861"/><stop offset=".85" stop-color="#fff1c4"/><stop offset="1" stop-color="#fffaf0" stop-opacity=".2"/></linearGradient>
        <linearGradient id="${id}waxH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".18" stop-color="#000" stop-opacity=".08"/><stop offset=".42" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
        <linearGradient id="${id}waxV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a" stop-opacity="${lit ? ".55" : "0"}"/><stop offset=".22" stop-color="#ffcf80" stop-opacity="${lit ? ".18" : "0"}"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
        <linearGradient id="${id}glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6e6" stop-opacity=".55"/><stop offset=".06" stop-color="${glass}" stop-opacity=".28"/><stop offset=".5" stop-color="${glass}" stop-opacity=".06"/><stop offset=".94" stop-color="${glass}" stop-opacity=".28"/><stop offset="1" stop-color="#fff6e6" stop-opacity=".5"/></linearGradient>
        <linearGradient id="${id}label" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#16070c"/><stop offset=".22" stop-color="#3a1320"/><stop offset=".5" stop-color="#47182a"/><stop offset=".8" stop-color="#341019"/><stop offset="1" stop-color="#14060b"/></linearGradient>
        <linearGradient id="${id}pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e4" stop-opacity=".75"/><stop offset="1" stop-color="${wax}" stop-opacity="1"/></linearGradient>
        <clipPath id="${id}clip"><rect x="56" y="98" width="128" height="262" rx="6"/></clipPath>
      </defs>
      ${opts.tray ? `<defs><linearGradient id="${id}tray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d28c"/><stop offset=".45" stop-color="#a8752f"/><stop offset="1" stop-color="#4a2c10"/></linearGradient></defs>
      <ellipse cx="120" cy="378" rx="118" ry="17" fill="#000" opacity=".5" filter="url(#${id}b4)"/>
      <ellipse cx="120" cy="371" rx="114" ry="16" fill="url(#${id}tray)"/><ellipse cx="120" cy="368" rx="104" ry="12" fill="#2a1608" opacity=".55"/><ellipse cx="120" cy="368" rx="104" ry="12" fill="none" stroke="#f6dca0" stroke-width=".8" opacity=".7"/>` : ""}
      <ellipse cx="120" cy="372" rx="78" ry="9" fill="#000" opacity=".55" filter="url(#${id}b4)"/>
      <ellipse class="amy-glow" cx="120" cy="190" rx="118" ry="150" fill="url(#${id}halo)"/>
      <!-- the wax column, lit from the flame above -->
      <g clip-path="url(#${id}clip)">
        <rect x="56" y="98" width="128" height="262" fill="${wax}" style="transition:fill .9s ease"/>
        <rect x="56" y="98" width="128" height="262" fill="url(#${id}waxV)"/>
        <rect x="56" y="98" width="128" height="262" fill="url(#${id}waxH)"/>
        <ellipse class="amy-glow" cx="120" cy="118" rx="58" ry="34" fill="#ffcf75" opacity="${lit ? ".35" : "0"}" filter="url(#${id}b12)"/>
      </g>
      <!-- melt pool and wax surface -->
      <ellipse cx="120" cy="104" rx="64" ry="9" fill="${wax}"/>
      <ellipse cx="120" cy="104" rx="64" ry="9" fill="url(#${id}pool)" opacity="${lit ? ".9" : ".35"}"/>
      <ellipse cx="120" cy="105" rx="30" ry="4" fill="#fffdf6" opacity="${lit ? ".55" : ".2"}" filter="url(#${id}b1)"/>
      <!-- glass: thick walls, heavy base, rim -->
      <rect x="50" y="78" width="140" height="290" rx="12" fill="url(#${id}glass)" stroke="rgba(255,248,232,.35)" stroke-width="1.2" style="transition:all .9s ease"/>
      <path d="M52 352 Q120 372 188 352 L188 360 Q188 368 176 368 L64 368 Q52 368 52 360 Z" fill="${glass}" opacity=".55"/>
      <ellipse cx="120" cy="80" rx="70" ry="9" fill="none" stroke="rgba(255,250,238,.55)" stroke-width="1.6"/>
      <ellipse cx="120" cy="80" rx="66" ry="7" fill="none" stroke="rgba(255,250,238,.18)" stroke-width="1"/>
      <!-- dark printed label with a gold frame, wrapped on the glass -->
      <path d="M64 190 Q120 199 176 190 L176 296 Q120 305 64 296 Z" fill="url(#${id}label)"/>
      <path d="M69 196 Q120 204.5 171 196 L171 290 Q120 298.5 69 290 Z" fill="none" stroke="#c9a25a" stroke-width="1"/>
      <path d="M72 199.5 Q120 207.5 168 199.5 L168 286.5 Q120 294.5 72 286.5 Z" fill="none" stroke="#c9a25a" stroke-width=".45" opacity=".8"/>
      <text x="120" y="222" text-anchor="middle" font-family="Marcellus, serif" font-size="10.5" letter-spacing="4" fill="#e2c27e">AMY</text>
      <path d="M120 227 l2 4 l-2 4 l-2 -4 z" fill="#c9a25a"/><line x1="96" y1="231" x2="113" y2="231" stroke="#c9a25a" stroke-width=".6"/><line x1="127" y1="231" x2="144" y2="231" stroke="#c9a25a" stroke-width=".6"/>
      ${L.map((l, k, a) => `<text x="120" y="${(a.length > 1 ? 252 : 258) + k * 15}" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-style="italic" font-weight="600" font-size="${a.length > 1 ? 13.5 : 15}" fill="#f3e3c3">${escH(l)}</text>`).join("")}
      ${sub ? `<g stroke="#c9a25a" stroke-width=".6" opacity=".9">${[-50, -25, 0, 25, 50].map((d) => `<line x1="120" y1="276" x2="${120 + d * .16}" y2="${272 - Math.cos(d * Math.PI / 180) * 3}"/>`).join("")}</g><text x="120" y="283.5" text-anchor="middle" font-family="Marcellus, serif" font-size="6.5" letter-spacing="1.8" fill="#d9b874">${escH(sub)}</text>` : ""}
      <!-- reflections on the front of the glass -->
      <rect x="60" y="88" width="7" height="268" rx="3.5" fill="#fff" opacity=".22" filter="url(#${id}b1)"/>
      <rect x="71" y="90" width="2.5" height="262" rx="1.2" fill="#fff" opacity=".28"/>
      <rect x="170" y="92" width="5" height="258" rx="2.5" fill="#fff" opacity=".1" filter="url(#${id}b1)"/>
      <!-- wick and flame -->
      <path d="M120 103 Q118.5 94 121 86" stroke="#1d130d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="121" cy="86" r="1.6" fill="#ff7a2a" opacity="${lit ? "1" : "0"}"/>
      <g class="amy-flame">
        <ellipse cx="120" cy="62" rx="22" ry="34" fill="#ffc25e" opacity=".35" filter="url(#${id}b12)"/>
        <path d="M120 24 C128 44 134 58 131 72 C129 82 124 87 120 87 C116 87 111 82 109 72 C106 58 112 44 120 24Z" fill="url(#${id}fl)" filter="url(#${id}b1)"/>
        <path d="M120 50 C124 60 125.5 70 123.5 77 C122 81 118 81 116.5 77 C114.5 70 116 60 120 50Z" fill="#fffdf2" opacity=".85" filter="url(#${id}b1)"/>
      </g>
      ${opts.crystals ? crystalsSVG(id) : ""}
    </svg>`;
  }
  // A small cluster of rose quartz at the base, lit by the flame.
  function crystalsSVG(id) {
    const c = (x, y, w, h, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 L0 ${-h} L${w / 2} ${-h - w * .7} L${w} ${-h} L${w} 0 Z" fill="#e9c3c6" opacity=".92"/><path d="M${w / 2} ${-h - w * .7} L${w / 2} 0 L${w} 0 L${w} ${-h} Z" fill="#b98a95" opacity=".85"/><path d="M${w * .18} ${-4} L${w * .18} ${-h + 2}" stroke="#fff" stroke-width="1.2" opacity=".6"/></g>`;
    return `<g>${c(4, 372, 16, 30, -16)}${c(18, 374, 20, 44, -4)}${c(36, 374, 15, 26, 14)}${c(48, 376, 11, 16, 26)}</g>`;
  }
  // The candle's name on its label, in one or two lines that fit the band.
  function labelLines(n) { if (n.length <= 14) return [n]; const i = n.indexOf(" and "); if (i > 0) return [n.slice(0, i), n.slice(i + 1)]; const m = n.lastIndexOf(" ", Math.ceil(n.length / 2)); return m > 0 ? [n.slice(0, m), n.slice(m + 1)] : [n]; }
  function wrapWords(t, max, lines) { const w = String(t || "").split(/\s+/).filter(Boolean), out = []; let cur = ""; for (const x of w) { if ((cur + " " + x).trim().length > max && cur) { out.push(cur); cur = x; } else cur = (cur + " " + x).trim(); } if (cur) out.push(cur); if (out.length > lines) { out.length = lines; out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, "") + "…"; } return out; }
  function cardSVG(card) {
    const t = (y, s, size, extra = "") => `<text x="125" y="${y}" text-anchor="middle" font-size="${size}" ${extra}>${escH(s)}</text>`;
    const ded = wrapWords(card.dedication, 28, 4), id = "k" + (++uid);
    const dy = 146, artTop = card.sky ? 236 : 224;
    return `<svg viewBox="0 0 250 350" role="img" aria-label="Your soul card" style="width:100%;height:auto">
      <defs>
        <linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0f19"/><stop offset=".6" stop-color="#1d0a12"/><stop offset="1" stop-color="#3a1520"/></linearGradient>
        <radialGradient id="${id}sun" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="#f6d58e" stop-opacity=".55"/><stop offset="1" stop-color="#f6d58e" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d28c" stop-opacity=".25"/><stop offset="1" stop-color="#f3d28c" stop-opacity=".9"/></linearGradient>
        <clipPath id="${id}clip"><rect x="11" y="11" width="228" height="328" rx="5"/></clipPath>
      </defs>
      <rect width="250" height="350" rx="10" fill="url(#${id}bg)"/>
      <g clip-path="url(#${id}clip)">
        <ellipse cx="125" cy="${artTop + 40}" rx="110" ry="50" fill="url(#${id}sun)"/>
        <g stroke="#d4af37" stroke-width=".7" opacity=".75">${Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (k / 12); return `<line x1="${125 + Math.cos(a) * 20}" y1="${artTop + 40 - Math.sin(a) * 20}" x2="${125 + Math.cos(a) * 34}" y2="${artTop + 40 - Math.sin(a) * 34}"/>`; }).join("")}</g>
        <path d="M105 ${artTop + 40} A20 20 0 0 1 145 ${artTop + 40}" fill="#f1d38a" opacity=".9"/>
        <path d="M11 ${artTop + 52} L48 ${artTop + 30} L76 ${artTop + 46} L104 ${artTop + 26} L132 ${artTop + 44} L166 ${artTop + 22} L200 ${artTop + 42} L239 ${artTop + 28} L239 339 L11 339 Z" fill="#2b0f1a" stroke="#c9a25a" stroke-width=".6"/>
        <path d="M11 ${artTop + 66} L60 ${artTop + 50} L96 ${artTop + 62} L140 ${artTop + 48} L190 ${artTop + 64} L239 ${artTop + 52} L239 339 L11 339 Z" fill="#200a13" stroke="#c9a25a" stroke-width=".5" opacity=".95"/>
        <path d="M124 ${artTop + 52} C 140 ${artTop + 62}, 98 ${artTop + 70}, 118 ${artTop + 82} S 150 ${artTop + 96}, 132 339 L 158 339 C 172 ${artTop + 98}, 132 ${artTop + 86}, 124 ${artTop + 78} S 146 ${artTop + 62}, 126 ${artTop + 52} Z" fill="url(#${id}road)"/>
      </g>
      <rect x="7" y="7" width="236" height="336" rx="7" fill="none" stroke="#d4af37" stroke-width="1.3"/>
      <rect x="11" y="11" width="228" height="328" rx="5" fill="none" stroke="#d4af37" stroke-width=".5" opacity=".8"/>
      <g font-family="Marcellus, serif" fill="#d4af37" letter-spacing="2.4">${t(34, "AMY · SOUL CARD", 9)}</g>
      <circle cx="125" cy="58" r="11" fill="none" stroke="#d4af37" stroke-width=".7"/><path d="M125 50 l2.2 6 6 2 -6 2 -2.2 6 -2.2 -6 -6 -2 6 -2z" fill="#f1d98a"/>
      <g font-family="'Cormorant Garamond', Georgia, serif" font-weight="600" fill="#f6ead6">${t(98, card.name || "For you", 22)}</g>
      <g font-family="'Cormorant Garamond', Georgia, serif" font-style="italic" fill="#d9bf8f">${t(117, card.candle, 12.5)}</g>
      <line x1="90" y1="128" x2="160" y2="128" stroke="#d4af37" stroke-width=".6"/>
      <g font-family="'Cormorant Garamond', Georgia, serif" font-style="italic" fill="#f6ead6">${ded.map((l, i) => t(dy + i * 17, l, 14)).join("")}</g>
      ${card.sky ? `<g font-family="'Cormorant Garamond', Georgia, serif" fill="#d9bf8f">${t(226, card.sky, 10.5)}</g>` : ""}
      <rect x="26" y="304" width="198" height="22" rx="11" fill="#1a0810" stroke="#d4af37" stroke-width=".6"/>
      <g font-family="'Cormorant Garamond', Georgia, serif" font-weight="600" fill="#f6ead6">${t(319, /^your/i.test(card.light || "") ? card.light : "Light on " + (card.light || "your lighting day"), 10.5)}</g>
    </svg>`;
  }

  // A row of 1, 3 or 5 real-looking candles; the chosen one stands in the centre, a little taller.
  function lightsHTML(n, centre) {
    const C = AMYCandle.CANDLES, pick = (k) => k && C[k] ? C[k] : { glass: NEUTRAL.glass, wax: NEUTRAL.wax };
    const others = AMYCandle.ORDER.filter((k) => k !== centre);
    const row = n === 1 ? [centre] : n === 3 ? [others[0], centre, others[1]] : [others[2] || "protection", others[0], centre, others[1], "__cream"];
    const mid = Math.floor(row.length / 2);
    return `<div class="lights n${n}" aria-hidden="true">${row.map((k, i) => { const c = k === "__cream" ? NEUTRAL : pick(k); return `<span class="${i === mid ? "mid" : ""}" style="z-index:${10 - Math.abs(i - mid)}">${candleSVG(c.glass, c.wax, " ", true, { sub: "" })}</span>`; }).join("")}</div>`;
  }

  /* ---------- State ---------- */
  const st = { candle: null, text: "", forWhom: "self", name: "", dedication: "", dedicationTouched: false, date: "", time: "", place: null, showSky: false, lunar: false, bundle: "one", fivePath: "self", addons: [], lit: true, stage: "create", set: [], ci: 0 };
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && v.state) Object.assign(st, v.state, { place: v.state.place || null }); } catch (e) { /* fresh */ } };
  const keep = (extra) => { try { localStorage.setItem(KEY, JSON.stringify({ state: st, at: new Date().toISOString(), ...extra })); } catch (e) { /* ignore */ } };

  function skyFor() {
    if (!st.date || !window.AMYLib) return null;
    try {
      const r = AMYLib.Birth.birthReading({ date: st.date, time: st.time || null, place: st.place || null, fallbackZone: (st.place && st.place.tz) || "UTC" });
      const known = !!(r.timeKnown && r.moon);
      const nk = known ? r.moon.nakshatra : null, M = window.AMYMeanings;
      const star = nk && M && M.NAK[nk] ? `Your birth star, ${nk}, ${M.NAK[nk][0]}, carries the lesson: ${M.NAK[nk][2]}.` : "";
      return { sun: r.sun.tropical, moon: known ? r.moon.tropical : null, nakshatra: nk, birthStarLine: star };
    } catch (e) { return null; }
  }
  function current() {
    return AMYCandle.build({ candle: st.candle || "love", intentionText: st.text, dedication: st.dedication, name: st.name, forWhom: st.forWhom, sky: skyFor(), showSkyOnCard: st.showSky, lunar: st.lunar, bundle: st.bundle, addons: st.addons });
  }

  /* ---------- The studio ---------- */
  let root = null;
  function ensure() {
    if (root) return root;
    const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
    root = document.createElement("section"); root.id = "studio"; root.hidden = true; root.setAttribute("aria-label", "Create your candle");
    root.innerHTML = `<div class="st-top"><b>AMY · CREATE YOUR CANDLE</b><div class="st-topr"><button type="button" data-a="prices">Prices</button><button type="button" data-a="close">Back to AMY</button></div></div>
      <div class="st-wrap">
        <div class="st-stage"><div class="st-scene"><div class="st-candle"></div><div class="st-card"></div></div><div class="st-ref"></div><div class="st-ref">Concept preview. Your finished candle is photographed before orders open.</div></div>
        <div class="st-flow">
          <ol class="st-steps" aria-label="Your progress"><li data-s="create">Create</li><li data-s="reveal">Your candle</li><li data-s="buy">Options</li></ol>
          <div id="stCreate">
          <h1 tabindex="-1">A light made personal to you</h1>
          <p class="st-lead">Choose what your candle holds. AMY shapes the colour, the sachet, the soul card and a seven-day practice around it, and tells you why.</p>
          <div class="st-step"><h2>1 · Your intention</h2><p class="q">What would you like to bring more light to?</p>
            <div class="chips" data-g="intent">${INTENTS.map(([k, l]) => `<button type="button" class="chip2" data-k="${k}" aria-pressed="false">${l}</button>`).join("")}</div>
            <label class="f" for="stText">In your own words (optional)</label><textarea id="stText" maxlength="140" placeholder="For example: a new beginning at work, with more confidence"></textarea>
            <p class="sugg" id="stSugg" role="status"></p></div>
          <div class="st-step"><h2>2 · Your dedication</h2>
            <div class="chips" data-g="who"><button type="button" class="chip2" data-w="self" aria-pressed="true">For me</button><button type="button" class="chip2" data-w="gift" aria-pressed="false">For someone I love</button></div>
            <label class="f" for="stName">Name on the card (optional)</label><input id="stName" type="text" maxlength="40" placeholder="First name, or leave blank">
            <label class="f" for="stDed">Dedication, printed exactly as you write it</label><textarea id="stDed" maxlength="120"></textarea>
            <p class="hint">You approve these words. They are printed as written and never changed after you order.</p></div>
          <div class="st-step"><h2>3 · Your birth sky (optional)</h2>
            <details id="stSkyBox"><summary>Add your birth details for deeper symbolism</summary>
              <div class="two"><div><label class="f" for="stDate">Birth date</label><input id="stDate" type="date"></div><div><label class="f" for="stTime">Birth time (optional)</label><input id="stTime" type="time"></div></div>
              <label class="f">Birth city (optional)</label><div id="stCity"></div>
              <label class="chk"><input id="stShowSky" type="checkbox"> Print my Sun sign and birth star on the card</label>
              <p class="hint">Astrology here is traditional symbolism, not a measured effect. Your birth details stay in this browser.</p>
            </details>
            <label class="chk"><input id="stLunar" type="checkbox"> Time my lighting day with the Moon (waxing for drawing in, waning for clearing)</label></div>
          <div class="actions"><button type="button" class="btn1" data-a="see">See my candle</button><button type="button" class="btn2" data-a="talk">Ask AMY to help me write it</button></div>
          </div>

          <div id="stReveal" hidden>
            <p class="st-eyebrow">This is yours</p>
            <h1 tabindex="-1" id="stRevName"></h1>
            <blockquote class="st-quote" id="stRevQuote"></blockquote>
            <div class="why" id="stWhy"></div>
            <details class="st-more"><summary>Your seven-day practice</summary><ul class="days" id="stDays"></ul></details>
            <div class="st-arrives"><b>What arrives</b><p>Your poured 7-day candle, your printed soul card with these exact words, a sealed botanical sachet that travels beside the candle (never in or on the wax), and your printed seven-day guide.</p></div>
            <div class="actions">
              <button type="button" class="btn1" data-a="options">Explore my candle options</button>
              <button type="button" class="btn2" data-a="free">Light it here, free</button>
              <a class="btn2" data-a="print" target="_blank" rel="noopener">Print my soul card</a>
              <button type="button" class="btn2" data-a="edit">Edit details</button>
            </div>
          </div>

          <div id="stBuy" hidden>
            <p class="st-eyebrow">Choose your light</p>
            <h1 tabindex="-1">How many lights?</h1>
            <div class="bundles" id="stBundles"></div>
            <div id="stColl"></div>
            <div id="stAddons"></div>
            <div class="total"><span>Your total so far (shipping added before you pay)</span><b id="stTotal"></b></div>
            <p class="hint">Prices are provisional. Shipping is shown before you pay, once orders open. Reserving keeps your candle on this device; it is not an order and nothing is charged.</p>
            <div class="actions"><button type="button" class="btn1" data-a="reserve">Reserve my candle</button><button type="button" class="btn2" data-a="back">Back to my candle</button></div>
          </div>
          <div class="note" id="stNote" hidden role="status"></div>
          <p class="fine">AMY is an AI guide; her thoughts are offered for reflection and entertainment. A candle supports an intention; it does not guarantee any result. Never leave a burning candle unattended. <b>AMY Confidential:</b> what you write here stays in this browser.</p>
        </div>
      </div>`;
    document.body.appendChild(root);
    wire();
    return root;
  }

  function wire() {
    const on = (a, fn) => { const n = root.querySelector(`[data-a=${a}]`); if (n) n.onclick = fn; };
    on("close", close);
    on("prices", () => stage("buy"));
    on("see", () => { if (!st.candle) { note("Choose an intention first, so AMY can make the candle yours."); return; } stage("reveal"); });
    on("options", () => stage("buy"));
    on("edit", () => stage("create"));
    on("back", () => stage(st.candle ? "reveal" : "create"));
    on("reserve", reserve);
    on("free", lightFree);
    on("talk", () => { const c = current(); close(); if (typeof askAmy === "function") askAmy(st.candle ? `I am creating a ${c.candle.name} candle${st.text ? `: ${st.text}` : ""}. Can you help me with my dedication?` : "Can you help me find the words for a candle dedication?"); });
    root.querySelectorAll("[data-g=intent] .chip2").forEach((b) => (b.onclick = () => { st.candle = b.dataset.k; if (!st.dedicationTouched) st.dedication = ""; st.set = []; render(true); }));
    root.querySelectorAll("[data-g=who] .chip2").forEach((b) => (b.onclick = () => { st.forWhom = b.dataset.w; render(); }));
    $("#stText", root).addEventListener("input", (e) => { st.text = e.target.value; const k = AMYCandle.suggest(st.text); $("#stSugg", root).textContent = k && k !== st.candle ? `AMY suggests ${AMYCandle.CANDLES[k].name} for this. Tap to use it.` : ""; if (k && !st.candle) { st.candle = k; } render(); });
    $("#stSugg", root).onclick = () => { const k = AMYCandle.suggest(st.text); if (k) { st.candle = k; render(true); } };
    $("#stName", root).addEventListener("input", (e) => { st.name = e.target.value; render(); });
    $("#stDed", root).addEventListener("input", (e) => { st.dedication = e.target.value; st.dedicationTouched = true; render(); });
    $("#stDate", root).addEventListener("change", (e) => { st.date = e.target.value; render(true); });
    $("#stTime", root).addEventListener("change", (e) => { st.time = e.target.value; render(true); });
    $("#stShowSky", root).addEventListener("change", (e) => { st.showSky = e.target.checked; render(); });
    $("#stLunar", root).addEventListener("change", (e) => { st.lunar = e.target.checked; render(); });
    if (typeof cityPicker === "function") $("#stCity", root).appendChild(cityPicker((pl) => { st.place = pl; render(true); }));
    else $("#stCity", root).innerHTML = `<p class="hint">City lookup is available on the main site.</p>`;
    root.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  function stage(name) {
    st.stage = name;
    ["create", "reveal", "buy"].forEach((k) => { $("#st" + { create: "Create", reveal: "Reveal", buy: "Buy" }[k], root).hidden = k !== name; });
    const order = ["create", "reveal", "buy"];
    root.querySelectorAll(".st-steps li").forEach((li) => { li.classList.toggle("on", li.dataset.s === name); li.classList.toggle("done", order.indexOf(li.dataset.s) < order.indexOf(name)); if (li.dataset.s === name) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    root.classList.toggle("revealing", name === "reveal");
    $("#stNote", root).hidden = true;
    render(name === "reveal");
    root.scrollTop = 0;
    const h = $(`#st${{ create: "Create", reveal: "Reveal", buy: "Buy" }[name]} h1`, root); if (h) setTimeout(() => h.focus({ preventScroll: true }), 30);
  }

  /* ----- Three and Five Lights: each candle has its own intention, name and dedication ----- */
  function ensureSet() {
    const n = (AMYCandle.BUNDLES.find((b) => b.id === st.bundle) || { candles: 1 }).candles;
    if (!Array.isArray(st.set)) st.set = [];
    const main = st.candle || "love", others = AMYCandle.ORDER.filter((k) => k !== main);
    for (let i = st.set.length; i < n - 1; i++) {
      const k = others[i % others.length];
      st.set.push({ candle: k, name: st.fivePath === "loved" ? "" : st.name, dedication: AMYCandle.CANDLES[k].dedication, touched: false });
    }
    return n;
  }
  function itemAt(i) { return i === 0 ? { candle: st.candle || "love", name: st.name, dedication: st.dedication } : st.set[i - 1]; }
  function itemCard(i) { const it = itemAt(i); return AMYCandle.build({ candle: it.candle, dedication: it.dedication, name: it.name, forWhom: i === 0 ? st.forWhom : (st.fivePath === "loved" ? "gift" : "self"), lunar: st.lunar }).card; }

  function collRow(n) {
    return Array.from({ length: n }, (_, i) => { const it = itemAt(i), c = AMYCandle.CANDLES[it.candle];
      return `<button type="button" data-ci="${i}" aria-pressed="${i === (st.ci || 0)}" aria-label="Candle ${i + 1} of ${n}: ${escH(c.name)}${it.name ? ", for " + escH(it.name) : ""}">${candleSVG(c.glass, c.wax, " ", true, { sub: "" })}<small>${i + 1}. ${escH(c.name.split(" and ")[0])}${it.name ? "<br>" + escH(it.name) : ""}</small></button>`; }).join("");
  }
  function renderColl() {
    const box = $("#stColl", root);
    if (st.bundle === "one") { box.innerHTML = ""; return; }
    const n = ensureSet(); if ((st.ci || 0) >= n) st.ci = 0;
    if (box.contains(document.activeElement) && document.activeElement.matches("input,textarea")) { refreshColl(); return; }
    const i = st.ci || 0, it = itemAt(i), loved = st.fivePath === "loved";
    box.innerHTML = `<div class="coll" aria-label="Your collection">
      <h3>${st.bundle === "five" ? "Your Five Lights Journey" : "Your Three Lights"}</h3>
      <p class="hint" style="margin:0">${st.bundle === "five" ? "Five candles, five soul cards, five seven-day practices." : "Three candles, three soul cards, three seven-day practices."} Tap any candle to make it its own.</p>
      ${st.bundle === "five" ? `<div class="paths"><button type="button" class="chip2" data-p="self" aria-pressed="${!loved}">My personal journey</button><button type="button" class="chip2" data-p="loved" aria-pressed="${loved}">Lights for people I love</button></div>` : ""}
      <div class="coll-row" role="group" aria-label="Choose a candle to edit">${collRow(n)}</div>
      <div class="coll-ed">
        <div class="coll-card">${cardSVG(itemCard(i))}</div>
        <div>${i === 0
          ? `<p class="q" style="margin:0 0 8px">Candle 1 is the one you just created.</p><p class="hint">${escH(AMYCandle.CANDLES[it.candle].name)}${it.name ? ", for " + escH(it.name) : ""}. Change it in your candle details.</p><button type="button" class="btn2" data-a2="edit1" style="margin-top:10px">Edit candle 1</button>`
          : `<p class="q" style="margin:0 0 8px">Candle ${i + 1}: what should it hold?</p>
             <div class="chips">${INTENTS.map(([k, l]) => `<button type="button" class="chip2" data-ck="${k}" aria-pressed="${k === it.candle}">${l}</button>`).join("")}</div>
             <label class="f" for="stCN">${loved ? "Their first name" : "Name on the card (optional)"}</label><input id="stCN" type="text" maxlength="40" value="${escH(it.name)}">
             <label class="f" for="stCD">Dedication, printed exactly as you write it</label><textarea id="stCD" maxlength="120">${escH(it.dedication)}</textarea>`}
        </div>
      </div>
      <div class="coll-cards" aria-label="All soul cards in this set">${Array.from({ length: n }, (_, k) => `<span>${cardSVG(itemCard(k))}</span>`).join("")}</div>
      <p class="hint">Included: ${AMYCandle.BUNDLES.find((b) => b.id === st.bundle).includes.map(escH).join("; ")}. Each candle ships with its own sealed botanical sachet.</p>
    </div>`;
    box.querySelectorAll("[data-ci]").forEach((b) => (b.onclick = () => { st.ci = +b.dataset.ci; renderColl(); }));
    box.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { st.fivePath = b.dataset.p; st.set.forEach((x) => { if (!x.touched) x.name = st.fivePath === "loved" ? "" : st.name; }); render(); }));
    box.querySelectorAll("[data-ck]").forEach((b) => (b.onclick = () => { const x = st.set[i - 1]; x.candle = b.dataset.ck; if (!x.touched) x.dedication = AMYCandle.CANDLES[x.candle].dedication; render(); }));
    const e1 = box.querySelector("[data-a2=edit1]"); if (e1) e1.onclick = () => stage("create");
    const cn = box.querySelector("#stCN"), cd = box.querySelector("#stCD");
    if (cn) cn.addEventListener("input", () => { st.set[i - 1].name = cn.value; refreshColl(); keep(); });
    if (cd) cd.addEventListener("input", () => { st.set[i - 1].dedication = cd.value; st.set[i - 1].touched = true; refreshColl(); keep(); });
  }
  function refreshColl() {
    const box = $("#stColl", root), n = ensureSet(), i = st.ci || 0;
    const row = box.querySelector(".coll-row"); if (row) { row.innerHTML = collRow(n); row.querySelectorAll("[data-ci]").forEach((b) => (b.onclick = () => { st.ci = +b.dataset.ci; renderColl(); })); }
    const cc = box.querySelector(".coll-card"); if (cc) cc.innerHTML = cardSVG(itemCard(i));
    const all = box.querySelectorAll(".coll-cards span"); if (all[i]) all[i].innerHTML = cardSVG(itemCard(i));
  }

  function render(pulse) {
    const c = current(), chosen = !!st.candle, distressed = typeof S !== "undefined" && S.distressed;
    if (!st.dedicationTouched) st.dedication = chosen ? c.candle.dedication : "";
    const look = chosen ? c.candle : NEUTRAL;
    $(".st-candle", root).innerHTML = candleSVG(look.glass, look.wax, chosen ? c.candle.name : "", st.lit, { tray: true, crystals: true });
    $(".st-card", root).innerHTML = cardSVG(chosen ? c.card : { name: st.name, candle: "Your candle", dedication: "Choose an intention, and your dedication appears here.", light: "Your lighting day", sky: "" });
    if (pulse) { const sc = $(".st-candle", root); sc.classList.remove("amy-pulse"); void sc.offsetWidth; sc.classList.add("amy-pulse"); }
    $(".st-ref", root).textContent = chosen ? `${c.candle.name} · reference ${c.reference}` : "Your candle takes shape as you choose";
    root.querySelectorAll("[data-g=intent] .chip2").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === st.candle)));
    root.querySelectorAll("[data-g=who] .chip2").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.w === st.forWhom)));
    const ded = $("#stDed", root); if (document.activeElement !== ded) ded.value = st.dedication;
    ded.placeholder = chosen ? "" : "Choose an intention first, or write your own";
    $("#stName", root).placeholder = st.forWhom === "gift" ? "Their first name" : "Your first name, or leave blank";
    // The reveal
    $("#stRevName", root).textContent = chosen ? (c.card.name && c.card.name !== "For you" ? `${c.candle.name}, for ${c.card.name}` : `Your ${c.candle.name} candle`) : "Your candle";
    $("#stRevQuote", root).textContent = chosen ? `“${c.card.dedication}”` : "";
    $("#stWhy", root).innerHTML = chosen
      ? `<div><b>What your candle holds</b><p>${escH(c.why.represents)}</p></div><div><b>Why these elements</b>${c.why.elements.map((x) => `<p>${escH(x)}</p>`).join("")}</div><div><b>How to use it</b><p>${escH(c.why.use)}</p></div>`
      : "";
    $("#stDays", root).innerHTML = (chosen ? c.guide : []).map(([t, s], i) => `<li><b>Day ${i + 1}, ${escH(t)}.</b> ${escH(s)}</li>`).join("");
    // Options; never offered during distress
    const buyBtn = root.querySelector("[data-a=options]"), pricesBtn = root.querySelector("[data-a=prices]");
    buyBtn.hidden = !!distressed; pricesBtn.hidden = !!distressed; if (distressed && st.stage === "buy") st.stage = "reveal";
    $("#stBundles", root).innerHTML = AMYCandle.BUNDLES.map((b) => `<button type="button" class="bundle" data-b="${b.id}" aria-pressed="${b.id === st.bundle}">${lightsHTML(b.candles, st.candle)}<h3>${b.name}</h3><div class="pr">$${b.price}</div><div class="sh">plus shipping, shown before you pay</div><ul>${b.includes.slice(0, 3).map((x) => `<li>${escH(x)}</li>`).join("")}</ul></button>`).join("");
    root.querySelectorAll("#stBundles .bundle").forEach((b) => (b.onclick = () => { st.bundle = b.dataset.b; st.ci = 0; render(); }));
    renderColl();
    $("#stAddons", root).innerHTML = `<p class="q" style="margin:18px 0 0">Optional extras</p>` + AMYCandle.ADDONS.map((a) => `<label class="chk"><input type="checkbox" data-ad="${a.id}" ${st.addons.includes(a.id) ? "checked" : ""}> <span>${escH(a.name)}, +$${a.price}. <span class="hint" style="display:inline">${escH(a.note)}</span></span></label>`).join("");
    root.querySelectorAll("[data-ad]").forEach((x) => (x.onchange = () => { st.addons = x.checked ? st.addons.concat(x.dataset.ad) : st.addons.filter((a) => a !== x.dataset.ad); render(); }));
    $("#stTotal", root).textContent = `$${c.total}`;
    const q = new URLSearchParams({ n: c.card.name, d: st.date || "", t: st.time || "", k: chosen ? c.candle.name.replace(" and ", " & ") : "", i: (st.text || st.dedication).slice(0, 60) });
    if (st.place) { q.set("c", st.place.name || ""); q.set("lat", (+st.place.lat).toFixed(3)); q.set("lng", (+st.place.lng).toFixed(3)); q.set("tz", st.place.tz || ""); }
    root.querySelector("[data-a=print]").href = "altar-print.html#" + q.toString();
    keep();
  }

  function note(html) { const n = $("#stNote", root); n.innerHTML = html; n.hidden = false; n.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
  function reserve() {
    if (!st.candle) { stage("create"); note("Choose an intention first, so AMY can make the candle yours."); return; }
    const c = current(), n = st.bundle === "one" ? 1 : ensureSet();
    const set = Array.from({ length: n }, (_, i) => { const it = itemAt(i); return { candle: it.candle, name: it.name, dedication: i === 0 ? c.card.dedication : it.dedication }; });
    keep({ reserved: c.reference, spec: { ...c.spec, set } });
    note(`<b>Your ${n > 1 ? "lights are" : "candle is"} saved on this device.</b> This is a reservation, not an order: nothing has been charged. When checkout opens, your ${escH(AMYCandle.BUNDLES.find((b) => b.id === st.bundle).name)} (reference ${escH(c.reference)}) is ready with your exact dedication${n > 1 ? "s" : ""}, and you see shipping and the full total before paying.`);
  }
  function lightFree() {
    if (!st.candle) { stage("create"); note("Choose an intention first, then light your candle here."); return; }
    st.lit = true; render(true);
    const c = current(); keep({ digital: { started: new Date().toISOString(), candle: c.candle.id, dedication: c.card.dedication } });
    note(`<b>Your light is lit.</b> Day 1, ${escH(c.guide[0][0])}: ${escH(c.guide[0][1])} Come back to AMY each day this week for the next step. No purchase needed.`);
  }

  function open(opts = {}) {
    ensure(); load(); st.addons = [];
    if (typeof S !== "undefined" && S.p) { if (!st.date && S.p.birthDate) st.date = S.p.birthDate; if (!st.time && S.p.birthTime) st.time = S.p.birthTime; if (!st.place && S.p.birthPlace) st.place = S.p.birthPlace; if (!st.name && S.p.firstName) st.name = S.p.firstName; }
    if (opts.candle && AMYCandle.CANDLES[opts.candle]) st.candle = opts.candle;
    if (opts.bundle && AMYCandle.BUNDLES.some((b) => b.id === opts.bundle)) st.bundle = opts.bundle;
    if (opts.text) { st.text = opts.text; const k = AMYCandle.suggest(opts.text); if (k && !opts.candle) st.candle = k; }
    $("#stText", root).value = st.text; $("#stName", root).value = st.name; $("#stDate", root).value = st.date; $("#stTime", root).value = st.time;
    $("#stShowSky", root).checked = st.showSky; $("#stLunar", root).checked = st.lunar;
    if (st.date) $("#stSkyBox", root).open = true;
    const ci = root.querySelector("#stCity input"); if (ci && st.place) ci.value = st.place.name || "";
    root.hidden = false; document.body.classList.add("in-studio");
    stage(opts.stage || (opts.bundle ? "buy" : "create"));
    setTimeout(() => { const first = root.querySelector("[data-g=intent] .chip2"); if (first && !st.candle && st.stage === "create") first.focus(); }, 60);
  }
  function close() { if (!root) return; root.hidden = true; document.body.classList.remove("in-studio"); }

  window.AMYStudio = { open, close, candleSVG, cardSVG, lightsHTML, stage: (n) => { if (root && !root.hidden) stage(n); } };
})();
