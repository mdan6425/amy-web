/* AMY candle engine: turns a confirmed intention (and, only if the person chooses, their birth sky)
   into one candle specification. Deterministic and independent of the AI: the same confirmed inputs
   always give the same candle, the same reasons and the same order reference.
   It may only choose from the approved catalog below. Botanicals travel in a sealed sachet beside the
   candle, never in or on the wax. Prices and products are provisional until Mihir approves them. */
(function () {
  "use strict";

  // ---------- The approved catalog (provisional: to be confirmed after samples and burn tests) ----------
  const CANDLES = {
    love: {
      id: "love", sku: "AMY-7D-LOVE", name: "Love and Renewal", glass: "#e7a6b3", wax: "#f4c9d2", colourName: "rose pink",
      colourWhy: "Pink is linked with love, tenderness and self-compassion in many modern candle traditions.",
      themes: ["self-love", "renewal", "compassion", "affection", "healthy relationships"],
      day: 5, sachet: ["rose petals", "hibiscus"],
      dedication: "May I open my heart to love that is kind, steady and true.",
    },
    money: {
      id: "money", sku: "AMY-7D-ROAD", name: "Money and Road Opener", glass: "#7fb08a", wax: "#b9d8b9", colourName: "green",
      colourWhy: "Green is linked with growth and new opportunity in many modern candle traditions.",
      themes: ["opportunity", "new beginnings", "confidence", "career direction", "wise stewardship"],
      day: 4, sachet: ["bay leaf", "a cinnamon stick"],
      dedication: "May the right doors open, and may I walk through them with confidence.",
    },
    protection: {
      id: "protection", sku: "AMY-7D-CLEAR", name: "Protection and Clearing", glass: "#e9e4da", wax: "#fbf8f1", colourName: "white",
      colourWhy: "White is linked with clarity, peace and a fresh start in many traditions.",
      themes: ["peace", "resilience", "boundaries", "grounding", "symbolic cleansing"],
      day: 6, sachet: ["rosemary", "sea salt in a sealed vial"],
      dedication: "May I keep what is mine, release what is not, and rest in peace.",
    },
    peace: {
      id: "peace", sku: "AMY-7D-PEACE", name: "Peace and Family", glass: "#9db8d6", wax: "#cfdced", colourName: "soft blue",
      colourWhy: "Soft blue is linked with calm, forgiveness and gentle connection in many traditions.",
      themes: ["gratitude", "reconciliation", "compassion", "calm", "family connection"],
      day: 1, sachet: ["lavender", "chamomile"],
      dedication: "May there be patience, gratitude and gentleness among the people I love.",
    },
  };
  const ORDER = ["love", "money", "protection", "peace"];

  // Words that point to each candle, for free-text intentions ("something else").
  const HINTS = {
    love: /love|heart|partner|relationship|romance|marri|self[- ]?love|lonely|dating|renew|heartbreak/i,
    money: /money|work|job|career|business|opportun|road|open|abundan|prosper|success|confiden|new beginning|start|interview|promotion/i,
    protection: /protect|clear|cleans|negativ|boundar|safe|evil|block|heavy|release|let go|ground|resilien/i,
    peace: /peace|family|calm|home|forgiv|reconcil|grief|loss|rest|gratitude|children|parent|mother|father|sister|brother/i,
  };

  const ELEMENT = { Aries: "Fire", Leo: "Fire", Sagittarius: "Fire", Taurus: "Earth", Virgo: "Earth", Capricorn: "Earth", Gemini: "Air", Libra: "Air", Aquarius: "Air", Cancer: "Water", Scorpio: "Water", Pisces: "Water" };
  const ELEMENT_HERB = {
    Fire: ["cinnamon chips", "so the candle carries your courage"],
    Earth: ["patchouli leaf", "so what you build takes root"],
    Air: ["lavender buds", "to calm a busy mind"],
    Water: ["jasmine flowers", "to honour how deeply you feel"],
  };
  const SUN_THEME = { Aries: "courage and fresh starts", Taurus: "patience and steady growth", Gemini: "curiosity and open conversation", Cancer: "care and a safe home", Leo: "courage and creative expression", Virgo: "care in the details", Libra: "harmony and fairness", Scorpio: "depth and honest change", Sagittarius: "hope and adventure", Capricorn: "commitment and long-term building", Aquarius: "independence and friendship", Pisces: "compassion and imagination" };
  const WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const RULER = ["the Sun", "the Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // ---------- The seven-day practice, written for each candle (themes: dedication, reflection, awareness, action, patience, gratitude, closing) ----------
  const GUIDE = {
    love: [
      ["Dedication", "Light your candle, read your dedication aloud, and place one hand on your heart."],
      ["Reflection", "Write one sentence about the kind of love you are making room for."],
      ["Awareness", "Notice one old habit that keeps your heart guarded. Name it gently, without blame."],
      ["Action", "Do one kind thing for yourself today that you would happily do for someone you love."],
      ["Patience", "Love grows on its own time. List what is yours to tend, and what you can leave in better hands."],
      ["Gratitude", "Thank three people, out loud or in writing, for the love they have shown you."],
      ["Closing", "Read your dedication once more, give thanks, and choose one loving habit to keep."],
    ],
    money: [
      ["Dedication", "Light your candle, read your dedication aloud, and picture the door you want to open."],
      ["Reflection", "Write down why this opportunity matters to you, beyond the money."],
      ["Awareness", "Name one fear or habit that has kept a door closed. Look at it plainly."],
      ["Action", "Take one practical step today: a message sent, an application, a budget, a conversation."],
      ["Patience", "Separate what you can control this week from what you cannot. Let the second list rest."],
      ["Gratitude", "Thank someone who helped you get this far, and say so to them."],
      ["Closing", "Read your dedication again, give thanks for every step taken, and plan your next one."],
    ],
    protection: [
      ["Dedication", "Light your candle, read your dedication aloud, and take three slow breaths."],
      ["Reflection", "Write what peace would look like for you this week, in one or two sentences."],
      ["Awareness", "Notice where your energy goes. Which places, habits or conversations leave you drained?"],
      ["Action", "Set one clear, kind boundary today, or clear one space in your home."],
      ["Patience", "Some things take time to settle. Write what you are ready to release, and what can wait."],
      ["Gratitude", "Name three things that make you feel safe and steady, and give thanks for them."],
      ["Closing", "Read your dedication once more, give thanks, and choose one boundary to keep."],
    ],
    peace: [
      ["Dedication", "Light your candle, read your dedication aloud, and hold the people it is for in mind."],
      ["Reflection", "Write one memory of your family or loved ones at their best."],
      ["Awareness", "Notice one pattern that keeps causing friction. Describe it without blaming anyone."],
      ["Action", "Reach out to one person today with a kind word, a call or a small act of help."],
      ["Patience", "Peace in a family is built slowly. Write what is yours to offer, and what is theirs to choose."],
      ["Gratitude", "Thank each person you are holding in this candle, in your heart or in person."],
      ["Closing", "Read your dedication again, give thanks, and choose one way to keep the peace growing."],
    ],
  };

  // ---------- Bundles (provisional prices) ----------
  const BUNDLES = [
    { id: "one", name: "One Light", price: 25, candles: 1, includes: ["One personalized 7-day intention candle", "Your soul card with your approved dedication", "Your printed seven-day guide", "The matching free Light Work on AMY"] },
    { id: "three", name: "Three Lights", price: 65, candles: 3, includes: ["Three personalized candles", "Three soul cards", "Matching seven-day guides", "Three intentions, or one journey in three parts"] },
    { id: "five", name: "Five Lights Journey", price: 99, candles: 5, includes: ["Five individually personalized candles", "Five soul cards", "Five practices, or one five-part journey", "Two paths: My personal journey, or Lights for people I love"] },
  ];
  const ADDONS = [
    { id: "spoken", name: "Recorded spoken intention", price: 10, note: "Your approved dedication, recorded as a short blessing and sent by email." },
    { id: "reading", name: "End-of-burn glass interpretation", price: 15, note: "Send photos of the finished glass for a symbolic reading. It does not predict events or speak for other people." },
  ];

  /** Best candle for a free-text intention, or null when nothing clearly fits. */
  function suggest(text) {
    const t = String(text || "");
    let best = null, n = 0;
    for (const k of ORDER) { const m = t.match(new RegExp(HINTS[k].source, "gi")); if (m && m.length > n) { best = k; n = m.length; } }
    return best;
  }

  function isoDay(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  function fmt(iso) { const [y, m, d] = iso.split("-").map(Number), dt = new Date(y, m - 1, d); return `${WEEKDAY[dt.getDay()]}, ${d} ${MONTH[m - 1]} ${y}`; }

  /** Lighting day: the candle's traditional weekday, on or after `from`; with lunar timing, one that falls
      while the Moon grows (drawing something in) or wanes (clearing). Uses AMY's own astronomy. */
  function lightingDay(candle, from, lunar) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 20, 0, 0);
    const want = candle.id === "protection" ? "waning" : "waxing";
    for (let i = 0; i < 60; i++) {
      if (d.getDay() === candle.day) {
        if (!lunar) return { iso: isoDay(d), phase: null };
        try {
          const ph = window.AMYLib && AMYLib.Sky.moonPhase(d);
          if (ph && ph.bucket === want) return { iso: isoDay(d), phase: ph.name, want };
        } catch (e) { return { iso: isoDay(d), phase: null }; }
      }
      d.setDate(d.getDate() + 1);
    }
    return { iso: isoDay(from), phase: null };
  }

  // A short, stable reference for the same confirmed choices.
  function ref(obj) { const s = JSON.stringify(obj); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return "AMY-" + h.toString(36).toUpperCase().padStart(7, "0").slice(-7); }

  /**
   * Build the candle. input = { candle: id, intentionText, dedication, name, forWhom: "self"|"gift",
   *   sky: { sun, moon, nakshatra, birthStarLine } | null, showSkyOnCard: bool, lunar: bool, from: Date, bundle, addons: [] }
   */
  function build(input) {
    const c = CANDLES[input.candle] || CANDLES.love;
    const sky = input.sky || null;
    const elementSign = sky && (sky.moon || sky.sun);
    const el = elementSign ? ELEMENT[elementSign] : null;
    const personal = el ? ELEMENT_HERB[el] : null;
    const sachet = c.sachet.concat(personal ? [personal[0]] : []);
    const from = input.from || new Date(Date.now() + 7 * 864e5); // after a typical delivery window
    const light = lightingDay(c, from, !!input.lunar);
    const dedication = (input.dedication || c.dedication).trim().slice(0, 120);
    const intention = (input.intentionText || "").trim();

    const why = {
      represents: intention ? `Your intention, in your words: "${intention}".` : `Your intention: ${c.themes.slice(0, 3).join(", ")}.`,
      elements: [
        c.colourWhy + ` We chose ${c.colourName} glass for the intention you described.`,
        `Its sachet holds ${list(c.sachet)}${personal ? `, plus ${personal[0]} for your ${elementSign} ${sky.moon ? "Moon" : "Sun"}, ${/^[AEIOU]/.test(el) ? "an" : "a"} ${el.toLowerCase()} sign, ${personal[1]}` : ""}. The botanicals travel in a sealed sachet beside the candle, never in the wax.`,
      ].concat(sky && sky.sun ? [`Your ${sky.sun} Sun adds an optional theme of ${SUN_THEME[sky.sun]}. This is traditional symbolism, not a measured effect.`] : [])
        .concat(sky && sky.birthStarLine ? [sky.birthStarLine] : []),
      use: `Light it on ${fmt(light.iso)}, ${RULER[new Date(light.iso + "T12:00:00").getDay()]}'s day${light.phase ? `, while the Moon ${light.want === "waning" ? "wanes, a traditional time for clearing" : "grows, a traditional time for drawing something in"}` : ", its traditional day"}. Burn it for a while each day over seven days, only while you are home and awake, and put it out before sleeping or leaving.`,
    };

    const card = {
      title: "AMY · Soul card",
      name: (input.name || "").trim().slice(0, 40),
      candle: c.name, dedication, intention,
      sky: input.showSkyOnCard && sky ? [sky.sun ? `Sun ${sky.sun}` : "", sky.nakshatra ? `Birth star ${sky.nakshatra}` : ""].filter(Boolean).join(" · ") : "",
      light: fmt(light.iso), lightIso: light.iso,
    };

    const bundle = BUNDLES.find((b) => b.id === input.bundle) || BUNDLES[0];
    const addons = ADDONS.filter((a) => (input.addons || []).includes(a.id));
    const total = bundle.price + addons.reduce((s, a) => s + a.price, 0);

    const spec = { sku: c.sku, candle: c.id, glass: c.colourName, sachet, dedication, name: card.name, intention, light: light.iso, lunar: !!input.lunar, skyOnCard: card.sky, bundle: bundle.id, addons: addons.map((a) => a.id), forWhom: input.forWhom || "self" };
    return {
      candle: c, why, card, sachet, light, bundle, addons, total, guide: GUIDE[c.id],
      manufacturing: [`Base candle ${c.sku}, ${c.colourName} glass, 7-day (about 168 hours)`, `Sealed sachet: ${list(sachet)}`, "Print the soul card exactly as approved", "Print the seven-day guide and the safety card", "No botanicals, oils or decorations in or on the wax"],
      spec, reference: ref(spec), provisional: true,
    };
  }
  function list(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1); }

  window.AMYCandle = { CANDLES, ORDER, BUNDLES, ADDONS, GUIDE, suggest, build, fmt };
})();
