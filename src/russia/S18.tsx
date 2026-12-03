import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, MapBoard, MapLabel, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_CR, COL_OT, COL_SE } from './S17';

/** Scene 18 (4:06.30–4:36.13): "Matlab Russia teen taraf se ghira hua tha. Aur jis desh ke paas samundar nahin, uske paas
 * apni Navy nahin. Navy nahin to vyaapaar nahin, vyaapaar nahin to paisa nahin, kaarigar nahin, nayi taknik nahin. Aur
 * dheere-dheere Russia Europe se peechhe chhoot raha tha. Russia ke saamne do kaam the. Aur agle do sau saal ye dono kaam
 * hi uski kahaani banenge: samundar tak pahunchna, aur Europe ko pakadna. Bas zaroorat thi ek aise insaan ki jo dono ek
 * saath shuru kare."
 * The board pulls back: three barriers, 1-2-3, on the Baltic, the Black Sea and the frozen White Sea → the board goes
 * dark and a chain of medallions knocks down one by one: sea, navy, trade, money, craftsmen, technology, each crossed
 * out → they tip over like dominoes → Europe's ports light up while Russia dims; a race bar opens a gap → two job
 * cards, "1" and "2", over a 1700→1900 line, "200 साल" → they flip: reach the sea, catch Europe → a "?" portrait
 * between them: the man who will start both. */
export const S18_T0 = 246.3, S18_T1 = 276.13;
export const S18_DUR = S18_T1 - S18_T0;
const NEVER = 1e9;
const T = {
  matlab: 246.42, ghira: 248.22, teen: 247.46, taraf: 247.8, aur: 249.28, samundar: 250.28, nahin0: 250.72, navy: 252.26, nahin1: 252.6,
  vyapar: 254.22, nahin2: 254.62, paisa: 256.26, nahin3: 256.64, karigar: 257.16, nahin4: 257.56, taknik: 258.32, nahin5: 258.82,
  dheere: 259.64, russia: 260.58, europe: 261.06, peechhe: 261.82, saamne: 263.88, do: 264.2, kaam: 264.44, agle: 265.46, sau: 266.06,
  saal: 266.26, kahani: 267.94, s1: 269.14, s2: 270.78, bas: 272.32, aise: 273.44, insaan: 273.78, dono: 274.74, saath: 275.52,
};

// prettier-ignore
const KEYS: CK[] = [
  K(246.3, 32.6, 44.0, 2300, 35),     // where scene 17 ended
  K(248.3, 36.0, 58.6, 6400, 30),     // all three sides at once
  K(259.2, 38.0, 58.0, 6400, 30),
  K(261.6, 22.0, 52.0, 4900, 30),     // west: Europe lights up
  K(263.4, 24.0, 52.5, 5000, 30),
  K(276.13, 30.0, 54.0, 5600, 29),
];
const WHITE = [curve([[32.4, 67.1], [34.2, 66.7], [36.0, 66.3], [38.0, 66.2], [39.8, 66.3], [41.0, 66.6], [42.6, 68.0], [44.2, 68.4], [44.6, 67.4], [44.0, 66.5], [42.0, 66.0], [40.8, 65.6], [40.4, 64.6], [39.0, 64.5], [38.0, 64.9], [37.0, 64.0], [35.6, 63.8], [34.6, 64.4], [34.8, 65.1], [33.8, 65.8], [32.8, 66.3], [32.4, 67.1]], 6)];
/** the three closed sides: the Baltic (Sweden), the Black Sea (the Ottomans), the White Sea (ice) */
const SIDES: { lon: number; lat: number; at: number; rot: number; hi: string; col: string }[] = [
  { lon: 28.6, lat: 59.9, at: T.teen, rot: -20, hi: 'स्वीडन', col: COL_SE },
  { lon: 36.6, lat: 45.3, at: T.taraf, rot: 35, hi: 'ऑटोमन', col: COL_OT },
  { lon: 40.2, lat: 66.4, at: T.ghira, rot: 70, hi: 'बर्फ़', col: '#cfe3ff' },
];
/** the chain: no sea → no navy → no trade → no money → no craftsmen → no new technology */
const CHAIN: { k: Icon; hi: string; en: string; at: number; x: number }[] = [
  { k: 'sea', hi: 'समुंदर', en: 'SEA', at: T.samundar, x: T.nahin0 },
  { k: 'navy', hi: 'नेवी', en: 'NAVY', at: T.navy, x: T.nahin1 },
  { k: 'trade', hi: 'व्यापार', en: 'TRADE', at: T.vyapar, x: T.nahin2 },
  { k: 'money', hi: 'पैसा', en: 'MONEY', at: T.paisa, x: T.nahin3 },
  { k: 'craft', hi: 'कारीगर', en: 'CRAFTSMEN', at: T.karigar, x: T.nahin4 },
  { k: 'tech', hi: 'नई तकनीक', en: 'NEW TECHNOLOGY', at: T.taknik - 0.26, x: T.nahin5 },
];
/** Europe's busy ports and cities around 1700 (illustrative lights) */
const LIGHTS: [number, number][] = [[-0.13, 51.5], [4.9, 52.37], [4.4, 51.22], [2.35, 48.86], [10.0, 53.55], [12.33, 45.44], [-9.14, 38.72], [-5.98, 37.39], [8.93, 44.41], [-0.58, 44.84], [-1.55, 47.22], [-3.0, 53.4], [-4.25, 55.86], [12.57, 55.68], [18.07, 59.33], [13.4, 52.52], [16.37, 48.21], [14.25, 40.85], [-8.6, 41.15], [1.1, 49.44], [3.72, 51.05], [6.96, 50.94], [11.25, 43.77], [9.19, 45.46]];

