import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { Face } from './S25';

/** Scene 30 (8:52.40–9:13.45): "Par is jeet ki keemat aam logon ne chukayi. Lagbhag har kisi par tax badha. Serfdom aur kada
 * ho gaya. Aur jis sheher par Peter ko itna garv tha, uske baad mein log kehne lage ki St Petersburg haddiyon par bana sheher
 * hai. Par pehla kaam poora ho gaya tha. Russia Baltic tak pahunch gaya. Ab baari thi dakshin ki."
 * From the whole empire the camera drops back onto the heartland: villages of ordinary people pop up → "टैक्स": a coin
 * leaves every village and flies to St Petersburg → "सर्फ़डम": an iron chain runs village to village and they go grey →
 * St Petersburg, Peter proud of it → the plate pops up out of the city: the swamp, the piles, the graves, and one worn-out
 * labourer in front, "हड्डियों पर बना शहर" → back out: the "समुंदर तक पहुँचना" card from scene 18 returns, row 1 Baltic
 * ticks gold while the coast lights up → "दक्षिण": row 2 pulses and a gold arrow points to the Black Sea. */
export const S30_T0 = 532.4, S30_T1 = 553.45;
export const S30_DUR = S30_T1 - S30_T0;
const NEVER = 1e9;
const T = {
  par: 532.4, jeet: 532.89, keemat: 533.36, aam: 533.76, logon: 534.33, chukayi: 534.67, lagbhag: 535.02, har: 535.8,
  kisi: 536.1, tax: 536.68, badha: 537.0, serfdom: 537.56, kada: 538.56, gaya: 538.96, aur: 539.48, jis: 539.66, sheher: 539.88,
  peter: 540.42, itna: 541.02, garv: 541.42, tha: 541.8, uske: 542.0, baad: 542.25, log: 543.18, kehne: 543.78, lage: 544.04,
  ki: 544.31, sent: 544.69, pburg: 545.05, haddiyon: 545.75, bana: 546.51, sheher2: 546.71, hai: 546.98, par2: 547.45,
  pehla: 547.65, kaam: 548.05, poora: 548.33, gaya2: 548.85, russia: 549.62, baltic: 549.98, tak: 550.51, pahunch: 550.65,
  ab: 551.47, baari: 551.75, thi: 552.02, dakshin: 552.25, kii: 552.89,
};
const POP0 = 542.2, POP1 = 547.35;
const SPB: [number, number] = [30.32, 59.94];

// prettier-ignore
const KEYS: CK[] = [
  K(532.4, 80.0, 56.5, 13500, 26),    // where scene 29 ended
  K(534.4, 37.5, 56.6, 2300, 32),     // the heartland
  K(538.9, 37.0, 57.2, 1900, 34),
  K(540.4, 30.6, 59.8, 520, 40),      // St Petersburg
  K(542.3, 30.4, 59.88, 430, 42),
  K(547.35, 30.3, 59.85, 520, 40),
  K(550.0, 26.8, 58.9, 2300, 34),     // the Baltic coast
  K(551.4, 28.5, 58.0, 2600, 33),
  K(553.45, 36.0, 51.0, 4400, 30),    // the south
];

const COAST = curve([[28.75, 60.7], [29.3, 60.15], [30.2, 59.93], [29.2, 59.9], [28.0, 59.45], [26.5, 59.6], [24.75, 59.44], [23.5, 58.9], [24.45, 58.4], [23.8, 57.6], [24.1, 57.0]], 6);
const SOUTH = curve([[37.6, 55.4], [38.3, 52.6], [39.0, 49.8], [38.9, 47.6]], 10);

// villages across the heartland (illustrative), sorted west to east so the chain can run through them
const VIL: [number, number][] = Array.from({ length: 26 }, (_, i): [number, number] => [32.5 + 15 * rnd(i * 3 + 1), 52.8 + 5.4 * rnd(i * 3 + 2)])
  .filter(([lon, lat]) => !(lon < 34 && lat > 57.6))
  .sort((a, b) => a[0] - b[0]);

