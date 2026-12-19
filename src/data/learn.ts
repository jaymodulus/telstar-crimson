// Original explanatory text for the Learn panel.
// Convention: "sky" fields describe measurable astronomy; "meaning" fields describe
// astrological tradition — what astrologers say, not established fact.

export interface Entry {
  title: string;
  keywords: string[];
  meaning: string;
  sky?: string;
}

export const BODY_TEXT: Record<string, Entry> = {
  sun: {
    title: 'Sun',
    keywords: ['identity', 'vitality', 'purpose', 'the conscious self'],
    meaning:
      'The center of the chart in more ways than one. Astrologers read the Sun as the core sense of self: what a person is trying to become, where they want to shine. "What\'s your sign?" is asking where the Sun was.',
    sky:
      'Its position is where the Sun appears against the zodiac as seen from Earth. It moves about 1° a day, so it crosses all twelve signs in a year. It is never retrograde.',
  },
  moon: {
    title: 'Moon',
    keywords: ['emotion', 'instinct', 'comfort', 'memory', 'the body'],
    meaning:
      'The Moon stands for the inner, reactive self: moods, needs, what feels like home. Where the Sun is who you aim to be, the Moon is how you are when nobody is watching.',
    sky:
      'The fastest body in the chart: roughly 12–15° a day, a full circuit in about 27.3 days. Because it moves so fast, birth time matters most for the Moon. Two hours shifts it about a degree.',
  },
  mercury: {
    title: 'Mercury',
    keywords: ['thinking', 'speech', 'learning', 'trade', 'travel'],
    meaning:
      'The messenger. Mercury describes how someone thinks, talks, writes and processes information: fast or slow, blunt or roundabout, curious or methodical.',
    sky:
      'Never more than about 28° from the Sun, so it always sits in the Sun\'s sign or a neighbor. It goes retrograde three or four times a year for about three weeks.',
  },
  venus: {
    title: 'Venus',
    keywords: ['love', 'attraction', 'beauty', 'values', 'pleasure', 'money'],
    meaning:
      'What a person finds beautiful and how they relate: affection, taste, harmony, what they value enough to pay for. In relationship charts it is read for attraction.',
    sky:
      'Never more than about 47° from the Sun. It turns retrograde roughly every 19 months, for about six weeks.',
  },
  mars: {
    title: 'Mars',
    keywords: ['drive', 'action', 'anger', 'desire', 'courage', 'conflict'],
    meaning:
      'The engine. Mars is how someone goes after things, fights, competes and asserts themselves. Also how they handle anger.',
    sky:
      'Takes about two years to circle the zodiac. Retrograde roughly every 26 months for 2–2½ months, around the time Earth overtakes it.',
  },
  jupiter: {
    title: 'Jupiter',
    keywords: ['growth', 'luck', 'faith', 'excess', 'philosophy', 'generosity'],
    meaning:
      'Traditionally the "greater benefic." Jupiter expands whatever it touches: opportunity, optimism, belief systems, appetite. Sometimes too much of a good thing.',
    sky:
      'About 12 years per circuit, so roughly one year per sign. Its return to its natal position every ~12 years is a classic timing marker.',
  },
  saturn: {
    title: 'Saturn',
    keywords: ['structure', 'limits', 'time', 'discipline', 'responsibility', 'fear'],
    meaning:
      'The "greater malefic" of tradition, now often recast as the teacher. Saturn is boundaries, duty, slow-earned mastery, and the places where life says "not yet."',
    sky:
      'About 29.5 years per circuit. The "Saturn return" (around ages 29 and 58) is one of the most-cited transits in astrology.',
  },
  uranus: {
    title: 'Uranus',
    keywords: ['disruption', 'freedom', 'invention', 'the sudden', 'rebellion'],
    meaning:
      'Unknown to ancient astrology; discovered in 1781. Modern astrologers associate it with breaks from convention, shocks, technology and liberation.',
    sky:
      'About 84 years per circuit, so it spends ~7 years in each sign. Generational: everyone born within a few years shares its sign.',
  },
  neptune: {
    title: 'Neptune',
    keywords: ['dreams', 'dissolution', 'spirituality', 'illusion', 'art', 'escape'],
    meaning:
      'Discovered in 1846. Associated with whatever blurs boundaries: mysticism, imagination, music, compassion, and also deception, confusion and addiction.',
    sky:
      'About 165 years per circuit, ~14 years per sign. Strongly generational.',
  },
  pluto: {
    title: 'Pluto',
    keywords: ['transformation', 'power', 'death and rebirth', 'the hidden', 'compulsion'],
    meaning:
      'Discovered in 1930 (and reclassified as a dwarf planet in 2006; astrologers kept it). Read as deep, often forced change: what has to be destroyed so something else can grow.',
    sky:
      'About 248 years per circuit on an eccentric orbit: it spends anywhere from ~12 to ~30 years in a sign.',
  },
  chiron: {
    title: 'Chiron',
    keywords: ['wound', 'healing', 'mentorship', 'the outsider'],
    meaning:
      'A modern addition (discovered 1977), named for the centaur healer who could not heal himself. Astrologers read it as a lasting sore spot that becomes a source of insight for others.',
    sky:
      'A small icy body orbiting between Saturn and Uranus, about 50 years per circuit, on a very lopsided orbit.',
  },
  node: {
    title: 'North Node',
    keywords: ['direction', 'growth edge', 'the unfamiliar', 'destiny (in some traditions)'],
    meaning:
      'Read as the direction of growth: unfamiliar territory a person is pulled toward. In Vedic astrology this point is Rahu.',
    sky:
      'Not a body. It is where the Moon\'s orbit crosses the Sun\'s apparent path (the ecliptic) going north. Eclipses happen only when the Sun and Moon are near the nodes. It drifts backward through the zodiac, a full circuit every 18.6 years. "True" node wobbles; "mean" node is smoothed.',
  },
  snode: {
    title: 'South Node',
    keywords: ['the familiar', 'past patterns', 'default skills', 'release'],
    meaning:
      'The opposite end of the nodal axis: comfortable, habitual, already-mastered ground. Ketu in Vedic astrology.',
    sky: 'Always exactly opposite the North Node.',
  },
  lilith: {
    title: 'Black Moon Lilith',
    keywords: ['the repressed', 'raw instinct', 'refusal', 'taboo'],
    meaning:
      'A modern, contested point. Astrologers who use it read the rejected or untamed part of the psyche.',
    sky:
      'The Moon\'s apogee: the point in its orbit farthest from Earth (here the averaged, "mean" version). An abstract point, not an object.',
  },
  asc: {
    title: 'Ascendant (Rising)',
    keywords: ['first impression', 'the body', 'approach to life', 'the mask'],
    meaning:
      'The sign rising on the eastern horizon at birth. Read as the persona: how someone meets the world and comes across before people know them. It begins the 1st house.',
    sky:
      'The degree of the zodiac crossing the eastern horizon at that exact moment and place. It moves through all 12 signs every day (roughly 1° every 4 minutes), which is why birth time matters so much.',
  },
  mc: {
    title: 'Midheaven (MC)',
    keywords: ['career', 'reputation', 'public role', 'aspiration'],
    meaning:
      'Medium Coeli, "middle of the sky." Associated with vocation, status, and how someone wants to be seen publicly. In most house systems it begins the 10th house.',
    sky:
      'The degree of the zodiac crossing the local meridian (due south in the northern hemisphere): the highest point the ecliptic reaches at that moment.',
  },
  dsc: {
    title: 'Descendant',
    keywords: ['partners', 'the other', 'what we seek in others'],
    meaning:
      'Opposite the Ascendant: the sign setting in the west. Read as what someone looks for, or projects, in close partners. Begins the 7th house.',
    sky: 'The degree of the zodiac on the western horizon, always exactly opposite the Ascendant.',
  },
  ic: {
    title: 'Imum Coeli (IC)',
    keywords: ['home', 'roots', 'family', 'private life', 'endings'],
    meaning:
      '"Bottom of the sky." Roots, ancestry, home, the private foundation under the public life. Begins the 4th house in most systems.',
    sky: 'The point of the ecliptic directly beneath you, opposite the Midheaven.',
  },
};