type Icon = 'sea' | 'navy' | 'trade' | 'money' | 'craft' | 'tech';
const Glyph: React.FC<{ k: Icon }> = ({ k }) => {
  const s = { fill: 'none', stroke: '#fff', strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (k === 'sea') return <g {...s}>{[34, 52, 70].map((y) => <path key={y} d={`M14 ${y} q9 -10 18 0 t18 0 t18 0 t18 0`} />)}</g>;
  if (k === 'navy')
    return (
      <g {...s}>
        <path d="M14 64 L86 64 L74 80 L26 80 Z" fill="rgba(255,255,255,0.15)" />
        <path d="M50 64 L50 16" />
        <path d="M50 20 Q72 34 50 58 Z" fill="rgba(255,255,255,0.2)" />
        <path d="M46 24 Q30 38 46 56 Z" fill="rgba(255,255,255,0.12)" />
      </g>
    );
  if (k === 'trade')
    return (
      <g {...s}>
        <path d="M50 18 L50 82 M32 82 L68 82 M18 30 L82 30" />
        <path d="M18 30 L8 54 L28 54 Z M82 30 L72 54 L92 54 Z" fill="rgba(255,255,255,0.15)" />
      </g>
    );
  if (k === 'money')
    return (
      <g {...s}>
        {[72, 60, 48].map((y) => <ellipse key={y} cx={42} cy={y} rx={22} ry={8} fill="rgba(20,22,26,0.9)" />)}
        <circle cx={66} cy={38} r={20} fill="rgba(20,22,26,0.9)" />
        <path d="M66 28 L66 48 M59 33 L73 33" />
      </g>
    );
  if (k === 'craft')
    return (
      <g {...s}>
        <path d="M26 30 L52 30 L56 40 L26 40 Z" fill="rgba(255,255,255,0.18)" />
        <path d="M42 40 L42 82" strokeWidth={7} />
        <path d="M56 70 L88 70 L82 80 L62 80 Z M66 80 L66 86 M78 80 L78 86" />
      </g>
    );
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return <path key={i} d={`M${50 + Math.cos(a) * 26} ${50 + Math.sin(a) * 26} L${50 + Math.cos(a) * 36} ${50 + Math.sin(a) * 36}`} strokeWidth={10} strokeLinecap="butt" />;
  });
  return <g {...s}>{teeth}<circle cx={50} cy={50} r={24} /><circle cx={50} cy={50} r={9} /></g>;
};

