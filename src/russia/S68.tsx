import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapCard, Pin, PrevEnd, Shade, Tok, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 68 (23:08.73–23:30.82): "[Russia] ko samjhauta karna pada. Japan ko mila Port Arthur aur Sakhalin dweep ka dakshini
 * aadha hissa. Wahi kabhi na jamne wala port, jiske liye Russia ne itna kuch daanv par lagaaya tha, haath se nikal gaya.
 * Usi saal patjhad mein poore desh mein aam hadtaal ho jaati hai. Railways ruk jaati hain, factories band, aur Zaar ko
 * jhukna padta hai. Nicholas desh mein..."
 * The treaty (the sealed document stands up on the board, Portsmouth, September 1905) → the Kwantung lease turns white
 * (Japan) → Sakhalin is cut at 50°N, the south half turns white → down to Port Arthur: the warm-water port, a Japanese
 * flag → out across Asia to European Russia, autumn 1905: the general strike: trains running on the main lines stop and
 * turn red, factory chimneys stop smoking, "band" → Nicholas II rises out of St Petersburg: the Tsar has to give way. */
export const S68_T0 = 1388.73, S68_T1 = 1410.82;
export const S68_DUR = S68_T1 - S68_T0;
const T = {
  russia: 1388.04, ko: 1388.73, samjhauta: 1388.89, pada: 1389.71, japan: 1389.95, mila: 1390.82, port: 1391.07,
  aur: 1391.91, sakhalin: 1392.31, dakshini: 1393.24, aadha: 1393.75, hissa: 1394.11, wahi: 1394.45, kabhi: 1395.15,
  jamne: 1395.55, portK: 1396.2, jiske: 1396.82, daanv: 1398.4, haath: 1399.48, nikal: 1400.14, usi: 1400.6,
  patjhad: 1401.58, poore: 1402.38, aam: 1403.44, hadtaal: 1403.64, railways: 1404.52, ruk: 1405.34, factory: 1406.2,
  band: 1406.74, zaar: 1407.72, jhukna: 1408.3, nicholas: 1409.38, desh: 1410.04,
};
const NEVER = 99999;
const JP = '#F4F5F6';
const PA: [number, number] = [121.25, 38.81], SPB: [number, number] = [30.32, 59.93];
const CUT50 = curve([[141.3, 50.0], [143.6, 50.0]], 4);

