/* AMY Soul Card: a collectible "baseball card" of the person's sky that fills in as they
   walk through the birth-sky journey. Empty slots show what is still to come and what
   it needs (a birth city, a birth time, a birth name), so people know what to add.
   Reads only from the portal state (P) and the visitor profile (S.p). */
(function () {
  "use strict";
  const T = "︎";
  const GLYPH = { Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋", Leo: "♌", Virgo: "♍", Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓" };
  const ELEMENT = { Aries: "Fire", Leo: "Fire", Sagittarius: "Fire", Taurus: "Earth", Virgo: "Earth", Capricorn: "Earth", Gemini: "Air", Libra: "Air", Aquarius: "Air", Cancer: "Water", Scorpio: "Water", Pisces: "Water" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (sign) => (GLYPH[sign] ? GLYPH[sign] + T : "");
  const GL = "\u0001"; // marks a glyph at the start of a slot value, shown larger
  const label = (n) => { try { return AMYLib.Numbers.numberLabel(n); } catch (e) { return String(n); } };

  // Faint constellation figures behind the medallion, drawn in a 100 x 100 box.
  const FIG = {
    Aries: [[[12, 58], [40, 44], [66, 38], [82, 44]]],
    Taurus: [[[10, 18], [38, 46], [48, 54], [60, 50], [88, 20]], [[48, 54], [44, 70], [30, 84]]],
    Gemini: [[[22, 12], [24, 40], [20, 64], [14, 88]], [[46, 10], [50, 38], [54, 62], [60, 86]], [[24, 40], [50, 38]]],
    Cancer: [[[50, 50], [30, 20]], [[50, 50], [72, 26]], [[50, 50], [44, 82]], [[50, 50], [76, 74]]],
    Leo: [[[78, 30], [70, 18], [58, 20], [54, 32], [62, 42], [58, 56], [30, 62], [14, 72]], [[58, 56], [36, 48], [30, 62]]],
    Virgo: [[[14, 30], [30, 36], [44, 42], [58, 40], [72, 30], [86, 20]], [[44, 42], [46, 62], [40, 84]], [[58, 40], [64, 62], [76, 80]]],
    Libra: [[[50, 16], [30, 46], [70, 46], [50, 16]], [[30, 46], [26, 74]], [[70, 46], [76, 76]]],
    Scorpio: [[[84, 18], [78, 30], [70, 40], [60, 48], [50, 58], [44, 72], [42, 84], [30, 88], [20, 80], [24, 70]], [[84, 18], [92, 30]], [[84, 18], [74, 10]]],
    Sagittarius: [[[30, 40], [46, 34], [60, 40], [62, 58], [44, 64], [30, 58], [30, 40]], [[60, 40], [76, 30], [84, 40], [62, 58]], [[46, 34], [52, 22]]],
    Capricorn: [[[14, 30], [40, 52], [64, 70], [82, 56], [88, 34], [60, 40], [14, 30]]],
    Aquarius: [[[20, 24], [34, 34], [50, 30], [62, 40], [56, 56], [70, 70], [60, 84]], [[50, 30], [64, 22]]],
    Pisces: [[[10, 30], [22, 22], [30, 30], [22, 38], [10, 30]], [[30, 30], [50, 52], [66, 74], [80, 58], [86, 36], [92, 24]]],
  };
  const EL_COLOR = { Fire: "#f2a25c", Earth: "#a9c98c", Air: "#b3cdf0", Water: "#86c2d4" };
  function figSVG(sign) {
    const f = FIG[sign]; if (!f) return "";
    const pts = new Map(); f.forEach((line) => line.forEach(([x, y]) => pts.set(x + "," + y, [x, y])));
    return `<svg class="sc-fig" viewBox="0 0 100 100" aria-hidden="true">${f.map((l) => `<polyline points="${l.map((p) => p.join(",")).join(" ")}"/>`).join("")}${[...pts.values()].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join("")}</svg>`;
  }
  // A real little moon, lit the way it was on the night they were born.
  function moonSVG(angle, size = 18) {
    const R = 10, c = 12, a = ((angle % 360) + 360) % 360, rx = Math.abs(Math.cos(a * Math.PI / 180)) * R;
    const wax = a < 180, gib = a > 90 && a < 270;
    const outer = wax ? 1 : 0, inner = wax ? (gib ? 1 : 0) : (gib ? 0 : 1);
    const lit = `M${c} ${c - R} A${R} ${R} 0 0 ${outer} ${c} ${c + R} A${rx.toFixed(2)} ${R} 0 0 ${inner} ${c} ${c - R}Z`;
    return `<svg class="sc-moon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#2a1a22" stroke="rgba(245,214,144,.35)" stroke-width=".6"/><path d="${lit}" fill="#f3e6cf"/></svg>`;
  }
  const CORNER = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22V8a6 6 0 0 1 6-6h14" fill="none" stroke="currentColor" stroke-width="1"/><path d="M5 22V10a5 5 0 0 1 5-5h12" fill="none" stroke="currentColor" stroke-width=".6" opacity=".6"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor"/></svg>`;

  const css = `
  #soulCard { position: absolute; right: clamp(16px, 3vw, 32px); top: 78px; width: 292px; z-index: 6; color: #f3e6cf; font-family: inherit; transition: opacity .5s ease, transform .5s ease; }
  #soulCard[hidden] { display: none; }
  .amy-sc .sc { --el: #f5d690; position: relative; overflow: hidden; border-radius: 20px; padding: 16px 16px 14px; border: 1.5px solid transparent;
    background: linear-gradient(165deg, rgba(62,28,38,.96), rgba(22,11,16,.97) 52%, rgba(44,24,20,.96)) padding-box,
                linear-gradient(135deg, #8a6430, #f7dc9a 22%, #a87a3a 45%, #fff1c9 62%, #9a7038 82%, #e8c27a) border-box;
    box-shadow: 0 22px 60px rgba(0,0,0,.5), 0 0 0 1px rgba(0,0,0,.4), inset 0 0 0 5px rgba(20,10,13,.55), inset 0 0 0 6px rgba(214,168,92,.22); }
  .amy-sc .sc::before { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(240px 160px at 50% 32%, color-mix(in srgb, var(--el) 16%, transparent), transparent 70%); }
  .amy-sc .sc::after { content: ""; position: absolute; top: -20%; bottom: -20%; width: 40%; left: -60%; pointer-events: none; background: linear-gradient(100deg, transparent, rgba(255,240,205,.16), transparent); transform: skewX(-12deg); }
  .amy-sc .sc.sheen::after { animation: scSheen 1.6s ease; }
  @keyframes scSheen { from { left: -60%; } to { left: 130%; } }
  .amy-sc .sc-c { position: absolute; width: 22px; height: 22px; color: #e8c27a; opacity: .85; }
  .amy-sc .sc-c svg { width: 100%; height: 100%; display: block; }
  .amy-sc .sc-c.tl { top: 7px; left: 7px; } .amy-sc .sc-c.tr { top: 7px; right: 7px; transform: scaleX(-1); }
  .amy-sc .sc-c.bl { bottom: 7px; left: 7px; transform: scaleY(-1); } .amy-sc .sc-c.br { bottom: 7px; right: 7px; transform: scale(-1); }
  .amy-sc .sc-top { position: relative; display: flex; justify-content: space-between; align-items: baseline; padding: 0 18px; font-size: 9.5px; letter-spacing: .3em; text-transform: uppercase; color: #d6a85c; }
  .amy-sc .sc-name { position: relative; margin: 10px 0 3px; text-align: center; font-family: "Cormorant Garamond", Marcellus, Georgia, serif; font-weight: 600; font-size: 25px; line-height: 1.1; letter-spacing: .01em; color: #fbefd6; text-shadow: 0 1px 12px rgba(245,214,144,.18); }
  .amy-sc .sc-name.empty { color: rgba(243,230,207,.5); font-style: italic; font-weight: 500; font-size: 19px; }
  .amy-sc .sc-born { position: relative; text-align: center; font-size: 12.5px; line-height: 1.45; color: rgba(243,230,207,.82); min-height: 18px; }
  .amy-sc .sc-born i { font-style: normal; color: rgba(243,230,207,.45); }
  .amy-sc .sc-medal { position: relative; margin: 12px auto 12px; width: 122px; height: 122px; border-radius: 50%; display: grid; place-items: center; text-align: center;
    background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--el) 30%, rgba(232,194,122,.2)), rgba(70,34,28,.3) 62%, rgba(20,10,13,.25));
    border: 1px solid rgba(245,214,144,.7); box-shadow: 0 0 34px color-mix(in srgb, var(--el) 26%, transparent), inset 0 0 20px rgba(232,194,122,.16), 0 0 0 4px rgba(20,10,13,.5), 0 0 0 5px rgba(214,168,92,.3); }
  .amy-sc .sc-fig { position: absolute; inset: -26px; width: calc(100% + 52px); height: calc(100% + 52px); pointer-events: none; opacity: .5; }
  .amy-sc .sc-fig polyline { fill: none; stroke: rgba(245,214,144,.45); stroke-width: .7; }
  .amy-sc .sc-fig circle { fill: #fff3d6; }
  .amy-sc .sc-medal b { position: relative; display: block; font-size: 54px; line-height: 1; font-weight: 400; color: #f8dc98; text-shadow: 0 0 18px rgba(245,214,144,.45); }
  .amy-sc .sc-medal span { position: relative; display: block; margin-top: 5px; font-size: 9.5px; letter-spacing: .24em; text-transform: uppercase; color: var(--el); }
  .amy-sc .sc-medal.empty b { color: rgba(245,214,144,.35); text-shadow: none; }
  .amy-sc .sc-grid { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
  .amy-sc .sc-s { position: relative; padding: 8px 10px; border-radius: 11px; background: linear-gradient(160deg, rgba(214,168,92,.12), rgba(214,168,92,.04)); border: 1px solid rgba(214,168,92,.28); min-height: 48px; }
  .amy-sc .sc-s span { display: block; font-size: 9px; letter-spacing: .18em; text-transform: uppercase; color: #c4a878; }
  .amy-sc .sc-s b { display: flex; align-items: center; gap: 6px; margin-top: 3px; font-size: 14.5px; font-weight: 400; line-height: 1.2; color: #fbefd6; }
  .amy-sc .sc-s b .gl { font-size: 19px; line-height: 1; color: #f5d690; }
  .amy-sc .sc-s.lock { background: radial-gradient(120% 90% at 50% 0%, rgba(245,214,144,.07), transparent 70%); border-color: rgba(214,168,92,.16); }
  .amy-sc .sc-s.lock b { font-size: 11.5px; color: rgba(243,230,207,.48); font-style: italic; }
  .amy-sc .sc-s.lock b::before { content: "✦"; font-style: normal; font-size: 9px; color: #e8c27a; animation: scWait 2.8s ease-in-out infinite; }
  @keyframes scWait { 0%,100% { opacity: .25; } 50% { opacity: .9; } }
  .amy-sc .sc-s.new { animation: scglow 1.8s ease; }
  @keyframes scglow { 0% { background: rgba(245,214,144,.38); box-shadow: 0 0 22px rgba(245,214,144,.45); } 100% { box-shadow: 0 0 0 rgba(245,214,144,0); } }
  .amy-sc .sc-foot { position: relative; margin-top: 11px; font-size: 11px; color: rgba(243,230,207,.62); text-align: center; }
  .amy-sc .sc-bar { height: 3px; border-radius: 3px; background: rgba(214,168,92,.15); margin: 6px 0 5px; overflow: hidden; }
  .amy-sc .sc-bar i { display: block; height: 100%; background: linear-gradient(90deg, #b8863f, #f5d690, #fff1c9); transition: width .8s ease; }
  .amy-sc .sc-next { color: #e8c27a; }
  @media (prefers-reduced-motion: reduce) { .amy-sc .sc.sheen::after, .amy-sc .sc-s.lock b::before { animation: none; } }
  #soulCardPill { display: none; }
  @media (max-width: 1100px) {
    #soulCard { position: fixed; top: 64px; right: 12px; left: 12px; width: auto; max-width: 340px; margin-left: auto; opacity: 0; transform: translateY(-8px); pointer-events: none; }
    #soulCard.open { opacity: 1; transform: none; pointer-events: auto; }
    #soulCardPill { display: inline-flex; align-items: center; gap: 6px; position: fixed; top: 14px; right: 12px; z-index: 7; padding: 7px 12px; border-radius: 99px; border: 1px solid rgba(214,168,92,.55); background: rgba(20,10,13,.8); color: #f3e6cf; font: inherit; font-size: 12px; letter-spacing: .06em; }
    #soulCardPill[hidden] { display: none; }
    #soulCardPill b { color: #e8c27a; font-weight: 400; }
  }
  @media (max-width: 1100px) { body.in-portal #portalSkip { margin-right: 120px; } }
  @media (max-width: 760px) { body.in-portal #portalSkip { margin-right: 128px; font-size: 13px; padding: 4px; } #soulCardPill { padding: 6px 10px; } }
  `;

  let root = null, pill = null, seen = new Set();
  function ensureStyle() { if (document.getElementById("amy-sc-style")) return; const st = document.createElement("style"); st.id = "amy-sc-style"; st.textContent = css; document.head.appendChild(st); }

  function mount() {
    if (root) return;
    const portal = document.getElementById("portal"); if (!portal) return;
    ensureStyle();
    root = document.createElement("aside"); root.id = "soulCard"; root.className = "amy-sc"; root.hidden = true; root.setAttribute("aria-label", "Your soul card");
    portal.appendChild(root);
    pill = document.createElement("button"); pill.id = "soulCardPill"; pill.type = "button"; pill.hidden = true;
    pill.onclick = () => root.classList.toggle("open");
    portal.appendChild(pill);
    root.onclick = () => { if (innerWidth <= 1100) root.classList.remove("open"); };
  }

  // Builds the card from portal-style state: P.date, P.reading, P.place, P.facts (what has been revealed).
  function cardHTML(P, opts = {}) {
      const p = (typeof S !== "undefined" && S.p) || {};
      const r = P.reading || {};
      const has = new Set((P.facts || []).map((f) => f[0]));
      const [y, m, d] = P.date.split("-").map(Number);
      const timeAsked = has.has("Hour of") || has.has("Rising") || has.has("Vedic Sun");
      const tz = P.place && P.place.tz;
      let timeTxt = null;
      if (timeAsked && r.timeKnown && r.instant) { try { timeTxt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(r.instant)); } catch (e) { timeTxt = P.time; } }
      else if (timeAsked && !r.timeKnown) timeTxt = "time unknown";

      const sun = r.sun && r.sun.tropical;
      const name = p.fullName || p.firstName || "";
      const lp = r.numbers && r.numbers.lifePath;
      let su = null; try { if (p.fullName) su = AMYLib.Sky.soulUrge(p.fullName); } catch (e) { su = null; }

      // Each slot: [key, label, value or null, what it is waiting for]
      const slots = [
        ["sun", "Sun", has.has("Sun") && sun ? `${GL}${g(sun)}${GL}${sun}` : null, "your birth date"],
        ["phase", "Moon phase", has.has("Moon at birth") && r.moonPhase ? r.moonPhase.name : null, "your birth date"],
        ["moon", "Moon", has.has("Vedic Sun") && r.timeKnown && r.moon ? `${GL}${g(r.moon.tropical)}${GL}${r.moon.tropical}` : null, "your birth time"],
        ["rising", "Rising", has.has("Rising") && r.rising ? `${GL}${g(r.rising.sign)}${GL}${r.rising.sign}` : null, "your birth time"],
        ["vedic", "Vedic Sun", has.has("Vedic Sun") && r.sun ? r.sun.sidereal : null, "your birth time"],
        ["star", "Birth star", has.has("Birth star") && r.moon ? r.moon.nakshatra : null, "your birth time"],
        ["lp", "Life Path", has.has("Life Path") && lp != null ? label(lp) : null, "your numbers"],
        ["su", "Soul Urge", has.has("Life Path") && su != null ? label(su) : null, p.fullName ? "your numbers" : "your birth name"],
      ];
      const done = slots.filter((s) => s[2]).length + (has.has("Born in") ? 1 : 0) + (timeTxt ? 1 : 0);
      const total = slots.length + 2;
      const nextNeed = !has.has("Born in") ? "your birth city" : !timeAsked ? "your birth time" : (slots.find((s) => !s[2]) || [])[3];

      const born = [has.has("Born on") ? `${r.weekday || ""}${r.weekday ? ", " : ""}${MONTHS[m - 1]} ${d}, ${y}` : null,
        timeTxt, has.has("Born in") && P.place ? P.place.name : null].filter(Boolean);
      const cardNo = String(m).padStart(2, "0") + String(d).padStart(2, "0");

      const el = has.has("Sun") && sun ? ELEMENT[sun] : null;
      const fresh = !opts.still && slots.some(([k, , v]) => v && !seen.has(k));
      const val = (k, v) => {
        if (k === "phase" && r.moonPhase) return `${moonSVG(r.moonPhase.angle)}${esc(v)}`;
        if (v.startsWith(GL)) { const [, gl, rest] = v.split(GL); return `<i class="gl">${gl}</i>${esc(rest)}`; }
        return esc(v);
      };
      const html = `<div class="sc${fresh ? " sheen" : ""}"${el ? ` style="--el:${EL_COLOR[el]}"` : ""}>
        <span class="sc-c tl">${CORNER}</span><span class="sc-c tr">${CORNER}</span><span class="sc-c bl">${CORNER}</span><span class="sc-c br">${CORNER}</span>
        <div class="sc-top"><span>Soul card</span><span>No. ${cardNo}</span></div>
        <div class="sc-name${name ? "" : " empty"}">${esc(name || "Your name at birth")}</div>
        <div class="sc-born">${born.length ? esc(born.join(" · ")) : "<i>Born…</i>"}${has.has("Born in") ? "" : " <i>· birth city</i>"}${timeAsked ? "" : " <i>· birth time</i>"}</div>
        <div class="sc-medal${has.has("Sun") ? "" : " empty"}">${has.has("Sun") && sun ? figSVG(sun) : ""}<div><b>${has.has("Sun") && sun ? g(sun) : "✦"}</b><span>${has.has("Sun") && sun ? esc(`${sun} · ${ELEMENT[sun] || ""}`) : "Your Sun"}</span></div></div>
        <div class="sc-grid">${slots.map(([k, l, v, need]) => `<div class="sc-s${v ? "" : " lock"}${v && !seen.has(k) && !opts.still ? " new" : ""}"><span>${esc(l)}</span><b>${v ? val(k, v) : "with " + esc(need)}</b></div>`).join("")}</div>
        <div class="sc-foot"><div class="sc-bar"><i style="width:${Math.round((done / total) * 100)}%"></i></div>
          ${done} of ${total} revealed${nextNeed && done < total ? ` · <span class="sc-next">Next: ${esc(nextNeed)}</span>` : ""}</div>
      </div>`;
      if (!opts.still) slots.forEach(([k, , v]) => { if (v) seen.add(k); });
      return { html, done, total };
  }

  function update(P) {
    try {
      mount(); if (!root || !P || !P.date) return;
      const { html, done, total } = cardHTML(P);
      root.innerHTML = html;
      root.hidden = false;
      if (pill) { pill.hidden = false; pill.innerHTML = `✦ Soul card <b>${done}/${total}</b>`; }
    } catch (e) { /* the card is decoration; never break the journey */ }
  }

  // The finished card, from what the visitor has already shared, for the conversation screen.
  const ALL = ["Born on", "Moon at birth", "Sun", "Born in", "Hour of", "Rising", "Vedic Sun", "Birth star", "Life Path"];
  function fromProfile() {
    try {
      if (typeof S === "undefined" || !S.p || !S.p.birthDate || !S.birth) return null;
      const P = { date: S.p.birthDate, reading: S.birth, place: S.p.birthPlace || null, facts: ALL.filter((l) => l !== "Born in" || S.p.birthPlace).map((l) => [l, ""]) };
      if (!S.birth.timeKnown) P.facts = P.facts.filter((f) => !["Rising", "Hour of"].includes(f[0]));
      return cardHTML(P, { still: true });
    } catch (e) { return null; }
  }

  function hide() { if (root) root.hidden = true; if (pill) pill.hidden = true; }
  function reset() { seen = new Set(); hide(); }

  window.AMYCard = { update, hide, reset, fromProfile, ensureStyle };
})();
