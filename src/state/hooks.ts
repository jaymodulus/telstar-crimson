import { useEffect, useMemo, useState } from 'react';
import { DateTime } from 'luxon';
import { computeAt, computeChart, initEngine, julianFromUTC } from '../astro/engine';
import type { ChartData, ChartInput } from '../astro/types';
import { useApp, type RingSource } from './store';
import { guessHome } from '../astro/places';

export function useEngine() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { initEngine().then(() => setReady(true), (e) => setError(String(e?.message ?? e))); }, []);
  return { ready, error };
}

/** Current time, ticking every 20s while `live`. */
export function useClock(live: boolean) {
  const [now, setNow] = useState(() => DateTime.utc());
  useEffect(() => {
    if (!live) return;
    setNow(DateTime.utc());
    const t = setInterval(() => setNow(DateTime.utc()), 20000);
    return () => clearInterval(t);
  }, [live]);
  return now;
}

export function useTransitMoment(): DateTime {
  const transit = useApp((s) => s.transit);
  const now = useClock(transit.live);
  return transit.live ? now : DateTime.fromISO(transit.utcISO, { zone: 'utc' });
}

export function transitInput(utc: DateTime, place: ChartInput['place']): ChartInput {
  const local = utc.setZone(place.zone);
  return {
    id: 'transits', name: 'Transits', kind: 'event',
    date: local.toFormat('yyyy-MM-dd'), time: local.toFormat('HH:mm:ss'),
    place, tzMode: 'auto',
  };
}

export interface RingInfo { source: RingSource; label: string; chart: ChartData }

export function useRings(ready: boolean): RingInfo[] {
  const { charts, rings, settings, transit } = useApp();
  const moment = useTransitMoment();
  return useMemo(() => {
    if (!ready) return [];
    const out: RingInfo[] = [];
    for (const src of rings) {
      if (!src) continue;
      try {
        if (src === 'transits') {
          const input = transitInput(moment, transit.place);
          const local = moment.setZone(transit.place.zone);
          const jd = julianFromUTC(moment.year, moment.month, moment.day, moment.hour + moment.minute / 60 + (moment.second + moment.millisecond / 1000) / 3600);
          const chart = computeAt(jd, input, settings, {
            utcISO: moment.toISO() ?? '', localISO: local.toISO() ?? '',
            offsetMinutes: local.offset, zoneAbbr: local.toFormat('ZZZZ'), timeWarnings: [], timeNotes: [],
          });
          out.push({ source: src, label: 'Transits', chart });
        } else {
          const c = charts.find((x) => x.id === src);
          if (c) out.push({ source: src, label: c.name, chart: computeChart(c, settings) });
        }
      } catch (e) {
        console.error('chart failed', src, e);
      }
    }
    return out;
  }, [ready, charts, rings, settings, transit.place, moment]);
}

/** On first run, set the transit location from the browser's time zone. */
export function useHomeGuess() {
  const homeSet = useApp((s) => s.homeSet);
  const setHome = useApp((s) => s.setHome);
  useEffect(() => {
    if (homeSet) return;
    guessHome().then((p) => { if (p) setHome(p); }).catch(() => {});
  }, [homeSet, setHome]);
}
