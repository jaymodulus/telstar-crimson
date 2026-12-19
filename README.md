# Telstar Crimson

A chart workbench that runs entirely in the browser: natal charts, bi- and tri-wheels, live
transits you can scrub through time, aspect grids, and a plain-English Learn layer explaining
every glyph, house and line, with the astronomy kept separate from the astrology.

## What's in it (Phase 1)

- **Accurate positions.** Swiss Ephemeris (Astrodienst), compiled to WebAssembly. Covers 1800–2400.
  Tested against Astro Gold to the arc-minute (`tests/engine.test.ts`).
- **Up to three rings.** Any mix of saved charts and live transits. The inner chart sets the houses.
- **Time controls.** Step or animate transits by minute, hour, day, week, month or year, or jump to now.
- **Aspect grid.** Within one chart or between any two rings, with orbs and applying/separating.
- **Settings.** Nine house systems, tropical or four sidereal zodiacs, true/mean node, Chiron,
  Lilith, minor aspects, orb scaling.
- **Places.** 135,000 cities (GeoNames), historical time zones from the browser's IANA data,
  manual coordinates and manual UTC offsets for anything doubtful.
- **Privacy.** Charts live in your browser's local storage only. Export/import as JSON for backup.

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints. `npm test` checks the engine against reference positions;
`npm run build` produces a static site in `dist/`.

## Hosting

Live at [quantumvedanta.com/telstar](https://quantumvedanta.com/telstar). Vercel builds every push to
`main` with `BASE_PATH=/telstar/`, and the Quantum Vedanta hub proxies `/telstar/*` to this project
(the rules are in `apps/home/vercel.json` in `jaymodulus/quantum-vedanta`). Any static host works:
set `BASE_PATH` to the subpath the app will live under, then serve `dist/`.

## Time zone conventions

Offsets are written the ISO way: east of Greenwich is positive, so US Eastern Standard Time is
UTC−05:00. Astro Gold writes the opposite sign ("EST +5:00").

## License and credits

AGPL-3.0-or-later, because the Swiss Ephemeris is AGPL. If you host this publicly, the source
must stay available. City data © GeoNames (CC BY 4.0). Fonts: Cormorant Garamond, Josefin Sans,
Plus Jakarta Sans, IBM Plex Mono, Noto Sans Symbols (all SIL OFL); `src/fonts/tc-symbols-extra.woff2`
is a subset of Noto Sans Symbols 2 (OFL).
