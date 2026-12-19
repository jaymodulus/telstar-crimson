export type BodyKey =
  | 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn'
  | 'uranus' | 'neptune' | 'pluto' | 'chiron' | 'node' | 'snode' | 'lilith'
  | 'asc' | 'mc' | 'dsc' | 'ic';

export interface Place {
  name: string;      // display label, e.g. "Baltimore, MD, United States"
  lat: number;       // degrees, north positive
  lon: number;       // degrees, east positive
  zone: string;      // IANA time zone, e.g. "America/New_York"
}

export interface ChartInput {
  id: string;
  name: string;
  kind: 'natal' | 'event';
  date: string;      // YYYY-MM-DD (local civil date at the place)
  time: string;      // HH:mm or HH:mm:ss (local civil time)
  place: Place;
  /** 'auto' uses the IANA zone's historical rules; 'manual' uses offsetMinutes. */
  tzMode: 'auto' | 'manual';
  /** Minutes EAST of UTC (New York in winter = -300). Only used when tzMode is 'manual'. */
  offsetMinutes?: number;
  notes?: string;
}

export type HouseSystem = 'P' | 'K' | 'W' | 'E' | 'O' | 'R' | 'C' | 'B' | 'M';
export type Zodiac = 'tropical' | 'lahiri' | 'fagan' | 'raman' | 'krishnamurti';

export interface Settings {
  houseSystem: HouseSystem;
  zodiac: Zodiac;
  nodeType: 'true' | 'mean';
  showMinorAspects: boolean;
  aspectAngles: boolean;         // include ASC/MC in aspects
  points: Record<'chiron' | 'node' | 'lilith', boolean>;
  orbScale: number;              // multiplier on default orbs
}

export interface BodyPos {
  key: BodyKey;
  lon: number;       // ecliptic longitude, 0..360
  lat: number;       // ecliptic latitude
  speed: number;     // degrees/day in longitude
  decl: number;      // declination
  dist: number;      // AU (0 for angles)
  retro: boolean;
  house: number;     // 1..12
}

export interface ChartData {
  input: ChartInput;
  jdUT: number;
  utcISO: string;
  localISO: string;
  offsetMinutes: number;   // minutes east of UTC actually used
  zoneAbbr: string;        // e.g. "EST"
  timeWarnings: string[];
  timeNotes: string[];
  bodies: BodyPos[];       // planets + points + angles
  cusps: number[];         // 1..12 (index 0 unused)
  asc: number;
  mc: number;
  houseSystem: HouseSystem;
  houseSystemFallback: boolean;
}