export const SIGN_TEXT: Entry[] = [
  { title: 'Aries', keywords: ['initiative', 'courage', 'impulse', 'directness'], meaning: 'First sign, cardinal fire. Starts things, charges ahead, prefers action to deliberation. Impatient.', sky: 'Begins at the March equinox (tropical zodiac). Ruled by Mars.' },
  { title: 'Taurus', keywords: ['stability', 'senses', 'patience', 'possession'], meaning: 'Fixed earth. Steady, sensual, persistent and hard to budge. Values comfort, craft and things that last.', sky: 'Ruled by Venus.' },
  { title: 'Gemini', keywords: ['curiosity', 'words', 'versatility', 'restlessness'], meaning: 'Mutable air. Quick, talkative, interested in everything, bored by repetition.', sky: 'Ruled by Mercury.' },
  { title: 'Cancer', keywords: ['nurture', 'protection', 'feeling', 'home'], meaning: 'Cardinal water. Caring, defensive, sentimental. Leads with feeling and guards what it loves.', sky: 'Begins at the June solstice. Ruled by the Moon.' },
  { title: 'Leo', keywords: ['expression', 'pride', 'warmth', 'drama'], meaning: 'Fixed fire. Generous, theatrical, loyal, wants to be seen and to create.', sky: 'Ruled by the Sun.' },
  { title: 'Virgo', keywords: ['analysis', 'service', 'craft', 'precision'], meaning: 'Mutable earth. Practical, discerning, detail-driven; wants things to work properly. Can tip into worry.', sky: 'Ruled by Mercury.' },
  { title: 'Libra', keywords: ['balance', 'relationship', 'fairness', 'aesthetics'], meaning: 'Cardinal air. Diplomatic, partnership-minded, alert to fairness and form. Can stall in indecision.', sky: 'Begins at the September equinox. Ruled by Venus.' },
  { title: 'Scorpio', keywords: ['intensity', 'depth', 'secrecy', 'transformation'], meaning: 'Fixed water. All-or-nothing, private, probing; drawn to what lies under the surface.', sky: 'Traditionally ruled by Mars; modern astrologers give it Pluto.' },
  { title: 'Sagittarius', keywords: ['exploration', 'meaning', 'candor', 'freedom'], meaning: 'Mutable fire. Restless seeker of experience and big-picture truth. Blunt, optimistic, allergic to confinement.', sky: 'Ruled by Jupiter.' },
  { title: 'Capricorn', keywords: ['ambition', 'structure', 'endurance', 'pragmatism'], meaning: 'Cardinal earth. Strategic and patient; builds for the long haul. Respects competence and hierarchy.', sky: 'Begins at the December solstice. Ruled by Saturn.' },
  { title: 'Aquarius', keywords: ['independence', 'ideas', 'community', 'eccentricity'], meaning: 'Fixed air. Detached, inventive, principled; thinks in systems and groups. Stubborn about its ideals.', sky: 'Traditionally ruled by Saturn; modern astrologers give it Uranus.' },
  { title: 'Pisces', keywords: ['empathy', 'imagination', 'surrender', 'boundlessness'], meaning: 'Mutable water. Porous, compassionate, dreamy; dissolves boundaries, for better or worse.', sky: 'Traditionally ruled by Jupiter; modern astrologers give it Neptune.' },
];