// main lines of 1905 (simplified) and the trains running on them until the strike
const RAILS: Ring[] = [
  [[30.32, 59.93], [33.0, 58.6], [35.9, 56.86], [37.62, 55.75]],
  [[37.62, 55.75], [32.05, 54.78], [27.56, 53.9], [23.68, 52.1], [21.0, 52.23]],
  [[37.62, 55.75], [37.6, 54.2], [36.19, 51.73], [36.23, 50.0], [39.7, 47.23]],
  [[37.62, 55.75], [41.4, 54.6], [45.0, 53.2], [50.1, 53.2], [55.96, 54.73], [61.4, 55.16]],
  [[30.73, 46.48], [30.52, 50.45], [36.19, 51.73]],
  [[30.32, 59.93], [28.0, 57.8], [24.1, 56.95]],
].map((p) => curve(p as [number, number][], 12));
const cumOf = (r: Ring) => { const d = [0]; for (let i = 1; i < r.length; i++) d.push(d[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return d; };
const RCUM = RAILS.map(cumOf);
const along = (r: Ring, d: number[], f: number): [number, number] => {
  const L = d[d.length - 1] * clamp01(f);
  let i = 1;
  while (i < d.length - 1 && d[i] < L) i++;
  const q = (L - d[i - 1]) / Math.max(1, d[i] - d[i - 1]);
  return [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * q, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * q];
};
const toLL = ([x, y]: [number, number]): [number, number] => [x / 111319.49, (Math.atan(Math.exp(y / 6378137)) * 2 - Math.PI / 2) * 180 / Math.PI];
// industrial towns where the factories stopped
const FACT: [number, number][] = [[30.32, 59.93], [37.62, 55.75], [40.97, 57.0], [19.46, 51.76], [21.0, 52.23], [24.1, 56.95], [36.23, 50.0], [35.0, 48.46], [49.87, 40.41], [37.6, 54.2]];

// prettier-ignore
const KEYS: CK[] = [
  K(1388.73, 133.5, 41.5, 2700, 26),   // where scene 67 ended
  K(1390.6, 123.5, 40.2, 1300, 30),    // the Kwantung lease turns white
  K(1391.9, 124.0, 40.4, 1250, 30),
  K(1393.5, 139.5, 48.5, 1300, 30),    // Sakhalin, cut at 50°N
  K(1394.6, 139.0, 48.0, 1400, 30),
  K(1395.9, 121.3, 38.93, 430, 33),    // the warm-water port, lost
  K(1400.0, 121.32, 38.95, 470, 33),
  K(1401.0, 85.0, 48.0, 9500, 14),     // across Asia
  K(1402.5, 39.0, 54.0, 3300, 22),     // autumn 1905: the general strike
  K(1406.9, 37.0, 54.6, 3000, 23),
  K(1408.6, 31.6, 61.2, 1500, 29),     // the Tsar in St Petersburg
  K(1410.82, 31.2, 61.0, 1300, 30),
];

export const Factory: React.FC<{ x: number; y: number; o: number; band: number; t: number; i: number }> = ({ x, y, o, band, t, i }) => o > 0.01 ? (
  <div style={{ position: 'absolute', left: x - 30, top: y - 58, width: 60, height: 60, opacity: o }}>
    {[0, 1, 2].map((j) => { const u = ((t * 0.7 + j / 3 + i * 0.13) % 1);
      return <div key={j} style={{ position: 'absolute', left: 38 + 10 * u, top: 6 - 34 * u, width: 10 + 16 * u, height: 10 + 16 * u, borderRadius: '50%', background: 'rgba(200,200,200,0.75)', opacity: (1 - u) * (1 - band), filter: 'blur(2px)' }} />; })}
    <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.85))' }}>
      <rect x={40} y={8} width={8} height={30} fill="#3a3f47" stroke="#fff" strokeWidth={1.6} />
      <path d="M4 56 V30 L16 22 V30 L28 22 V30 L40 22 V56 Z" fill="#3a3f47" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />
      <rect x={10} y={40} width={6} height={6} fill={band > 0.5 ? '#222' : COL.gold} />
      <rect x={24} y={40} width={6} height={6} fill={band > 0.5 ? '#222' : COL.gold} />
    </svg>
    {band > 0 && <div style={{ position: 'absolute', left: 30, top: 32, transform: `translate(-50%, -50%) rotate(-8deg) scale(${back(clamp01(band))})`, padding: '0 8px', borderRadius: 5, background: COL.russia, fontFamily: HI, fontWeight: 800, fontSize: 20, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 2px 6px rgba(0,0,0,0.6)' }}>बंद</div>}
  </div>
) : null;

export const S68: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S68_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const pa = projLL(c, ...PA), spb = projLL(c, ...SPB);
  const lost = clamp01((t - T.haath + 0.05) / 0.5);
  const stop = clamp01((t - T.ruk + 0.05) / 0.4);
  const strike = win(t, T.usi, NEVER, 0.4, 0.1);

  const fills: FillSpec[] = [
    { rings: GEO.russia1905, col: COL.russia, o: 0.14 * clamp01((c.mpp - 900) / 1200) + 0.08 * strike, line: c.mpp > 1000 ? 1 : 0 },
    { rings: GEO.japan1905, col: JP, o: 0.3, line: c.mpp > 1000 ? 1 : 0 },
    { rings: GEO.korea, col: JP, o: 0.18, line: 0 },
    { rings: GEO.kwantung, col: JP, o: 0.55 * win(t, T.mila - 0.1, NEVER, 0.2, 0.1), line: 1.4, wipe: { lon: 121.6, lat: 39.0, g: clamp01((t - T.mila + 0.1) / 0.8), R: 3.2e5 } },
    { rings: GEO.sakhalin_s, col: JP, o: 0.6 * win(t, T.sakhalin - 0.1, NEVER, 0.2, 0.1), line: 1.4, wipe: { lon: 142.7, lat: 47.0, g: clamp01((t - T.dakshini + 0.1) / 0.9), R: 5e5 } },
  ];
  const lines: LineSpec[] = [
    { ring: CUT50, f: inOut(clamp01((t - T.sakhalin) / 0.6)), col: '#ffffff', w: 4, dash: '10 7', o: win(t, T.sakhalin - 0.1, T.wahi + 0.6, 0.2, 0.4) },
    ...RAILS.map((r, i) => ({ ring: r, f: inOut(clamp01((t - T.patjhad - i * 0.12) / 1.0)), col: stop > 0.5 ? COL.russia : '#d9d9d9', w: 4, dash: '12 8', o: win(t, T.patjhad - 0.1, NEVER, 0.3, 0.1) })),
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the treaty */}
      <Tok src={IMG('75')} asp={ASP('75')} x={640} y={720} h={330} o={win(t, S68_T0, T.mila + 0.2, 0.01, 0.35)} pop={(t - S68_T0 + 0.35) / 0.45} i={3} />
      {(() => { const o = win(t, T.samjhauta - 0.1, T.mila + 0.2, 0.25, 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: 640, top: 760, transform: `translate(-50%, 0) scale(${back(clamp01((t - T.samjhauta + 0.1) / 0.3))})`, opacity: o, padding: '6px 22px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.gold}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff' }}>पोर्ट्समथ की संधि</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>TREATY OF PORTSMOUTH · 5 SEPTEMBER 1905</div>
        </div>) : null; })()}
      <AiTag o={win(t, S68_T0 + 0.2, T.mila, 0.2, 0.3)} text="IMAGE" />
      <Words t={t} words={[['रशिया', T.russia], ['को', T.ko], ['समझौता', T.samjhauta], ['करना', 1389.45], ['पड़ा', T.pada]]} y={70} size={120} hl={[0, 2]} hlCol={COL.russia} out={T.japan - 0.06} en="RUSSIA HAD TO MAKE PEACE" enAt={T.samjhauta} />

      {/* what Japan got */}
      <Pin c={c} lon={PA[0]} lat={PA[1]} o={win(t, T.port - 0.1, NEVER, 0.3, 0.1)} hi="पोर्ट आर्थर" en={lost > 0.5 ? 'PORT ARTHUR · NOW JAPAN\'S' : 'PORT ARTHUR'} size={c.mpp > 1000 ? 32 : 42} side="r" col={lost > 0.5 || t < T.wahi ? JP : COL.gold} />
      <Pin c={c} lon={142.75} lat={47.6} o={win(t, T.sakhalin - 0.05, T.wahi + 0.5, 0.3, 0.3)} hi="सखालिन" en="SAKHALIN" size={34} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.sakhalin + 0.3, T.wahi + 0.5, 0.25, 0.3), p = projLL(c, 143.7, 50.0); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x + 16, top: p.y, transform: 'translate(0, -50%)', opacity: o, padding: '3px 12px 2px', borderRadius: 8, background: 'rgba(8,10,14,0.85)', border: '2px solid rgba(255,255,255,0.4)', fontFamily: EN, fontWeight: 800, fontSize: 20, color: '#fff', letterSpacing: 2 }}>50°N</div>) : null; })()}
      {(() => { const o = win(t, T.aadha - 0.1, T.wahi + 0.5, 0.25, 0.3), p = projLL(c, 141.0, 47.2); return o > 0 ? (
        <div style={{ position: 'absolute', left: p.x - 20, top: p.y, transform: `translate(-100%, -50%) scale(${back(clamp01((t - T.aadha + 0.1) / 0.3))})`, transformOrigin: '100% 50%', opacity: o, padding: '5px 16px 3px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `2px solid ${JP}`, textAlign: 'right', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff' }}>दक्षिणी आधा · जापान</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>SOUTH HALF TO JAPAN (KARAFUTO)</div>
        </div>) : null; })()}
      <Words t={t} words={[['जापान', T.japan], ['को', 1390.67], ['मिला', T.mila], ['पोर्ट', T.port], ['आर्थर', 1391.42]]} y={70} size={120} hl={[0, 3, 4]} hlCol="#cfe2ff" out={T.aur - 0.06} en="JAPAN GOT PORT ARTHUR..." enAt={T.port} />
      <Words t={t} words={[['और', T.aur], ['सखालिन', T.sakhalin], ['द्वीप', 1392.78], ['का', 1393.05], ['दक्षिणी', T.dakshini], ['आधा', T.aadha], ['हिस्सा', T.hissa]]} y={70} size={110} hl={[1, 4, 5]} hlCol="#cfe2ff" out={T.wahi - 0.06} en="...AND THE SOUTHERN HALF OF SAKHALIN ISLAND" enAt={T.dakshini} />

      {/* the warm-water port, lost */}
      {(() => { const o = win(t, T.kabhi - 0.1, T.usi + 0.2, 0.3, 0.4), k = clamp01((t - T.kabhi + 0.1) / 0.5), r = 150 * back(k); return o > 0 ? (
        <>
          <div style={{ position: 'absolute', left: pa.x - r, top: pa.y - r * 0.8, width: 2 * r, height: 1.6 * r, borderRadius: '50%', border: `4px dashed ${COL.gold}`, opacity: o * (1 - 0.6 * lost) }} />
          <div style={{ position: 'absolute', left: pa.x, top: pa.y - r * 0.8 - 20, transform: 'translate(-50%, -100%)', opacity: o, padding: '5px 16px 3px', borderRadius: 10, background: 'rgba(8,10,14,0.86)', border: `2px solid ${COL.gold}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>कभी न जमने वाला पोर्ट</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: COL.gold }}>THE PORT THAT NEVER FROZE</div>
          </div>
        </>) : null; })()}
      {(() => { const o = win(t, T.haath - 0.05, T.usi + 0.2, 0.15, 0.4), k = clamp01((t - T.haath + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: pa.x + 250, top: pa.y + 150, transform: `translate(-50%, -50%) rotate(-6deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 22px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(8,10,14,0.65)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: '#fff' }}>हाथ से गया</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.russia }}>LOST · 1905</div>
        </div>) : null; })()}
      {lost > 0 && (() => { const k = back(lost); return (
        <svg width={70} height={70} viewBox="0 0 70 70" style={{ position: 'absolute', left: pa.x - 6, top: pa.y - 70 * k, opacity: win(t, T.haath, T.usi + 0.2, 0.1, 0.4), overflow: 'visible' }}>
          <line x1={6} y1={70} x2={6} y2={4} stroke="#fff" strokeWidth={3} />
          <rect x={7} y={5} width={46} height={30} fill="#F4F5F6" stroke="#222" strokeWidth={1} />
          <circle cx={30} cy={20} r={8} fill="#D7263D" />
        </svg>); })()}
      <Words t={t} words={[['वही', T.wahi], ['कभी', T.kabhi], ['न जमने', T.jamne], ['वाला', 1395.95], ['पोर्ट', T.portK]]} y={70} size={120} hl={[1, 2]} hlCol={COL.gold} out={T.jiske - 0.06} en="THE PORT THAT NEVER FROZE..." enAt={T.jamne} />
      <Words t={t} words={[['जिसके', T.jiske], ['लिए', 1397.11], ['रशिया', 1397.25], ['ने', 1397.64], ['इतना', 1397.84], ['कुछ', 1398.2], ['दाँव', T.daanv], ['पर', 1398.6], ['लगाया', 1398.8], ['था', 1399.16]]} y={70} size={96} hl={[6, 7, 8]} hlCol={COL.gold} out={T.haath - 0.06} en="...THE ONE RUSSIA HAD STAKED SO MUCH ON..." enAt={T.daanv} />
      <Words t={t} words={[['हाथ', T.haath], ['से', 1399.96], ['निकल', T.nikal], ['गया', 1400.34]]} y={70} size={130} hl={[0, 2, 3]} hlCol={COL.russia} out={T.usi - 0.06} en="...SLIPPED AWAY" enAt={T.nikal} />

      {/* autumn 1905: the general strike */}
      {RAILS.map((r, i) => { const run = clamp01((t - T.patjhad - i * 0.12) / 1.0); if (run <= 0) return null;
        const u = Math.min((t - T.patjhad) * 0.28 + i * 0.17, (T.ruk - T.patjhad) * 0.28 + i * 0.17) % 1, q = projLL(c, ...toLL(along(r, RCUM[i], u * run)));
        return <div key={i} style={{ position: 'absolute', left: q.x - 11, top: q.y - 11, width: 22, height: 22, borderRadius: 6, background: stop > 0.5 ? COL.russia : '#fff', border: '3px solid #111', boxShadow: stop > 0.5 ? `0 0 14px ${COL.russia}` : '0 0 10px rgba(255,255,255,0.7)', transform: `scale(${1 + 0.4 * Math.sin(stop * Math.PI)})` }} />; })}
      {FACT.map((p, i) => { const q = projLL(c, ...p), at = T.poore + 0.1 + i * 0.08; return <Factory key={i} x={q.x} y={q.y} o={win(t, at, T.nicholas + 0.4, 0.3, 0.4)} band={clamp01((t - T.band - i * 0.05) / 0.3)} t={t} i={i} />; })}
      {(() => { const o = win(t, T.hadtaal - 0.05, T.zaar, 0.15, 0.4), k = clamp01((t - T.hadtaal + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1420, top: 820, transform: `translate(-50%, -50%) rotate(-5deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 24px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(8,10,14,0.7)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 58, lineHeight: 1.1, color: '#fff' }}>आम हड़ताल</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.russia }}>GENERAL STRIKE · OCTOBER 1905</div>
        </div>) : null; })()}
      <Words t={t} words={[['उसी', T.usi], ['साल', 1401.26], ['पतझड़', T.patjhad], ['में', 1402.06], ['पूरे', T.poore], ['देश', 1402.7], ['में', 1403.08], ['आम', T.aam], ['हड़ताल', T.hadtaal], ['हो', 1404.0], ['जाती', 1404.1], ['है', 1404.38]]} y={70} size={92} hl={[2, 7, 8]} hlCol={COL.russia} out={T.railways - 0.06} en="THAT AUTUMN, A GENERAL STRIKE ACROSS THE COUNTRY" enAt={T.hadtaal} />
      <Words t={t} words={[['रेलवेज़', T.railways], ['रुक', T.ruk], ['जाती', 1405.48], ['हैं', 1405.78], ['फ़ैक्टरीज़', T.factory], ['बंद', T.band]]} y={70} size={110} hl={[1, 5]} hlCol={COL.russia} out={1407.08} en="RAILWAYS STOP, FACTORIES SHUT" enAt={T.ruk} />

      {/* the Tsar has to give way */}
      <MapCard src={IMG('03')} asp={ASP('03')} t={t} t0={T.zaar - 0.15} x={spb.x + 30} bottom={spb.y + 30} h={400} hi="निकोलस द्वितीय" en="NICHOLAS II · OCTOBER 1905" />
      <Words t={t} words={[['और', 1407.14], ['ज़ार', T.zaar], ['को', 1408.06], ['झुकना', T.jhukna], ['पड़ता', 1408.9], ['है', 1409.22]]} y={70} size={120} hl={[1, 3]} hlCol={COL.gold} out={T.nicholas - 0.06} en="AND THE TSAR HAS TO GIVE WAY" enAt={T.jhukna} />
      <Words t={t} words={[['निकोलस', T.nicholas], ['देश', T.desh], ['में', 1410.32]]} y={70} size={120} hl={[0]} hlCol={COL.gold} />

      <YearTag v={1905} o={win(t, S68_T0, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s67_end.jpg" t={t} t0={S68_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1905); India's boundary as per the Government of India · rail lines and towns simplified · treaty, Nicholas II: AI illustration`} />
    </AbsoluteFill>
  );
};
