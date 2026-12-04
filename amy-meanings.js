/* AMY's short, personal meanings: what a placement likely says about the person, in a line or two.
   Written for people who have never read a chart. Every line is "likely / probably", never fate,
   and the cards around them say which tradition it comes from. Used by the reveal cards and the reading. */
(function () {
  "use strict";
  const ELEMENT = { Aries: "Fire", Leo: "Fire", Sagittarius: "Fire", Taurus: "Earth", Virgo: "Earth", Capricorn: "Earth", Gemini: "Air", Libra: "Air", Aquarius: "Air", Cancer: "Water", Scorpio: "Water", Pisces: "Water" };
  const ORDER = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

  // Each sign in each position: [short line for a tile, one sentence AMY can say].
  const SUN = {
    Aries: ["You come alive when you go first", "You likely light up when you get to start something, and you are probably the one who moves while others are still deciding."],
    Taurus: ["You come alive building what lasts", "You likely love what is real and lasting, and you are probably the steady one people lean on when everything else shifts."],
    Gemini: ["You come alive in good conversation", "You likely light up around new ideas and new people, and you are probably the one who knows a bit about everything and connects everyone."],
    Cancer: ["You come alive caring for your people", "You likely pour yourself into the people you call yours, and you are probably the one who remembers every birthday and every old hurt."],
    Leo: ["You come alive when you are seen", "You likely shine when you can create, lead or lift a room, and you are probably the one who makes others feel special without trying."],
    Virgo: ["You come alive making things better", "You likely find joy in getting things right and helping, and you are probably the one who notices what everyone else missed."],
    Libra: ["You come alive in harmony and beauty", "You likely love beauty, fairness and good company, and you are probably the one who keeps the peace and sees both sides."],
    Scorpio: ["You come alive going deep", "You likely want the real truth under the surface, and you are probably the one people trust with secrets, because you never spill them."],
    Sagittarius: ["You come alive chasing meaning", "You likely light up with travel, big ideas and honest talk, and you are probably the one who says the true thing everyone else was avoiding."],
    Capricorn: ["You come alive building something real", "You likely set big goals and climb steadily, and you are probably the one everyone counts on to be the responsible one."],
    Aquarius: ["You come alive thinking differently", "You likely care about the bigger picture and doing it your own way, and you are probably the friend who is a little ahead of their time."],
    Pisces: ["You come alive in feeling and imagination", "You likely feel deeply and dream big, and you are probably the one who senses what others feel before they say a word."],
  };
  const MOON = {
    Aries: ["You need room to act on feelings", "To feel safe, you need to act on a feeling right away; waiting it out is harder than the feeling itself."],
    Taurus: ["You need comfort you can touch", "To feel loved, you need comfort you can touch: good food, a calm home, someone who shows up the same way every time."],
    Gemini: ["You need to talk feelings through", "To feel safe, you need to talk it out; a feeling only makes sense once you have put words to it."],
    Cancer: ["You need a true home to return to", "To feel safe, you need a real home base: people and places that do not change on you."],
    Leo: ["You need to be loved out loud", "To feel loved, you need it said and shown, warmly and often; quiet love can feel like no love at all."],
    Virgo: ["You need order to feel calm", "To feel safe, you need things in order; you calm yourself by fixing, tidying and looking after someone."],
    Libra: ["You need peace with the people close to you", "To feel safe, you need peace with the people you love; unresolved conflict sits on your chest longer than you let on."],
    Scorpio: ["You need trust before you open up", "To feel safe, you need deep trust; you feel everything intensely but show it only to the few who earn it."],
    Sagittarius: ["You need freedom and something to look forward to", "To feel safe, you need room to roam and something ahead to hope for; feeling trapped is your hardest feeling."],
    Capricorn: ["You need to feel capable", "To feel safe, you need to feel in control and useful; you probably show love by providing more than by saying it."],
    Aquarius: ["You need space and real friendship", "To feel safe, you need room to be yourself and friends who accept you without fuss; drama makes you step back."],
    Pisces: ["You need quiet to find yourself again", "To feel safe, you need quiet time to rinse off everyone else's moods; you absorb more than people realise."],
  };
  const RISING = {
    Aries: ["People first see someone bold", "People first see someone bold and quick, even on days you feel unsure inside."],
    Taurus: ["People first see someone calm", "People first see someone calm and unhurried, a presence that makes a room slow down."],
    Gemini: ["People first see someone bright", "People first see someone bright and quick, easy to talk to from the first minute."],
    Cancer: ["People first see someone caring", "People first see someone warm and protective, the one they somehow end up telling their troubles to."],
    Leo: ["People first see someone warm and magnetic", "People first see someone warm and confident, a presence they notice the moment you walk in."],
    Virgo: ["People first see someone capable", "People first see someone thoughtful and capable, the one they trust with the details."],
    Libra: ["People first see someone gracious", "People first see someone charming and diplomatic, the one who makes everyone feel comfortable."],
    Scorpio: ["People first see someone intense", "People first see someone magnetic and private, with eyes that seem to see straight through them."],
    Sagittarius: ["People first see someone open and fun", "People first see someone open, funny and adventurous, the one who makes things feel possible."],
    Capricorn: ["People first see someone reliable", "People first see someone composed and reliable, often more grown-up than your years."],
    Aquarius: ["People first see someone original", "People first see someone friendly but a little unusual, easy to like and hard to pin down."],
    Pisces: ["People first see someone gentle", "People first see someone gentle and kind, with a faraway look that draws people in."],
  };
  const WANT = { Aries: "wants to lead", Taurus: "wants to build", Gemini: "wants to know", Cancer: "wants to protect", Leo: "wants to be seen", Virgo: "wants to get it right", Libra: "wants harmony", Scorpio: "wants the truth", Sagittarius: "wants freedom", Capricorn: "wants to achieve", Aquarius: "wants to be different", Pisces: "wants to feel everything" };
  const MANNER = { Aries: "charges in", Taurus: "takes its time", Gemini: "keeps it light", Cancer: "looks after everyone", Leo: "lights up the room", Virgo: "keeps it tidy", Libra: "wants everyone comfortable", Scorpio: "keeps its cards close", Sagittarius: "keeps it moving", Capricorn: "keeps it serious", Aquarius: "keeps a little distance", Pisces: "goes with the flow" };
  const NEED = { Aries: "needs to act", Taurus: "needs comfort", Gemini: "needs to talk", Cancer: "needs a home", Leo: "needs to be adored", Virgo: "needs order", Libra: "needs peace", Scorpio: "needs trust", Sagittarius: "needs room", Capricorn: "needs control", Aquarius: "needs space", Pisces: "needs quiet" };
  const PAIR = {
    "Fire+Fire": "All that fire makes you brave and warm; the lesson is to rest before you burn out.",
    "Earth+Earth": "All that earth makes you solid and dependable; the lesson is to let life surprise you.",
    "Air+Air": "All that air makes you quick and social; the lesson is to feel, not only think.",
    "Water+Water": "All that water makes you deeply intuitive; the lesson is to keep your own shape among other people's feelings.",
    "Air+Fire": "Fire and Air feed each other: you think fast and act faster. The lesson is to slow down long enough to feel.",
    "Fire+Water": "Fire and Water pull against each other: part of you wants to be bold, part of you wants to be safe, and you may swing between the two.",
    "Earth+Fire": "Fire and Earth give you big dreams with a practical streak; you may feel torn between leaping and planning.",
    "Air+Earth": "Earth and Air give you a practical body with a restless mind; you may overthink what you already know in your gut.",
    "Earth+Water": "Earth and Water nourish each other: you feel deeply and build carefully, and people feel safe around you.",
    "Air+Water": "Air and Water mean your head and heart speak different languages; you may explain your feelings instead of feeling them.",
  };
  const pairKey = (a, b) => [a, b].sort().join("+");

  /** The three lights, short. sun, moon and rising are tropical sign names (moon or rising may be null). */
  function lights(sun, moon, rising) {
    const parts = { sun: SUN[sun], moon: moon ? MOON[moon] : null, rising: rising ? RISING[rising] : null };
    const blendWho = rising && rising !== sun ? `a ${sun} heart that ${WANT[sun]}, inside a ${rising} manner that ${MANNER[rising]}`
      : moon && moon !== sun ? `a ${sun} heart that ${WANT[sun]}, with a ${moon} Moon that ${NEED[moon]}` : `a ${sun} heart through and through`;
    const tension = moon ? PAIR[pairKey(ELEMENT[sun], ELEMENT[moon])] : "";
    const say = `${SUN[sun][1]} Put together, you are ${blendWho}. ${tension}`.trim();
    return { parts, blend: blendWho, tension, say };
  }
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  /* ---------- The 27 birth stars (Vedic nakshatras) ---------- */
  // [what the name means, what it likely says about them, its lesson]
  const NAK = {
    Ashwini: ["the horse's head", "You are likely quick to help and quick to start, the first to arrive when someone is hurting.", "finish what you start before racing to the next thing"],
    Bharani: ["the womb", "You likely carry big feelings and a big appetite for life, and you can hold people through their hardest changes.", "you do not have to carry every burden alone"],
    Krittika: ["the flame", "You likely see through nonsense fast and say so, and you protect the people you love fiercely.", "truth lands better when it comes with warmth"],
    Rohini: ["the Moon's favourite star", "You likely draw people in without trying, and things seem to grow and flourish around you.", "wanting more is fine, but contentment is the deeper gift"],
    Mrigashira: ["the deer's head", "You are likely forever curious, always searching for the next answer, the next place, the next idea.", "what you are seeking may already be here"],
    Ardra: ["the teardrop", "You likely feel life's storms deeply and come out clearer, often after your hardest seasons.", "your tears are not weakness; they clear the air"],
    Punarvasu: ["the return of the light", "You likely bounce back again and again, and people feel at home around you.", "you are allowed to rest before the next comeback"],
    Pushya: ["the nourisher", "You are likely the one who feeds, supports and looks after everyone, often quietly.", "let yourself be looked after too"],
    Ashlesha: ["the coiled serpent", "You likely read people instantly and sense what is not being said.", "use that insight to heal, never to hold on"],
    Magha: ["the throne", "You likely carry a natural dignity and a strong pull toward family and roots.", "honour where you come from without being ruled by it"],
    "Purva Phalguni": ["the front of the bed, for rest and love", "You likely love beauty, romance and a good time, and you make life feel warmer for everyone.", "rest is sacred, but so is showing up"],
    "Uttara Phalguni": ["the back of the bed, for loyal partnership", "You are likely the loyal one who keeps promises and helps people back on their feet.", "kindness includes being kind to yourself"],
    Hasta: ["the open hand", "You are likely the one people call when something needs fixing, from a drawer to a heart.", "you do not have to earn your place by always helping"],
    Chitra: ["the bright jewel", "You likely have an eye for design and want everything you make to shine.", "you are already enough before it is perfect"],
    Swati: ["the young shoot in the wind", "You likely need your independence, and you bend with change without breaking.", "freedom grows stronger with a few deep roots"],
    Vishakha: ["the arch of triumph", "You likely set a goal and keep going long after others quit.", "the people beside you matter more than the finish line"],
    Anuradha: ["the lotus", "You likely make deep, loyal friendships and bloom even in hard places.", "you can belong without bending yourself out of shape"],
    Jyeshtha: ["the eldest", "You are likely the protector, the one who took charge and carried responsibility early.", "you are allowed to be looked after"],
    Mula: ["the root", "You likely need to get to the bottom of things, even if it means pulling everything up.", "not everything has to be torn down to be understood"],
    "Purva Ashadha": ["the fan", "You likely hold unshakeable belief once you commit, and you can lift a whole room's spirit.", "being right matters less than staying close"],
    "Uttara Ashadha": ["the elephant's tusk", "You likely have strong integrity, and you win slowly but for good.", "let others help you carry the weight"],
    Shravana: ["the ear", "You are likely a deep listener who learns by hearing and remembers what people say.", "your own voice deserves to be heard too"],
    Dhanishta: ["the drum", "You likely have rhythm in everything: timing, music and a knack for making things happen.", "slow moments have their own music"],
    Shatabhisha: ["the hundred healers", "You likely heal in unusual ways and need time alone to recharge.", "solitude heals, but isolation does not"],
    "Purva Bhadrapada": ["the burning flame of change", "You likely burn with intensity and ideals, and you transform through big turning points.", "not every fire needs to be a wildfire"],
    "Uttara Bhadrapada": ["the deep, still water", "You are likely calm and wise beyond your years, steady when others are shaken.", "your depth is a gift, so share it"],
    Revati: ["the fish that guides travellers home", "You are likely gentle and protective of anyone lost or vulnerable, people and animals alike.", "guide others home, and remember your own way back"],
  };
  const NAK_ORDER = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
  const PADA_FLAVOUR = { Fire: "drive and courage", Earth: "practical skill and patience", Air: "ideas and connection", Water: "feeling and intuition" };
  const ORD = ["first", "second", "third", "fourth"];

  /** The birth star in about fifty words. pada is 1 to 4 when the birth time is known. */
  function birthStar(nak, pada) {
    const n = NAK[nak]; if (!n) return null;
    const i = NAK_ORDER.indexOf(nak);
    let padaLine = "";
    if (pada >= 1 && pada <= 4 && i >= 0) {
      const sign = ORDER[(i * 4 + pada - 1) % 12]; // each quarter of a star falls in a navamsa sign, cycling from Aries
      padaLine = `Pada means quarter: yours is the ${ORD[pada - 1]}, which colours it with ${PADA_FLAVOUR[ELEMENT[sign]]}.`;
    }
    const say = `In Vedic astrology, the star the Moon was passing at your birth shapes your instincts. Yours is ${nak}, ${n[0]}. ${n[1]} Its lesson: ${n[2]}.${padaLine ? " " + padaLine : ""}`;
    return { name: nak, meaning: n[0], you: n[1], lesson: n[2], pada: padaLine, say };
  }

  /* ---------- Numerology ---------- */
  // [title, what it likely says about them, the lesson, a short tile line]
  const LP = {
    1: ["the Leader", "You are likely independent and driven, happiest when you are the one deciding.", "asking for help is strength, not weakness", "Born to lead your own way"],
    2: ["the Peacemaker", "You likely sense what others feel and bring people together.", "your needs count as much as theirs", "Born to bring people together"],
    3: ["the Creative", "You likely express yourself easily, through words, humour or art, and lift people's mood.", "go deep, not only wide", "Born to express and uplift"],
    4: ["the Builder", "You are likely steady and hardworking, the one who turns plans into something real.", "not everything needs to be controlled to be safe", "Born to build what lasts"],
    5: ["the Free Spirit", "You likely crave change, travel and new experiences.", "freedom feels better with a few commitments", "Born for freedom and change"],
    6: ["the Nurturer", "You are likely the caretaker of family and friends, the one everyone leans on.", "caring for yourself is not selfish", "Born to care and protect"],
    7: ["the Seeker", "You likely need to understand life deeply, and you trust your own inner knowing.", "let people in, even when you can manage alone", "Born to seek the deeper truth"],
    8: ["the Powerhouse", "You are likely a natural leader who builds things and wants real results.", "do not measure your worth by what you achieve", "Born to lead and build big"],
    9: ["the Humanitarian", "You likely care about the bigger picture and give generously.", "let go of the past to make room for what is next", "Born to give to the world"],
    11: ["the Visionary", "You likely have strong intuition and big ideas, often sensing things before others do.", "trust your vision even when your nerves get loud", "Born with a visionary's intuition"],
    22: ["the Master Builder", "You likely dream on a big scale and have the practical drive to make it real.", "pace yourself; big things take time", "Born to build on a grand scale"],
    33: ["the Master Teacher", "You likely heal and teach through love, and people feel lighter around you.", "you cannot save everyone, and you do not have to", "Born to heal through love"],
  };
  const BDAY = { 1: "independence and drive", 2: "sensitivity and a gift for partnership", 3: "creativity and charm", 4: "steadiness and hard work", 5: "restlessness and adventure", 6: "care and responsibility", 7: "depth and intuition", 8: "ambition and authority", 9: "compassion and wisdom", 11: "the visionary: strong intuition and big ideas", 22: "the master builder: big plans made real", 33: "the healer and teacher" };
  const isMaster = (n) => n === 11 || n === 22 || n === 33;
  const red = (n) => { n = Number(n); while (n > 9 && !isMaster(n)) n = String(n).split("").reduce((a, d) => a + Number(d), 0); return n; };

  /** Life path, birthday and awakening age in about sixty words. birthDate is "YYYY-MM-DD". */
  function numbers(N, birthDate) {
    if (!N || N.lifePath == null) return null;
    const lp = LP[N.lifePath] || LP[red(N.lifePath)];
    const bdN = N.birthday != null ? (BDAY[N.birthday] ? Number(N.birthday) : red(N.birthday)) : null;
    const bits = [`Numerology turns your birth date into a life path, the main lesson you are here to learn. Yours is ${N.lifePath}, ${lp[0]}. ${lp[1]} Your lesson: ${lp[2]}.`];
    if (bdN != null && BDAY[bdN]) bits.push(`Your birthday adds ${bdN}, ${BDAY[bdN]}.`);
    const m = isMaster(N.lifePath) ? N.lifePath : isMaster(bdN) ? bdN : null;
    if (m) bits.push(`${m} is a master number: a bigger calling, with more pressure.`);
    const age = N.awakeningAges && N.awakeningAges[0];
    if (age) {
      let now = null; try { const [y, m, d] = birthDate.split("-").map(Number), t = new Date(); now = t.getFullYear() - y - ((t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) ? 1 : 0); } catch (e) { now = null; }
      bits.push(now != null && now >= age ? `Numerology marks ${age} as your age of awakening. What changed for you around then?` : `Numerology marks ${age} as your age of awakening, a door that opens. Watch for it.`);
    }
    return { title: lp[0], you: lp[1], lesson: lp[2], tile: lp[3], birthday: bdN, say: bits.join(" ") };
  }

  window.AMYMeanings = { SUN, MOON, RISING, NAK, LP, ELEMENT, lights, birthStar, numbers, lpTile: (n) => (LP[n] || LP[red(n)] || [])[3] || "" };
})();
