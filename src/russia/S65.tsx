import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { ShipIcon } from './S28';

/** Scene 65 (22:04.40–22:24.55): "[February 1904] mein Japan bina chetaavni ke Port Arthur mein khade Russian bede par hamla kar
 * deta hai. Phir kile ki gheraabandi shuru hoti hai. December mein Japani bandargaah ke upar ki ek oonchi pahaadi par qabza kar
 * lete hain, aur wahaan se unki topon ke nishaane par seedhe Russian jahaaz the. January 1905 mein kila hathiyaar daal deta hai."
 * Down onto Port Arthur at night (the Liaodong and Port Arthur plates, Sentinel-2) → white torpedo boats run in from the
 * south-east, torpedo tracks, flashes on the Russian ships in the outer roads (night of 8–9 February 1904) → day: a white
 * siege line closes round the fortress → December: the hill north-west of the harbour (203 Metre Hill) taken, white →
 * the guns (Veo: artillery on a hill) → fire lines from the hill onto the ships in the harbour, flashes → January 1905:
 * a white flag over the fortress, "surrendered". */
export const S65_T0 = 1324.4, S65_T1 = 1344.55;
export const S65_DUR = S65_T1 - S65_T0;
const T = {
  mein: 1324.4, japan: 1324.84, bina: 1325.35, chetavni: 1325.69, port: 1326.45, khade: 1327.36, bede: 1328.04, hamla: 1328.51,
  phir: 1329.38, kile: 1329.95, ghera: 1330.55, dec: 1331.78, japani: 1332.84, bandar: 1333.42, oonchi: 1335.13, pahadi: 1335.55,
  qabza: 1336.11, aur: 1337.0, wahan: 1337.53, topon: 1338.75, nishane: 1339.2, seedhe: 1339.84, jahaz: 1340.75, jan: 1341.24,
  y1905: 1342.02, kila: 1343.16, hathiyar: 1343.47, daal: 1343.98,
};
const NEVER = 99999;
const CLIP0 = 1337.45, CLIP1 = 1339.75;
const JP = '#F4F5F6';
const FORT: [number, number] = [121.25, 38.815], HILL: [number, number] = [121.217, 38.833];
const ROADS: [number, number][] = [[121.272, 38.772], [121.285, 38.768], [121.298, 38.775], [121.279, 38.78], [121.292, 38.784]];
const HARBOUR: [number, number][] = [[121.226, 38.795], [121.236, 38.791], [121.246, 38.796], [121.232, 38.799]];
const TORP = [[[121.42, 38.70], [121.34, 38.74], [121.285, 38.768]], [[121.44, 38.72], [121.36, 38.755], [121.298, 38.775]], [[121.40, 38.69], [121.33, 38.735], [121.272, 38.772]]].map((p) => curve(p as [number, number][], 12));
const SIEGE = curve([[121.12, 38.81], [121.15, 38.86], [121.22, 38.895], [121.30, 38.885], [121.36, 38.84], [121.38, 38.80]], 40);
const SIEGE2 = curve([[121.15, 38.81], [121.17, 38.845], [121.22, 38.865], [121.29, 38.86], [121.33, 38.83], [121.35, 38.80]], 40);
const FIRE = HARBOUR.map((h, i) => curve([[HILL[0], HILL[1]], [(HILL[0] + h[0]) / 2, (HILL[1] + h[1]) / 2 + 0.012], h], 16));

// prettier-ignore
const KEYS: CK[] = [
  K(1324.4, 126.0, 38.6, 3600, 28),   // where scene 64 ended
  K(1326.2, 121.29, 38.785, 17, 34),   // Port Arthur, the outer roads, night
  K(1329.2, 121.285, 38.785, 15, 35),
  K(1331.2, 121.25, 38.84, 21, 32),  // the siege
  K(1333.0, 121.25, 38.835, 20, 32),
  K(1335.6, 121.225, 38.815, 9, 36), // the hill above the harbour
  K(1337.3, 121.222, 38.813, 8.5, 36),
  K(1340.2, 121.225, 38.81, 8, 37), // fire onto the harbour
  K(1342.0, 121.24, 38.812, 12, 34),  // the fortress gives up
  K(1344.55, 121.245, 38.812, 11, 34),
];

