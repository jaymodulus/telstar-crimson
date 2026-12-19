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
  warnings: string[];
}

function parseParts(date: string, time: string) {
  const [y, mo, d] = date.split('-').map(Number);
  const [h = 0, mi = 0, s = 0] = time.split(':').map(Number);
  return { year: y, month: mo, day: d, hour: h, minute: mi, second: s };
}

/** Converts a chart's local civil date/time to UTC using its zone rules or manual offset. */
export function resolveTime(input: Pick<ChartInput, 'date' | 'time' | 'place' | 'tzMode' | 'offsetMinutes'>): ResolvedTime {
  const parts = parseParts(input.date, input.time);
  const warnings: string[] = [];
  if (input.tzMode === 'manual') {
    const off = input.offsetMinutes ?? 0;
    const local = DateTime.fromObject(parts, { zone: DateTime.fromMillis(0).setZone(fixedZoneName(off)).zone });
    return { utc: local.toUTC(), local, offsetMinutes: off, zoneAbbr: fmtOffset(off), warnings };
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
  if (parts.year < 1970) {
    warnings.push('Before 1970, browser time-zone data is less reliable. Check the offset against a historical source.');
  }
  return {
    utc: local.toUTC(), local, offsetMinutes: local.offset,
    zoneAbbr: local.toFormat('ZZZZ'), warnings,
  };
}

export function fixedZoneName(offsetMinutes: number) {
  if (offsetMinutes === 0) return 'UTC';
  const sign = offsetMinutes > 0 ? '+' : '-';
  const a = Math.abs(offsetMinutes);
  const h = Math.floor(a / 60), m = a % 60;
  return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}

export function fmtOffset(offsetMinutes: number) {
  const sign = offsetMinutes >= 0 ? '+' : '−';
  const a = Math.abs(offsetMinutes);
  return `UTC${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
}

/** Local wall-clock pieces for a UTC instant at a zone (or fixed offset). */
export function utcToLocalParts(utc: DateTime, zone: string) {
  const l = utc.setZone(zone);
  return { date: l.toFormat('yyyy-MM-dd'), time: l.toFormat('HH:mm:ss') };
}
