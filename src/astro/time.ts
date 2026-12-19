import { DateTime } from 'luxon';
import tzlookup from '@photostructure/tz-lookup';
import type { ChartInput } from './types';

export function zoneForCoords(lat: number, lon: number): string {
  try { return tzlookup(lat, lon); } catch { return 'UTC'; }
}

export interface ResolvedTime {
  utc: DateTime;
  local: DateTime;
  offsetMinutes: number; // east of UTC
  zoneAbbr: string;
  warnings: string[];  // something is genuinely ambiguous or wrong: shown prominently
  notes: string[];     // context worth knowing: shown quietly
}

/** US/Canadian zones whose pre-1970 history is known to be patchy at the county or town level. */
const MESSY_ZONES = /^America\/(Indiana|Kentucky|North_Dakota|Detroit|Boise|Menominee|Phoenix)/;

function parseParts(date: string, time: string) {
  const [y, mo, d] = date.split('-').map(Number);
  const [h = 0, mi = 0, s = 0] = time.split(':').map(Number);
  return { year: y, month: mo, day: d, hour: h, minute: mi, second: s };
}

/** Converts a chart's local civil date/time to UTC using its zone rules or manual offset. */
export function resolveTime(input: Pick<ChartInput, 'date' | 'time' | 'place' | 'tzMode' | 'offsetMinutes'>): ResolvedTime {
  const parts = parseParts(input.date, input.time);
  const warnings: string[] = [];
  const notes: string[] = [];
  if (input.tzMode === 'manual') {
    const off = input.offsetMinutes ?? 0;
    const local = DateTime.fromObject(parts, { zone: DateTime.fromMillis(0).setZone(fixedZoneName(off)).zone });
    return { utc: local.toUTC(), local, offsetMinutes: off, zoneAbbr: fmtOffset(off), warnings, notes };
  }
  const zone = input.place.zone || 'UTC';
  let local = DateTime.fromObject(parts, { zone });
  if (!local.isValid) {
    warnings.push(`Time zone "${zone}" not recognised; using UTC.`);
    local = DateTime.fromObject(parts, { zone: 'UTC' });
  }
  // Luxon silently moves times that fall in a spring-forward gap; detect that.
  if (local.hour !== parts.hour || local.minute !== parts.minute) {
    warnings.push('This local time did not exist (clocks jumped forward). Shifted by Luxon; set a manual offset if you know the truth.');
  }
  // Ambiguous fall-back hour: the same wall time occurs twice.
  const alt = local.plus({ hours: 1 }).setZone(zone);
  const alt2 = local.minus({ hours: 1 }).setZone(zone);
  if ((alt.hour === local.hour && alt.minute === local.minute && alt.offset !== local.offset) ||
      (alt2.hour === local.hour && alt2.minute === local.minute && alt2.offset !== local.offset)) {
    warnings.push('This local time happened twice (clocks fell back). The earlier one is used; set a manual offset to choose.');
  }
  // Before standard time, tz data gives the local mean time of the zone's reference city
  // (e.g. New York for all of America/New_York). Use the birthplace's own mean time instead.
  if (parts.year < 1900 && isLocalMeanTime(local, zone)) {
    const lmt = Math.round(input.place.lon * 4 * 60) / 60; // minutes east, to the second
    const fixed = DateTime.fromObject(parts, { zone: 'UTC' }).minus({ seconds: Math.round(lmt * 60) });
    notes.push('Local mean time for this longitude (standard time zones did not exist yet here).');
    return {
      utc: fixed, local: DateTime.fromObject(parts, { zone: fixedZoneName(Math.round(lmt)) }), offsetMinutes: lmt,
      zoneAbbr: 'LMT', warnings, notes,
    };
  }
  if (parts.year < 1970 && MESSY_ZONES.test(zone)) {
    notes.push('Time-zone rules here varied town by town before 1970. Worth checking the offset if the chart matters.');
  } else if (parts.year < 1967 && local.isInDST && zone.startsWith('America/')) {
    notes.push('Daylight time assumed. Before 1967 US towns chose their own DST dates, so check if this birth was outside a big city.');
  }
  return {
    utc: local.toUTC(), local, offsetMinutes: local.offset,
    zoneAbbr: local.toFormat('ZZZZ'), warnings, notes,
  };
}

function isLocalMeanTime(local: DateTime, zone: string) {
  const off = local.offset;
  if (Number.isInteger(off) && off % 15 === 0) return false;
  const earliest = DateTime.fromObject({ year: 1800, month: 1, day: 1 }, { zone }).offset;
  return Math.abs(earliest - off) < 1e-6;
}

export function fixedZoneName(offsetMinutes: number) {
  if (offsetMinutes === 0) return 'UTC';
  const sign = offsetMinutes > 0 ? '+' : '-';
  const a = Math.round(Math.abs(offsetMinutes));
  const h = Math.floor(a / 60), m = a % 60;
  return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}

export function fmtOffset(offsetMinutes: number) {
  const sign = offsetMinutes >= 0 ? '+' : '−';
  const secs = Math.round(Math.abs(offsetMinutes) * 60);
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), sc = secs % 60;
  return `UTC${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}${sc ? ':' + String(sc).padStart(2, '0') : ''}`;
}

/** Local wall-clock pieces for a UTC instant at a zone (or fixed offset). */
export function utcToLocalParts(utc: DateTime, zone: string) {
  const l = utc.setZone(zone);
  return { date: l.toFormat('yyyy-MM-dd'), time: l.toFormat('HH:mm:ss') };
}
