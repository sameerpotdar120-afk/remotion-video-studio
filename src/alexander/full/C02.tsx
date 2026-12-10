import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { GEO, H, Ring, W, my, proj, projLL } from '../geo';
import { AiTag, COL, EN, HEAVY, HI, NUM, back, clamp01, easeOut, inOut } from '../Kit';
import { LineSpec, MapCard, Shot, alongR, curve } from '../Doc';
import { CamKey, KWords, Scrubber, camAt, live } from '../Nitish';
import { FireGlow, Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, PlacePin, RegionLabel, SCN, indiaLine, river, wipeFill } from '../Shared';
import { wt } from './T';

/** Scenes 13–16 (VO 133.1 → 198.46): back in time; the map: Greece, little hilly Macedonia; the Persian Empire from
 * Egypt to the Indus (and most of today's Pakistan); the Shahanshah, satraps (like a subahdar under a badshah) and the
 * 2,700 km Royal Road (3 months on foot, about a week for the royal couriers); 150 years before Alexander Persia burned
 * Athens: that revenge becomes his excuse. */
const A = (w: string, n = 1) => wt(13, w, n);
const B = (w: string, n = 1) => wt(14, w, n);
const C = (w: string, n = 1) => wt(15, w, n);
const D = (w: string, n = 1) => wt(16, w, n);

const GREEK = '#3D7DD8';
/** ancient Greece (Hellas) for the map: today's Greece cut flat at 39.9° N, so Macedonia stays its own region */
export const HELLAS: Ring[] = (() => {
  const big = Math.max(...GEO.now.greece.map((r) => r.length));
  // the mainland is cut flat; islands north of the cut (Thasos, Samothrace, Lemnos) are left out, not flattened into lines
  return GEO.now.greece.filter((r) => r.length === big || Math.max(...r.map((p) => p[1])) <= my(39.9)).map((r) => r.map(([x, y]) => [x, Math.min(y, my(39.9))]));
})();
const ROYAL_ROAD = curve([[28.04, 38.48], [31.99, 39.65], [32.85, 39.93], [35.48, 38.72], [38.3, 38.35], [40.2, 37.9], [43.15, 36.36], [44.0, 36.19], [45.6, 34.3], [48.26, 32.19]], 14);
const XERXES = curve([[28.04, 38.48], [27.1, 39.45], [26.4, 40.15], [26.0, 40.85], [24.5, 40.95], [22.95, 40.62], [22.35, 39.6], [22.54, 38.8], [23.0, 38.3], [23.73, 37.98]], 12);
const SEATS: [number, number, string?][] = [[28.04, 38.48, 'Sardis'], [44.42, 32.54, 'Babylon'], [48.26, 32.19, 'Susa'], [48.52, 34.8], [31.25, 29.85], [36.2, 33.5], [38.6, 37.2]];
const ATHENS: [number, number] = [23.73, 37.98];
/** core Macedonia c. 500 BC (before Philip's conquests): Lower and Upper Macedonia round the Thermaic Gulf */
export const MACEDON_CORE: Ring[] = [curve([[21.0, 40.9], [21.35, 41.35], [22.2, 41.55], [23.2, 41.45], [23.95, 41.05], [23.6, 40.75], [22.95, 40.63], [22.65, 40.45], [22.6, 40.15], [22.5, 39.95], [21.9, 40.0], [21.25, 40.35], [21.0, 40.9]], 6)];
const PERSEPOLIS: [number, number] = [52.89, 29.93];

