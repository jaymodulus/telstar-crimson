// Builds public/data/cities.tsv from the all-the-cities package (GeoNames data, CC-BY 4.0).
// Columns: name, altName, country, admin, lat, lon, population — sorted by population desc.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const out = new URL('../public/data/cities.tsv', import.meta.url);
if (existsSync(out) && !process.argv.includes('--force')) {
  console.log('cities.tsv exists; skipping (use --force to rebuild)');
  process.exit(0);
}
const cities = require('all-the-cities');
mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true });
const clean = (s) => (s || '').replace(/[\t\n]/g, ' ');
const rows = cities
  .slice()
  .sort((a, b) => b.population - a.population)
  .map((c) => {
    const [lon, lat] = c.loc.coordinates;
    return [clean(c.name), clean(c.altName), c.country, clean(c.adminCode), lat.toFixed(4), lon.toFixed(4), c.population].join('\t');
  });
writeFileSync(out, rows.join('\n'));
console.log(`wrote ${rows.length} cities`);
