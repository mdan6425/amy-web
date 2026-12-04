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
  const label = (n) => { try { return AMYLib.Numbers.numberLabel(n); } catch (e) { return String(n); } };

  const css = `
  #soulCard { position: absolute; right: clamp(16px, 3vw, 32px); top: 78px; width: 284px; z-index: 6; color: #f3e6cf; font-family: inherit; transition: opacity .5s ease, transform .5s ease; }
  #soulCard[hidden] { display: none; }
  .amy-sc .sc { position: relative; border-radius: 18px; padding: 14px; background: linear-gradient(160deg, rgba(58,28,36,.92), rgba(22,11,16,.94) 55%, rgba(40,22,18,.92)); border: 1px solid rgba(214,168,92,.55); box-shadow: 0 18px 50px rgba(0,0,0,.45), inset 0 0 0 4px rgba(20,10,13,.6), inset 0 0 0 5px rgba(214,168,92,.28); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
  .amy-sc .sc-top { display: flex; justify-content: space-between; align-items: baseline; font-size: 10px; letter-spacing: .24em; text-transform: uppercase; color: #d6a85c; }
  .amy-sc .sc-name { margin: 8px 0 2px; font-size: 21px; line-height: 1.15; letter-spacing: .02em; }
  .amy-sc .sc-name.empty { color: rgba(243,230,207,.45); font-style: italic; font-size: 17px; }
  .amy-sc .sc-born { font-size: 12.5px; line-height: 1.45; color: rgba(243,230,207,.78); min-height: 18px; }
  .amy-sc .sc-born i { font-style: normal; color: rgba(243,230,207,.42); }
  .amy-sc .sc-medal { margin: 12px auto 10px; width: 112px; height: 112px; border-radius: 50%; display: grid; place-items: center; text-align: center; background: radial-gradient(circle at 50% 40%, rgba(232,194,122,.35), rgba(80,40,30,.25) 60%, rgba(20,10,13,.2)); border: 1px solid rgba(214,168,92,.6); box-shadow: 0 0 30px rgba(232,194,122,.18), inset 0 0 18px rgba(232,194,122,.15); }
  .amy-sc .sc-medal b { display: block; font-size: 44px; line-height: 1; font-weight: 400; color: #f5d690; }
  .amy-sc .sc-medal span { display: block; margin-top: 4px; font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: #d6a85c; }
  .amy-sc .sc-medal.empty b { color: rgba(245,214,144,.35); }
  .amy-sc .sc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .amy-sc .sc-s { padding: 7px 9px; border-radius: 10px; background: rgba(214,168,92,.07); border: 1px solid rgba(214,168,92,.18); min-height: 44px; }
  .amy-sc .sc-s span { display: block; font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; color: #b9a07a; }
  .amy-sc .sc-s b { display: block; margin-top: 2px; font-size: 14px; font-weight: 400; line-height: 1.25; }
  .amy-sc .sc-s.lock { background: transparent; border-style: dashed; border-color: rgba(214,168,92,.22); }
  .amy-sc .sc-s.lock b { font-size: 11.5px; color: rgba(243,230,207,.42); font-style: italic; }
  .amy-sc .sc-s.new { animation: scglow 1.6s ease; }
  @keyframes scglow { 0% { box-shadow: 0 0 0 rgba(245,214,144,0); background: rgba(245,214,144,.3); } 100% { box-shadow: 0 0 0 rgba(245,214,144,0); } }
  .amy-sc .sc-foot { margin-top: 10px; font-size: 11px; color: rgba(243,230,207,.6); }
  .amy-sc .sc-bar { height: 3px; border-radius: 3px; background: rgba(214,168,92,.15); margin: 6px 0 4px; overflow: hidden; }
  .amy-sc .sc-bar i { display: block; height: 100%; background: linear-gradient(90deg, #b8863f, #f5d690); transition: width .8s ease; }
  .amy-sc .sc-next { color: #e8c27a; }
  #soulCardPill { display: none; }
  @media (max-width: 1100px) {
    #soulCard { position: fixed; top: 64px; right: 12px; left: 12px; width: auto; max-width: 340px; margin-left: auto; opacity: 0; transform: translateY(-8px); pointer-events: none; }
    #soulCard.open { opacity: 1; transform: none; pointer-events: auto; }
    #soulCardPill { display: inline-flex; align-items: center; gap: 6px; position: fixed; top: 14px; right: 12px; z-index: 7; padding: 7px 12px; border-radius: 99px; border: 1px solid rgba(214,168,92,.55); background: rgba(20,10,13,.8); color: #f3e6cf; font: inherit; font-size: 12px; letter-spacing: .06em; }
    #soulCardPill[hidden] { display: none; }
    #soulCardPill b { color: #e8c27a; font-weight: 400; }
  }
  @media (max-width: 1100px) { body.in-portal #portalSkip { margin-right: 120px; } }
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
        ["sun", "Sun", has.has("Sun") && sun ? `${g(sun)} ${sun}` : null, "your birth date"],
        ["phase", "Moon phase", has.has("Moon at birth") && r.moonPhase ? r.moonPhase.name : null, "your birth date"],
        ["moon", "Moon", has.has("Vedic Sun") && r.timeKnown && r.moon ? `${g(r.moon.tropical)} ${r.moon.tropical}` : null, "your birth time"],
        ["rising", "Rising", has.has("Rising") && r.rising ? `${g(r.rising.sign)} ${r.rising.sign}` : null, "your birth time"],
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

      const html = `<div class="sc">
        <div class="sc-top"><span>Soul card</span><span>No. ${cardNo}</span></div>
        <div class="sc-name${name ? "" : " empty"}">${esc(name || "Your name at birth")}</div>
        <div class="sc-born">${born.length ? esc(born.join(" · ")) : "<i>Born…</i>"}${has.has("Born in") ? "" : " <i>· birth city</i>"}${timeAsked ? "" : " <i>· birth time</i>"}</div>
        <div class="sc-medal${has.has("Sun") ? "" : " empty"}"><div><b>${has.has("Sun") && sun ? g(sun) : "✦"}</b><span>${has.has("Sun") && sun ? esc(`${sun} · ${ELEMENT[sun] || ""}`) : "Your Sun"}</span></div></div>
        <div class="sc-grid">${slots.map(([k, l, v, need]) => `<div class="sc-s${v ? "" : " lock"}${v && !seen.has(k) && !opts.still ? " new" : ""}"><span>${esc(l)}</span><b>${v ? esc(v) : "with " + esc(need)}</b></div>`).join("")}</div>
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
