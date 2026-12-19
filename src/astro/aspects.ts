import type { BodyKey, BodyPos } from './types';
import { diff180 } from './zodiac';

export interface AspectDef {
  key: string; name: string; angle: number; orb: number; major: boolean; glyph: string;
  tone: 'hard' | 'soft' | 'neutral';
}

const T = '\uFE0E';
export const ASPECTS: AspectDef[] = [
  { key: 'conj', name: 'Conjunction', angle: 0, orb: 8, major: true, glyph: '\u260C' + T, tone: 'neutral' },
  { key: 'opp', name: 'Opposition', angle: 180, orb: 8, major: true, glyph: '\u260D' + T, tone: 'hard' },
  { key: 'tri', name: 'Trine', angle: 120, orb: 7, major: true, glyph: '\u25B3' + T, tone: 'soft' },
  { key: 'sq', name: 'Square', angle: 90, orb: 7, major: true, glyph: '\u25A1' + T, tone: 'hard' },
  { key: 'sext', name: 'Sextile', angle: 60, orb: 5, major: true, glyph: '\u26B9' + T, tone: 'soft' },
  { key: 'qcx', name: 'Quincunx', angle: 150, orb: 3, major: false, glyph: '\u26BB' + T, tone: 'neutral' },
  { key: 'ssx', name: 'Semisextile', angle: 30, orb: 2, major: false, glyph: '\u26BA' + T, tone: 'neutral' },
  { key: 'ssq', name: 'Semisquare', angle: 45, orb: 2, major: false, glyph: '\u2220' + T, tone: 'hard' },
  { key: 'sesq', name: 'Sesquiquadrate', angle: 135, orb: 2, major: false, glyph: '\u26BC' + T, tone: 'hard' },
  { key: 'quin', name: 'Quintile', angle: 72, orb: 1.5, major: false, glyph: 'Q', tone: 'soft' },
];

export interface Aspect {
  a: BodyKey; b: BodyKey;
  aspect: AspectDef;
  orb: number;        // signed: actual separation minus exact angle
  applying: boolean | null; // null when unknown (both static)
}

/** Luminaries get a wider orb; angles and minor points a tighter one. */
function orbFor(def: AspectDef, a: BodyKey, b: BodyKey, scale: number) {
  let o = def.orb;
  const lum = (k: BodyKey) => k === 'sun' || k === 'moon';
  const minor = (k: BodyKey) => k === 'chiron' || k === 'lilith' || k === 'node' || k === 'snode';
  if (def.major && (lum(a) || lum(b))) o += 2;
  if (minor(a) || minor(b)) o = Math.min(o, def.major ? 4 : 1.5);
  return o * scale;
}

const sepOf = (x: number, y: number) => Math.abs(diff180(x, y));

export interface FindOptions { minor: boolean; scale: number; staticA?: boolean; staticB?: boolean }

/**
 * Finds aspects between two sets of positions. If `bs` is omitted, finds aspects
 * within `as` (each unordered pair once).
 */
export function findAspects(as: BodyPos[], bs: BodyPos[] | null, opt: FindOptions): Aspect[] {
  const out: Aspect[] = [];
  const defs = ASPECTS.filter((d) => d.major || opt.minor);
  const same = bs === null;
  const B = bs ?? as;
  for (let i = 0; i < as.length; i++) {
    for (let j = same ? i + 1 : 0; j < B.length; j++) {
      const p = as[i], q = B[j];
      if (same && isOppositePair(p.key, q.key)) continue;
      const sep = sepOf(p.lon, q.lon);
      let best: Aspect | null = null;
      for (const d of defs) {
        const delta = sep - d.angle;
        const lim = orbFor(d, p.key, q.key, opt.scale);
        if (Math.abs(delta) <= lim && (!best || Math.abs(delta) < Math.abs(best.orb))) {
          const vp = opt.staticA ? 0 : p.speed;
          const vq = opt.staticB ? 0 : q.speed;
          let applying: boolean | null = null;
          if (vp !== 0 || vq !== 0) {
            const dt = 0.01;
            const later = sepOf(p.lon + vp * dt, q.lon + vq * dt) - d.angle;
            applying = Math.abs(later) < Math.abs(delta);
          }
          best = { a: p.key, b: q.key, aspect: d, orb: delta, applying };
        }
      }
      if (best) {
        // Drop south-node aspects other than conjunctions; they duplicate the north node's.
        if ((best.a === 'snode' || best.b === 'snode') && best.aspect.key !== 'conj') continue;
        out.push(best);
      }
    }
  }
  return out.sort((x, y) => Math.abs(x.orb) - Math.abs(y.orb));
}

/** Pairs that are always exactly opposite by definition, so their "aspect" is meaningless. */
function isOppositePair(a: BodyKey, b: BodyKey) {
  const s = new Set([a, b]);
  return (s.has('node') && s.has('snode')) || (s.has('asc') && s.has('dsc')) || (s.has('mc') && s.has('ic'));
}
