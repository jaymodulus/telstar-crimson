import { useState } from 'react';
import { DateTime } from 'luxon';
import type { RingInfo } from '../state/hooks';
import { useApp, type LearnTopic } from '../state/store';
import { BODIES, SIGNS, HOUSE_SYSTEMS, ZODIACS, splitLon, fmtDms, PLANET_ORDER, ANGLE_ORDER } from '../astro/zodiac';
import { ASPECTS, type Aspect } from '../astro/aspects';
import type { BodyKey, BodyPos, HouseSystem, Zodiac } from '../astro/types';
import { RING_COLORS } from './Wheel';
import { fmtOffset } from '../astro/time';
import { BODY_TEXT, SIGN_TEXT, HOUSE_TEXT, ASPECT_TEXT, CONCEPTS } from '../data/learn';
import { PlaceSearch } from './PlaceSearch';

const ord = (n: number) => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] ?? 'th');

export function Lon({ lon, retro }: { lon: number; retro?: boolean }) {
  const { deg, min, sign } = splitLon(lon);
  const s = SIGNS[sign];
  return (
    <span className="lon mono">
      <span className="d">{String(deg).padStart(2, '\u2007')}°</span>
      <span className={`glyph el-${s.element}`}>{s.glyph}</span>
      <span className="m">{String(min).padStart(2, '0')}'</span>
      {retro && <span className="rx">℞</span>}
    </span>
  );
}