const Peasant: React.FC<{ x: number; y: number; k: number; grey: number }> = ({ x, y, k, grey }) => {
  const sz = 1.45;
  const col = grey > 0 ? `rgb(${255 - 120 * grey},${255 - 115 * grey},${255 - 105 * grey})` : '#fff';
  return (
    <svg width={30} height={40} viewBox="0 0 30 40" style={{ position: 'absolute', left: x - 15, top: y - 38, transform: `scale(${back(k) * sz})`, transformOrigin: '15px 38px', overflow: 'visible' }}>
      <ellipse cx={15} cy={38} rx={11} ry={3.5} fill="rgba(0,0,0,0.45)" />
      <circle cx={15} cy={9} r={6.5} fill={col} stroke="#111" strokeWidth={2} />
      <path d="M5 37 L7 21 Q15 15 23 21 L25 37 Z" fill={col} stroke="#111" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
};

/** a run of iron chain links from a to b, drawn up to fraction f */
const Chain: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; f: number; seed: number }> = ({ a, b, f, seed }) => {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
  if (f <= 0 || L < 1) return null;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const n = Math.floor((L * f) / 13);
  return (
    <>
      {Array.from({ length: n }, (_, j) => {
        const u = (j * 13 + 6) / L;
        const odd = (j + seed) % 2;
        return <ellipse key={j} cx={a.x + dx * u} cy={a.y + dy * u} rx={8.5} ry={odd ? 2.2 : 4.6} transform={`rotate(${ang} ${a.x + dx * u} ${a.y + dy * u})`}
          fill="none" stroke={odd ? '#8d939b' : '#c3c8ce'} strokeWidth={3} />;
      })}
    </>
  );
};

