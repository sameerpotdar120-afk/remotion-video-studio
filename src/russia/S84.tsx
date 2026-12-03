import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Tok, Words, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 84 (28:19.64–28:37.00): "Teesri wajah: itna bada desh apne andar theek se juda hi nahin tha. Anaaj shehron tak nahin
 * pahuncha, doston ke hathiyaar band Straits se nahin guzar sake, aur ek bade yuddh mein yahi kamzori sabse badi ban gayi.
 * Inmein se asli wajah kaun-si thi, is par historians aaj bhi bahas karte hain."
 * "Reason 3: not joined up" → the whole empire with its thin railway lines (Moscow to Vladivostok ≈ 9,300 km) → grain from
 * the farm belt stops short of the cities → the Allies' arms stopped at the closed Straits → three red marks pull together
 * into one stamp: the biggest weakness → the three reasons on cards, a question mark: historians still argue. */
export const S84_T0 = 1699.64, S84_T1 = 1717.0;
export const S84_DUR = S84_T1 - S84_T0;
const T = {
  teesri: 1699.64, wajah: 1700.13, itna: 1700.35, bada: 1701.13, desh: 1701.53, andar: 1702.25, theek: 1702.55, juda: 1702.96,
  nahin: 1703.4, anaaj: 1704.16, shehar: 1704.45, pahuncha: 1705.33, dost: 1705.62, hathiyaar: 1706.51, band: 1706.95,
  straits: 1707.4, guzar: 1708.2, aur: 1708.71, yuddh: 1709.56, yahi: 1710.29, kamzori: 1710.58, sabse: 1711.07, badi: 1711.67,
  inmein: 1712.76, asli: 1713.2, kaunsi: 1713.82, historians: 1714.98, aaj: 1715.6, bahas: 1716.06,
};
const NEVER = 99999;
const MOSCOW: [number, number] = [37.62, 55.75], PETRO: [number, number] = [30.33, 59.935], VLAD: [number, number] = [131.89, 43.12];
const TRANSSIB = curve([MOSCOW, [50.1, 53.2], [61.4, 55.16], [73.37, 54.98], [82.9, 55.0], [92.87, 56.0], [104.3, 52.3], [113.5, 52.03], [127.5, 50.3], [135.07, 48.48], VLAD], 40);
const RAILS = [
  curve([MOSCOW, [33.5, 58.3], PETRO], 10),
  curve([MOSCOW, [36.2, 51.7], [30.52, 50.45], [30.73, 46.48]], 12),
  curve([MOSCOW, [39.7, 47.24], [44.0, 43.0], [49.87, 40.41]], 12),
  curve([[50.1, 53.2], [56.0, 51.8], [62.0, 47.0], [69.2, 41.3]], 12),
];
const FARMS: [number, number][] = [[33.0, 49.0], [36.5, 50.0], [40.0, 51.3], [45.5, 52.5], [48.5, 51.5]];
const GRAIN = FARMS.map((p, i) => curve([p, [(p[0] + 37.62) / 2 + 1.5, (p[1] + 55.75) / 2 + 0.8], i % 2 ? MOSCOW : PETRO], 10));
const SUPPLY = curve([[16.0, 35.5], [23.0, 36.2], [26.2, 40.0], [28.0, 40.7], [29.0, 41.15], [31.0, 44.0], [30.73, 46.48]], 20);
const DARDANELLES: [number, number] = [26.4, 40.15];

// prettier-ignore
const KEYS: CK[] = [
  K(1699.64, 32.0, 54.0, 3700, 26),    // where scene 83 ended
  K(1701.4, 78.0, 52.0, 10200, 21),    // the whole empire, its thin rails
  K(1703.7, 80.0, 52.0, 10000, 21),
  K(1704.4, 39.0, 53.0, 3900, 26),     // the grain belt
  K(1705.5, 37.0, 51.0, 4200, 26),
  K(1706.3, 27.0, 41.5, 3600, 28),     // the Straits
  K(1708.5, 28.0, 42.5, 3800, 28),
  K(1709.6, 50.0, 49.0, 8200, 22),     // the three weaknesses together
  K(1717.0, 55.0, 50.0, 8800, 22),
];

const XMark: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => k > 0 ? (
  <svg width={80} height={80} style={{ position: 'absolute', left: x - 40, top: y - 40, overflow: 'visible', transform: `scale(${s})` }}>
    <path d="M18 18 L62 62 M62 18 L18 62" stroke={COL.russia} strokeWidth={10} strokeLinecap="round" strokeDasharray={70} strokeDashoffset={70 * (1 - k)} style={{ filter: 'drop-shadow(0 0 5px rgba(0,0,0,0.9))' }} />
  </svg>) : null;