/** a Veo clip in a small card on the board (pops up, scales away); crop keeps the left 80% of the frame */
const Inset: React.FC<{ v: number; t0: number; t1: number; src: string; x: number; y: number; w: number; h: number; keep?: number; dy?: number }> = ({ v, t0, t1, src, x, y, w, h, keep = 0.8, dy = 0.1 }) => {
  if (v < t0 - 0.02 || v > t1 + 0.3) return null;
  const k = back(clamp01((v - t0) / 0.35)), e = easeOut(clamp01((v - t1) / 0.25));
  const vw = w / keep, vh = (vw * 9) / 16;
  return (
    <Sequence from={Math.round((t0 + 1.5) * 30)} layout="none">
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(-2deg) scale(${(0.6 + 0.4 * k) * (1 - 0.4 * e)})`, opacity: clamp01(k * 3) * (1 - e), transformOrigin: '30% 80%',
        border: '6px solid #F4F2EC', boxShadow: '0 18px 40px rgba(0,0,0,0.7)', overflow: 'hidden', background: '#000' }}>
        <OffthreadVideo src={staticFile(src)} muted style={{ position: 'absolute', left: 0, top: -vh * dy, width: vw, height: vh, filter: 'contrast(1.05) saturate(0.9)' }} />
        <div style={{ position: 'absolute', right: 8, bottom: 8, padding: '4px 8px 3px', borderRadius: 8, background: 'rgba(12,14,18,0.86)', fontFamily: EN, fontWeight: 800, fontSize: 15, color: '#fff' }}>AI <span style={{ fontSize: 9, letterSpacing: 2, opacity: 0.8 }}>VIDEO</span></div>
      </div>
    </Sequence>
  );
};

/** one row of the time comparison: a label, a bar filling to `frac`, a value */
export const Bar: React.FC<{ v: number; at: number; y: number; hi: string; val: string; frac: number; col: string; dur?: number }> = ({ v, at, y, hi, val, frac, col, dur = 0.8 }) => {
  if (v < at - 0.05) return null;
  const k = easeOut(clamp01((v - at) / dur)), o = clamp01((v - at) / 0.15);
  const x0 = 110, L = 600;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: W, opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: -46, fontFamily: HEAVY, fontWeight: 800, fontSize: 36, color: '#fff', textShadow: '0 3px 10px #000', whiteSpace: 'nowrap' }}>{hi}</div>
      <div style={{ position: 'absolute', left: x0, top: 0, width: L, height: 30, borderRadius: 15, background: 'rgba(10,12,15,0.7)', border: '1.5px solid rgba(255,255,255,0.18)' }} />
      <div style={{ position: 'absolute', left: x0, top: 0, width: Math.max(30, L * frac * k), height: 30, borderRadius: 15, background: col, boxShadow: `0 0 18px ${col}` }} />
      <div style={{ position: 'absolute', left: x0 + Math.max(30, L * frac * k) + 16, top: -8, fontFamily: NUM, fontSize: 42, color: col, textShadow: '0 3px 10px #000', whiteSpace: 'nowrap', opacity: clamp01((v - at - 0.2) / 0.2) }}>{val}</div>
    </div>
  );
};

export const C02: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [133.1, 78.6, 23.5, 3100, 17],
    [A('पीछे') + 0.2, 77.5, 24.0, 3500, 15, 'io'],          // a step back
    [A('map') - 0.05, 77.2, 24.1, 3550, 15, 'lin'],
    [A('map') + 0.3, 50.0, 33.0, 3600, 20, 'whip'],         // the whole stage: Greece to the Indus
    [A('Greece') - 0.4, 49.0, 33.3, 3500, 20, 'lin'],
    [A('Greece') + 0.4, 23.3, 38.9, 1050, 30, 'io'],        // Greece
    [A('Macedonia') - 0.2, 22.8, 39.9, 820, 32, 'io'],      // north: Macedonia
    [B('right') - 0.05, 23.0, 39.8, 800, 32, 'lin'],
    [B('right') + 0.55, 48.0, 31.5, 3450, 22, 'whip'],      // east: the red empire
    [B('Persian'), 48.2, 31.4, 3300, 22, 'lin'],
    [B('map') + 0.1, 49.0, 31.0, 3200, 22, 'lin'],
    [B('Pakistan') - 0.1, 68.5, 29.8, 1550, 26, 'io'],      // today's Pakistan inside it
    [C('Persia') - 0.1, 67.8, 29.9, 1500, 26, 'lin'],
    [C('Persia') + 0.9, 53.0, 30.6, 1600, 26, 'io'],        // the king of kings at Persepolis
    [C('Mughal') - 0.1, 52.8, 30.7, 1550, 26, 'lin'],
    [C('Satrap') + 0.05, 31.0, 38.7, 1100, 30, 'io'],       // under the comparison: over to Sardis, a satrap's seat
    [C('जोड़ती'), 31.4, 38.5, 1080, 30, 'lin'],
    [C('जोड़ती') + 1.2, 38.6, 35.2, 1650, 24, 'io'],         // the whole Royal Road, Sardis to Susa
    [186.3, 38.5, 35.25, 1620, 24, 'lin'],
    [D('याद') + 0.6, 25.4, 39.3, 720, 30, 'io'],            // the Aegean
    [D('Athens') - 0.1, 25.2, 39.2, 700, 30, 'lin'],
    [D('Athens') + 0.5, ATHENS[0], ATHENS[1], 240, 42, 'io'], // into Athens
    [D('बदला') + 0.5, ATHENS[0], ATHENS[1], 230, 42, 'lin'],
    [D('सिकंदर', 2) + 0.4, 22.6, 40.3, 900, 30, 'io'],     // up to Macedon for scene 17 (Pella)
    [198.46, 22.55, 40.5, 820, 32, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [B('लाल'), C('Satrap'), D('जला')]);
  const s13 = v < 146.7, s14 = v >= 146.7 && v < 162.68, s15 = v >= 162.68 && v < 186.44, s16 = v >= 186.44;

  // ---------------- fills and lines
  const greeceO = v < B('right') + 0.3 ? 1 : v > D('सेना') ? 1 : 0;
  const persO = s14 || (s15 && v < C('पैदल')) ? 1 : s16 ? 0.6 : 0.35;
  const fills = [
    { ...wipeFill(HELLAS, GREEK, v, A('Greece') - 0.05, ATHENS[0], ATHENS[1], 0.6, 0.6, 5e5), o: v >= A('Greece') - 0.05 ? 0.6 * greeceO : 0, line: 0 },   // no outline: the flat cut would draw a line across the sea
    { ...wipeFill(MACEDON_CORE, COL.gold, v, A('Macedonia') - 0.05, 22.5, 40.8, 0.5, 0.75, 3e5), o: v >= A('Macedonia') - 0.05 ? 0.75 * (s16 && v < D('सिकंदर', 2) ? 0.5 : 1) : 0 },
    { ...wipeFill(GEO.persia, COL.persia, v, B('लाल') - 0.1, 52.9, 29.9, 0.9, 0.55, 3.4e6), o: v >= B('लाल') - 0.1 ? 0.55 * persO : 0 },
    { rings: GEO.now.pakistan, col: '#ffffff', o: v >= B('Pakistan') ? 0.22 * clamp01((v - B('Pakistan')) / 0.3) * (s14 ? 1 : 0) : 0, hatch: true, line: 0 },
  ];
  const fr = (a: number, d = 0.6) => clamp01((v - a) / d);
  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...(v >= A('आज') && v < B('right') + 0.3 ? GEO.now.greece.filter((r) => r.length > 25).map((r) => ({ ring: [...r, r[0]], f: fr(A('आज'), 0.8), col: '#ffffff', w: 3, o: 0.9, dash: '12 9' })) : []),
    ...(v >= B('Pakistan') && s14 ? GEO.now.pakistan.filter((r) => r.length > 25).map((r) => ({ ring: [...r, r[0]], f: fr(B('Pakistan'), 0.8), col: '#ffffff', w: 3.5, o: 0.95, dash: '12 9' })) : []),
    ...(s14 || s15 ? river('Indus', fr(B('सिंधु'), 0.7), 0.9, 4) : []),
    ...(v >= C('जोड़ती') - 0.1 && s15 ? [{ ring: ROYAL_ROAD, f: inOut((v - C('जोड़ती') + 0.1) / 3.1), col: COL.gold, w: 7, o: 1, glow: true }] : []),
    ...(v >= D('सेना') - 0.1 && v < D('Athens') + 0.6 ? [{ ring: XERXES, f: inOut((v - D('सेना') + 0.1) / 1.5), col: COL.red, w: 9, o: 1, head: true, glow: true }] : []),
  ];

  // ---------------- the Royal Road: relay stations light as the courier runs
  const runK = clamp01((v - C('घोड़े')) / (C('पूरा') - C('घोड़े')));
  const stations = Array.from({ length: 22 }, (_, i) => i / 21);
  const pp = (lon: number, lat: number) => projLL(c, lon, lat);
  const pPers = pp(...PERSEPOLIS);
  const pSardis = pp(28.04, 38.48);
  const pAth = pp(...ATHENS);
  const shotOn = v >= D('Athens') + 0.3 && v < D('आगे') + 0.5;
  const focus = (v >= C('Mughal') - 0.1 && v < C('Satrap') + 0.6 ? clamp01((v - C('Mughal') + 0.1) / 0.25) * (1 - clamp01((v - C('Satrap') - 0.3) / 0.3)) : 0)
    + (v >= C('शाही') - 0.1 && s15 ? 0.35 * clamp01((v - C('शाही') + 0.1) / 0.3) : 0);
  const yr13 = v < A('पीछे') ? 323 : 323 + 177 * inOut((v - A('पीछे')) / 1.1);
  const yr16 = v < D('पहले') ? 356 : 356 + 124 * inOut((v - D('पहले')) / 0.9);

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c02" focus={focus}>
        {/* S13: Greece, Macedonia */}
        <RegionLabel c={c} lon={22.3} lat={38.6} o={s13 ? fr(A('Greece'), 0.3) : 0} hi="Greece" en="यूनान · GREEK CITY-STATES" size={58} />
        <RegionLabel c={c} lon={22.4} lat={40.9} o={s13 || s16 ? fr(A('Macedonia'), 0.3) * (s16 ? 1 - fr(D('सिकंदर', 2), 0.3) : 1) : 0} hi="Macedonia" en="मकदूनिया" size={54} col="#FFE3A0" />
        {/* S14: the empire, Egypt to the Indus */}
        <PlacePin c={c} lon={31.25} lat={29.85} o={s14 ? fr(B('Egypt'), 0.2) : 0} hi="Egypt" en="मिस्र" size={40} side="l" />
        <PlacePin c={c} lon={68.9} lat={27.2} o={s14 ? fr(B('सिंधु'), 0.2) : 0} hi="सिंधु नदी" en="INDUS" size={40} side="r" col={COL.river} />
        <RegionLabel c={c} lon={52.0} lat={33.6} o={s14 && v < B('Pakistan') - 0.4 ? fr(B('Persian'), 0.3) : 0} hi="Persian Empire" en="ACHAEMENID PERSIA · c. 500 BC" size={76} col="#FFD0D6" />
        <RegionLabel c={c} lon={69.3} lat={28.7} o={s14 ? fr(B('Pakistan') + 0.1, 0.3) : 0} hi="आज का Pakistan" en="TODAY'S BORDER" size={54} />
        {/* S15: satrapy seats, the road */}
        {s15 && v >= C('Satrap') && SEATS.map(([lon, lat, n], i) => (
          <PlacePin key={i} c={c} lon={lon} lat={lat} o={fr(C('Satrap') + 0.35 + i * 0.08, 0.2)} hi={n} en={n ? 'SATRAPY SEAT' : undefined} size={30} side={n === 'Sardis' ? 'l' : 'r'} />
        ))}
        {s15 && v >= C('घोड़े') - 0.1 && stations.map((f, i) => {
          const p = proj(c, ...alongR(ROYAL_ROAD, f));
          const lit = runK >= f;
          return <div key={i} style={{ position: 'absolute', left: p.x - 6, top: p.y - 6, width: 12, height: 12, borderRadius: 6, background: lit ? '#fff' : 'rgba(20,20,20,0.9)', border: `2px solid ${lit ? COL.gold : '#bbb'}`, boxShadow: lit ? `0 0 12px ${COL.gold}` : undefined }} />;
        })}
        {s15 && v >= C('घोड़े') && v < 186.44 && (() => {
          const p = proj(c, ...alongR(ROYAL_ROAD, runK));
          return <div style={{ position: 'absolute', left: p.x - 15, top: p.y - 15, width: 30, height: 30, borderRadius: 15, background: '#fff', boxShadow: `0 0 26px 8px ${COL.gold}` }} />;
        })()}
        <RegionLabel c={c} lon={36.6} lat={39.7} o={s15 ? fr(C('Royal'), 0.3) * (1 - fr(C('शाही'), 0.3)) : 0} hi="Royal Road" en="शाही राजमार्ग · SARDIS → SUSA" size={50} col="#FFE3A0" />
        {/* S16: the Aegean, Athens */}
        <PlacePin c={c} lon={28.04} lat={38.48} o={s16 && v < D('Athens') + 0.3 ? fr(D('Persia'), 0.2) : 0} hi="Persia" en="SARDIS" size={34} side="r" col={COL.persia} />
        <PlacePin c={c} lon={ATHENS[0]} lat={ATHENS[1]} o={s16 && v < D('Athens') + 0.4 ? fr(D('Greece'), 0.2) : 0} hi="Athens" en="एथेंस" size={40} side="l" />
        <PlacePin c={c} lon={22.53} lat={40.76} o={s16 ? fr(D('सिकंदर', 2) + 0.4, 0.3) : 0} hi="Pella" en="MACEDON'S CAPITAL" size={36} side="r" col={COL.gold} />
      </Board2>

      {/* ===== S13 ===== */}
      <KWords t={v} words={[['थोड़ा', A('थोड़ा')], ['पीछे', A('पीछे')]]} y={H * 0.42} size={150} hl={[1]} out={A('map') - 0.1} />
      <Scrubber v={yr13} o={s13 ? fr(A('थोड़ा'), 0.25) * (1 - fr(A('map') + 0.1, 0.3)) : 0} from={500} to={320} />
      {v >= A('ध्यान') && v < A('Greece') && <Tape t={v} at={A('ध्यान')} out={A('Greece') - 0.1} x={W / 2} y={H * 0.16} anchor="c" hi="Map ध्यान से देखिए" en="THE STAGE · c. 500 BC" size={56} />}
      {v >= A('छोटा') && s13 && <Tape t={v} at={A('छोटा')} out={B('right')} x={W * 0.7} y={H * 0.2} anchor="c" hi="छोटा · पहाड़ी" en="SMALL · HILLY" size={52} rot={2} />}
      {v >= A('आज') && s13 && <Tape t={v} at={A('आज')} out={B('right')} x={W * 0.7} y={H * 0.8} anchor="c" hi="आज: उत्तरी Greece" en="TODAY: NORTHERN GREECE" size={50} bg="rgba(240,240,236,0.95)" col="#111" rot={-2} />}

      {/* ===== S14 ===== */}
      <Slam t={v} at={B('सबसे')} out={B('अगर')} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['दुनिया की ', ['सबसे बड़ी', 'gold'], ' सल्तनत']} size={92} /></Slam>
      {v >= B('बड़ा') && s14 && <Slam t={v} at={B('बड़ा')} out={162.6} x={W * 0.3} y={H * 0.22} rot={-3}><Heavy parts={[['बड़ा हिस्सा', 'red'], ' अंदर']} size={80} /></Slam>}

      {/* ===== S15 ===== */}
      {s15 && <MapCard src={CUT('D01')} asp={ASPX('D01')} t={v} t0={C('शहंशाह') - 0.15} t1={C('Mughal') - 0.2} x={pPers.x - 60} bottom={pPers.y + 30} h={560} hi="शहंशाह" en="SHAHANSHAH · KING OF KINGS" bar={COL.persia} />}
      <KWords t={v} words={[['राजाओं', C('राजाओं')], ['का', C('का', 2)], ['राजा', C('राजा', 3)]]} x={W * 0.7} y={H * 0.42} size={120} hl={[2]} out={C('Mughal') - 0.2} />
      {/* the comparison: badshah → subahdar :: shahanshah → satrap */}
      {s15 && v >= C('बादशाह') - 0.05 && v < C('Satrap') + 0.9 && (() => {
        const out = C('Satrap') + 0.6;
        const arrow = (y: number, at: number) => {
          const k = easeOut(clamp01((v - at) / 0.3)) * (1 - clamp01((v - out) / 0.15));
          return <svg width={W} height={60} style={{ position: 'absolute', left: 0, top: y - 30 }}><line x1={W / 2 - 150} y1={30} x2={W / 2 - 150 + 280 * k} y2={30} stroke="#fff" strokeWidth={7} strokeLinecap="round" />{k > 0.9 && <polygon points={`${W / 2 + 158},30 ${W / 2 + 130},14 ${W / 2 + 130},46`} fill="#fff" />}</svg>;
        };
        const cap = (y: number, at: number, txt: string) => <div style={{ position: 'absolute', left: W / 2, top: y - 140, transform: 'translateX(-50%)', fontFamily: EN, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: 'rgba(255,255,255,0.8)', opacity: clamp01((v - at) / 0.2) * (1 - clamp01((v - out) / 0.15)) }}>{txt}</div>;
        return (<>
          {cap(H * 0.36, C('बादशाह'), 'MUGHAL INDIA')}
          <Tape t={v} at={C('बादशाह')} out={out} x={W / 2 - 380} y={H * 0.36} anchor="c" hi="बादशाह" en="EMPEROR" size={88} rot={-1.5} seed={4} />
          {arrow(H * 0.36, C('सूबेदार') - 0.25)}
          <Tape t={v} at={C('सूबेदार')} out={out} x={W / 2 + 380} y={H * 0.36} anchor="c" hi="सूबेदार" en="GOVERNOR OF A SUBAH" size={88} rot={1.5} seed={5} />
          {cap(H * 0.66, C('Persia', 2), 'PERSIA')}
          <Tape t={v} at={C('Persia', 2)} out={out} x={W / 2 - 380} y={H * 0.66} anchor="c" hi="शहंशाह" en="KING OF KINGS" size={88} rot={-1.5} bg={COL.persia} seed={6} />
          {arrow(H * 0.66, C('Satrap') - 0.25)}
          <Tape t={v} at={C('Satrap')} out={out} x={W / 2 + 380} y={H * 0.66} anchor="c" hi="Satrap" en="क्षत्रप · GOVERNOR OF A PROVINCE" size={88} rot={1.5} bg="#E8B43A" col="#111" seed={7} />
        </>);
      })()}
      {s15 && <MapCard src={CUT('01')} asp={ASPX('01')} t={v} t0={C('Satrap') + 0.55} t1={C('सत्ताईस') - 0.1} x={pSardis.x + 30} bottom={pSardis.y + 20} h={440} hi="Satrap" en="SATRAP · LYDIA (SARDIS)" bar={COL.persia} />}
      {/* 2,700 km */}
      {s15 && v >= C('सत्ताईस') - 0.05 && v < C('शाही') && (
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.16, transform: `translate(-50%, -50%) scale(${back(clamp01((v - C('सत्ताईस') + 0.05) / 0.25))})`, opacity: 1 - clamp01((v - C('शाही') + 0.2) / 0.2) }}>
          <Heavy parts={[[(Math.round(2700 * easeOut(clamp01((v - C('सत्ताईस')) / 0.9)) / 10) * 10).toString(), 'gold'], ' km']} size={120} />
        </div>
      )}
      {/* 3 months on foot vs about a week */}
      {s15 && <Inset v={v} t0={C('शाही')} t1={186.2} src="alexander/veo/V04.mp4" x={70} y={96} w={640} h={360} keep={0.78} dy={0.12} />}
      {s15 && v >= C('पैदल') - 0.05 && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp01((v - 186.15) / 0.25) }}>
          <div style={{ position: 'absolute', left: 70, top: 690, width: 800, height: 300, borderRadius: 22, background: 'rgba(10,12,15,0.62)', border: '1.5px solid rgba(255,255,255,0.12)', opacity: clamp01((v - C('पैदल') + 0.05) / 0.2) }} />
          <Bar v={v} at={C('पैदल')} y={790} hi="पैदल" val="~3 महीने" frac={0.78} col="#cfd3d8" dur={0.8} />
          <Bar v={v} at={C('हफ़्ते') - 0.1} y={920} hi="शाही हरकारे · घोड़े बदल-बदलकर" val="~1 हफ़्ता" frac={0.78 * 7 / 90} col={COL.gold} dur={0.3} />
        </div>
      )}

      {/* ===== S16 ===== */}
      {s16 && <Tape t={v} at={D('याद')} out={D('डेढ़') - 0.1} x={W / 2} y={H * 0.2} anchor="c" hi="ये बात याद रखिए" en="REMEMBER THIS" size={62} bg="rgba(240,240,236,0.95)" col="#111" />}
      <Scrubber v={yr16} o={s16 ? fr(D('डेढ़') - 0.1, 0.25) * (1 - fr(D('Athens') + 0.1, 0.2)) : 0} from={500} to={340} label={v > D('पहले') + 0.9 ? '· Athens' : undefined} />
      {s16 && <Slam t={v} at={D('डेढ़')} out={D('सेना')} x={W / 2} y={H * 0.24} rot={-2}><Heavy parts={['~150 साल ', ['पहले', 'gold']]} size={96} /></Slam>}
      {/* Athens burns: the picture stands up out of Athens on the board and folds back down */}
      {shotOn && (
        <Shot t={v} t0={D('Athens') + 0.3} t1={D('आगे')} enter="popup" exit="fold" ax={pAth.x} ay={pAth.y} fx="embers" fxAmt={1.2} push={0.08} truck={0.8}
          layers={[
            { src: SCN('02'), x: -40, y: -20, w: W + 80, depth: 10 },
            { src: CUT('03'), x: 860, y: H - 1150 * (1 / ASPX('03')) + 140, w: 1150, depth: 70, filter: 'brightness(0.9) contrast(1.05)' },
          ]}
          title={{ hi: 'Athens जल रहा है', en: '480 BC · PERSIA BURNS ATHENS', x: 90, y: 110, at: D('जला') - 0.1, size: 92 }}>
          <FireGlow t={v} o={0.8} />
        </Shot>
      )}
      <AiTag o={shotOn ? clamp01((v - D('Athens') - 0.6) / 0.2) * (1 - clamp01((v - D('आगे')) / 0.2)) : 0} text="ILLUSTRATION" />
      <KWords t={v} words={[['बदला', D('बदला')]]} x={W * 0.3} y={H * 0.2} size={150} hl={[0]} hlCol={COL.red} out={198.4} />
      <KWords t={v} words={[['→', D('बड़ा') + 0.05]]} x={W * 0.5} y={H * 0.2} size={110} out={198.4} />
      <KWords t={v} words={[['बहाना', D('बहाना')]]} x={W * 0.71} y={H * 0.2} size={150} hl={[0]} out={198.4} />
      {s16 && v >= D('सिकंदर', 2) && <Tape t={v} at={D('सिकंदर', 2)} out={198.4} x={W / 2} y={H * 0.34} anchor="c" hi="सिकंदर का सबसे बड़ा" en="ALEXANDER'S BIGGEST EXCUSE" size={50} />}

      <Kick t={v} hits={[A('map') + 0.3, A('Macedonia'), B('लाल'), B('Pakistan'), C('शहंशाह'), C('Satrap'), C('सत्ताईस'), C('हफ़्ते'), D('जला'), D('बदला'), D('बहाना')]} amt={0.3} />
    </AbsoluteFill>
  );
};