/** a flash: white core, orange fire, a smoke ring */
const Burst: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  const r = (20 + 90 * Math.pow(k, 0.5)) * s, o = 1 - k;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: o, mixBlendMode: 'screen',
      background: 'radial-gradient(circle, rgba(255,255,240,1) 0%, rgba(255,190,80,0.95) 22%, rgba(230,90,30,0.7) 45%, rgba(120,40,20,0.25) 70%, transparent 100%)' }} />
  );
};

export const S65: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S65_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const night = win(t, 0, T.phir + 0.4, 0.01, 0.8);
  const hillTaken = clamp01((t - T.qabza + 0.1) / 0.6);
  const surrender = clamp01((t - T.hathiyar + 0.1) / 0.5);

  const fills: FillSpec[] = [
    { rings: GEO.kwantung, col: COL.russia, o: (0.1 + 0.3 * clamp01((c.mpp - 30) / 300)) * (1 - 0.5 * surrender), line: c.mpp > 40 ? 1.2 : 0 },
    { rings: GEO.korea, col: JP, o: 0.28, line: c.mpp > 40 ? 1.2 : 0 },
    { rings: GEO.japan1905, col: JP, o: 0.4, line: c.mpp > 40 ? 1.2 : 0 },
  ];
  const lines: LineSpec[] = [
    ...TORP.map((r, i) => ({ ring: r, f: inOut(clamp01((t - T.khade - i * 0.15) / 1.0)), col: '#e9f4ff', w: 3, dash: '8 6', head: true, o: win(t, T.khade - 0.1, T.phir, 0.1, 0.5) })),
    { ring: SIEGE, f: inOut(clamp01((t - T.kile + 0.2) / 1.0)), col: JP, w: 6, dash: '14 8', o: win(t, T.kile - 0.2, T.dec, 0.2, 0.5) * clamp01((c.mpp - 11) / 3) },
    { ring: SIEGE2, f: inOut(clamp01((t - T.ghera) / 1.0)), col: JP, w: 8, dash: '14 8', glow: true, o: win(t, T.ghera - 0.1, T.jan, 0.2, 0.5) * clamp01((c.mpp - 11) / 3) },
    ...FIRE.map((r, i) => ({ ring: r, f: inOut(clamp01((t - T.nishane - i * 0.25) / 0.45)), col: '#ffb347', w: 4, head: true, glow: true, o: win(t, T.nishane - 0.1 + i * 0.25, T.jan, 0.05, 0.4) })),
  ];
  const fort = projLL(c, ...FORT), hill = projLL(c, ...HILL);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={night} />
      <Shade c={c} />

      {/* the night attack */}
      {ROADS.map((p, i) => { const q = projLL(c, ...p), sunk = clamp01((t - T.hamla - i * 0.12) / 0.5); return (
        <React.Fragment key={`r${i}`}>
          <ShipIcon x={q.x} y={q.y} col={COL.russia} o={win(t, T.port - 0.2, T.kile, 0.3, 0.4) * (1 - 0.4 * sunk * (i % 2))} s={0.9} />
          <Burst x={q.x} y={q.y - 20} k={(t - T.hamla - i * 0.12) / 0.9} s={0.7} />
        </React.Fragment>); })}
      {[0, 1, 2].map((i) => { const r = TORP[i], q = projLL(c, 121.42 + i * 0.01, 38.70 + i * 0.01); return <ShipIcon key={`j${i}`} x={q.x} y={q.y} col={JP} o={win(t, T.bina, T.phir, 0.3, 0.4)} s={0.7} />; })}
      {(() => { const o = win(t, T.chetavni - 0.1, T.phir, 0.25, 0.35), k = clamp01((t - T.chetavni + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', right: 90, top: 250, opacity: o, transform: `scale(${0.85 + 0.15 * back(k)})`, transformOrigin: '100% 0%', padding: '8px 24px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.86)', border: `3px solid ${JP}`, textAlign: 'right' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.1 }}>बिना चेतावनी</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: JP }}>NO WARNING · NIGHT OF 8–9 FEB 1904</div>
        </div>) : null; })()}
      <Words t={t} words={[['में', T.mein], ['जापान', T.japan], ['बिना', T.bina], ['चेतावनी', T.chetavni], ['के', 1326.24]]} y={70} size={120} hl={[1, 2, 3]} hlCol={JP} out={T.port - 0.06} en="JAPAN, WITHOUT WARNING..." enAt={T.chetavni} />
      <Words t={t} words={[['पोर्ट', T.port], ['आर्थर', 1326.78], ['में', 1327.2], ['खड़े', T.khade], ['रशियन', 1327.6], ['बेड़े', T.bede], ['पर', 1328.33], ['हमला', T.hamla], ['कर', 1328.87], ['देता', 1329.0], ['है', 1329.29]]} y={70} size={92} hl={[0, 1, 7]} hlCol={COL.russia} out={T.phir - 0.06} en="...ATTACKS THE RUSSIAN FLEET AT PORT ARTHUR" enAt={T.hamla} />

      {/* the siege */}
      <Pin c={c} lon={FORT[0]} lat={FORT[1]} o={win(t, T.kile - 0.1, NEVER, 0.3, 0.1)} hi="पोर्ट आर्थर का किला" en="PORT ARTHUR FORTRESS" size={t < T.dec ? 30 : 24} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.ghera - 0.1, T.dec, 0.25, 0.35), p = projLL(c, 121.25, 38.875), k = clamp01((t - T.ghera + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.88)', border: `2px solid ${JP}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.1 }}>घेराबंदी</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: JP }}>THE SIEGE · 1904</div>
        </div>) : null; })()}
      <Words t={t} words={[['फिर', T.phir], ['किले', T.kile], ['की', 1330.38], ['घेराबंदी', T.ghera], ['शुरू', 1331.15], ['होती', 1331.35], ['है', 1331.64]]} y={70} size={110} hl={[1, 3]} hlCol={JP} out={T.dec - 0.06} en="THEN THE SIEGE OF THE FORTRESS BEGINS" enAt={T.ghera} />

      {/* December: the hill */}
      {(() => { const o = win(t, T.oonchi - 0.2, NEVER, 0.3, 0.1); if (o <= 0) return null;
        const k = clamp01((t - T.oonchi + 0.2) / 0.4);
        return (
          <div style={{ position: 'absolute', left: hill.x, top: hill.y, opacity: o }}>
            <div style={{ position: 'absolute', left: -70 * k, top: -70 * k, width: 140 * k, height: 140 * k, borderRadius: '50%', border: `4px solid ${hillTaken > 0 ? JP : COL.gold}`, background: `rgba(244,245,246,${0.25 * hillTaken})` }} />
            {hillTaken > 0 && (
              <svg width={60} height={70} style={{ position: 'absolute', left: -4, top: -66 * back(hillTaken) }}>
                <line x1={4} y1={4} x2={4} y2={68} stroke="#ddd" strokeWidth={4} />
                <rect x={6} y={4} width={46} height={30} fill="#fff" stroke="#333" strokeWidth={1} />
                <circle cx={29} cy={19} r={9} fill="#D7263D" />
              </svg>
            )}
            <div style={{ position: 'absolute', left: 84, top: -34, whiteSpace: 'nowrap', padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.88)', border: `2px solid ${hillTaken > 0 ? JP : COL.gold}` }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff', lineHeight: 1.1 }}>203 मीटर पहाड़ी</div>
              <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: hillTaken > 0 ? JP : COL.gold }}>{hillTaken > 0 ? '203 METRE HILL · TAKEN 5 DEC 1904' : '203 METRE HILL'}</div>
            </div>
          </div>); })()}
      <Words t={t} words={[['दिसंबर', T.dec], ['में', 1332.6], ['जापानी', T.japani], ['बंदरगाह', T.bandar], ['के', 1334.15], ['ऊपर', 1334.33], ['की', 1334.67]]} y={70} size={110} hl={[0, 2]} hlCol={JP} out={1334.85} en="IN DECEMBER THE JAPANESE..." enAt={T.japani} />
      <Words t={t} words={[['एक', 1334.89], ['ऊँची', T.oonchi], ['पहाड़ी', T.pahadi], ['पर', 1335.91], ['क़ब्ज़ा', T.qabza], ['कर', 1336.51], ['लेते', 1336.65], ['हैं', 1336.89]]} y={70} size={110} hl={[1, 2, 4]} hlCol={JP} out={T.aur - 0.04} en="...TAKE A HIGH HILL ABOVE THE HARBOUR" enAt={T.qabza} />

      {/* the guns, the ships in the harbour */}
      {HARBOUR.map((p, i) => { const q = projLL(c, ...p), hit = T.nishane + i * 0.25 + 0.45; return (
        <React.Fragment key={`h${i}`}>
          <ShipIcon x={q.x} y={q.y} col={COL.russia} o={win(t, T.dec, NEVER, 0.4, 0.1) * (1 - 0.5 * clamp01((t - hit) / 0.6))} s={1.0} />
          <Burst x={q.x} y={q.y - 24} k={(t - hit) / 0.9} s={0.9} />
        </React.Fragment>); })}
      {(() => { const o = win(t, T.seedhe - 0.1, T.jan, 0.25, 0.35), p = projLL(c, 121.252, 38.806), k = clamp01((t - T.seedhe + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 60, top: p.y, transform: `translate(0, -50%) scale(${back(k)})`, opacity: o, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.russia}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>सीधे निशाने पर</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.russia }}>THE RUSSIAN SHIPS IN THE HARBOUR</div>
        </div>) : null; })()}
      <Clip T0={S65_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V20.mp4" from={0.5} rate={1} enter="dive" exit="dive" ax={hill.x} ay={hill.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
      <Words t={t} words={[['और', T.aur], ['वहाँ', T.wahan], ['से', 1337.85]]} y={70} size={120} out={CLIP0 + 0.1} en="AND FROM THERE..." enAt={T.wahan} />
      <Words t={t} words={[['उनकी', 1338.31], ['तोपों', T.topon], ['के', 1339.09], ['निशाने', T.nishane], ['पर', 1339.58]]} y={830} size={110} hl={[1, 3]} out={CLIP1 - 0.1} en="...IN THE SIGHTS OF THEIR GUNS" enAt={T.topon} />
      <Words t={t} words={[['सीधे', T.seedhe], ['रशियन', 1340.29], ['जहाज़', T.jahaz], ['थे', 1341.05]]} y={70} size={120} hl={[1, 2]} hlCol={COL.russia} out={T.jan - 0.06} en="WERE THE RUSSIAN SHIPS" enAt={T.jahaz} />

      {/* January 1905: surrender */}
      {surrender > 0 && (
        <svg width={90} height={110} style={{ position: 'absolute', left: fort.x - 6, top: fort.y - 100 * back(surrender), opacity: clamp01(surrender * 2) }}>
          <line x1={6} y1={4} x2={6} y2={108} stroke="#ddd" strokeWidth={5} />
          <path d={`M8 6 Q 30 ${2 + 6 * Math.sin(t * 7)} 50 8 T 86 8 L 86 50 Q 66 ${46 + 6 * Math.sin(t * 7 + 1)} 48 52 T 8 50 Z`} fill="#fff" stroke="#999" strokeWidth={1} />
        </svg>
      )}
      {(() => { const o = win(t, T.daal - 0.05, NEVER, 0.15, 0.1), k = clamp01((t - T.daal + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: fort.x + 300, top: fort.y + 150, transform: `translate(-50%, -50%) rotate(-7deg) scale(${1.4 - 0.4 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, color: COL.russia, background: 'rgba(8,10,14,0.6)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, lineHeight: 1.1, color: '#fff' }}>हथियार डाले</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4 }}>SURRENDERED · 2 JAN 1905</div>
        </div>) : null; })()}
      <Words t={t} words={[['जनवरी', T.jan], ['1905', T.y1905], ['में', 1342.76], ['किला', T.kila], ['हथियार', T.hathiyar], ['डाल', T.daal], ['देता', 1344.16], ['है', 1344.45]]} y={70} size={110} hl={[1, 4, 5]} hlCol={COL.russia} en="IN JANUARY 1905 THE FORTRESS SURRENDERS" enAt={T.hathiyar} />

      <YearTag v={t < T.y1905 ? 1904 : 1905} o={win(t, T.mein, NEVER, 0.01, 0.1) * (1 - win(t, CLIP0, CLIP1, 0.2, 0.2))} />
      <PrevEnd src="russia/fx/s64_end.jpg" t={t} t0={S65_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · positions illustrative · artillery: AI video`} />
    </AbsoluteFill>
  );
};
