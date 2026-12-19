import { useMemo, useState } from 'react';
import type { BodyKey, BodyPos, ChartData } from '../astro/types';
import { BODIES, SIGNS, norm360, splitLon, diff180 } from '../astro/zodiac';
import type { Aspect } from '../astro/aspects';
import { useApp, type LearnTopic } from '../state/store';

export const RING_COLORS = ['var(--ink)', 'var(--brass)', 'var(--rose)'];
const ELEMENT_COLOR: Record<string, string> = {
  fire: 'var(--fire)', earth: 'var(--earth)', air: 'var(--air)', water: 'var(--water)',
};
const TONE_COLOR = { hard: 'var(--crimson)', soft: 'var(--soft)', neutral: 'var(--brass)' };

const R_OUT = 470;          // outer edge of zodiac band
const R_ZIN = 418;          // inner edge of zodiac band
const R_PLANETS = 408;      // outer edge of the outermost planet ring
const HOUSE_BAND = 24;

interface Props {
  rings: ChartData[];
  aspects: Aspect[];
  aspectRings: [number, number];
}

export function Wheel({ rings, aspects, aspectRings }: Props) {
  const showLearn = useApp((s) => s.showLearn);
  const setHover = useApp((s) => s.setHover);
  const [focus, setFocus] = useState<{ ring: number; key: BodyKey } | null>(null);

  const base = rings[0];
  const asc = base.asc;
  const n = rings.length;
  const rAsp = n === 1 ? 240 : n === 2 ? 170 : 122;
  const rHouseOut = rAsp + HOUSE_BAND;
  const bandW = (R_PLANETS - rHouseOut) / n;

  // Screen angle (radians) for an ecliptic longitude: Ascendant at 9 o'clock, counter-clockwise.
  const ang = (lon: number) => ((180 + lon - asc) * Math.PI) / 180;
  const P = (lon: number, r: number) => {
    const a = ang(lon);
    return [r * Math.cos(a), -r * Math.sin(a)] as const;
  };

  const ringLayouts = useMemo(() => rings.map((chart, i) => {
    // Ring 0 (inner) is closest to the center.
    const rIn = rHouseOut + i * bandW;
    const rOut = rIn + bandW;
    const shown = chart.bodies.filter((b) =>
      b.key !== 'dsc' && b.key !== 'ic' && (i > 0 || (b.key !== 'asc' && b.key !== 'mc')));
    const rGlyph = rOut - 19;
    // Widest label row decides the spacing: [width in px, radius] for glyph, degree, sign, minutes.
    const rows: [number, number][] = bandW >= 70
      ? [[30, rGlyph], [32, rGlyph - 26], [20, rGlyph - 44], [30, rGlyph - 60]]
      : [[30, rGlyph], [32, rGlyph - 24]];
    const minGap = Math.max(...rows.map(([w, r]) => w / r)) * (180 / Math.PI);
    const placed = spread(shown, minGap);
    return { chart, rIn, rOut, rGlyph, placed };
  }), [rings, rHouseOut, bandW]);

  const enter = (t: LearnTopic, f?: { ring: number; key: BodyKey }) => { setHover(t); if (f) setFocus(f); };
  const leave = () => { setHover(null); setFocus(null); };

  const cusps = base.cusps;
  const angleAxis: { key: BodyKey; lon: number; label: string }[] = [
    { key: 'asc', lon: base.asc, label: 'AC' },
    { key: 'dsc', lon: base.asc + 180, label: 'DC' },
    { key: 'mc', lon: base.mc, label: 'MC' },
    { key: 'ic', lon: base.mc + 180, label: 'IC' },
  ];

  return (
    <svg className="wheel" viewBox="-540 -540 1080 1080" role="img" aria-label="Chart wheel">
      <defs>
        <radialGradient id="wheelGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(520)">
          <stop offset="0" stopColor="rgba(236,230,216,0.035)" />
          <stop offset="0.75" stopColor="rgba(236,230,216,0.012)" />
          <stop offset="1" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      <circle r={520} fill="url(#wheelGlow)" />

      {/* Zodiac band */}
      <g className="zodiac">
        {SIGNS.map((s) => {
          const a0 = s.index * 30, a1 = a0 + 30;
          const [x0, y0] = P(a0, R_OUT), [x1, y1] = P(a1, R_OUT);
          const [x2, y2] = P(a1, R_ZIN), [x3, y3] = P(a0, R_ZIN);
          const d = `M${x0},${y0} A${R_OUT},${R_OUT} 0 0 0 ${x1},${y1} L${x2},${y2} A${R_ZIN},${R_ZIN} 0 0 1 ${x3},${y3} Z`;
          const [gx, gy] = P(a0 + 15, (R_OUT + R_ZIN) / 2);
          const topic: LearnTopic = { type: 'sign', index: s.index };
          return (
            <g key={s.key} className="sign" onMouseEnter={() => enter(topic)} onMouseLeave={leave} onClick={() => showLearn(topic)}>
              <path d={d} fill={ELEMENT_COLOR[s.element]} fillOpacity={0.07} stroke="var(--line)" strokeWidth={1} />
              <text x={gx} y={gy} className="glyph sign-glyph" fill={ELEMENT_COLOR[s.element]}>{s.glyph}</text>
            </g>
          );
        })}
        <circle r={R_OUT} className="hair strong" />
        <circle r={R_ZIN} className="hair strong" />
        {Array.from({ length: 360 }, (_, d) => {
          const len = d % 10 === 0 ? 12 : d % 5 === 0 ? 8 : 4;
          const [x0, y0] = P(d, R_ZIN), [x1, y1] = P(d, R_ZIN - len);
          return <line key={d} x1={x0} y1={y0} x2={x1} y2={y1} className={d % 5 === 0 ? 'tick major' : 'tick'} />;
        })}
      </g>

      {/* Ring boundaries */}
      {ringLayouts.map((l, i) => (
        <circle key={i} r={l.rIn} className="hair" />
      ))}
      <circle r={rAsp} className="hair strong" />

      {/* Houses (from the inner chart) */}
      <g className="houses">
        {cusps.slice(1, 13).map((c, i) => {
          const isAngle = i % 3 === 0;
          const [x0, y0] = P(c, rAsp), [x1, y1] = P(c, R_ZIN);
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} className={isAngle ? 'cusp angle' : 'cusp'} />;
        })}
        {cusps.slice(1, 13).map((c, i) => {
          const next = cusps[i === 11 ? 1 : i + 2];
          const mid = c + norm360(next - c) / 2;
          const [x, y] = P(mid, rAsp + HOUSE_BAND / 2);
          const topic: LearnTopic = { type: 'house', n: i + 1, ring: 0 };
          return (
            <text key={i} x={x} y={y} className="house-num" onMouseEnter={() => enter(topic)} onMouseLeave={leave} onClick={() => showLearn(topic)}>
              {i + 1}
            </text>
          );
        })}
        {/* Cusp degrees around the rim */}
        {cusps.slice(1, 13).map((c, i) => {
          if (i % 3 === 0) return null;
          const { deg, min, sign } = splitLon(c);
          const [x, y] = P(c, R_OUT + 20);
          return (
            <text key={i} x={x} y={y} className="rim-label">
              {deg}<tspan className="glyph" fill={ELEMENT_COLOR[SIGNS[sign].element]}>{SIGNS[sign].glyph}</tspan>{String(min).padStart(2, '0')}
            </text>
          );
        })}
      </g>

      {/* Angle axes */}
      <g className="axes">
        {angleAxis.map((a) => {
          const [x0, y0] = P(a.lon, rAsp), [x1, y1] = P(a.lon, R_OUT + 4);
          const { deg, min, sign } = splitLon(a.lon);
          const [lx, ly] = P(a.lon, R_OUT + 28);
          const topic: LearnTopic = { type: 'body', key: a.key, ring: 0 };
          return (
            <g key={a.key} onMouseEnter={() => enter(topic)} onMouseLeave={leave} onClick={() => showLearn(topic)} className="axis-g">
              <line x1={x0} y1={y0} x2={x1} y2={y1} className="axis" />
              <text x={lx} y={ly - 9} className="axis-label">{a.label}</text>
              <text x={lx} y={ly + 9} className="rim-label">
                {deg}<tspan className="glyph" fill={ELEMENT_COLOR[SIGNS[sign].element]}>{SIGNS[sign].glyph}</tspan>{String(min).padStart(2, '0')}
              </text>
            </g>
          );
        })}
      </g>

      {/* Aspect lines */}
      <g className="aspects">
        {aspects.map((asp, i) => {
          const A = rings[aspectRings[0]]?.bodies.find((b) => b.key === asp.a);
          const B = rings[aspectRings[1]]?.bodies.find((b) => b.key === asp.b);
          if (!A || !B || asp.aspect.key === 'conj') return null;
          const [x0, y0] = P(A.lon, rAsp), [x1, y1] = P(B.lon, rAsp);
          const tight = 1 - Math.min(1, Math.abs(asp.orb) / 8);
          const involved = focus && ((focus.ring === aspectRings[0] && focus.key === asp.a) || (focus.ring === aspectRings[1] && focus.key === asp.b));
          const dim = focus && !involved;
          const topic: LearnTopic = { type: 'aspect', key: asp.aspect.key, a: asp.a, b: asp.b, ringA: aspectRings[0], ringB: aspectRings[1] };
          return (
            <line key={i} x1={x0} y1={y0} x2={x1} y2={y1}
              stroke={TONE_COLOR[asp.aspect.tone]}
              strokeWidth={involved ? 2.2 : 0.8 + tight * 1.2}
              strokeOpacity={dim ? 0.08 : involved ? 0.95 : 0.35 + tight * 0.5}
              strokeDasharray={asp.aspect.major ? undefined : '4 4'}
              className="aspect-line"
              onMouseEnter={() => enter(topic)} onMouseLeave={leave} onClick={() => showLearn(topic)} />
          );
        })}
        {aspects.map((asp, i) => {
          const A = rings[aspectRings[0]]?.bodies.find((b) => b.key === asp.a);
          if (!A) return null;
          const [x, y] = P(A.lon, rAsp);
          return <circle key={'d' + i} cx={x} cy={y} r={2.2} fill="var(--ink-dim)" />;
        })}
      </g>

      {/* Planet rings */}
      {ringLayouts.map((l, ri) => (
        <g key={ri} className="ring" style={{ color: RING_COLORS[ri] }}>
          {l.placed.map(({ body, shown }) => {
            const [tx0, ty0] = P(body.lon, l.rOut);
            const [tx1, ty1] = P(body.lon, l.rOut - 7);
            const [cx, cy] = P(shown, l.rGlyph - 28);
            const moved = Math.abs(diff180(shown, body.lon)) > 0.3;
            const { deg, min, sign } = splitLon(body.lon);
            const def = BODIES[body.key];
            const isFocus = focus?.ring === ri && focus.key === body.key;
            const topic: LearnTopic = { type: 'body', key: body.key, ring: ri };
            const stack = bandW >= 70
              ? [
                  { r: l.rGlyph, cls: 'glyph planet-glyph' + (def.kind === 'angle' ? ' angle-glyph' : ''), text: def.glyph },
                  { r: l.rGlyph - 26, cls: 'deg', text: `${deg}°` },
                  { r: l.rGlyph - 44, cls: 'glyph mini-sign', text: SIGNS[sign].glyph, fill: ELEMENT_COLOR[SIGNS[sign].element] },
                  { r: l.rGlyph - 60, cls: 'min', text: `${String(min).padStart(2, '0')}'${body.retro && body.key !== 'node' && body.key !== 'snode' ? ' ℞' : ''}` },
                ]
              : [
                  { r: l.rGlyph, cls: 'glyph planet-glyph' + (def.kind === 'angle' ? ' angle-glyph' : ''), text: def.glyph },
                  { r: l.rGlyph - 24, cls: 'deg', text: `${deg}°` },
                ];
            return (
              <g key={body.key} className={'planet' + (isFocus ? ' focus' : '')}
                onMouseEnter={() => enter(topic, { ring: ri, key: body.key })} onMouseLeave={leave}
                onClick={() => showLearn(topic)}>
                <line x1={tx0} y1={ty0} x2={tx1} y2={ty1} className="ptick" />
                {moved && (() => {
                  const [mx, my] = P(body.lon, l.rOut - 7);
                  const [gx, gy] = P(shown, l.rGlyph + 11);
                  return <line x1={mx} y1={my} x2={gx} y2={gy} className="pconn" />;
                })()}
                <circle cx={cx} cy={cy} r={Math.min(34, bandW * 0.45)} className="hit" />
                {stack.map((s, k) => {
                  const [x, y] = P(shown, s.r);
                  return <text key={k} x={x} y={y} className={s.cls} fill={s.fill}>{s.text}</text>;
                })}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
}

/**
 * Spreads bodies around a circle so neighbours are at least `gap` degrees apart, keeping
 * their order. Crowded bodies are laid out as evenly spaced clusters centred on their
 * true mean position; clusters that then touch are merged and re-centred.
 */
function spread(bodies: BodyPos[], gap: number): { body: BodyPos; shown: number }[] {
  const n = bodies.length;
  if (n === 0) return [];
  if (gap * n > 360) gap = 360 / n;
  const sorted = bodies.slice().sort((a, b) => norm360(a.lon) - norm360(b.lon));
  // Start the circle at the widest empty gap so no cluster straddles the seam.
  let cut = 0, widest = -1;
  for (let i = 0; i < n; i++) {
    const g = norm360(norm360(sorted[(i + 1) % n].lon) - norm360(sorted[i].lon)) || 360;
    if (g > widest) { widest = g; cut = (i + 1) % n; }
  }
  const base = norm360(sorted[cut].lon);
  const items = Array.from({ length: n }, (_, k) => {
    const b = sorted[(cut + k) % n];
    return { body: b, t: norm360(b.lon - base) }; // unwrapped true position, ascending
  });
  type Cluster = { start: number; end: number; pos: number }; // pos = first item's shown position
  let clusters: Cluster[] = items.map((it, i) => ({ start: i, end: i, pos: it.t }));
  const center = (c: Cluster) => {
    let sum = 0;
    for (let i = c.start; i <= c.end; i++) sum += items[i].t;
    const mean = sum / (c.end - c.start + 1);
    c.pos = mean - ((c.end - c.start) * gap) / 2;
  };
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i < clusters.length - 1; i++) {
      const a = clusters[i], b = clusters[i + 1];
      const aEnd = a.pos + (a.end - a.start) * gap;
      if (b.pos - aEnd < gap - 1e-9) {
        clusters.splice(i, 2, { start: a.start, end: b.end, pos: 0 });
        center(clusters[i]);
        changed = true;
        break;
      }
    }
    // The last cluster can also run into the first one across the seam.
    if (!changed && clusters.length > 1) {
      const first = clusters[0], last = clusters[clusters.length - 1];
      const lastEnd = last.pos + (last.end - last.start) * gap;
      if (first.pos + 360 - lastEnd < gap - 1e-9) {
        const shift = gap - (first.pos + 360 - lastEnd);
        last.pos -= shift / 2; first.pos += shift / 2;
        changed = clusters.length > 2;
        if (!changed) break;
      }
    }
  }
  const out: { body: BodyPos; shown: number }[] = [];
  for (const c of clusters) {
    for (let i = c.start; i <= c.end; i++) out.push({ body: items[i].body, shown: norm360(base + c.pos + (i - c.start) * gap) });
  }
  return out;
}