export const HOUSE_TEXT: Entry[] = [
  { title: '1st House', keywords: ['self', 'body', 'appearance', 'beginnings'], meaning: 'Starts at the Ascendant. The self as others first meet it: body, temperament, how you start things.' },
  { title: '2nd House', keywords: ['money', 'possessions', 'self-worth', 'resources'], meaning: 'What you own and earn, and what you value, including yourself.' },
  { title: '3rd House', keywords: ['communication', 'siblings', 'neighborhood', 'learning'], meaning: 'Everyday mind and talk: messages, short trips, early schooling, brothers and sisters.' },
  { title: '4th House', keywords: ['home', 'family', 'roots', 'parents'], meaning: 'Starts at the IC (in quadrant systems). Home, ancestry, emotional foundations, private life.' },
  { title: '5th House', keywords: ['creativity', 'romance', 'play', 'children'], meaning: 'What you make for the joy of it: art, love affairs, games, risk, children.' },
  { title: '6th House', keywords: ['work', 'health', 'routine', 'service'], meaning: 'Daily labor and habits, the body\'s maintenance, being useful.' },
  { title: '7th House', keywords: ['partnership', 'marriage', 'contracts', 'open enemies'], meaning: 'Starts at the Descendant. One-to-one relationships: spouses, business partners, rivals.' },
  { title: '8th House', keywords: ['intimacy', 'shared resources', 'death', 'transformation'], meaning: 'What you merge with others: sex, debt, inheritance, other people\'s money, endings and rebirth.' },
  { title: '9th House', keywords: ['travel', 'philosophy', 'higher learning', 'belief'], meaning: 'Long journeys of body or mind: foreign places, religion, universities, publishing.' },
  { title: '10th House', keywords: ['career', 'reputation', 'authority', 'public life'], meaning: 'Starts at the Midheaven (in quadrant systems). Vocation, status, legacy.' },
  { title: '11th House', keywords: ['friends', 'groups', 'hopes', 'networks'], meaning: 'Allies, communities, causes, and long-range wishes.' },
  { title: '12th House', keywords: ['solitude', 'the unconscious', 'retreat', 'hidden things'], meaning: 'What is behind the scenes: isolation, spiritual practice, self-undoing, hospitals and monasteries.' },
];

