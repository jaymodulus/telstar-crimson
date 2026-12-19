import SwissEph from 'swisseph-wasm';
import type { BodyKey, BodyPos, ChartData, ChartInput, Settings } from './types';
import { BODIES, ZODIACS, norm360 } from './zodiac';
import { resolveTime } from './time';

let swe: SwissEph | null = null;
let ready: Promise<SwissEph> | null = null;

export function initEngine(): Promise<SwissEph> {
  if (!ready) {
    const s = new SwissEph();
    ready = s.initSwissEph().then(() => { swe = s; return s; });
  }
  return ready;
}

export function engineReady() { return swe !== null; }

function need(): SwissEph {
  if (!swe) throw new Error('Ephemeris engine not loaded yet');
  return swe;
}

/** Index of the house (1..12) containing longitude `lon`, using zodiacal cusp boundaries. */
export function houseOf(lon: number, cusps: number[]): number {
  for (let i = 1; i <= 12; i++) {
    const start = cusps[i];
    const end = cusps[i === 12 ? 1 : i + 1];
    const span = norm360(end - start);
    if (norm360(lon - start) < span) return i;
  }
  return 1;
}

export function computeChart(input: ChartInput, settings: Settings): ChartData {
  const s = need();
  const t = resolveTime(input);
  const u = t.utc;
  const jd = s.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + (u.second + u.millisecond / 1000) / 3600);
  return computeAt(jd, input, settings, {
    utcISO: u.toISO() ?? '', localISO: t.local.toISO() ?? '',
    offsetMinutes: t.offsetMinutes, zoneAbbr: t.zoneAbbr, timeWarnings: t.warnings, timeNotes: t.notes,
  });
}

type TimeMeta = Pick<ChartData, 'utcISO' | 'localISO' | 'offsetMinutes' | 'zoneAbbr' | 'timeWarnings' | 'timeNotes'>;

export function computeAt(jd: number, input: ChartInput, settings: Settings, meta: TimeMeta): ChartData {
  const s = need();
  const z = ZODIACS.find((x) => x.id === settings.zodiac);
  let flags = s.SEFLG_SWIEPH | s.SEFLG_SPEED;
  if (z && z.sidm !== undefined) {
    s.set_sid_mode(z.sidm, 0, 0);
    flags |= s.SEFLG_SIDEREAL;
  }
  const { lat, lon } = input.place;
  const hs = s.houses_ex(jd, flags & s.SEFLG_SIDEREAL, lat, lon, settings.houseSystem);
  const cusps = Array.from(hs.cusps).slice(0, 13);
  const asc = hs.ascmc[0];
  const mc = hs.ascmc[1];
  // Polar latitudes: Placidus/Koch fail and C falls back to Porphyry.
  const fallback = (settings.houseSystem === 'P' || settings.houseSystem === 'K') && Math.abs(lat) > 66;

  const keys: BodyKey[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  if (settings.points.chiron) keys.push('chiron');
  if (settings.points.lilith) keys.push('lilith');

  const bodies: BodyPos[] = [];
  const calc = (id: number) => {
    const r = s.calc_ut(jd, id, flags);
    let decl = 0;
    try {
      const eq = s.calc_ut(jd, id, (flags & ~s.SEFLG_SIDEREAL) | s.SEFLG_EQUATORIAL);
      decl = eq[1];
    } catch { /* ignore */ }
    return { lon: r[0], lat: r[1], dist: r[2], speed: r[3], decl };
  };
  for (const k of keys) {
    const id = BODIES[k].sweId;
    if (id === undefined) continue;
    try {
      const r = calc(id);
      bodies.push({ key: k, ...r, retro: r.speed < 0, house: houseOf(r.lon, cusps) });
    } catch {
      // Body unavailable for this date (e.g. Chiron far outside 1800-2400); skip it.
    }
  }
  if (settings.points.node) {
    const r = calc(settings.nodeType === 'true' ? s.SE_TRUE_NODE : s.SE_MEAN_NODE);
    bodies.push({ key: 'node', ...r, retro: r.speed < 0, house: houseOf(r.lon, cusps) });
    const sl = norm360(r.lon + 180);
    bodies.push({ key: 'snode', lon: sl, lat: -r.lat, dist: r.dist, speed: r.speed, decl: -r.decl, retro: r.speed < 0, house: houseOf(sl, cusps) });
  }
  // Angles. Their "speed" is roughly one revolution per sidereal day.
  const angle = (key: BodyKey, l: number): BodyPos => ({ key, lon: norm360(l), lat: 0, dist: 0, speed: 360.98, decl: 0, retro: false, house: houseOf(norm360(l), cusps) });
  bodies.push(angle('asc', asc), angle('mc', mc), angle('dsc', asc + 180), angle('ic', mc + 180));

  return {
    input, jdUT: jd, ...meta, bodies, cusps, asc, mc,
    houseSystem: settings.houseSystem, houseSystemFallback: fallback,
  };
}

export function julianFromUTC(year: number, month: number, day: number, hours: number) {
  return need().julday(year, month, day, hours);
}
