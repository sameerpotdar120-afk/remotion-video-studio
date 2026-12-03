import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, alongR, proj, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LL1, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, inOut, useFonts, win } from './Kit';

/** Scene 5 (0:36.16–0:58.42): "Ye chaaron baatein ek hi kahani ke hisse hain. Kahani Russian Empire ki, jo Baltic Sea
 * se Pacific Ocean tak phaila tha. Aaj hum teen sawaalon ke jawaab dhoondhenge: Russia itna bada bana kaise? Teen sau
 * saal tak tika kyon raha? Aur phir sirf aath din mein gira kyon? Aur haan, wo baais hazaar Cossacks Bharat tak kyon
 * nahin pahunche? Ye bhi."
 * The four previews stand on the map as medallions and a red thread ties them into one story → the empire grows from
 * Moscow, 1613 → 1914, Baltic to Pacific → "3 सवाल" → each question lands word by word with its picture (growth arrows,
 * the 300-year bar, a crack and the red draining) → the bonus question: down to Orenburg, the Cossack route stops
 * short of India, the riders pop up out of the board and fold back. */
export const S05_T0 = 36.16, S05_T1 = 58.42;
export const S05_DUR = S05_T1 - S05_T0;
const COL_DIM = '#23262c';

// prettier-ignore
const KEYS: CK[] = [
  K(36.16, 90.5, 55.0, 9600, 20),     // where scene 4 ended
  K(38.3, 89.0, 55.0, 9400, 20),
  K(39.3, 62.0, 56.0, 7400, 24),      // 1613: Moscow's corner
  K(41.2, 84.0, 56.0, 9800, 22),
  K(42.7, 98.0, 55.0, 11000, 20),     // Baltic to Pacific
  K(46.4, 96.0, 55.0, 10600, 20),
  K(53.5, 94.0, 54.0, 10200, 21),
  K(55.2, 66.0, 38.5, 6000, 32),      // down to Orenburg and India
  K(58.42, 67.0, 37.5, 5700, 33),
];

/** the empire's growth: [time it wipes in, era] */
const ERA: [number, string][] = [[38.55, '1613'], [39.2, '1700'], [39.75, '1725'], [40.25, '1796'], [40.75, '1815'], [41.25, '1856'], [41.75, '1881'], [42.25, '1914']];
const ringsOf = (y: string) => (y === '1914' ? GEO.russia1914 : GEO.era[y]);

/** the four previews: clip stills / card on their places, in story order */
const MED = [
  { src: 'russia/fx/thumb_cossack.jpg', lon: 55.1, lat: 51.77, dx: 70, dy: 150, at: 36.2, y: '1801' },
  { src: 'russia/fx/thumb_fire.jpg', lon: 37.62, lat: 55.75, dx: -190, dy: 120, at: 36.42, y: '1812' },
  { src: 'russia/fx/thumb_ship.jpg', lon: 129.5, lat: 34.3, dx: -140, dy: -120, at: 36.64, y: '1905' },
  { src: IMG('03'), lon: 30.32, lat: 59.94, dx: -150, dy: -150, at: 36.86, y: '1917', card: true },
];

const Q: { n: string; hi: [string, number][]; en: string; end: number; gold?: boolean }[] = [
  { n: '1', hi: [['रूस', 46.64], ['इतना', 47.09], ['बड़ा', 47.49], ['बना', 47.73], ['कैसे?', 48.11]], en: 'HOW DID RUSSIA GET SO BIG?', end: 48.9 },
  { n: '2', hi: [['300', 49.0], ['साल', 49.35], ['तक', 49.65], ['टिका', 49.87], ['क्यों', 50.36], ['रहा?', 50.51]], en: 'WHY DID IT LAST 300 YEARS?', end: 51.15 },
  { n: '3', hi: [['सिर्फ़', 51.55], ['8', 52.22], ['दिन', 52.6], ['में', 52.84], ['गिरा', 53.04], ['क्यों?', 53.4]], en: 'WHY DID IT FALL IN JUST 8 DAYS?', end: 53.75 },
  { n: '+', hi: [['22,000', 54.76], ['कोसैक', 55.58], ['भारत', 56.11], ['तक', 56.55], ['क्यों', 56.71], ['नहीं', 56.87], ['पहुँचे?', 57.04]], en: "WHY DIDN'T 22,000 COSSACKS REACH INDIA?", end: 57.6, gold: true },
];

