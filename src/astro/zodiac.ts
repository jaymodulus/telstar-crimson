import type { BodyKey, HouseSystem, Zodiac } from './types';

/** U+FE0E forces text (not emoji) presentation of the symbol. */
const T = '\uFE0E';

export type Element = 'fire' | 'earth' | 'air' | 'water';
export type Modality = 'cardinal' | 'fixed' | 'mutable';

export interface SignDef {
  index: number; key: string; name: string; glyph: string;
  element: Element; modality: Modality; ruler: BodyKey;
}

const SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const ELEMENTS: Element[] = ['fire', 'earth', 'air', 'water'];
const MODALITIES: Modality[] = ['cardinal', 'fixed', 'mutable'];
const RULERS: BodyKey[] = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'pluto', 'jupiter', 'saturn', 'uranus', 'neptune'];

export const SIGNS: SignDef[] = SIGN_NAMES.map((name, i) => ({
  index: i,
  key: name.toLowerCase(),
  name,
  glyph: String.fromCodePoint(0x2648 + i) + T,
  element: ELEMENTS[i % 4],
  modality: MODALITIES[i % 3],
  ruler: RULERS[i],
}));

export interface BodyDef {
  key: BodyKey; name: string; glyph: string; short: string;
  kind: 'luminary' | 'planet' | 'point' | 'angle';
  sweId?: number;
}

export const BODIES: Record<BodyKey, BodyDef> = {
  sun:     { key: 'sun', name: 'Sun', glyph: '\u2609' + T, short: 'Su', kind: 'luminary', sweId: 0 },
  moon:    { key: 'moon', name: 'Moon', glyph: '\u263D' + T, short: 'Mo', kind: 'luminary', sweId: 1 },
  mercury: { key: 'mercury', name: 'Mercury', glyph: '\u263F' + T, short: 'Me', kind: 'planet', sweId: 2 },
  venus:   { key: 'venus', name: 'Venus', glyph: '\u2640' + T, short: 'Ve', kind: 'planet', sweId: 3 },
  mars:    { key: 'mars', name: 'Mars', glyph: '\u2642' + T, short: 'Ma', kind: 'planet', sweId: 4 },
  jupiter: { key: 'jupiter', name: 'Jupiter', glyph: '\u2643' + T, short: 'Ju', kind: 'planet', sweId: 5 },
  saturn:  { key: 'saturn', name: 'Saturn', glyph: '\u2644' + T, short: 'Sa', kind: 'planet', sweId: 6 },
  uranus:  { key: 'uranus', name: 'Uranus', glyph: '\u2645' + T, short: 'Ur', kind: 'planet', sweId: 7 },
  neptune: { key: 'neptune', name: 'Neptune', glyph: '\u2646' + T, short: 'Ne', kind: 'planet', sweId: 8 },
  pluto:   { key: 'pluto', name: 'Pluto', glyph: '\u2647' + T, short: 'Pl', kind: 'planet', sweId: 9 },
  chiron:  { key: 'chiron', name: 'Chiron', glyph: '\u26B7' + T, short: 'Ch', kind: 'point', sweId: 15 },
  node:    { key: 'node', name: 'North Node', glyph: '\u260A' + T, short: 'NN', kind: 'point' },
  snode:   { key: 'snode', name: 'South Node', glyph: '\u260B' + T, short: 'SN', kind: 'point' },
  lilith:  { key: 'lilith', name: 'Black Moon Lilith', glyph: '\u26B8' + T, short: 'Li', kind: 'point', sweId: 12 },
  asc:     { key: 'asc', name: 'Ascendant', glyph: 'AC', short: 'AC', kind: 'angle' },
  mc:      { key: 'mc', name: 'Midheaven', glyph: 'MC', short: 'MC', kind: 'angle' },
  dsc:     { key: 'dsc', name: 'Descendant', glyph: 'DC', short: 'DC', kind: 'angle' },
  ic:      { key: 'ic', name: 'Imum Coeli', glyph: 'IC', short: 'IC', kind: 'angle' },
};

export const PLANET_ORDER: BodyKey[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'chiron', 'node', 'snode', 'lilith'];
export const ANGLE_ORDER: BodyKey[] = ['asc', 'mc', 'dsc', 'ic'];

export const HOUSE_SYSTEMS: { id: HouseSystem; name: string }[] = [
  { id: 'P', name: 'Placidus' },
  { id: 'K', name: 'Koch' },
  { id: 'W', name: 'Whole Sign' },
  { id: 'E', name: 'Equal (from Ascendant)' },
  { id: 'O', name: 'Porphyry' },
  { id: 'R', name: 'Regiomontanus' },
  { id: 'C', name: 'Campanus' },
  { id: 'B', name: 'Alcabitius' },
  { id: 'M', name: 'Morinus' },
];

export const ZODIACS: { id: Zodiac; name: string; sidm?: number }[] = [
  { id: 'tropical', name: 'Tropical' },
  { id: 'lahiri', name: 'Sidereal: Lahiri', sidm: 1 },
  { id: 'fagan', name: 'Sidereal: Fagan/Bradley', sidm: 0 },
  { id: 'raman', name: 'Sidereal: Raman', sidm: 3 },
  { id: 'krishnamurti', name: 'Sidereal: Krishnamurti', sidm: 5 },
];

export const norm360 = (x: number) => ((x % 360) + 360) % 360;
/** Signed shortest difference a - b in (-180, 180]. */
export const diff180 = (a: number, b: number) => {
  let d = norm360(a - b);
  if (d > 180) d -= 360;
  return d;
};

export function splitLon(lon: number) {
  const l = norm360(lon);
  let sign = Math.floor(l / 30);
  let within = l - sign * 30;
  // Round to whole arc-minutes the way listings do (truncate, like most software).
  let deg = Math.floor(within);
  let min = Math.floor((within - deg) * 60 + 1e-9);
  if (min === 60) { min = 0; deg += 1; }
  if (deg === 30) { deg = 0; sign = (sign + 1) % 12; }
  const sec = Math.floor(((within - deg) * 60 - min) * 60 + 1e-7);
  return { sign, deg, min, sec: Math.max(0, Math.min(59, sec)) };
}

export function fmtLon(lon: number, withSec = false) {
  const { sign, deg, min, sec } = splitLon(lon);
  const s = SIGNS[sign];
  return `${deg}°${s.glyph}${String(min).padStart(2, '0')}'${withSec ? String(sec).padStart(2, '0') + '"' : ''}`;
}

export function fmtLonText(lon: number) {
  const { sign, deg, min } = splitLon(lon);
  return `${deg}° ${SIGNS[sign].name} ${String(min).padStart(2, '0')}'`;
}

export function fmtDms(x: number, pos = 'N', neg = 'S') {
  const a = Math.abs(x);
  const d = Math.floor(a);
  const m = Math.floor((a - d) * 60);
  const s = Math.round(((a - d) * 60 - m) * 60);
  return `${d}°${String(m).padStart(2, '0')}'${String(s === 60 ? 59 : s).padStart(2, '0')}" ${x >= 0 ? pos : neg}`;
}
