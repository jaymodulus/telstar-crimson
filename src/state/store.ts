import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ChartInput, Place, Settings } from '../astro/types';

export type RingSource = string | 'transits' | null; // chart id, live transits, or empty

export type LearnTopic =
  | { type: 'body'; key: string; ring?: number }
  | { type: 'sign'; index: number }
  | { type: 'house'; n: number; ring?: number }
  | { type: 'aspect'; key: string; a?: string; b?: string; ringA?: number; ringB?: number }
  | { type: 'concept'; key: string };

export type Panel = 'positions' | 'aspects' | 'learn' | 'settings';
export type StepUnit = 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

interface TransitState {
  place: Place;
  live: boolean;      // follow the clock
  utcISO: string;     // moment when not live
}

interface AppState {
  charts: ChartInput[];
  rings: [RingSource, RingSource, RingSource];
  settings: Settings;
  transit: TransitState;
  homeSet: boolean;
  step: StepUnit;
  panel: Panel;
  learn: LearnTopic | null;
  hover: LearnTopic | null;
  editing: ChartInput | 'new' | null;
  aspectPair: [number, number];

  upsertChart: (c: ChartInput) => void;
  deleteChart: (id: string) => void;
  setRing: (i: 0 | 1 | 2, src: RingSource) => void;
  setSettings: (p: Partial<Settings>) => void;
  setTransit: (p: Partial<TransitState>) => void;
  setHome: (p: Place) => void;
  setStep: (u: StepUnit) => void;
  setPanel: (p: Panel) => void;
  showLearn: (t: LearnTopic | null) => void;
  setHover: (t: LearnTopic | null) => void;
  setEditing: (e: ChartInput | 'new' | null) => void;
  importCharts: (cs: ChartInput[]) => number;
  setAspectPair: (p: [number, number]) => void;
}

export const DEFAULT_SETTINGS: Settings = {
  houseSystem: 'P',
  zodiac: 'tropical',
  nodeType: 'true',
  showMinorAspects: false,
  aspectAngles: true,
  points: { chiron: true, node: true, lilith: false },
  orbScale: 1,
};

const GREENWICH: Place = { name: 'Greenwich, England, United Kingdom', lat: 51.4779, lon: -0.0015, zone: 'Europe/London' };

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      charts: [],
      rings: ['transits', null, null],
      settings: DEFAULT_SETTINGS,
      transit: { place: GREENWICH, live: true, utcISO: new Date().toISOString() },
      homeSet: false,
      step: 'day',
      panel: 'positions',
      learn: null,
      hover: null,
      editing: null,
      aspectPair: [0, 0],
      setAspectPair: (aspectPair) => set({ aspectPair }),

      upsertChart: (c) => set((s) => {
        const exists = s.charts.some((x) => x.id === c.id);
        const charts = exists ? s.charts.map((x) => (x.id === c.id ? c : x)) : [...s.charts, c];
        let rings = s.rings;
        // A brand-new chart goes into the inner ring, pushing transits outward.
        if (!exists) {
          if (s.rings[0] === 'transits' || s.rings[0] === null) rings = [c.id, 'transits', s.rings[2]];
        }
        return { charts, rings };
      }),
      deleteChart: (id) => set((s) => {
        const rings = s.rings.map((r) => (r === id ? null : r)) as AppState['rings'];
        if (!rings[0]) { rings[0] = rings[1] ?? 'transits'; rings[1] = rings[2]; rings[2] = null; }
        return { charts: s.charts.filter((c) => c.id !== id), rings };
      }),
      setRing: (i, src) => set((s) => {
        const rings = [...s.rings] as AppState['rings'];
        rings[i] = src;
        if (!rings[0]) rings[0] = 'transits';
        return { rings };
      }),
      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      setTransit: (p) => set((s) => ({ transit: { ...s.transit, ...p } })),
      setHome: (place) => set((s) => ({ transit: { ...s.transit, place }, homeSet: true })),
      setStep: (step) => set({ step }),
      setPanel: (panel) => set({ panel }),
      showLearn: (learn) => set(learn ? { learn, panel: 'learn' } : { learn }),
      setHover: (hover) => set({ hover }),
      setEditing: (editing) => set({ editing }),
      importCharts: (cs) => {
        const have = new Set(get().charts.map((c) => c.id));
        const fresh = cs.filter((c) => c && c.date && c.place && !have.has(c.id));
        set((s) => ({ charts: [...s.charts, ...fresh] }));
        return fresh.length;
      },
    }),
    {
      name: 'telstar-crimson:v1',
      partialize: (s) => ({
        charts: s.charts, rings: s.rings, settings: s.settings, transit: s.transit,
        homeSet: s.homeSet, step: s.step, panel: s.panel, aspectPair: s.aspectPair,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<AppState>;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}), points: { ...DEFAULT_SETTINGS.points, ...(p.settings?.points ?? {}) } } };
      },
    },
  ),
);