/** a question: lands big in the lower third word by word, then shrinks into the list at the top left */
const Question: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const q = Q[i];
  const t0 = q.hi[0][1];
  if (t < t0 - 0.15) return null;
  const m = inOut((t - q.end) / 0.5);
  const size = 66 - 34 * m;
  const left = 960 + (70 - 960) * m, y0 = q.gold ? 950 : 770, top = y0 + (168 + i * 62 - y0) * m;
  const chip = q.gold ? COL.gold : COL.russia;
  return (
    <div style={{ position: 'absolute', left, top, transform: `translate(${-50 * (1 - m)}%, -50%)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center',
      padding: `${6 + 4 * (1 - m)}px ${18 + 8 * (1 - m)}px ${4 + 4 * (1 - m)}px ${10}px`, borderRadius: 14, background: `rgba(12,14,18,${0.55 + 0.25 * m})`, opacity: clamp01((t - t0 + 0.15) / 0.2) }}>
      <div style={{ width: size * 1.05, height: size * 1.05, borderRadius: size, background: chip, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: size * 0.72, color: q.gold ? COL.ink : '#fff', marginRight: size * 0.35, transform: `scale(${back(clamp01((t - t0 + 0.15) / 0.3))})` }}>{q.n}</div>
      <div>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: '#fff', textShadow: '0 3px 16px rgba(0,0,0,0.8)' }}>
          {q.hi.map(([w, at], k) => {
            const p = clamp01((t - at + 0.06) / 0.2);
            const num = /^[0-9,]+$/.test(w);
            return <span key={k} style={{ display: 'inline-block', marginRight: size * 0.24, opacity: p, transform: `translateY(${(1 - easeOut(p)) * 24}px)`, fontFamily: num ? NUM : HI, color: num ? COL.gold : '#fff' }}>{w}</span>;
          })}
        </div>
        <div style={{ fontFamily: EN, fontWeight: 700, fontSize: Math.max(11, size * 0.24), letterSpacing: 3, color: 'rgba(255,255,255,0.72)', opacity: clamp01((t - q.hi[q.hi.length - 1][1]) / 0.3) }}>{q.en}</div>
      </div>
    </div>
  );
};

/** the Romanov bar again, short: 1613 → 1917, "300 साल" */
const Bar: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, 48.95, 51.2, 0.3, 0.35);
  if (o <= 0) return null;
  const x0 = 520, x1 = 1400, y = 940, f = inOut((t - 49.05) / 1.2);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: y, width: x1 - x0, height: 18, borderRadius: 9, background: 'rgba(12,14,18,0.85)', border: '2px solid rgba(255,255,255,0.35)', overflow: 'hidden' }}>
        <div style={{ width: `${f * 100}%`, height: '100%', background: `linear-gradient(90deg, ${COL.russia}, #ff4d5e)` }} />
      </div>
      {([[x0, '1613', 1], [x1, '1917', clamp01((f - 0.9) * 10)]] as const).map(([x, y0, oo], i) => (
        <div key={i} style={{ position: 'absolute', left: x - 60, width: 120, top: y + 24, textAlign: 'center', fontFamily: NUM, fontSize: 30, color: COL.gold, opacity: oo }}>{y0}</div>
      ))}
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 150, width: 300, top: y + 22, textAlign: 'center', fontFamily: NUM, fontSize: 34, color: '#fff', opacity: clamp01((t - 49.35) / 0.25) }}>
        300 <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 28 }}>साल</span>
      </div>
    </div>
  );
};

// growth arrows out of Moscow (Q1), the crack (Q3), the Cossack road that stops short of India (bonus)
const GROW = [
  curve([[39, 56.5], [60, 59.5], [90, 61], [120, 61.5], [150, 62.5], [168, 65]]),
  curve([[36.5, 56.3], [33, 58.4], [29.2, 60.2]]),
  curve([[37.6, 54.6], [37.2, 50.5], [34.6, 46.0]]),
  curve([[40.5, 53.8], [51, 49.5], [59, 44.5], [66, 40.5]]),
];
const CRACK = LL1([[24, 57], [33, 60.5], [41, 56], [50, 61], [58, 55.5], [68, 60], [79, 54.5], [90, 58.5], [101, 53.5], [112, 57.5], [124, 52.5], [136, 55], [146, 50]]);
const ROAD = curve([[55.1, 51.77], [58.5, 46.5], [60.36, 41.38], [64.42, 39.77], [68.5, 36.6], [72.23, 33.89]]);
const STOP = 0.8;