export const ASPECT_TEXT: Record<string, Entry> = {
  conj: { title: 'Conjunction · 0°', keywords: ['fusion', 'intensity', 'emphasis'], meaning: 'Two points side by side. Their themes blend and amplify each other, for better or worse depending on what is involved.' },
  opp: { title: 'Opposition · 180°', keywords: ['polarity', 'tension', 'awareness', 'projection'], meaning: 'Facing each other across the wheel. A tug-of-war that asks for balance; often played out through other people.' },
  tri: { title: 'Trine · 120°', keywords: ['ease', 'flow', 'talent'], meaning: 'A third of the circle apart, usually in signs of the same element. Things come easily here, sometimes too easily to get developed.' },
  sq: { title: 'Square · 90°', keywords: ['friction', 'challenge', 'motivation'], meaning: 'A quarter circle apart. The two energies cut across each other: frustrating, but the aspect most associated with effort and achievement.' },
  sext: { title: 'Sextile · 60°', keywords: ['opportunity', 'cooperation'], meaning: 'A sixth of the circle. A mild, helpful link that rewards a bit of effort.' },
  qcx: { title: 'Quincunx · 150°', keywords: ['adjustment', 'awkwardness'], meaning: 'Also called inconjunct. The two signs have nothing in common, so the planets have to keep adjusting to each other.' },
  ssx: { title: 'Semisextile · 30°', keywords: ['slight connection', 'neighboring signs'], meaning: 'Adjacent signs. A faint link with a slight undertone of strain.' },
  ssq: { title: 'Semisquare · 45°', keywords: ['irritation', 'minor friction'], meaning: 'Half a square. Low-grade friction.' },
  sesq: { title: 'Sesquiquadrate · 135°', keywords: ['agitation', 'restlessness'], meaning: 'A square and a half. Similar to the semisquare: friction without a clear outlet.' },
  quin: { title: 'Quintile · 72°', keywords: ['creativity', 'style', 'skill'], meaning: 'A fifth of the circle. Associated (by those who use it) with creative gifts and distinctive ways of doing things.' },
};

