import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 63 (21:07.58–21:36.42): "Itne bade desh ko ek dhaage mein pirone ke liye 1891 mein ek sapna shuru hota hai:
 * Trans-Siberian Railway. Poore Siberia ke paar, Moscow se Pacific tak. Par ek puraani musibat phir lauti: Vladivostok ka
 * bandargaah bhi sardiyon mein jam jaata tha, bilkul Arkhangelsk ki tarah. Russia ko Pacific par ek aisa port chahiye tha jo
 * kabhi na jame. Aur 1898 mein wo use mil bhi gaya. Russia China se Port Arthur lease [par le leta hai]."
 * The whole empire, a gold thread pulled across it → "1891" → dive into the steam train on a snowy bridge (Veo) → back out:
 * the track draws Moscow → Vladivostok (9,289 km, today's route) → down onto Vladivostok: the bay ices over, snow falls →
 * "like Arkhangelsk": two frozen ports → out over the Yellow Sea, a "?" looks for a port that never freezes → 1898: Port
 * Arthur, the Kwantung lease fills red, a lease stamp. */
export const S63_T0 = 1267.58, S63_T1 = 1296.42;
export const S63_DUR = S63_T1 - S63_T0;
const T = {
  itne: 1267.58, dhaage: 1269.55, pirone: 1270.0, y1891: 1270.78, sapna: 1272.69, trans: 1273.9, railway: 1275.18, poore: 1275.6,
  siberia: 1276.35, moscow: 1277.64, pacific: 1278.29, par: 1279.4, musibat: 1280.07, lauti: 1280.84, vladi: 1281.48,
  bandar: 1282.44, sardi: 1283.16, jam: 1283.87, bilkul: 1284.9, arkh: 1285.36, russia: 1286.86, pacific2: 1287.45, port: 1288.89,
  kabhi: 1290.02, na: 1290.4, jame: 1290.55, aur: 1290.76, y1898: 1291.22, mil: 1292.94, russia2: 1293.75, china: 1294.4,
  portarthur: 1295.22, lease: 1296.09,
};
const NEVER = 99999;
const CLIP0 = 1273.75, CLIP1 = 1276.95;
const VLAD: [number, number] = [131.89, 43.12], PA: [number, number] = [121.25, 38.81];
const STOPS: [number, number][] = [[37.62, 55.75], [50.1, 53.2], [56.0, 54.7], [61.4, 55.2], [73.4, 55.0], [82.9, 55.0], [92.9, 56.0], [104.3, 52.3],
  [107.6, 51.8], [113.5, 52.0], [123.9, 54.0], [129.5, 50.3], [135.1, 48.5], [133.5, 45.5], [131.89, 43.12]];
const RAIL = curve(STOPS, 14);
const THREAD = curve([[30.3, 59.9], [60.0, 61.0], [95.0, 61.0], [125.0, 56.0], [131.89, 43.12]], 40);

// prettier-ignore
const KEYS: CK[] = [
  K(1267.58, 43.0, 51.0, 6100, 22),   // where scene 62 ended
  K(1269.2, 92.0, 55.0, 14500, 16),   // the whole empire
  K(1273.6, 94.0, 55.0, 13800, 16),
  K(1277.0, 86.0, 53.0, 13000, 18),   // the track draws east
  K(1279.3, 98.0, 52.0, 12500, 18),
  K(1281.2, 131.9, 43.6, 1500, 30),   // Vladivostok
  K(1284.8, 131.9, 43.3, 1300, 31),
  K(1287.2, 126.5, 40.5, 4300, 26),   // out over the Yellow Sea
  K(1290.8, 124.5, 39.8, 3900, 27),
  K(1292.3, 121.5, 39.0, 1100, 31),   // Port Arthur
  K(1296.42, 121.4, 38.95, 950, 32),
];

const Flake: React.FC<{ s: number; col?: string }> = ({ s, col = '#cfeaff' }) => (
  <svg width={s} height={s} viewBox="-12 -12 24 24" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    {[0, 60, 120].map((r) => <g key={r} transform={`rotate(${r})`} stroke={col} strokeWidth={1.8} strokeLinecap="round"><line x1={0} y1={-10} x2={0} y2={10} /><line x1={-3} y1={-7} x2={0} y2={-4} /><line x1={3} y1={-7} x2={0} y2={-4} /><line x1={-3} y1={7} x2={0} y2={4} /><line x1={3} y1={7} x2={0} y2={4} /></g>)}
  </svg>
);

export const S63: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S63_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const lease = clamp01((t - T.china) / 0.9);

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8 },
    { rings: GEO.kwantung, col: COL.russia, o: 0.55, line: 1.6, wipe: { lon: PA[0], lat: PA[1], g: lease, R: 2.6e5 } },
    { rings: GEO.india, col: COL.india, o: 0.45, line: 0.9 },
  ];
  const railF = inOut(clamp01((t - T.poore + 0.1) / 3.0));
  const lines: LineSpec[] = [
    { ring: THREAD, f: inOut(clamp01((t - T.dhaage + 0.2) / 1.1)), col: COL.gold, w: 4, glow: true, o: win(t, T.dhaage - 0.2, CLIP0, 0.2, 0.4) },
    { ring: RAIL, f: railF, col: '#1a1410', w: 12, o: win(t, T.poore - 0.1, T.par + 1.2, 0.2, 0.5) },
    { ring: RAIL, f: railF, col: '#f2efe8', w: 7, dash: '3 7', head: true, glow: true, o: win(t, T.poore - 0.1, T.par + 1.2, 0.2, 0.5) },
  ];
  const vl = projLL(c, ...VLAD), pa = projLL(c, ...PA), sib = projLL(c, 92.9, 56.0), ys = projLL(c, 123.0, 37.2);
  const ice = clamp01((t - T.jam + 0.2) / 0.9) * win(t, T.jam - 0.2, T.russia + 0.3, 0.01, 0.6);
  const snow = win(t, T.sardi - 0.3, T.russia + 0.3, 0.4, 0.6);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the thread, 1891 */}
      <Words t={t} words={[['इतने', T.itne], ['बड़े', 1268.31], ['देश', 1268.6], ['को', 1268.89], ['एक', 1269.16], ['धागे', T.dhaage], ['में', 1269.89], ['पिरोने', T.pirone], ['के', 1270.36], ['लिए', 1270.51]]} y={70} size={96} hl={[5, 7]} out={T.y1891 - 0.06} en="TO STITCH SUCH A VAST COUNTRY TOGETHER" enAt={T.pirone} />
      <Words t={t} words={[['1891', T.y1891], ['में', 1271.9], ['एक', 1272.49], ['सपना', T.sapna], ['शुरू', 1273.1], ['होता', 1273.34], ['है', 1273.6]]} y={70} size={120} hl={[0, 3]} out={CLIP0 + 0.1} en="IN 1891 A DREAM BEGINS" enAt={T.sapna} />
      <Clip T0={S63_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V19.mp4" from={0.4} rate={1} enter="dive" exit="dive" ax={sib.x} ay={sib.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
      <Words t={t} words={[['ट्रांस', T.trans], ['साइबेरियन', 1274.53], ['रेलवे', T.railway]]} y={830} size={110} hl={[0, 1, 2]} out={CLIP1 - 0.15} en="THE TRANS-SIBERIAN RAILWAY" enAt={T.railway} />

      {/* Moscow to the Pacific */}
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, T.moscow - 0.3, T.par + 1.0, 0.3, 0.4)} hi="मॉस्को" en="MOSCOW" size={26} side="l" col={COL.gold} />
      <Pin c={c} lon={VLAD[0]} lat={VLAD[1]} o={win(t, T.pacific - 0.2, NEVER, 0.3, 0.1) * (1 - win(t, T.russia + 0.2, NEVER, 0.6, 0.1))} hi="व्लादिवोस्तोक" en="VLADIVOSTOK" size={t < T.par + 1 ? 26 : 34} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.pacific, T.par + 1.0, 0.3, 0.4), p = projLL(c, 92.0, 49.5), k = clamp01((t - T.pacific) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '6px 22px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.gold}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 48, color: '#fff', lineHeight: 1 }}>9,289 km</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>MOSCOW → VLADIVOSTOK · TODAY'S ROUTE</div>
        </div>) : null; })()}
      <Words t={t} words={[['पूरे', T.poore], ['साइबेरिया', T.siberia], ['के', 1276.91], ['पार', 1277.04]]} y={70} size={120} hl={[1]} out={T.moscow - 0.06} en="ACROSS ALL OF SIBERIA" enAt={T.siberia} />
      <Words t={t} words={[['मॉस्को', T.moscow], ['से', 1278.0], ['पैसिफ़िक', T.pacific], ['तक', 1278.84]]} y={70} size={120} hl={[0, 2]} out={T.par - 0.06} en="FROM MOSCOW TO THE PACIFIC" enAt={T.pacific} />

      {/* the old problem: the port freezes */}
      {ice > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ice, mixBlendMode: 'screen' }}>
          <defs>
            <radialGradient id="ice63" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#e8f6ff" stopOpacity={0.75} /><stop offset="60%" stopColor="#bfe2ff" stopOpacity={0.45} /><stop offset="100%" stopColor="#bfe2ff" stopOpacity={0} /></radialGradient>
          </defs>
          <ellipse cx={vl.x + 40} cy={vl.y + 140} rx={760 * ice} ry={330 * ice} fill="url(#ice63)" />
          {[[-260, 40, -90, 120], [-90, 120, 60, 90], [60, 90, 230, 170], [-90, 120, -140, 230], [60, 90, 120, 240], [230, 170, 380, 150]].map(([a, b, x, y], i) => (
            <line key={i} x1={vl.x + 40 + a * ice} y1={vl.y + 140 + b * ice * 0.5} x2={vl.x + 40 + x * ice} y2={vl.y + 140 + y * ice * 0.5} stroke="#ffffff" strokeOpacity={0.55} strokeWidth={2} />
          ))}
        </svg>
      )}
      {snow > 0 && (
        <AbsoluteFill style={{ opacity: snow, pointerEvents: 'none' }}>
          {Array.from({ length: 90 }, (_, i) => {
            const sx = (i * 397) % 1920, sp = 60 + (i * 53) % 90, sz = 3 + (i % 4) * 1.5;
            const y = ((i * 131) % 1080 + (t - T.sardi) * sp) % 1120 - 20, x = sx + Math.sin(t * 1.3 + i) * 18;
            return <div key={i} style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#fff', opacity: 0.75 }} />;
          })}
        </AbsoluteFill>
      )}
      {(() => { const o = win(t, T.jam - 0.05, T.bilkul, 0.15, 0.3), k = clamp01((t - T.jam + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: vl.x + 40, top: vl.y + 250, transform: `translate(-50%, -50%) rotate(-7deg) scale(${1.4 - 0.4 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: '6px solid #9fd6ff', borderRadius: 10, color: '#9fd6ff', background: 'rgba(8,10,14,0.6)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: '#fff' }}><Flake s={44} /> जम जाता था</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4 }}>FROZE IN WINTER</div>
        </div>) : null; })()}
      <Words t={t} words={[['पर', T.par], ['एक', 1279.55], ['पुरानी', 1279.73], ['मुसीबत', T.musibat], ['फिर', 1280.49], ['लौटी', T.lauti]]} y={70} size={120} hl={[3]} hlCol={COL.russia} out={T.vladi - 0.06} en="BUT AN OLD PROBLEM RETURNED" enAt={T.musibat} />
      <Words t={t} words={[['व्लादिवोस्तोक', T.vladi], ['का', 1282.33], ['बंदरगाह', T.bandar], ['भी', 1282.75]]} y={70} size={120} hl={[0]} out={T.sardi - 0.06} en="VLADIVOSTOK'S HARBOUR TOO..." enAt={T.bandar} />
      <Words t={t} words={[['सर्दियों', T.sardi], ['में', 1283.67], ['जम', T.jam], ['जाता', 1284.07], ['था', 1284.36]]} y={70} size={120} hl={[0, 2]} hlCol="#9fd6ff" out={T.bilkul - 0.06} en="...FROZE IN WINTER" enAt={T.jam} />

      {/* like Arkhangelsk: two frozen ports */}
      {(() => { const o = win(t, T.bilkul - 0.1, T.russia + 0.1, 0.25, 0.35);
        const port = (hi: string, en: string, k: number) => (
          <div style={{ opacity: k, transform: `scale(${back(k)})`, padding: '12px 26px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: '3px solid #9fd6ff', textAlign: 'center', minWidth: 330 }}>
            <Flake s={56} />
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 42, color: '#fff', lineHeight: 1.15 }}>{hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#9fd6ff' }}>{en}</div>
          </div>);
        return o > 0 ? (
          <div style={{ position: 'absolute', left: 960, top: 690, transform: 'translateX(-50%)', opacity: o, display: 'flex', alignItems: 'center', gap: 30 }}>
            {port('आर्कहैंगेल्स्क', 'ARKHANGELSK · WHITE SEA', clamp01((t - T.arkh + 0.1) / 0.35))}
            <div style={{ fontFamily: NUM, fontSize: 80, color: '#9fd6ff', opacity: clamp01((t - T.arkh) / 0.3) }}>=</div>
            {port('व्लादिवोस्तोक', 'VLADIVOSTOK · PACIFIC', clamp01((t - T.bilkul + 0.1) / 0.35))}
          </div>) : null; })()}
      <Words t={t} words={[['बिल्कुल', T.bilkul], ['आर्कहैंगेल्स्क', T.arkh], ['की', 1286.04], ['तरह', 1286.24]]} y={70} size={120} hl={[1]} hlCol="#9fd6ff" out={T.russia - 0.06} en="JUST LIKE ARKHANGELSK" enAt={T.arkh} />

      {/* a port that never freezes */}
      <MapLabel c={c} lon={123.4} lat={36.0} hi="येलो सी" en="YELLOW SEA" size={34} col="#fff" o={win(t, T.port, NEVER, 0.4, 0.1) * (1 - clamp01((t - T.y1898 - 0.6) / 0.5))} />
      <MapLabel c={c} lon={127.8} lat={37.6} hi="कोरिया" en="KOREA" size={30} col="#fff" o={win(t, T.port, T.y1898 + 0.6, 0.4, 0.4)} />
      {(() => { const o = win(t, T.kabhi - 0.1, T.y1898 + 0.1, 0.25, 0.3), k = clamp01((t - T.kabhi + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: ys.x, top: ys.y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, textAlign: 'center' }}>
          <div style={{ width: 120, height: 120, borderRadius: '50%', border: `5px dashed ${COL.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${t * 40}deg)` }}>
            <div style={{ fontFamily: NUM, fontSize: 80, color: COL.gold, transform: `rotate(${-t * 40}deg)` }}>?</div>
          </div>
          <div style={{ marginTop: 10, padding: '4px 16px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.gold}`, whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>कभी न जमे</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.gold }}>ICE-FREE ALL YEAR</div>
          </div>
        </div>) : null; })()}
      <Words t={t} words={[['रशिया', T.russia], ['को', 1287.24], ['पैसिफ़िक', T.pacific2], ['पर', 1288.02], ['एक', 1288.25], ['ऐसा', 1288.51], ['पोर्ट', T.port], ['चाहिए', 1289.11], ['था', 1289.49]]} y={70} size={100} hl={[2, 6]} out={T.kabhi - 0.1} en="RUSSIA NEEDED A PORT ON THE PACIFIC..." enAt={T.port} />
      <Words t={t} words={[['जो', 1289.7], ['कभी', T.kabhi], ['न', T.na], ['जमे', T.jame]]} y={70} size={130} hl={[1, 2, 3]} out={T.aur - 0.04} en="...THAT NEVER FREEZES" enAt={T.kabhi} />

      {/* 1898: Port Arthur */}
      <Pin c={c} lon={PA[0]} lat={PA[1]} o={win(t, T.y1898 + 0.4, NEVER, 0.3, 0.1)} hi="पोर्ट आर्थर" en="PORT ARTHUR · LÜSHUN" size={t < T.russia2 ? 30 : 38} side="l" col={COL.gold} />
      {(() => { const o = win(t, T.lease - 0.05, NEVER, 0.15, 0.1), k = clamp01((t - T.lease + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: pa.x + 330, top: pa.y - 230, transform: `translate(-50%, -50%) rotate(-6deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, color: COL.russia, background: 'rgba(8,10,14,0.6)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: '#fff' }}>लीज़ · पट्टा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4 }}>LEASED FROM CHINA · 1898</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur], ['1898', T.y1898], ['में', 1291.92], ['वो', 1292.58], ['उसे', 1292.8], ['मिल', T.mil], ['भी', 1293.2], ['गया', 1293.36]]} y={70} size={110} hl={[1, 5, 7]} out={T.russia2 - 0.06} en="AND IN 1898 IT GOT ONE" enAt={T.mil} />
      <Words t={t} words={[['रशिया', T.russia2], ['चाइना', T.china], ['से', 1294.98], ['पोर्ट', T.portarthur], ['आर्थर', 1295.6], ['लीज़', T.lease]]} y={70} size={110} hl={[3, 4, 5]} hlCol={COL.russia} en="RUSSIA LEASES PORT ARTHUR FROM CHINA" enAt={T.portarthur} />

      <YearTag v={t < T.y1891 ? 1897 : t < T.y1898 ? 1891 : 1898} o={win(t, T.itne, NEVER, 0.01, 0.1) * (1 - win(t, CLIP0, CLIP1, 0.2, 0.2))} />
      <PrevEnd src="russia/fx/s62_end.jpg" t={t} t0={S63_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1914); India's boundary as per the Government of India · rail route as today · train: AI video`} />
    </AbsoluteFill>
  );
};