export const S05: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S05_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  // the empire: scene 4's drained grey hands over to the growth from Moscow; Q3 drains it again
  const drain = clamp01((t - 53.05) / 0.7);
  const pulse = 0.14 * Math.max(0, 1 - Math.abs(t - 47.6) / 0.4);
  const empO = (0.62 + pulse) * (1 - drain);
  const fills: FillSpec[] = [];
  fills.push({ rings: GEO.russia1914, col: COL_DIM, o: 0.35 * (1 - clamp01((t - 38.4) / 0.6)) + 0.32 * drain, line: 0.3 * drain });
  fills.push({ rings: GEO.india, col: COL.india, o: 0.62 * win(t, 54.05, 99, 0.5, 0.1), wipe: { lon: 77.2, lat: 28.6, g: (t - 54.05) / 0.8, R: 5e6 }, line: 0.9 });
  ERA.forEach(([te, y], i) => {
    if (t < te) return;
    const g = (t - te) / 0.6;
    const gNext = i < ERA.length - 1 ? clamp01((t - ERA[i + 1][0]) / 0.6) : 0;
    fills.push({ rings: ringsOf(y), col: COL.russia, o: empO, grp: 'emp', wipe: { lon: 37.62, lat: 55.75, g, R: i ? 1.9e7 : 3e6 }, line: 0.85 * (1 - gNext) * (1 - 0.7 * drain) });
  });

  const lines: LineSpec[] = [];
  const gw = win(t, 47.45, 48.95, 0.1, 0.3);
  GROW.forEach((r, i) => lines.push({ ring: r, f: inOut((t - 47.45 - i * 0.08) / 0.75), col: '#fff', w: 7, head: true, o: gw }));
  lines.push({ ring: CURVE_BP, f: inOut((t - 42.0) / 0.85), col: '#fff', w: 6, head: true, o: win(t, 42.0, 43.85, 0.05, 0.35) });
  lines.push({ ring: CRACK, f: clamp01((t - 52.9) / 0.3), col: '#fff', w: 5, glow: true, o: 1 - clamp01((t - 53.35) / 0.4) });
  lines.push({ ring: ROAD, f: STOP * inOut((t - 54.3) / 1.1), col: COL.gold, w: 7, dash: '4 16', o: win(t, 54.3, 99, 0.1, 0.1) });

  // the medallions: the four previews as one story
  const pts = MED.map((m) => { const p = projLL(c, m.lon, m.lat); return { px: p.x, py: p.y, x: p.x + m.dx, y: p.y + m.dy }; });
  const gather = inOut((t - 38.15) / 0.45);
  const mosc = projLL(c, 37.62, 55.75);
  const thread = clamp01((t - 37.04) / 0.85);
  const tp = pts.map((p) => [p.x + (mosc.x - p.x) * gather, p.y + (mosc.y - p.y) * gather]);
  const segL = tp.slice(1).map((p, i) => Math.hypot(p[0] - tp[i][0], p[1] - tp[i][1]));
  const totL = segL.reduce((a, b) => a + b, 0);

  const stopP = proj(c, ...alongR(ROAD, STOP));
  const ore = projLL(c, 55.1, 51.77);
  const dim = 0.5 * win(t, 43.9, 46.55, 0.4, 0.5) + 0.18 * win(t, 46.4, 53.7, 0.4, 0.5);
  const qHead = win(t, 44.4, 99, 0.25, 0.1);
  const qm = inOut((t - 45.7) / 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* places */}
      <MapLabel c={c} lon={19.0} lat={57.6} hi="बाल्टिक सागर" en="BALTIC SEA" size={40} o={win(t, 41.1, 43.85, 0.25, 0.35)} />
      <MapLabel c={c} lon={163} lat={47} hi="प्रशांत महासागर" en="PACIFIC OCEAN" size={40} o={win(t, 41.98, 43.85, 0.25, 0.35)} />
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, 38.45, 39.9, 0.25, 0.35)} hi="मॉस्को" en="MOSCOW" size={36} />
      <Pin c={c} lon={55.1} lat={51.77} o={win(t, 54.2, 99, 0.3, 0.1)} hi="ओरेनबर्ग" en="ORENBURG" size={36} side="l" />
      <MapLabel c={c} lon={79} lat={23.5} hi="भारत" en="INDIA" size={52} o={win(t, 54.4, 99, 0.35, 0.1)} />
      {t > 57.3 && (
        <div style={{ position: 'absolute', left: stopP.x - 34, top: stopP.y - 34, width: 68, height: 68, borderRadius: 34, background: COL.gold, border: `3px solid ${COL.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: NUM, fontSize: 50, color: COL.ink, transform: `scale(${back(clamp01((t - 57.3) / 0.35))})`, boxShadow: '0 0 30px rgba(255,210,63,0.6)' }}>?</div>
      )}

      {/* the four previews, tied by one red thread, gathered into Moscow */}
      {t < 38.65 && (
        <AbsoluteFill style={{ opacity: 1 - clamp01((t - 38.4) / 0.25) }}>
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            {pts.map((p, i) => <line key={i} x1={p.px} y1={p.py} x2={tp[i][0]} y2={tp[i][1]} stroke="#fff" strokeOpacity={0.8 * clamp01((t - MED[i].at) / 0.25) * (1 - gather)} strokeWidth={2.5} />)}
            {thread > 0 && (
              <polyline points={tp.map((p) => p.join(',')).join(' ')} fill="none" stroke={COL.russia} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={`${totL * thread} ${totL + 10}`} style={{ filter: `drop-shadow(0 0 8px ${COL.russia})` }} />
            )}
          </svg>
          {MED.map((m, i) => {
            const k = clamp01((t - m.at) / 0.3);
            if (k <= 0) return null;
            const s = back(k) * (1 - 0.75 * gather), d = 150;
            return (
              <React.Fragment key={i}>
                <div style={{ position: 'absolute', left: pts[i].px - 7, top: pts[i].py - 7, width: 14, height: 14, borderRadius: 7, background: '#fff', border: `3px solid ${COL.ink}`, opacity: k * (1 - gather) }} />
                <div style={{ position: 'absolute', left: tp[i][0] - d / 2, top: tp[i][1] - d / 2, width: d, height: d, transform: `scale(${s})` }}>
                  <div style={{ width: d, height: d, borderRadius: d, overflow: 'hidden', border: '5px solid #fff', background: '#15181d', boxShadow: '0 10px 30px rgba(0,0,0,0.7)' }}>
                    <Img src={staticFile(m.src)} style={m.card ? { width: d * 1.25, marginLeft: -d * 0.125, marginTop: -4 } : { width: d, height: d, objectFit: 'cover' }} />
                  </div>
                  <div style={{ position: 'absolute', left: -40, right: -40, top: d + 4, textAlign: 'center', fontFamily: NUM, fontSize: 36, color: COL.gold, textShadow: '0 2px 10px #000', opacity: 1 - gather }}>{m.y}</div>
                </div>
              </React.Fragment>
            );
          })}
        </AbsoluteFill>
      )}

      {/* "Russian Empire", the year */}
      <Words t={t} words={[['रूसी', 39.42], ['साम्राज्य', 39.98]]} y={58} size={88} out={43.75} en="THE RUSSIAN EMPIRE" enAt={40.2} />
      <YearTag v={yearAt(ERA.map(([te, y]) => [te, Number(y)]), t, 0.28)} o={win(t, 38.5, 43.75, 0.3, 0.35)} />

      {/* "3 सवाल": big, then the header of the list */}
      <AbsoluteFill style={{ background: '#05070a', opacity: dim }} />
      {qHead > 0 && (
        <div style={{ position: 'absolute', left: 960 + (70 - 960) * qm, top: 470 + (84 - 470) * qm, transform: `translate(${-50 * (1 - qm)}%, -50%)`, display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', opacity: qHead }}>
          <span style={{ fontFamily: NUM, fontSize: 300 - 236 * qm, lineHeight: 1, color: COL.gold, transform: `scale(${back(clamp01((t - 44.47) / 0.35))})`, display: 'inline-block', textShadow: '0 8px 40px rgba(0,0,0,0.7)' }}>3</span>
          <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 150 - 108 * qm, color: '#fff', marginLeft: 30 - 16 * qm, opacity: clamp01((t - 44.84) / 0.25), textShadow: '0 6px 30px rgba(0,0,0,0.8)' }}>सवाल</span>
          <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 34 - 20 * qm, letterSpacing: 4, color: 'rgba(255,255,255,0.75)', marginLeft: 24 - 10 * qm, opacity: clamp01((t - 45.3) / 0.3) }}>THREE QUESTIONS</span>
        </div>
      )}
      <Bar t={t} />

      {/* the bonus: the riders stand up out of Orenburg and fold back in */}
      <Clip T0={S05_T0} t={t} t0={55.5} t1={56.95} src="russia/veo/cossacks_live.mp4" from={1.2} enter="popup" exit="fold" ax={ore.x} ay={ore.y} tilt={32} grade="contrast(1.05) saturate(0.9)" />

      {Q.map((_, i) => <Question key={i} t={t} i={i} />)}

      <PrevEnd src="russia/fx/s04_end.jpg" t={t} t0={S05_T0} dur={0.4} />
      <AiTag o={win(t, 36.2, 38.5, 0.2, 0.25)} text="IMAGE" />
      <AiTag o={win(t, 55.5, 57.4, 0.2, 0.25)} text="VIDEO" />
      <Credit text={`${CREDIT_MAP}; borders 1613–1914 simplified · stills and riders: AI video · Nicholas II: AI illustration`} />
    </AbsoluteFill>
  );
};

// the Baltic → Pacific span arrow
const CURVE_BP = curve([[24, 60.5], [55, 63.5], [95, 66], [135, 64], [168, 59]]);