export const CONCEPTS: Record<string, Entry> = {
  wheel: {
    title: 'Reading the wheel',
    keywords: ['orientation'],
    meaning:
      'The chart is a map of the sky from one place at one moment, flattened into a circle. The left edge (AC) is the eastern horizon, the right edge the western one. The top is roughly south, the sky overhead. The bottom is under your feet. The outer band is the zodiac. The numbered segments are houses. The lines in the middle are aspects: angular relationships between planets.',
    sky:
      'Positions are measured along the ecliptic, the Sun\'s apparent yearly path, in degrees from 0° Aries. Signs are 30° slices of that circle. Degrees run counter-clockwise, and planets move counter-clockwise too unless retrograde.',
  },
  rings: {
    title: 'Rings: natal, transits, bi-wheels',
    keywords: ['comparison', 'timing'],
    meaning:
      'The inner ring is the base chart; its houses frame the wheel. Put a second chart outside it to compare. Another person\'s chart is "synastry." The sky right now (or any date) is "transits." Aspects between rings are listed under Aspects; pick the ring pair at the top.',
  },
  retrograde: {
    title: 'Retrograde (℞)',
    keywords: ['review', 'reversal', 'internalization'],
    meaning:
      'Astrologers read a retrograde planet\'s themes as turned inward, delayed, or revisited.',
    sky:
      'An optical effect. As Earth overtakes an outer planet (or an inner planet overtakes Earth), the planet appears to slide backward against the stars for a while. Nothing actually reverses.',
  },
  transits: {
    title: 'Transits',
    keywords: ['timing', 'forecasting'],
    meaning:
      'Where the planets are now (or on any date you set), compared with a birth chart. Astrologers time life chapters by when moving planets aspect natal ones. Slow planets mark long chapters, fast ones days.',
  },
  orbs: {
    title: 'Orbs',
    keywords: ['tolerance'],
    meaning:
      'Aspects rarely hit to the exact degree, so astrologers allow a margin, the orb. Here: about 7–8° for major aspects (wider when the Sun or Moon is involved), 1.5–3° for minor ones. "Applying" means the aspect is getting tighter; "separating" means it is past exact. You can scale orbs in Settings.',
  },
  houseSystems: {
    title: 'House systems',
    keywords: ['method'],
    meaning:
      'There is no single agreed way to divide the sky into twelve houses, which tells you something. Placidus (the default here and in most Western software) divides by time; Whole Sign, the oldest, makes each sign one house; Equal measures 30° from the Ascendant. Planets near cusps can change house depending on the system.',
  },
  zodiacs: {
    title: 'Tropical vs. sidereal',
    keywords: ['reference frame'],
    meaning:
      'The tropical zodiac (Western default) starts 0° Aries at the March equinox, tying signs to the seasons. The sidereal zodiac (used in Vedic astrology) ties signs to the actual constellations. Because Earth\'s axis wobbles (precession), the two have drifted about 24° apart, so most people\'s sidereal Sun is one sign earlier.',
  },
  elements: {
    title: 'Elements and modalities',
    keywords: ['fire', 'earth', 'air', 'water', 'cardinal', 'fixed', 'mutable'],
    meaning:
      'Each sign combines an element (fire: drive; earth: practicality; air: ideas; water: feeling) and a modality (cardinal: initiating; fixed: sustaining; mutable: adapting). Twelve signs is every combination of four elements and three modalities. The colors on the wheel follow the elements.',
  },
  evidence: {
    title: 'A note on evidence',
    keywords: ['honesty'],
    meaning:
      'The astronomy in this app is real and verifiable to fractions of an arc-minute. The meanings are a symbolic tradition. Controlled studies, notably Shawn Carlson\'s 1985 double-blind test published in Nature, have not found that charts predict personality or events better than chance. Many people use astrology as a vocabulary for reflection, not as a predictive science. Read the Learn text in that spirit.',
  },
};