export const S30: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S30_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 500) / 4000);

  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.1 + 0.38 * zf, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.12 + 0.3 * zf, line: 0.85 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.45, line: 0.9 },
    { rings: AZOV_RING, col: COL_OT, o: 0.55 + 0.3 * win(t, T.dakshin - 0.1, NEVER, 0.3, 0.1) * (0.5 + 0.5 * Math.sin(t * 7)), line: 0.9 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.1 + 0.46 * zf + 0.25 * win(t, T.russia, T.ab, 0.3, 0.5) * (0.5 + 0.5 * Math.sin(t * 6)), line: 0.95 },
  ];
  const lines: LineSpec[] = [
    { ring: COAST, f: inOut(clamp01((t - T.russia + 0.1) / 1.2)), col: COL.gold, w: 11, glow: true, o: win(t, T.russia - 0.2, NEVER, 0.1, 0.1) },
    { ring: SOUTH, f: inOut(clamp01((t - T.dakshin + 0.15) / 0.9)), col: COL.gold, w: 10, dash: '22 14', head: true, glow: true, o: win(t, T.dakshin - 0.2, NEVER, 0.1, 0.1) },
  ];

  const spb = projLL(c, ...SPB);
  const vilO = win(t, T.aam - 0.2, T.aur + 0.3, 0.2, 0.5);
  const grey = clamp01((t - T.serfdom) / 0.8);
  const chainF = inOut(clamp01((t - T.serfdom + 0.1) / 1.3));
  const pts = VIL.map(([lon, lat]) => projLL(c, lon, lat));
  const taxO = win(t, T.tax - 0.2, T.aur, 0.25, 0.35);
  const prideK = clamp01((t - T.garv + 0.15) / 0.5);
  const cardO = win(t, T.par2 + 0.05, NEVER, 0.3, 0.1);
  const tick = clamp01((t - T.poora + 0.05) / 0.3);
  const south = clamp01((t - T.dakshin + 0.1) / 0.35);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* ordinary people; a coin leaves every village; then the chain */}
      {vilO > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: vilO }}>
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            {pts.map((p, i) => {
              const k = clamp01(chainF * 1.6 - (i / pts.length) * 0.6), b = { x: p.x + 50, y: p.y + 10 };
              return k > 0 ? (
                <g key={i}>
                  <Chain a={{ x: p.x + 8, y: p.y - 4 }} b={b} f={k} seed={i} />
                  {k > 0.95 && <circle cx={b.x + 6} cy={b.y + 1} r={10} fill="#3a3f46" stroke="#c3c8ce" strokeWidth={2.5} />}
                </g>
              ) : null;
            })}
          </svg>
          {pts.map((p, i) => <Peasant key={i} x={p.x} y={p.y} k={clamp01((t - T.aam + 0.15 - i * 0.03) / 0.3)} grey={grey} />)}
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
            {pts.map((p, i) => {
              return [0, 1].map((w) => {
                const s0 = T.tax - 0.1 + w * 0.55 + rnd(i + 40 * w) * 0.5, u = clamp01((t - s0) / 0.85);
                if (u <= 0 || u >= 1) return null;
                const e = inOut(u), x = p.x + (spb.x - p.x) * e, y = p.y - 30 + (spb.y - p.y + 30) * e - Math.sin(Math.PI * u) * 120;
                return (
                  <g key={`${i}-${w}`} opacity={clamp01(u * 5) * clamp01((1 - u) * 6)}>
                    <circle cx={x} cy={y} r={10} fill={COL.gold} stroke="#7a5a10" strokeWidth={3} />
                    <circle cx={x} cy={y} r={4.5} fill="none" stroke="#7a5a10" strokeWidth={1.5} />
                  </g>
                );
              });
            })}
          </svg>
        </div>
      )}
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, T.aam, T.aur, 0.3, 0.3)} hi="मॉस्को" en="MOSCOW" size={26} side="r" />
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.tax - 0.3, T.par2 + 0.4, 0.3, 0.3)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={t > T.jis ? 34 : 26} side={t > T.jis ? 'r' : 'l'} col={t > T.garv ? COL.gold : '#fff'} />
      {taxO > 0 && (
        <div style={{ position: 'absolute', left: 64, top: 820, opacity: taxO, transform: `scale(${back(clamp01((t - T.tax + 0.2) / 0.35))})`, transformOrigin: 'left center' }}>
          <div style={{ display: 'inline-block', padding: '12px 26px 10px', borderRadius: 12, background: 'rgba(12,14,18,0.88)', border: `3px solid ${COL.gold}`, boxShadow: '0 10px 26px rgba(0,0,0,0.6)' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff' }}>हर आदमी पर टैक्स <span style={{ color: COL.gold }}>↑</span></div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: 'rgba(255,255,255,0.75)' }}>THE POLL TAX · COLLECTED FROM 1724</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['पर', T.par], ['इस', 532.64], ['जीत', T.jeet], ['की', T.keemat - 0.16], ['क़ीमत', T.keemat], ['आम', T.aam], ['लोगों', T.logon - 0.14], ['ने', T.logon + 0.12], ['चुकाई', T.chukayi]]} y={70} size={92} hl={[4, 5, 6]} hlCol={COL.russia} out={T.lagbhag - 0.05} en="BUT ORDINARY PEOPLE PAID FOR THIS WIN" enAt={T.aam} />
      <Words t={t} words={[['लगभग', T.lagbhag], ['हर', T.har], ['किसी', T.kisi], ['पर', T.kisi + 0.36], ['टैक्स', T.tax], ['बढ़ा', T.badha]]} y={70} size={100} hl={[4]} hlCol={COL.gold} out={T.serfdom - 0.05} en="TAXES WENT UP FOR ALMOST EVERYONE" enAt={T.tax} />
      <Words t={t} words={[['सर्फ़डम', T.serfdom], ['और', 538.14], ['कड़ा', T.kada], ['हो', 538.8], ['गया', T.gaya]]} y={70} size={110} hl={[0, 2]} hlCol={COL.russia} out={T.aur - 0.05} en="SERFDOM GREW HARSHER" enAt={T.serfdom + 0.1} />

      {/* the city Peter was so proud of */}
      {prideK > 0 && t < POP0 + 0.3 && (
        <svg width={600} height={600} viewBox="-300 -300 600 600" style={{ position: 'absolute', left: spb.x - 300, top: spb.y - 300, opacity: clamp01(prideK * 2) * (1 - clamp01((t - POP0) / 0.3)) }}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2 + t * 0.15, r0 = 40, r1 = 40 + 200 * inOut(prideK) * (i % 2 ? 0.7 : 1);
            return <path key={i} d={`M${Math.cos(a) * r0} ${Math.sin(a) * r0} L${Math.cos(a) * r1} ${Math.sin(a) * r1}`} stroke={COL.gold} strokeWidth={i % 2 ? 4 : 7} strokeLinecap="round" opacity={0.75} />;
          })}
        </svg>
      )}
      <Face x={spb.x + 330} y={spb.y - 190} r={100} src={IMG('19')} w={727} l={-157} tp={-5} ring={t > T.garv ? COL.gold : COL.russia}
        o={win(t, T.peter - 0.25, POP0 + 0.1, 0.25, 0.25)} k={clamp01((t - T.peter + 0.25) / 0.4)} />
      <Words t={t} words={[['और', T.aur], ['जिस', T.jis], ['शहर', T.sheher], ['पर', 540.18], ['पीटर', T.peter], ['को', 540.74], ['इतना', T.itna], ['गर्व', T.garv], ['था', T.tha]]} y={70} size={96} hl={[7]} hlCol={COL.gold} out={T.uske - 0.05} en="THE CITY PETER WAS SO PROUD OF" enAt={T.garv} />

      {/* a city built on bones */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={spb.x} ay={spb.y} tilt={c.tilt} push={0.06} truck={0.8} fx="rain" fxAmt={0.6}
        grade="contrast(1.06) saturate(0.85) brightness(0.96)"
        layers={[
          { src: PLATE('36'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('37'), x: -70, y: 500, w: 980, depth: 110 },
        ]} />
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['उसके', T.uske], ['बाद', T.baad], ['में', 542.87], ['लोग', T.log], ['कहने', T.kehne], ['लगे', T.lage]]} y={880} size={80} out={T.ki - 0.05} en="LATER, PEOPLE BEGAN TO SAY" enAt={T.kehne} />
          <Words t={t} words={[['कि', T.ki], ['सेंट', T.sent], ['पीटर्सबर्ग', T.pburg]]} y={880} size={86} hl={[1, 2]} hlCol={COL.gold} out={T.haddiyon - 0.08} en="THAT ST PETERSBURG" enAt={T.sent} />
          <Words t={t} words={[['हड्डियों', T.haddiyon], ['पर', 546.42], ['बना', T.bana], ['शहर', T.sheher2], ['है', T.hai]]} y={840} size={128} hl={[0]} hlCol={COL.gold} out={POP1 - 0.05} en="IS A CITY BUILT ON BONES" enAt={T.haddiyon + 0.15} />
        </>
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />

      {/* job 1, the sea: the Baltic is done, the south is next */}
      {cardO > 0 && (
        <div style={{ position: 'absolute', left: 1250, top: 250, width: 580, height: 390, opacity: cardO, transform: `scale(${back(clamp01((t - T.par2) / 0.4))})`, transformOrigin: 'center top' }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(160deg, #1d222b, #0f1217)', border: `4px solid ${COL.gold}`, boxShadow: `0 16px 40px rgba(0,0,0,0.75), 0 0 ${30 * win(t, T.poora, T.russia, 0.1, 0.6)}px rgba(255,210,63,0.7)` }} />
          <div style={{ position: 'absolute', left: 26, top: 18, fontFamily: EN, fontWeight: 900, fontSize: 20, letterSpacing: 4, color: COL.gold }}>JOB 1</div>
          <svg viewBox="0 0 100 100" width={70} height={70} style={{ position: 'absolute', right: 26, top: 10 }}>
            <g fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round">{[34, 52, 70].map((y) => <path key={y} d={`M14 ${y} q9 -10 18 0 t18 0 t18 0 t18 0`} />)}</g>
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff' }}>समुंदर तक पहुँचना</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 144, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 16, letterSpacing: 4, color: 'rgba(255,255,255,0.7)' }}>REACH THE SEA</div>
          {[
            { hi: 'उत्तर · बाल्टिक सागर', en: 'NORTH · THE BALTIC', done: tick, glow: 0, y: 200 },
            { hi: 'दक्षिण · काला सागर', en: 'SOUTH · THE BLACK SEA', done: 0, glow: south, y: 290 },
          ].map((r) => (
            <div key={r.en} style={{ position: 'absolute', left: 34, right: 34, top: r.y, height: 74, borderRadius: 12, background: r.glow > 0 ? `rgba(229,57,70,${0.12 + 0.18 * r.glow * (0.5 + 0.5 * Math.sin(t * 8))})` : 'rgba(255,255,255,0.05)', border: `2px solid ${r.glow > 0 ? COL.russia : r.done > 0.5 ? COL.gold : 'rgba(255,255,255,0.25)'}` }}>
              <div style={{ position: 'absolute', left: 14, top: 14, width: 46, height: 46, borderRadius: 10, border: `4px solid ${r.done > 0 ? COL.gold : 'rgba(255,255,255,0.75)'}`, background: r.done > 0 ? COL.gold : 'transparent' }}>
                {r.done > 0 && (
                  <svg width={46} height={46} viewBox="0 0 70 70" style={{ position: 'absolute', left: -4, top: -4, transform: `scale(${back(r.done)})` }}>
                    <path d="M14 36 L29 51 L57 19" stroke="#1b1d21" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {r.glow > 0 && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: EN, fontWeight: 900, fontSize: 32, color: COL.russia, transform: `scale(${back(r.glow)})` }}>?</div>}
              </div>
              <div style={{ position: 'absolute', left: 80, top: 6, fontFamily: HI, fontWeight: 800, fontSize: 36, color: r.done > 0.5 ? COL.gold : '#fff' }}>{r.hi}</div>
              <div style={{ position: 'absolute', left: 82, top: 50, fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>{r.en}</div>
            </div>
          ))}
        </div>
      )}
      <Pin c={c} lon={38.9} lat={47.15} o={win(t, T.dakshin, NEVER, 0.3, 0.1)} hi="अज़ोव" en="AZOV" size={28} side="r" col={COL.gold} />
      <Words t={t} words={[['पर', T.par2], ['पहला', T.pehla], ['काम', T.kaam], ['पूरा', T.poora], ['हो', 548.71], ['गया', T.gaya2], ['था', 549.02]]} y={70} size={104} hl={[3]} hlCol={COL.gold} out={T.russia - 0.2} en="BUT THE FIRST JOB WAS DONE" enAt={T.poora} />
      <Words t={t} words={[['रूस', T.russia], ['बाल्टिक', T.baltic], ['तक', T.tak], ['पहुँच', T.pahunch], ['गया', 550.89]]} y={70} size={104} hl={[1]} hlCol={COL.gold} out={T.ab - 0.3} en="RUSSIA HAD REACHED THE BALTIC" enAt={T.baltic} />
      <Words t={t} words={[['अब', T.ab], ['बारी', T.baari], ['थी', T.thi], ['दक्षिण', T.dakshin], ['की', T.kii]]} y={70} size={120} hl={[3]} hlCol={COL.russia} en="NOW IT WAS THE SOUTH'S TURN" enAt={T.dakshin} />

      <YearTag v={1721} o={win(t, S30_T0, POP0, 0.01, 0.3) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s29_end.jpg" t={t} t0={S30_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · villages illustrative`} />
    </AbsoluteFill>
  );
};