export const S18: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S18_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  // beats: the dark chain (249.2–259.9), Europe pulls ahead (259.9–263.3), the two jobs (263.3–end)
  const dark = Math.max(win(t, T.aur - 0.1, T.dheere + 0.3, 0.6, 0.6), win(t, T.saamne - 0.3, NEVER, 0.7, 0.1));
  const dim = clamp01((t - T.peechhe) / 0.6) * (1 - clamp01((t - T.saamne + 0.3) / 0.7));
  const ice = clamp01((t - T.ghira + 0.3) / 0.5);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5 - 0.22 * dim, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.55, line: 0.85 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.55, line: 0.85 },
    { rings: GEO.crimea1700, col: COL_CR, o: 0.6, line: 0.9 },
    { rings: WHITE, col: '#eef6ff', o: 0.75 * ice, wipe: { lon: 42.5, lat: 68.0, g: (t - T.ghira + 0.3) / 0.6, R: 1.2e6 }, line: 0.6 * ice },
  ];

  // the chain of medallions; they topple like dominoes on "dheere-dheere"
  const chainO = win(t, T.samundar - 0.2, NEVER, 0.2, 0.1);
  const lightsO = win(t, T.europe - 0.15, T.saamne - 0.2, 0.5, 0.6);
  const raceO = win(t, T.dheere, T.saamne - 0.25, 0.3, 0.4);
  const eu = inOut((t - T.dheere) / 2.8) * 0.9, ru = inOut((t - T.dheere) / 3.4) * 0.42;

  // the two jobs
  const cardIn = (i: number) => clamp01((t - (i ? T.kaam : T.do) + 0.05) / 0.35);
  const flip = (i: number) => clamp01((t - (i ? T.s2 : T.s1) + 0.1) / 0.4);
  const apart = inOut((t - T.bas) / 0.8);
  const lineF = inOut((t - T.agle) / 1.2);
  const lineO = win(t, T.agle - 0.1, T.bas + 0.2, 0.2, 0.5);
  const qIn = clamp01((t - T.aise + 0.1) / 0.4);
  const link = inOut((t - T.dono + 0.05) / 0.5);
  const pulse = clamp01((t - T.saath + 0.2) / 0.3) * (0.5 + 0.5 * Math.sin((t - T.saath) * 9));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} night={0.55 * dark} />
      <Shade c={c} />

      {/* three sides closed */}
      {SIDES.map((s, i) => {
        const k = clamp01((t - s.at + 0.05) / 0.3);
        const o = win(t, s.at - 0.05, T.aur + 0.3, 0.05, 0.5);
        if (k <= 0 || o <= 0) return null;
        const p = projLL(c, s.lon, s.lat);
        return (
          <div key={i} style={{ position: 'absolute', left: p.x - 70, top: p.y - 70, width: 140, height: 140, opacity: o }}>
            <div style={{ position: 'absolute', left: 6, right: 6, top: 60, height: 20, borderRadius: 5, transform: `scale(${1.35 * back(k)}) rotate(${s.rot}deg)`, background: `repeating-linear-gradient(135deg, ${COL.russia} 0 16px, #fff 16px 32px)`, boxShadow: '0 4px 14px rgba(0,0,0,0.6)' }} />
            <div style={{ position: 'absolute', left: 92, top: -6, width: 54, height: 54, borderRadius: 27, background: s.col, border: '3px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(clamp01((t - s.at) / 0.3))})`, fontFamily: EN, fontWeight: 900, fontSize: 30, color: '#111' }}>{i + 1}</div>
          </div>
        );
      })}
      <MapLabel c={c} lon={37.5} lat={65.0} hi="बर्फ़" en="FROZEN" size={30} col="#cfe3ff" o={win(t, T.ghira, T.aur + 0.3, 0.3, 0.5)} />
      <Words t={t} words={[['तीन', T.teen], ['तरफ़', T.taraf], ['से', T.taraf + 0.36], ['घिरा', T.ghira]]} y={70} size={100} hl={[0]} hlCol={COL.russia} out={T.aur} en="CLOSED IN ON THREE SIDES" enAt={T.ghira + 0.1} />

      {/* the chain */}
      {chainO > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, height: 420, opacity: chainO, background: 'linear-gradient(180deg, rgba(7,9,12,0) 0%, rgba(7,9,12,0.55) 25%, rgba(7,9,12,0.55) 75%, rgba(7,9,12,0) 100%)' }} />
      )}
      {CHAIN.map((m, i) => {
        const cx = 960 + (i - 2.5) * 290;
        const k = clamp01((t - m.at + 0.08) / 0.35);
        if (k <= 0) return null;
        const x = clamp01((t - m.x) / 0.3);
        const fall = inOut((t - (T.dheere - 0.3 + i * 0.13)) / 0.5);
        if (fall >= 1) return null;
        const arrow = i > 0 ? clamp01((t - m.at + 0.25) / 0.3) * (1 - inOut((t - (T.dheere - 0.3 + (i - 1) * 0.13)) / 0.3)) : 0;
        return (
          <React.Fragment key={i}>
            {i > 0 && (
              <svg width={80} height={40} style={{ position: 'absolute', left: cx - 185, top: 435, opacity: arrow }}>
                <path d={`M6 20 L${6 + 60 * arrow} 20`} stroke={COL.gold} strokeWidth={6} strokeLinecap="round" />
                {arrow > 0.9 && <path d="M56 8 L70 20 L56 32" stroke={COL.gold} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              </svg>
            )}
            <div style={{ position: 'absolute', left: cx - 100, top: 355, width: 200, height: 330, transformOrigin: '50% 100%', transform: `perspective(900px) rotateX(${fall * 88}deg) scale(${back(k)})`, opacity: 1 - fall * 0.6 }}>
              <div style={{ position: 'absolute', left: 10, top: 0, width: 180, height: 180, borderRadius: 90, background: 'radial-gradient(circle at 40% 35%, #2a2f38, #12151a 70%)', border: `5px solid ${x > 0 ? '#8a8f98' : COL.gold}`, boxShadow: '0 10px 30px rgba(0,0,0,0.7)', filter: `grayscale(${x * 0.9}) brightness(${1 - 0.3 * x})` }}>
                <svg viewBox="0 0 100 100" width={120} height={120} style={{ position: 'absolute', left: 25, top: 25 }}><Glyph k={m.k} /></svg>
              </div>
              {x > 0 && (
                <svg width={180} height={180} style={{ position: 'absolute', left: 10, top: 0 }}>
                  <path d={`M38 38 L${38 + 104 * clamp01(x * 2)} ${38 + 104 * clamp01(x * 2)}`} stroke={COL.russia} strokeWidth={14} strokeLinecap="round" />
                  {x > 0.5 && <path d={`M142 38 L${142 - 104 * clamp01(x * 2 - 1)} ${38 + 104 * clamp01(x * 2 - 1)}`} stroke={COL.russia} strokeWidth={14} strokeLinecap="round" />}
                </svg>
              )}
              <div style={{ position: 'absolute', left: -40, right: -40, top: 196, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: i === 5 ? 40 : 46, color: '#fff', textShadow: '0 2px 10px #000' }}>
                {m.hi} {x > 0 && <span style={{ color: COL.russia, opacity: x }}>नहीं</span>}
              </div>
              <div style={{ position: 'absolute', left: -40, right: -40, top: 258, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>{x > 0 ? `NO ${m.en}` : m.en}</div>
            </div>
          </React.Fragment>
        );
      })}

      {/* Europe pulls ahead */}
      {lightsO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: lightsO }}>
          {LIGHTS.map(([lon, lat], i) => {
            const k = clamp01((t - T.europe + 0.1 - i * 0.035) / 0.3);
            const p = projLL(c, lon, lat);
            const tw = 0.8 + 0.2 * Math.sin(t * 5 + i * 1.7);
            return (
              <g key={i} opacity={k}>
                <circle cx={p.x} cy={p.y} r={22 * tw} fill="rgba(255,190,80,0.25)" />
                <circle cx={p.x} cy={p.y} r={6} fill="#fff1cc" style={{ filter: 'drop-shadow(0 0 6px rgba(255,200,90,1))' }} />
              </g>
            );
          })}
        </svg>
      )}
      <MapLabel c={c} lon={4.0} lat={47.0} hi="यूरोप" en="EUROPE" size={48} col="#ffe7a8" o={win(t, T.europe, T.saamne - 0.2, 0.3, 0.5)} />
      <Words t={t} words={[['धीरे-धीरे', T.dheere], ['यूरोप', T.europe], ['से', T.europe + 0.56], ['पीछे', T.peechhe]]} y={70} size={96} hl={[3]} hlCol={COL.russia} out={T.saamne - 0.3} en="SLOWLY FALLING BEHIND EUROPE" enAt={T.peechhe + 0.15} />
      {raceO > 0 && (
        <div style={{ position: 'absolute', left: 820, width: 1000, top: 800, opacity: raceO }}>
          {([['यूरोप', COL.gold, eu], ['रूस', COL.russia, ru]] as const).map(([hi, col, v], i) => (
            <div key={i} style={{ position: 'relative', height: 50, marginTop: i ? 14 : 0 }}>
              <div style={{ position: 'absolute', left: 0, width: 110, top: 2, fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', textShadow: '0 2px 8px #000' }}>{hi}</div>
              <div style={{ position: 'absolute', left: 120, right: 0, top: 14, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.12)' }} />
              <div style={{ position: 'absolute', left: 120, width: 880 * v, top: 14, height: 22, borderRadius: 11, background: col, boxShadow: `0 0 16px ${col}` }} />
            </div>
          ))}
          {t > T.peechhe - 0.1 && (
            <div style={{ position: 'absolute', left: 120 + 880 * ru + 10, width: Math.max(0, 880 * (eu - ru) - 20), top: 70, height: 0, borderTop: `3px dashed #fff`, opacity: clamp01((t - T.peechhe + 0.1) / 0.3) }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#ff5a6e', textShadow: '0 2px 8px #000' }}>पीछे</div>
            </div>
          )}
        </div>
      )}

      {/* the two jobs, and two hundred years */}
      {[0, 1].map((i) => {
        const k = cardIn(i);
        if (k <= 0) return null;
        const fl = flip(i);
        const sx = Math.abs(Math.cos(fl * Math.PI));
        const shown = fl >= 0.5;
        const cx = (i ? 1390 : 530) + (i ? 1 : -1) * 150 * apart;
        const sc = 1 - 0.25 * apart;
        const glow = win(t, T.kahani, T.bas, 0.3, 0.4) + (shown ? 0.4 * Math.max(0, 1 - (t - (i ? T.s2 : T.s1)) / 0.8) : 0) + pulse * 0.8;
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 260, top: 260, width: 520, height: 300, transform: `scale(${back(k) * sc}) scaleX(${sx})`, opacity: clamp01(k * 2) }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(160deg, #1d222b, #0f1217)', border: `4px solid ${shown ? COL.gold : 'rgba(255,255,255,0.75)'}`, boxShadow: `0 16px 40px rgba(0,0,0,0.75), 0 0 ${40 * glow}px rgba(255,210,63,${0.7 * glow})` }} />
            <div style={{ position: 'absolute', left: 24, top: 16, fontFamily: EN, fontWeight: 900, fontSize: 20, letterSpacing: 4, color: COL.gold }}>{`JOB ${i + 1}`}</div>
            {!shown ? (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: EN, fontWeight: 900, fontSize: 150, color: 'rgba(255,255,255,0.9)' }}>{i + 1}</div>
            ) : (
              <>
                <svg viewBox="0 0 100 100" width={110} height={110} style={{ position: 'absolute', left: 205, top: 36 }}>
                  {i === 0 ? <Glyph k="sea" /> : <Glyph k="tech" />}
                </svg>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff' }}>{i ? 'यूरोप को पकड़ना' : 'समुंदर तक पहुँचना'}</div>
                <div style={{ position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', fontFamily: EN, fontWeight: 700, fontSize: 16, letterSpacing: 4, color: 'rgba(255,255,255,0.75)' }}>{i ? 'CATCH UP WITH EUROPE' : 'REACH THE SEA'}</div>
              </>
            )}
          </div>
        );
      })}
      {lineO > 0 && (
        <svg width={1920} height={300} style={{ position: 'absolute', left: 0, top: 640, opacity: lineO }}>
          <path d={`M300 80 L${300 + 1320 * lineF} 80`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((j) => {
            const x = 300 + j * 330, o = clamp01((lineF - j * 0.24) / 0.05);
            return (
              <g key={j} opacity={o}>
                <path d={`M${x} 62 L${x} 98`} stroke="#fff" strokeWidth={j % 4 ? 3 : 6} />
                <text x={x} y={140} textAnchor="middle" fontFamily={EN} fontWeight={800} fontSize={j % 4 ? 26 : 34} fill={j % 4 ? 'rgba(255,255,255,0.7)' : COL.gold}>{1700 + j * 50}</text>
              </g>
            );
          })}
          <text x={960} y={40} textAnchor="middle" fontFamily={HI} fontWeight={800} fontSize={54} fill={COL.gold} opacity={clamp01((t - T.sau) / 0.3)} style={{ filter: 'drop-shadow(0 2px 8px #000)' }}>अगले 200 साल</text>
        </svg>
      )}
      <Words t={t} words={[['रूस', 263.3], ['के', 263.78], ['सामने', T.saamne], ['दो', T.do], ['काम', T.kaam]]} y={70} size={96} hl={[3, 4]} out={T.agle} en="TWO JOBS AHEAD" enAt={T.kaam + 0.1} />
      <Words t={t} words={[['उसकी', 267.66], ['कहानी', T.kahani]]} y={70} size={96} hl={[2]} out={T.s1 - 0.05} en="THE STORY OF THE NEXT TWO CENTURIES" enAt={T.kahani + 0.1} />

      {/* the man who will start both */}
      {qIn > 0 && (
        <div style={{ position: 'absolute', left: 960 - 150, top: 260, width: 300, height: 300, transform: `scale(${back(qIn)})` }}>
          <svg width={300} height={300}>
            <defs>
              <clipPath id="s18q"><circle cx={150} cy={150} r={138} /></clipPath>
            </defs>
            <circle cx={150} cy={150} r={142} fill="#1a1e25" stroke={COL.gold} strokeWidth={6} style={{ filter: `drop-shadow(0 0 ${18 + 22 * pulse}px rgba(255,210,63,0.75))` }} />
            <g clipPath="url(#s18q)" fill="#05070a">
              <ellipse cx={150} cy={128} rx={52} ry={62} />
              <path d="M40 300 Q46 206 150 196 Q254 206 260 300 Z" />
            </g>
            <text x={150} y={176} textAnchor="middle" fontFamily={EN} fontWeight={900} fontSize={110} fill={COL.gold}>?</text>
          </svg>
        </div>
      )}
      {link > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {[0, 1].map((i) => {
            const x0 = i ? 1540 - 195 : 380 + 195, x1 = i ? 960 + 150 : 960 - 150;
            return <path key={i} d={`M${x0} 410 L${x0 + (x1 - x0) * link} 410`} stroke={COL.gold} strokeWidth={5} strokeDasharray="10 12" opacity={0.9} />;
          })}
        </svg>
      )}
      <Words t={t} words={[['एक', 273.12], ['ऐसे', T.aise], ['इंसान', T.insaan], ['की', T.insaan + 0.38]]} y={70} size={100} hl={[2]} en="ONE MAN TO START BOTH" enAt={T.dono} />
      {t > T.dono - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 50, color: '#fff', textShadow: '0 2px 12px #000', opacity: clamp01((t - T.dono + 0.1) / 0.3) }}>
          दोनों <span style={{ color: COL.gold }}>एक साथ</span>
        </div>
      )}

      <YearTag v={1700} o={win(t, S18_T0, T.agle - 0.2, 0.01, 0.3) + win(t, T.bas, NEVER, 0.4, 0.1)} />
      <PrevEnd src="russia/fx/s17_end.jpg" t={t} t0={S18_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders around 1700 simplified · city lights illustrative`} />
    </AbsoluteFill>
  );
};