export const S84: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S84_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.12);
  const at = (ll: [number, number]) => projLL(c, ...ll);
  const railO = win(t, T.itna - 0.2, T.yahi, 0.4, 0.5);
  const cardsO = win(t, T.inmein - 0.15, NEVER, 0.35, 0.1);

  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: COL.russia, o: 0.32 * (1 - 0.5 * cardsO), line: 1 }];
  const fGrain = inOut(clamp01((t - T.anaaj + 0.1) / 0.8)) * 0.6;
  const lines: LineSpec[] = [
    { ring: TRANSSIB, f: inOut(clamp01((t - T.bada + 0.2) / 1.4)), col: '#e9dfc8', w: 3, dash: '8 6', o: railO },
    ...RAILS.map((r, i) => ({ ring: r, f: inOut(clamp01((t - T.bada - i * 0.1) / 0.9)), col: '#e9dfc8', w: 3, dash: '8 6', o: railO })),
    ...GRAIN.map((r) => ({ ring: r, f: fGrain, col: COL.gold, w: 5, head: false, o: win(t, T.anaaj - 0.2, T.dost + 0.1, 0.2, 0.3) })),
    { ring: SUPPLY, f: inOut(clamp01((t - T.dost + 0.1) / 1.0)) * 0.42, col: '#8fd0ff', w: 6, head: true, glow: true, o: win(t, T.dost - 0.2, T.yahi, 0.2, 0.5) },
    { ring: SUPPLY, f: 1, col: '#8fd0ff', w: 3, dash: '6 8', o: win(t, T.band, T.yahi, 0.3, 0.5) * 0.45 },
  ];
  const gather = inOut(clamp01((t - T.yahi) / 0.7));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* reason 3 */}
      {(() => { const o = win(t, T.teesri, NEVER, 0.3, 0.1) * (1 - cardsO), k = clamp01((t - T.teesri) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 60, top: 230, transform: `translateX(${(1 - back(k)) * -60}px)`, opacity: o, padding: '10px 24px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}` }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: COL.russia }}>REASON 3 · NOT JOINED UP INSIDE</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 48, color: '#fff', lineHeight: 1.15 }}>वजह <span style={{ fontFamily: NUM, color: COL.russia }}>3</span>: <span style={{ opacity: clamp01((t - T.juda + 0.1) / 0.3) }}>जुड़ा नहीं</span></div>
        </div>) : null; })()}

      {/* the rails: thin threads across a huge country */}
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={railO * win(t, T.bada - 0.2, T.anaaj, 0.3, 0.3)} hi="मॉस्को" en="MOSCOW" size={26} side="l" col={COL.gold} />
      <Pin c={c} lon={VLAD[0]} lat={VLAD[1]} o={railO * win(t, T.desh, T.anaaj, 0.3, 0.3)} hi="व्लादिवोस्तोक" en="VLADIVOSTOK" size={26} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.desh, T.anaaj - 0.1, 0.3, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 820, transform: 'translate(-50%, 0)', opacity: o, padding: '8px 24px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: '2px solid rgba(255,255,255,0.4)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: NUM, fontSize: 52, color: '#fff', lineHeight: 1 }}>≈ 9,300 <span style={{ fontFamily: EN, fontWeight: 800, fontSize: 28 }}>KM</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.65)' }}>MOSCOW TO VLADIVOSTOK BY RAIL · A FEW THIN LINES FOR ONE-SIXTH OF THE LAND</div>
        </div>) : null; })()}
      <Words t={t} words={[['तीसरी', T.teesri], ['वजह:', T.wajah], ['इतना', T.itna], ['बड़ा', T.bada], ['देश', T.desh]]} y={70} size={120} hl={[0, 1, 3]} hlCol={COL.russia} out={1701.84 - 0.25} en="REASON THREE: A COUNTRY THIS BIG..." enAt={T.bada} />
      <Words t={t} words={[['अपने', 1701.84], ['अंदर', T.andar], ['ठीक', T.theek], ['से', 1702.84], ['जुड़ा', T.juda], ['ही', 1703.27], ['नहीं', T.nahin], ['था', 1703.58]]} y={70} size={110} hl={[4, 6]} hlCol={COL.russia} out={T.anaaj - 0.06} en="...WAS NOT PROPERLY JOINED UP INSIDE" enAt={T.juda} />

      {/* grain stops short of the cities */}
      {FARMS.map((p, i) => { const q = at(p), o = win(t, T.anaaj - 0.25 + i * 0.05, T.dost + 0.1, 0.25, 0.3); if (o <= 0) return null;
        return <div key={i} style={{ position: 'absolute', left: q.x - 16, top: q.y - 16, width: 32, height: 32, borderRadius: 16, background: 'radial-gradient(circle, #ffe08a, #d9a21f 70%)', border: '2px solid #2a2118', opacity: o, boxShadow: '0 0 14px rgba(255,210,63,0.6)' }} />; })}
      {(() => { const o = win(t, T.pahuncha - 0.15, T.dost + 0.1, 0.2, 0.3); if (o <= 0) return null; const pm = at([39.0, 54.0]), pp = at([34.5, 56.4]);
        return <div style={{ opacity: o }}><XMark x={pm.x} y={pm.y} k={clamp01((t - T.pahuncha + 0.15) / 0.3)} /><XMark x={pp.x} y={pp.y} k={clamp01((t - T.pahuncha) / 0.3)} /></div>; })()}
      {(() => { const q = at([42.5, 49.0]); return <Tok src={IMG('94')} asp={ASP('94')} x={q.x} y={q.y} h={90} o={win(t, T.anaaj - 0.1, T.dost + 0.2, 0.25, 0.3)} pop={clamp01((t - T.anaaj + 0.1) / 0.4)} />; })()}
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={win(t, T.shehar - 0.1, T.dost + 0.1, 0.25, 0.3)} hi="पेत्रोग्राद" en="PETROGRAD" size={24} side="l" />
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, T.shehar - 0.1, T.dost + 0.1, 0.25, 0.3)} hi="मॉस्को" en="MOSCOW" size={24} side="r" />
      <Words t={t} words={[['अनाज', T.anaaj], ['शहरों', T.shehar], ['तक', 1704.95], ['नहीं', 1705.09], ['पहुँचा,', T.pahuncha]]} y={70} size={120} hl={[0, 1, 4]} hlCol={COL.gold} out={T.dost - 0.06} en="GRAIN DIDN'T REACH THE CITIES" enAt={T.shehar} />

      {/* the Allies' arms stop at the Straits */}
      <MapLabel c={c} lon={17.5} lat={34.6} hi="दोस्तों के हथियार" en="BRITISH AND FRENCH ARMS" size={36} col="#cfe8ff" o={win(t, T.dost, T.yahi, 0.3, 0.4)} />
      {(() => { const q = at(DARDANELLES); return (<>
        <div style={{ opacity: win(t, T.band - 0.2, T.yahi, 0.1, 0.4) }}><XMark x={q.x} y={q.y} k={clamp01((t - T.band + 0.1) / 0.3)} s={1.3} /></div>
        {(() => { const o = win(t, T.straits - 0.15, T.yahi, 0.25, 0.4); return o > 0 ? (
          <div style={{ position: 'absolute', left: q.x + 70, top: q.y - 40, transform: 'translate(0, -50%)', opacity: o, padding: '6px 18px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff' }}>स्ट्रेट्स <span style={{ color: COL.russia }}>बंद</span></div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: COL.russia }}>CLOSED BY THE OTTOMANS · 1914</div>
          </div>) : null; })()}
      </>); })()}
      <Pin c={c} lon={30.73} lat={46.48} o={win(t, T.guzar - 0.3, T.yahi, 0.3, 0.4)} hi="ओडेसा" en="ODESSA" size={24} side="r" />
      <Words t={t} words={[['दोस्तों', T.dost], ['के', 1706.42], ['हथियार', T.hathiyaar], ['बंद', T.band], ['स्ट्रेट्स', T.straits], ['से', 1707.71], ['नहीं', 1707.93], ['गुज़र', T.guzar], ['सके,', 1708.4]]} y={70} size={96} hl={[0, 2, 3, 4]} hlCol="#8fd0ff" out={T.aur - 0.06} en="THE ALLIES' ARMS COULDN'T GET THROUGH THE CLOSED STRAITS" enAt={T.straits} />

      {/* three weaknesses become the biggest one */}
      {(() => { const o = win(t, T.yahi - 0.1, T.sabse + 0.25, 0.2, 0.2); if (o <= 0) return null;
        const src = [[0.3, 0.35], [0.45, 0.62], [0.62, 0.45]], tx = 960, ty = 560;
        return (<div style={{ opacity: o }}>
          {src.map(([sx, sy], i) => { const x = 1920 * sx + (tx - 1920 * sx) * gather, y = 1080 * sy + (ty - 1080 * sy) * gather; return <XMark key={i} x={x} y={y} k={1} s={1 - 0.3 * gather} />; })}
        </div>); })()}
      {(() => { const o = win(t, T.sabse - 0.1, T.inmein, 0.2, 0.3), k = clamp01((t - T.sabse + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 560, transform: `translate(-50%, -50%) rotate(-6deg) scale(${1.6 - 0.6 * back(k)})`, opacity: o * clamp01(k * 2), padding: '8px 34px 6px', border: `7px solid ${COL.russia}`, borderRadius: 12, background: 'rgba(237,227,204,0.94)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 80, lineHeight: 1.1, color: COL.russia }}>सबसे बड़ी कमज़ोरी</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 5, color: COL.russia }}>THE BIGGEST WEAKNESS IN A BIG WAR</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur], ['एक', 1709.11], ['बड़े', 1709.27], ['युद्ध', T.yuddh], ['में', 1709.84], ['यही', T.yahi], ['कमज़ोरी', T.kamzori], ['सबसे', T.sabse], ['बड़ी', T.badi], ['बन', 1712.02], ['गई', 1712.16]]} y={70} size={90} hl={[3, 6, 7, 8]} hlCol={COL.russia} out={T.inmein - 0.06} en="AND IN A BIG WAR, THIS BECAME THE BIGGEST WEAKNESS" enAt={T.kamzori} />

      {/* which one? historians still argue */}
      <AbsoluteFill style={{ background: 'rgba(5,6,9,0.55)', opacity: cardsO }} />
      {cardsO > 0 && [['पीछे छूटा', 'FELL BEHIND'], ['एक आदमी', 'ONE MAN'], ['जुड़ा नहीं', 'NOT JOINED UP']].map(([hi, en], i) => {
        const k = clamp01((t - T.inmein + 0.15 - i * 0.15) / 0.45), wob = Math.sin(t * 2.2 + i * 2) * 3 * clamp01((t - T.bahas) / 0.4);
        return (
          <div key={i} style={{ position: 'absolute', left: 520 + i * 440, top: 600, width: 380, transform: `translate(-50%, -50%) translateY(${(1 - back(k)) * 80 + wob}px) rotate(${[-3, 1, 3][i] + wob * 0.5}deg)`, opacity: cardsO * clamp01(k * 2), padding: '18px 20px 16px', borderRadius: 16, background: 'rgba(8,10,14,0.94)', border: `2px solid ${COL.russia}`, textAlign: 'center' }}>
            <div style={{ fontFamily: NUM, fontSize: 70, color: COL.russia, lineHeight: 1 }}>{i + 1}</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, color: '#fff', lineHeight: 1.2 }}>{hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: 'rgba(255,255,255,0.6)' }}>{en}</div>
          </div>); })}
      {(() => { const o = win(t, T.kaunsi - 0.1, NEVER, 0.25, 0.1), k = clamp01((t - T.kaunsi + 0.1) / 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 330, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * back(k)})`, opacity: o, fontFamily: NUM, fontSize: 170, color: COL.gold, textShadow: '0 8px 40px rgba(0,0,0,0.8)' }}>?</div>) : null; })()}
      {(() => { const o = win(t, T.historians - 0.1, NEVER, 0.3, 0.1); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 830, transform: 'translate(-50%, 0)', opacity: o, padding: '8px 26px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>इतिहासकार <span style={{ color: COL.gold, opacity: clamp01((t - T.bahas + 0.1) / 0.3) }}>आज भी बहस करते हैं</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: 'rgba(255,255,255,0.65)' }}>HISTORIANS STILL ARGUE WHICH ONE MATTERED MOST</div>
        </div>) : null; })()}
      <Words t={t} words={[['इनमें', T.inmein], ['से', 1713.0], ['असली', T.asli], ['वजह', 1713.6], ['कौन-सी', T.kaunsi], ['थी,', 1714.2]]} y={70} size={110} hl={[2, 3, 4]} hlCol={COL.gold} out={1714.5 - 0.06} en="WHICH ONE WAS THE REAL REASON?" enAt={T.asli} />
      <Words t={t} words={[['इस', 1714.5], ['पर', 1714.8], ['हिस्टोरियन्स', T.historians], ['आज', T.aaj], ['भी', 1715.9], ['बहस', T.bahas], ['करते', 1716.38], ['हैं', 1716.6]]} y={70} size={100} hl={[2, 5]} hlCol={COL.gold} en="HISTORIANS STILL ARGUE ABOUT IT" enAt={T.historians} />

      <PrevEnd src="russia/fx/s83_end.jpg" t={t} t0={S84_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · borders of 1914 and railways simplified · wagon: AI illustration`} />
    </AbsoluteFill>
  );
};