function RingTabs({ rings, value, onChange }: { rings: RingInfo[]; value: number; onChange: (i: number) => void }) {
  if (rings.length < 2) return null;
  return (
    <div className="ring-tabs">
      {rings.map((r, i) => (
        <button key={i} className={value === i ? 'on' : ''} onClick={() => onChange(i)}>
          <span className="swatch sm" style={{ background: RING_COLORS[i] }} />{r.label}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── Positions ───────────────────────── */

export function PositionsPanel({ rings }: { rings: RingInfo[] }) {
  const [sel, setSel] = useState(0);
  const showLearn = useApp((s) => s.showLearn);
  const i = Math.min(sel, rings.length - 1);
  const r = rings[i];
  if (!r) return null;
  const c = r.chart;
  const order = [...PLANET_ORDER, ...ANGLE_ORDER];
  const bodies = order.map((k) => c.bodies.find((b) => b.key === k)).filter(Boolean) as BodyPos[];
  const local = DateTime.fromISO(c.localISO, { setZone: true });
  const hsName = HOUSE_SYSTEMS.find((h) => h.id === c.houseSystem)?.name;

  return (
    <div className="panel-body">
      <RingTabs rings={rings} value={i} onChange={setSel} />
      <div className="meta-block">
        <h2 className="display">{r.label}</h2>
        <p>{local.toFormat('cccc, d LLLL yyyy')} · <span className="mono">{local.toFormat('HH:mm:ss')}</span> {c.zoneAbbr} <span className="mono dim">({fmtOffset(c.offsetMinutes)})</span></p>
        <p className="dim">{c.input.place.name}</p>
        <p className="mono dim small">{fmtDms(c.input.place.lat)} · {fmtDms(c.input.place.lon, 'E', 'W')} · UT {DateTime.fromISO(c.utcISO).toUTC().toFormat('HH:mm:ss')} · JD {c.jdUT.toFixed(5)}</p>
        <p className="dim small">{ZODIACS.find((z) => z.id === useApp.getState().settings.zodiac)?.name} · {hsName}{c.houseSystemFallback ? ' (falls back to Porphyry at this latitude)' : ''}</p>
        {c.timeWarnings.map((w) => <p key={w} className="warn small">{w}</p>)}
        {c.timeNotes.map((w) => <p key={w} className="note">{w}</p>)}
      </div>

      <table className="pos-table">
        <thead><tr><th></th><th>Body</th><th>Position</th><th>House</th><th className="num">Speed</th><th className="num">Decl.</th></tr></thead>
        <tbody>
          {bodies.map((b) => (
            <tr key={b.key} onClick={() => showLearn({ type: 'body', key: b.key, ring: i })}>
              <td className="glyph g">{BODIES[b.key].glyph}</td>
              <td>{BODIES[b.key].name}</td>
              <td><Lon lon={b.lon} retro={b.retro && b.key !== 'node' && b.key !== 'snode'} /></td>
              <td className="mono">{b.house}</td>
              <td className="mono num dim">{BODIES[b.key].kind === 'angle' ? '' : (b.speed >= 0 ? '+' : '') + b.speed.toFixed(3) + '°'}</td>
              <td className="mono num dim">{BODIES[b.key].kind === 'angle' ? '' : fmtDecl(b.decl)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="section-head"><span className="eyebrow">House cusps</span><span className="rule" /></div>
      <div className="cusp-grid">
        {c.cusps.slice(1, 13).map((cu, k) => (
          <button key={k} className="cusp-cell" onClick={() => showLearn({ type: 'house', n: k + 1, ring: i })}>
            <span className="mono dim">{String(k + 1).padStart(2, '0')}</span><Lon lon={cu} />
          </button>
        ))}
      </div>

      <ElementBalance bodies={bodies} />
    </div>
  );
}

const fmtDecl = (d: number) => `${d >= 0 ? '+' : '−'}${Math.floor(Math.abs(d))}°${String(Math.floor((Math.abs(d) % 1) * 60)).padStart(2, '0')}'`;

function ElementBalance({ bodies }: { bodies: BodyPos[] }) {
  const tally: Record<string, number> = { fire: 0, earth: 0, air: 0, water: 0, cardinal: 0, fixed: 0, mutable: 0 };
  const showLearn = useApp((s) => s.showLearn);
  for (const b of bodies) {
    if (!['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'asc', 'mc'].includes(b.key)) continue;
    const s = SIGNS[splitLon(b.lon).sign];
    tally[s.element]++; tally[s.modality]++;
  }
  const max = 12;
  return (
    <div className="balance" onClick={() => showLearn({ type: 'concept', key: 'elements' })}>
      <div className="section-head"><span className="eyebrow">Balance</span><span className="rule" /><span className="eyebrow dim">10 planets + AC + MC</span></div>
      <div className="bars">
        {(['fire', 'earth', 'air', 'water', 'cardinal', 'fixed', 'mutable'] as const).map((k) => (
          <div key={k} className={'bar-row' + (k === 'cardinal' ? ' gap' : '')}>
            <span className="bar-label">{k}</span>
            <span className="bar"><span className={`fill el-bg-${k}`} style={{ width: `${(tally[k] / max) * 100}%` }} /></span>
            <span className="mono dim">{tally[k]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Aspects ───────────────────────── */

export function AspectsPanel({ rings, aspects }: { rings: RingInfo[]; aspects: Aspect[] }) {
  const pair = useApp((s) => s.aspectPair);
  const setPair = useApp((s) => s.setAspectPair);
  const showLearn = useApp((s) => s.showLearn);
  const [pa, pb] = pair;
  const A = rings[pa]?.chart, B = rings[pb]?.chart;
  if (!A || !B) return null;
  const same = pa === pb;
  const pick = (cs: BodyPos[]) => [...PLANET_ORDER, 'asc', 'mc'].map((k) => cs.find((b) => b.key === k)).filter(Boolean) as BodyPos[];
  const rowsB = pick(B.bodies), colsA = pick(A.bodies);
  const lookup = new Map(aspects.map((x) => [`${x.a}|${x.b}`, x]));
  const get = (a: BodyKey, b: BodyKey) => lookup.get(`${a}|${b}`) ?? (same ? lookup.get(`${b}|${a}`) : undefined);

  const pairs: [number, number][] = [];
  for (let x = 0; x < rings.length; x++) for (let y = x; y < rings.length; y++) pairs.push([x, y]);

  return (
    <div className="panel-body">
      {pairs.length > 1 && (
        <div className="ring-tabs">
          {pairs.map(([x, y]) => (
            <button key={`${x}${y}`} className={x === pa && y === pb ? 'on' : ''} onClick={() => setPair([x, y])}>
              {x === y ? rings[x].label : `${rings[x].label} × ${rings[y].label}`}
            </button>
          ))}
        </div>
      )}
      <p className="dim small">{same ? 'Aspects within one chart. Lines on the wheel show the same set.' : `Columns: ${rings[pa].label}. Rows: ${rings[pb].label}.`} Click any cell to learn about it.</p>

      <div className="grid-wrap">
        <table className="aspect-grid">
          <thead>
            <tr><th></th>{colsA.map((c) => <th key={c.key} className="glyph" style={{ color: RING_COLORS[pa] }}>{BODIES[c.key].glyph}</th>)}</tr>
          </thead>
          <tbody>
            {rowsB.map((r, ri) => (
              <tr key={r.key}>
                <th className="glyph" style={{ color: RING_COLORS[pb] }}>{BODIES[r.key].glyph}</th>
                {colsA.map((c, ci) => {
                  if (same && ci >= ri) return <td key={c.key} className="void" />;
                  const asp = same ? get(c.key, r.key) : get(c.key, r.key);
                  return (
                    <td key={c.key} className={asp ? `hit tone-${asp.aspect.tone}` : ''}
                      onClick={() => asp && showLearn({ type: 'aspect', key: asp.aspect.key, a: asp.a, b: asp.b, ringA: pa, ringB: pb })}
                      title={asp ? `${BODIES[asp.a].name} ${asp.aspect.name.toLowerCase()} ${BODIES[asp.b].name} · orb ${Math.abs(asp.orb).toFixed(2)}°` : ''}>
                      {asp && <><span className="glyph">{asp.aspect.glyph}</span><span className="orb mono">{orbStr(asp.orb)}{asp.applying === null ? '' : asp.applying ? 'a' : 's'}</span></>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-head"><span className="eyebrow">Tightest first</span><span className="rule" /><span className="eyebrow dim">{aspects.length}</span></div>
      <ul className="aspect-list">
        {aspects.map((x, k) => (
          <li key={k} onClick={() => showLearn({ type: 'aspect', key: x.aspect.key, a: x.a, b: x.b, ringA: pa, ringB: pb })}>
            <span className="glyph" style={{ color: RING_COLORS[pa] }}>{BODIES[x.a].glyph}</span>
            <span className={`glyph tone-${x.aspect.tone}`}>{x.aspect.glyph}</span>
            <span className="glyph" style={{ color: RING_COLORS[pb] }}>{BODIES[x.b].glyph}</span>
            <span>{BODIES[x.a].name} {x.aspect.name.toLowerCase()} {BODIES[x.b].name}</span>
            <span className="grow" />
            <span className="mono dim">{orbStr(x.orb)} {x.applying === null ? '' : x.applying ? 'applying' : 'separating'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const orbStr = (o: number) => {
  const a = Math.abs(o);
  return `${Math.floor(a)}°${String(Math.floor((a % 1) * 60)).padStart(2, '0')}`;
};

/* ───────────────────────── Learn ───────────────────────── */

export function topicEntry(t: LearnTopic) {
  switch (t.type) {
    case 'body': return BODY_TEXT[t.key];
    case 'sign': return SIGN_TEXT[t.index];
    case 'house': return HOUSE_TEXT[t.n - 1];
    case 'aspect': return ASPECT_TEXT[t.key];
    case 'concept': return CONCEPTS[t.key];
  }
}

export function topicGlyph(t: LearnTopic) {
  if (t.type === 'body') return BODIES[t.key as BodyKey]?.glyph;
  if (t.type === 'sign') return SIGNS[t.index].glyph;
  if (t.type === 'aspect') return ASPECTS.find((a) => a.key === t.key)?.glyph;
  if (t.type === 'house') return ord(t.n);
  return '';
}

/** One-line description of what's under the cursor, for the caption below the wheel. */
export function topicCaption(t: LearnTopic, rings: RingInfo[]): string {
  const e = topicEntry(t);
  if (!e) return '';
  if (t.type === 'body') {
    const r = rings[t.ring ?? 0];
    const b = r?.chart.bodies.find((x) => x.key === t.key);
    if (b) {
      const { deg, min, sign } = splitLon(b.lon);
      const where = BODIES[b.key].kind === 'angle' ? '' : ` · ${ord(b.house)} house`;
      return `${r.label} · ${e.title} ${deg}° ${SIGNS[sign].name} ${String(min).padStart(2, '0')}'${b.retro && b.key !== 'node' && b.key !== 'snode' ? ' retrograde' : ''}${where} — ${e.keywords.slice(0, 3).join(', ')}`;
    }
  }
  if (t.type === 'aspect' && t.a && t.b) {
    return `${rings[t.ringA ?? 0]?.label}'s ${BODIES[t.a as BodyKey].name} ${e.title.split(' ·')[0].toLowerCase()} ${rings[t.ringB ?? 0]?.label}'s ${BODIES[t.b as BodyKey].name} — ${e.keywords.join(', ')}`;
  }
  return `${e.title} — ${e.keywords.join(', ')}`;
}

export function LearnPanel({ rings }: { rings: RingInfo[] }) {
  const learn = useApp((s) => s.learn);
  const showLearn = useApp((s) => s.showLearn);
  const t = learn;

  if (!t) return <LearnIndex />;
  const e = topicEntry(t);
  if (!e) return <LearnIndex />;

  return (
    <div className="panel-body learn">
      <button className="link-btn back" onClick={() => showLearn(null)}>← All topics</button>
      <div className="learn-head">
        <span className="learn-glyph glyph">{topicGlyph(t)}</span>
        <div>
          <h2 className="display">{e.title}</h2>
          <p className="keywords">{e.keywords.join(' · ')}</p>
        </div>
      </div>
      <LearnContext t={t} rings={rings} />
      <div className="learn-section">
        <span className="eyebrow">In astrology</span>
        <p>{e.meaning}</p>
      </div>
      {e.sky && (
        <div className="learn-section">
          <span className="eyebrow">In the sky</span>
          <p>{e.sky}</p>
        </div>
      )}
      <Related t={t} />
    </div>
  );
}

function LearnContext({ t, rings }: { t: LearnTopic; rings: RingInfo[] }) {
  const showLearn = useApp((s) => s.showLearn);
  if (t.type === 'body') {
    const r = rings[t.ring ?? 0];
    const b = r?.chart.bodies.find((x) => x.key === t.key);
    if (!r || !b) return null;
    const sign = SIGNS[splitLon(b.lon).sign];
    const isAngle = BODIES[b.key].kind === 'angle';
    const body = BODY_TEXT[b.key];
    const signT = SIGN_TEXT[sign.index];
    const house = HOUSE_TEXT[b.house - 1];
    return (
      <div className="context framed">
        <span className="eyebrow" style={{ color: RING_COLORS[t.ring ?? 0] }}>{r.label}</span>
        <p className="context-pos"><Lon lon={b.lon} retro={b.retro && b.key !== 'node' && b.key !== 'snode'} />{!isAngle && <> · <button className="link-btn" onClick={() => showLearn({ type: 'house', n: b.house, ring: t.ring })}>{ord(b.house)} house</button></>}</p>
        <p className="blend">
          <em>{body.keywords[0]}</em>{' '}
          expressed through <button className="link-btn" onClick={() => showLearn({ type: 'sign', index: sign.index })}>{sign.name}</button> ({signT.keywords.slice(0, 2).join(', ')})
          {!isAngle && <>, in the area of {house.keywords.slice(0, 2).join(' and ')}</>}.
        </p>
        <p className="dim small">A keyword blend, not an interpretation. Astrologers build readings by combining planet, sign, house and aspects this way, then weighing them against each other.</p>
      </div>
    );
  }
  if (t.type === 'aspect' && t.a && t.b) {
    const ra = rings[t.ringA ?? 0], rb = rings[t.ringB ?? 0];
    const A = ra?.chart.bodies.find((x) => x.key === t.a), B = rb?.chart.bodies.find((x) => x.key === t.b);
    if (!A || !B) return null;
    return (
      <div className="context framed">
        <p className="context-pos">
          <button className="link-btn" onClick={() => showLearn({ type: 'body', key: A.key, ring: t.ringA })} style={{ color: RING_COLORS[t.ringA ?? 0] }}>{ra.label}'s {BODIES[A.key].name}</button> <Lon lon={A.lon} />
        </p>
        <p className="context-pos">
          <button className="link-btn" onClick={() => showLearn({ type: 'body', key: B.key, ring: t.ringB })} style={{ color: RING_COLORS[t.ringB ?? 0] }}>{rb.label}'s {BODIES[B.key].name}</button> <Lon lon={B.lon} />
        </p>
        <p className="blend"><em>{BODY_TEXT[A.key].keywords[0]}</em> and <em>{BODY_TEXT[B.key].keywords[0]}</em>, linked by {ASPECT_TEXT[t.key].keywords[0]}.</p>
      </div>
    );
  }
  if (t.type === 'house') {
    const r = rings[t.ring ?? 0];
    if (!r) return null;
    const cusp = r.chart.cusps[t.n];
    const inside = r.chart.bodies.filter((b) => b.house === t.n && BODIES[b.key].kind !== 'angle');
    return (
      <div className="context framed">
        <span className="eyebrow">{r.label}</span>
        <p className="context-pos">Cusp <Lon lon={cusp} /> · {inside.length ? inside.map((b) => BODIES[b.key].name).join(', ') : 'no planets'}</p>
      </div>
    );
  }
  return null;
}

function Related({ t }: { t: LearnTopic }) {
  const showLearn = useApp((s) => s.showLearn);
  const links: { label: string; topic: LearnTopic }[] = [];
  if (t.type === 'body' && (t.key === 'node' || t.key === 'snode')) links.push({ label: 'Eclipses & nodes', topic: { type: 'body', key: t.key === 'node' ? 'snode' : 'node' } });
  if (t.type === 'body') links.push({ label: 'Retrograde', topic: { type: 'concept', key: 'retrograde' } });
  if (t.type === 'house') links.push({ label: 'House systems', topic: { type: 'concept', key: 'houseSystems' } });
  if (t.type === 'aspect') links.push({ label: 'Orbs', topic: { type: 'concept', key: 'orbs' } });
  if (t.type === 'sign') links.push({ label: 'Elements & modalities', topic: { type: 'concept', key: 'elements' } }, { label: 'Tropical vs. sidereal', topic: { type: 'concept', key: 'zodiacs' } });
  if (!links.length) return null;
  return (
    <div className="related">
      <span className="eyebrow">See also</span>
      {links.map((l) => <button key={l.label} className="chip" onClick={() => showLearn(l.topic)}>{l.label}</button>)}
    </div>
  );
}

function LearnIndex() {
  const showLearn = useApp((s) => s.showLearn);
  return (
    <div className="panel-body learn-index">
      <p className="lede">Hover over anything on the wheel for a one-line gloss. Click it for the full entry. Start here:</p>
      <ul className="concept-list">
        {Object.entries(CONCEPTS).map(([k, e], i) => (
          <li key={k}><button onClick={() => showLearn({ type: 'concept', key: k })}><span className="idx mono">{String(i + 1).padStart(2, '0')}</span><span>{e.title}</span><span className="arrow">→</span></button></li>
        ))}
      </ul>
      <div className="section-head"><span className="eyebrow">Planets &amp; points</span><span className="rule" /></div>
      <div className="chip-grid">
        {[...PLANET_ORDER, ...ANGLE_ORDER].map((k) => (
          <button key={k} className="chip" onClick={() => showLearn({ type: 'body', key: k })}><span className="glyph">{BODIES[k].glyph}</span> {BODIES[k].name}</button>
        ))}
      </div>
      <div className="section-head"><span className="eyebrow">Signs</span><span className="rule" /></div>
      <div className="chip-grid">
        {SIGNS.map((s) => <button key={s.key} className="chip" onClick={() => showLearn({ type: 'sign', index: s.index })}><span className={`glyph el-${s.element}`}>{s.glyph}</span> {s.name}</button>)}
      </div>
      <div className="section-head"><span className="eyebrow">Houses</span><span className="rule" /></div>
      <div className="chip-grid">
        {HOUSE_TEXT.map((_, i) => <button key={i} className="chip" onClick={() => showLearn({ type: 'house', n: i + 1 })}>{ord(i + 1)}</button>)}
      </div>
      <div className="section-head"><span className="eyebrow">Aspects</span><span className="rule" /></div>
      <div className="chip-grid">
        {ASPECTS.map((a) => <button key={a.key} className="chip" onClick={() => showLearn({ type: 'aspect', key: a.key })}><span className={`glyph tone-${a.tone}`}>{a.glyph}</span> {a.name}</button>)}
      </div>
    </div>
  );
}

/* ───────────────────────── Settings ───────────────────────── */

export function SettingsPanel() {
  const settings = useApp((s) => s.settings);
  const set = useApp((s) => s.setSettings);
  const transit = useApp((s) => s.transit);
  const setHome = useApp((s) => s.setHome);
  const showLearn = useApp((s) => s.showLearn);
  return (
    <div className="panel-body settings">
      <label className="field">
        <span>House system <button className="link-btn q" onClick={() => showLearn({ type: 'concept', key: 'houseSystems' })}>?</button></span>
        <select value={settings.houseSystem} onChange={(e) => set({ houseSystem: e.target.value as HouseSystem })}>
          {HOUSE_SYSTEMS.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Zodiac <button className="link-btn q" onClick={() => showLearn({ type: 'concept', key: 'zodiacs' })}>?</button></span>
        <select value={settings.zodiac} onChange={(e) => set({ zodiac: e.target.value as Zodiac })}>
          {ZODIACS.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
        </select>
      </label>
      <div className="field">
        <span>Lunar node</span>
        <div className="seg small">
          <button className={settings.nodeType === 'true' ? 'on' : ''} onClick={() => set({ nodeType: 'true' })}>True</button>
          <button className={settings.nodeType === 'mean' ? 'on' : ''} onClick={() => set({ nodeType: 'mean' })}>Mean</button>
        </div>
      </div>
      <div className="field">
        <span>Points shown</span>
        <div className="toggles">
          {(['chiron', 'node', 'lilith'] as const).map((k) => (
            <label key={k} className="toggle">
              <input type="checkbox" checked={settings.points[k]} onChange={(e) => set({ points: { ...settings.points, [k]: e.target.checked } })} />
              <span className="glyph">{BODIES[k].glyph}</span> {BODIES[k].name}
            </label>
          ))}
        </div>
      </div>
      <div className="field">
        <span>Aspects <button className="link-btn q" onClick={() => showLearn({ type: 'concept', key: 'orbs' })}>?</button></span>
        <label className="toggle"><input type="checkbox" checked={settings.showMinorAspects} onChange={(e) => set({ showMinorAspects: e.target.checked })} /> Include minor aspects</label>
        <label className="toggle"><input type="checkbox" checked={settings.aspectAngles} onChange={(e) => set({ aspectAngles: e.target.checked })} /> Include AC and MC</label>
        <label className="slider">
          <span className="dim small">Orb width ×{settings.orbScale.toFixed(2)}</span>
          <input type="range" min={0.25} max={1.5} step={0.05} value={settings.orbScale} onChange={(e) => set({ orbScale: Number(e.target.value) })} />
        </label>
      </div>
      <div className="field">
        <span>Transit location</span>
        <PlaceSearch value={transit.place} onPick={setHome} />
      </div>
      <div className="about framed">
        <span className="eyebrow">About</span>
        <p>Positions are computed by the Swiss Ephemeris (Astrodienst) running in your browser, accurate to well under an arc-second for 1800–2400. Cities come from GeoNames (CC BY 4.0). Charts are stored only in this browser. Export them to keep a backup.</p>
        <p className="small dim">Free software under the GNU AGPL v3. <a className="link-btn" href="https://github.com/jaymodulus/telstar-crimson" target="_blank" rel="noreferrer">Source code on GitHub</a>.</p>
        <button className="link-btn" onClick={() => showLearn({ type: 'concept', key: 'evidence' })}>A note on evidence →</button>
      </div>
    </div>
  );
}
