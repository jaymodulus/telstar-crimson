import type { Place } from './types';
import { zoneForCoords } from './time';

export interface City {
  name: string; alt: string; country: string; admin: string;
  lat: number; lon: number; pop: number; norm: string;
}

let cities: City[] | null = null;
let loading: Promise<City[]> | null = null;

const strip = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function loadCities(): Promise<City[]> {
  if (cities) return Promise.resolve(cities);
  if (!loading) {
    loading = fetch(`${import.meta.env.BASE_URL}data/cities.tsv`)
      .then((r) => { if (!r.ok) throw new Error('City list failed to load'); return r.text(); })
      .then((txt) => {
        cities = txt.split('\n').map((line) => {
          const [name, alt, country, admin, lat, lon, pop] = line.split('\t');
          return { name, alt, country, admin, lat: +lat, lon: +lon, pop: +pop, norm: strip(name) };
        });
        return cities;
      });
  }
  return loading;
}

const regionNames = typeof Intl !== 'undefined' && 'DisplayNames' in Intl
  ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
export const countryName = (cc: string) => { try { return regionNames?.of(cc) ?? cc; } catch { return cc; } };

// GeoNames numeric admin-1 codes for a few countries where they'd otherwise be meaningless.
const ADMIN: Record<string, Record<string, string>> = {
  AU: { '01': 'ACT', '02': 'NSW', '03': 'NT', '04': 'QLD', '05': 'SA', '06': 'TAS', '07': 'VIC', '08': 'WA' },
  CA: { '01': 'AB', '02': 'BC', '03': 'MB', '04': 'NB', '05': 'NL', '07': 'NS', '08': 'ON', '09': 'PE', '10': 'QC', '11': 'SK', '12': 'YT', '13': 'NT', '14': 'NU' },
  GB: { ENG: 'England', SCT: 'Scotland', WLS: 'Wales', NIR: 'Northern Ireland' },
};

export function cityLabel(c: City) {
  const admin = ADMIN[c.country]?.[c.admin] ?? (['US', 'GB'].includes(c.country) ? c.admin : '');
  return [c.name, admin, countryName(c.country)].filter(Boolean).join(', ');
}

export function searchCities(list: City[], q: string, limit = 12): City[] {
  const parts = strip(q).split(',').map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return [];
  const [head, ...rest] = parts;
  const out: City[] = [];
  const pushIf = (c: City) => {
    if (rest.length) {
      // Qualifiers ("or", "maryland", "australia") must match the start of a word in the
      // region or country, never the city name itself.
      const label = cityLabel(c);
      const region = strip(label.slice(c.name.length) + ' ' + c.country + ' ' + c.admin + ' ' + (US_STATES[c.admin] && c.country === 'US' ? US_STATES[c.admin] : ''));
      const words = region.split(/[\s,]+/).filter(Boolean);
      if (!rest.every((r) => words.some((w) => w.startsWith(r)) || region.includes(' ' + r))) return;
    }
    out.push(c);
  };
  // Pass 1: prefix matches (list is already sorted by population).
  for (const c of list) { if (c.norm.startsWith(head)) { pushIf(c); if (out.length >= limit) return out; } }
  // Pass 2: substring / alt-name matches.
  if (head.length >= 3) {
    for (const c of list) {
      if (!c.norm.startsWith(head) && (c.norm.includes(head) || (c.alt && strip(c.alt).includes(head)))) {
        pushIf(c); if (out.length >= limit) break;
      }
    }
  }
  return out;
}

export function cityToPlace(c: City): Place {
  return { name: cityLabel(c), lat: c.lat, lon: c.lon, zone: zoneForCoords(c.lat, c.lon) };
}

/** Best guess at the user's home city from the browser's time zone (e.g. America/Los_Angeles). */
export async function guessHome(): Promise<Place | null> {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (!zone || !zone.includes('/')) return null;
  const city = zone.split('/').pop()!.replace(/_/g, ' ');
  const list = await loadCities();
  const hit = list.find((c) => c.name === city);
  if (!hit) return null;
  return { ...cityToPlace(hit), zone };
}

const US_STATES: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut',
  DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
  RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
  VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', PR: 'Puerto Rico',
};
