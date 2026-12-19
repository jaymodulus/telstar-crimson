import { useMemo } from 'react';
import { useApp, type Panel } from './state/store';
import { useEngine, useHomeGuess, useRings } from './state/hooks';
import { Wheel, RING_COLORS } from './components/Wheel';
import { Sidebar } from './components/Sidebar';
import { TimeBar } from './components/TimeBar';
import { ChartEditor } from './components/ChartEditor';
import { PositionsPanel, AspectsPanel, LearnPanel, SettingsPanel, topicCaption } from './components/Panels';
import { findAspects } from './astro/aspects';
import { HOUSE_SYSTEMS, ZODIACS } from './astro/zodiac';
import { DateTime } from 'luxon';

const PANELS: { id: Panel; label: string }[] = [
  { id: 'positions', label: 'Positions' },
  { id: 'aspects', label: 'Aspects' },
  { id: 'learn', label: 'Learn' },
  { id: 'settings', label: 'Settings' },
];

export function App() {
  const { ready, error } = useEngine();
  useHomeGuess();
  const rings = useRings(ready);
  const { panel, setPanel, editing, settings, aspectPair, hover } = useApp();

  const pair: [number, number] = [Math.min(aspectPair[0], rings.length - 1), Math.min(aspectPair[1], rings.length - 1)];
  const aspects = useMemo(() => {
    if (!rings.length) return [];
    const [pa, pb] = pair;
    const filt = (bs: typeof rings[0]['chart']['bodies']) =>
      bs.filter((b) => b.key !== 'dsc' && b.key !== 'ic' && (settings.aspectAngles || (b.key !== 'asc' && b.key !== 'mc')));
    const A = filt(rings[pa].chart.bodies);
    const same = pa === pb;
    return findAspects(A, same ? null : filt(rings[pb].chart.bodies), {
      minor: settings.showMinorAspects, scale: settings.orbScale,
      staticA: !same && rings[pa].source !== 'transits',
      staticB: !same && rings[pb].source !== 'transits',
    });
  }, [rings, pair[0], pair[1], settings]);

  const zodiac = ZODIACS.find((z) => z.id === settings.zodiac)?.name;
  const hs = HOUSE_SYSTEMS.find((h) => h.id === settings.houseSystem)?.name;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <a className="qv-home-link" href="https://quantumvedanta.com/" aria-label="Back to Quantum Vedanta homepage">
            <span className="qv-arrow" aria-hidden="true">&larr;</span>
            <span>Quantum V<span className="qv-mirror-e">e</span>danta</span>
          </a>
          <span className="brand-sep" aria-hidden="true">/</span>
          <span className="wordmark">TELSTAR <span className="crimson">CRIMSON</span></span>
          <span className="tagline">a chart workbench</span>
        </div>
        <div className="crumbs mono">
          <span>{zodiac}</span><span className="sep">/</span><span>{hs}</span><span className="sep">/</span><span>Swiss Ephemeris</span>
        </div>
      </header>

      <Sidebar />

      <main className="stage">
        {error && <div className="banner warn">The ephemeris engine failed to load: {error}</div>}
        {!ready && !error && <div className="loading"><span className="pulse" />Loading the ephemeris…</div>}
        {ready && rings.length > 0 && (
          <>
            <div className="legend">
              {rings.map((r, i) => (
                <div key={i} className="legend-item">
                  <span className="swatch" style={{ background: RING_COLORS[i] }} />
                  <span className="legend-name">{r.label}</span>
                  <span className="legend-meta mono">{DateTime.fromISO(r.chart.localISO, { setZone: true }).toFormat('d LLL yyyy · HH:mm')}</span>
                </div>
              ))}
            </div>
            <div className="wheel-wrap">
              <Wheel rings={rings.map((r) => r.chart)} aspects={aspects} aspectRings={pair} />
            </div>
            <div className={'caption' + (hover ? ' on' : '')}>
              {hover ? topicCaption(hover, rings) : 'Hover over any glyph, house or line. Click to read more.'}
            </div>
            {rings.some((r) => r.source === 'transits') && <TimeBar />}
          </>
        )}
      </main>

      <section className="panel">
        <nav className="tabs">
          {PANELS.map((p) => (
            <button key={p.id} className={panel === p.id ? 'on' : ''} onClick={() => setPanel(p.id)}>{p.label}</button>
          ))}
        </nav>
        {ready && rings.length > 0 && panel === 'positions' && <PositionsPanel rings={rings} />}
        {ready && rings.length > 0 && panel === 'aspects' && <AspectsPanel rings={rings} aspects={aspects} />}
        {panel === 'learn' && <LearnPanel rings={rings} />}
        {panel === 'settings' && <SettingsPanel />}
      </section>

      {editing && <ChartEditor key={editing === 'new' ? 'new' : editing.id} />}
    </div>
  );
}
