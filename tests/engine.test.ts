// Reference values read off an Astro Gold (v5.9.4) transit chart:
// 2 Nov 2026, 13:08:59 at UTC-8 (i.e. 21:08:59 UT), Melbourne 37S49 144E58, Placidus, tropical.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initEngine, computeChart } from '../src/astro/engine.ts';
import { splitLon, SIGNS } from '../src/astro/zodiac.ts';
import type { ChartInput, Settings } from '../src/astro/types.ts';

const settings: Settings = {
  houseSystem: 'P', zodiac: 'tropical', nodeType: 'true', showMinorAspects: false,
  aspectAngles: true, points: { chiron: true, node: true, lilith: false }, orbScale: 1,
};
const input: ChartInput = {
  id: 't', name: 'Reference transit', kind: 'event', date: '2026-11-02', time: '13:08:59',
  place: { name: 'Melbourne', lat: -(37 + 49 / 60), lon: 144 + 58 / 60, zone: 'Australia/Melbourne' },
  tzMode: 'manual', offsetMinutes: -480,
};
const expected: Record<string, string> = {
  moon: '23 Leo 35', mars: '19 Leo 33', jupiter: '24 Leo 32', mercury: '14 Scorpio 24',
  venus: '25 Libra 22', uranus: '4 Gemini 36', chiron: '27 Aries 59', pluto: '3 Aquarius 08',
  asc: '14 Sagittarius 28', mc: '22 Leo 00', snode: '26 Leo 56',
};

test('positions match Astro Gold to the arc-minute', async () => {
  await initEngine();
  const c = computeChart(input, settings);
  for (const [k, want] of Object.entries(expected)) {
    const b = c.bodies.find((x) => x.key === k);
    assert.ok(b, `missing ${k}`);
    const { sign, deg, min } = splitLon(b!.lon);
    const got = `${deg} ${SIGNS[sign].name} ${String(min).padStart(2, '0')}`;
    assert.equal(got, want, k);
  }
});

test('auto time zone resolves historical US Eastern standard time', async () => {
  await initEngine();
  const c = computeChart({ ...input, date: '1962-01-15', time: '09:30', tzMode: 'auto',
    place: { name: 'Baltimore', lat: 39.29, lon: -76.61, zone: 'America/New_York' } }, settings);
  assert.equal(c.offsetMinutes, -300);
  assert.equal(c.utcISO.slice(0, 16), '1962-01-15T14:30');
});

test('pre-standard-time births use the birthplace longitude, not the zone city', async () => {
  await initEngine();
  // Baltimore is ~10 minutes west of New York; tz data alone would give New York mean time.
  const c = computeChart({ ...input, date: '1850-06-01', time: '12:00', tzMode: 'auto',
    place: { name: 'Baltimore', lat: 39.29, lon: -76.6125, zone: 'America/New_York' } }, settings);
  assert.ok(Math.abs(c.offsetMinutes - -306.45) < 0.01, `offset ${c.offsetMinutes}`);
  assert.equal(c.zoneAbbr, 'LMT');
  assert.equal(c.timeNotes.length, 1);
});

test('ordinary post-war chart carries no time notes or warnings', async () => {
  await initEngine();
  const c = computeChart({ ...input, date: '1962-01-15', time: '09:30', tzMode: 'auto',
    place: { name: 'Baltimore', lat: 39.29, lon: -76.61, zone: 'America/New_York' } }, settings);
  assert.deepEqual([c.timeWarnings, c.timeNotes], [[], []]);
});
