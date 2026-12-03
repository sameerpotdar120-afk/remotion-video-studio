import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_SE } from './S17';
import { COL_ALLY } from './S21';

/** Scene 22 (5:43.51–6:11.27): "Pehli takkar Narva me hoti hai. Saamne hai Sweden ka jawaan Raja, Charles XII. Uske paas sirf
 * kareeb 10,000 sainik hain. Russian sena usse kai guna badi hai. Kaagaz par ye ladai Russia ki thi. Par us din barfeela
 * toofan aata hai, aur hawa seedhe Russian sainikon ke chehre par. Swedes usi toofan ki aad me hamla karte hain. Kuch hi
 * ghanton me Russian sena bikhar jaati hai, aur Swedes lagbhag saari Russian topein chheen le jaate hain."
 * The board dives to Narva: crossed swords, "पहली टक्कर" → Charles XII's portrait rises on the Swedish side, name box →
 * ~10,000 yellow figures against a wall of red ones, "कई गुना" → "on paper, Russia's" (a gold tick) → the Narva shot pops
 * up out of the board: the blizzard, wind straight into the Russian lines → back on the board, yellow arrows → the Veo
 * charge out of the storm → the red line breaks and scatters; the Russian guns turn yellow and are dragged away. */
export const S22_T0 = 343.51, S22_T1 = 371.27;
export const S22_DUR = S22_T1 - S22_T0;
const NEVER = 1e9;
const T = {
  pehli: 343.51, takkar: 343.85, narva: 344.25, saamne: 345.25, sweden: 346.36, jawaan: 346.84, raja: 347.2, charles: 347.53,
  paas: 349.4, sirf: 349.69, kareeb: 350.05, das: 350.38, hazaar: 350.65, sainik: 351.02, russian: 351.84, sena: 352.25, kai: 353.05,
  guna: 353.38, badi: 353.65, kaagaz: 354.44, par: 354.82, ladai: 355.13, russia: 355.42, thi: 356.02, aur: 356.56, barfeela: 357.13,
  toofan: 357.87, hawa: 359.15, seedhe: 359.49, sainikon: 360.55, chehre: 361.13, swedes: 362.11, aad: 363.49, hamla: 363.93,
  kuch: 364.93, ghante: 365.29, bikhar: 366.65, swedes2: 367.91, saari: 368.84, topein: 369.71, chheen: 370.02,
};
const POP0 = 356.45, POP1 = 361.85;      // the blizzard at Narva
const CLIP0 = 362.75, CLIP1 = 365.75;    // the Veo charge
const NARVA: [number, number] = [28.2, 59.38];

// prettier-ignore
const KEYS: CK[] = [
  K(343.51, 31.0, 55.5, 4700, 30),    // where scene 21 ended
  K(345.0, 27.6, 59.0, 1300, 40),     // dive to Narva
  K(349.0, 27.4, 59.1, 1250, 40),
  K(356.3, 27.5, 59.1, 1200, 41),
  K(362.0, 27.7, 59.2, 1150, 41),
  K(366.0, 27.8, 59.25, 1150, 41),
  K(371.27, 27.6, 59.2, 1300, 40),
];

/** a little soldier with a musket, drawn in code */
const Man: React.FC<{ x: number; y: number; col: string; s?: number; o?: number }> = ({ x, y, col, s = 1, o = 1 }) => (
  <svg width={34 * s} height={54 * s} viewBox="0 0 34 54" style={{ position: 'absolute', left: x - 17 * s, top: y - 54 * s, opacity: o, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.6))' }}>
    <circle cx={14} cy={8} r={6.5} fill={col} />
    <path d="M5 20 Q14 14 23 20 L22 38 L6 38 Z" fill={col} />
    <path d="M7 38 L6 52 M19 38 L21 52" stroke={col} strokeWidth={5} strokeLinecap="round" />
    <path d="M26 2 L26 40" stroke="#ddd" strokeWidth={2.4} />
  </svg>
);
/** a field gun, drawn in code */
const Gun: React.FC<{ x: number; y: number; col: string; o: number; flip?: boolean }> = ({ x, y, col, o, flip }) => (
  <svg width={64} height={40} viewBox="0 0 64 40" style={{ position: 'absolute', left: x - 32, top: y - 34, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.7))' }}>
    <path d="M6 18 L50 10 L52 18 L8 26 Z" fill="#2b2b2b" stroke={col} strokeWidth={2.5} />
    <circle cx={22} cy={28} r={10} fill="none" stroke={col} strokeWidth={4} />
    <path d="M22 18 L22 38 M12 28 L32 28" stroke={col} strokeWidth={2} />
  </svg>
);

export const S22: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S22_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.5);
  const sc = 1200 / c.mpp;                 // the schematic battle scales with the camera
  const nv = projLL(c, ...NARVA);

  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.45, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.5, line: 0.85 },
    { rings: GEO.plc1700, col: COL_ALLY, o: 0.45, hatch: true, line: 0.85 },
  ];

  // the clash
  const swO = win(t, T.takkar - 0.1, T.saamne + 0.3, 0.25, 0.4);
  // Charles XII
  const chK = clamp01((t - T.saamne + 0.1) / 0.45);
  const chO = win(t, T.saamne - 0.1, POP0 - 0.1, 0.3, 0.3);
  const chName = clamp01((t - T.charles + 0.1) / 0.3);
  // the odds
  const oddsO = win(t, T.paas - 0.1, POP0 - 0.1, 0.3, 0.3);
  const tick = clamp01((t - T.russia) / 0.35);
  // the board battle (after the blizzard shot)
  const lineO = win(t, POP1 - 0.1, NEVER, 0.3, 0.1);
  const brk = clamp01((t - T.bikhar + 0.4) / 1.4);
  const arr = inOut((t - T.swedes + 0.05) / 0.9);
  const arrO = win(t, T.swedes - 0.1, CLIP0 + 0.1, 0.2, 0.2) + win(t, CLIP1, T.saari, 0.3, 0.5);
  const gunsK = clamp01((t - T.swedes2 + 0.1) / 0.3);
  const take = inOut((t - T.saari) / 1.5);
  const storm = win(t, T.aur - 0.3, T.bikhar, 0.6, 0.8);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} night={0.2 * storm} />
      <Shade c={c} />

      {/* the first clash */}
      <Pin c={c} lon={NARVA[0]} lat={NARVA[1]} o={win(t, T.narva - 0.1, POP0, 0.3, 0.2) + win(t, POP1 + 0.1, NEVER, 0.3, 0.1)} hi="नार्वा" en="NARVA · NOVEMBER 1700" size={34} side="r" />
      {swO > 0 && (
        <svg width={150} height={150} style={{ position: 'absolute', left: nv.x - 75, top: nv.y - 190, opacity: swO, transform: `scale(${back(clamp01((t - T.takkar + 0.05) / 0.3))})` }}>
          <circle cx={75} cy={75} r={58} fill="rgba(12,14,18,0.8)" stroke="#fff" strokeWidth={4} />
          <path d="M42 42 L108 108 M108 42 L42 108" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          <path d="M36 58 L58 36 M92 36 L114 58" stroke={COL.gold} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
      <Words t={t} words={[['पहली', T.pehli], ['टक्कर', T.takkar], ['नार्वा', T.narva], ['में', T.narva + 0.48]]} y={70} size={104} hl={[2]} out={T.saamne} en="THE FIRST CLASH: NARVA" enAt={T.narva + 0.2} />

      {/* Charles XII */}
      {chO > 0 && (
        <div style={{ position: 'absolute', left: 360, top: 190, width: 280, height: 280, opacity: chO, transform: `translateY(${(1 - inOut(chK)) * 60}px) scale(${0.6 + 0.4 * back(chK)})` }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 140, background: '#1a1e25', border: `6px solid ${COL_SE}`, boxShadow: `0 0 34px rgba(242,193,78,0.55), 0 14px 30px rgba(0,0,0,0.7)` }} />
          <div style={{ position: 'absolute', left: 10, top: 10, width: 260, height: 260, borderRadius: 130, overflow: 'hidden' }}>
            <Img src={staticFile(IMG('25'))} style={{ position: 'absolute', width: 2068, left: -903, top: 22, filter: 'contrast(1.05) saturate(0.85)' }} />
          </div>
          {chName > 0 && (
            <div style={{ position: 'absolute', left: -80, right: -80, top: 286, textAlign: 'center', opacity: chName, transform: `translateY(${(1 - chName) * 14}px)` }}>
              <div style={{ display: 'inline-block', padding: '6px 24px 4px', borderRadius: 8, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 48, lineHeight: 1.05, color: '#111' }}>चार्ल्स XII</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 3, color: '#444' }}>KING OF SWEDEN · AGE 18</div>
              </div>
              <div style={{ marginTop: 6, fontFamily: EN, fontSize: 13, color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 6px #000' }}>AI illustration</div>
            </div>
          )}
        </div>
      )}
      <Words t={t} words={[['स्वीडन', T.sweden], ['का', T.sweden + 0.31], ['जवान', T.jawaan], ['राजा', T.raja]]} y={70} size={100} hl={[2]} hlCol={COL_SE} out={T.paas - 0.1} en="SWEDEN'S YOUNG KING" enAt={T.charles} />

      {/* ~10,000 against many times more */}
      {oddsO > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: oddsO }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 560, height: 420, background: 'linear-gradient(180deg, rgba(7,9,12,0) 0%, rgba(7,9,12,0.6) 30%, rgba(7,9,12,0.6) 100%)' }} />
          {Array.from({ length: 10 }, (_, i) => {
            const k = clamp01((t - T.das + 0.1 - i * 0.04) / 0.25);
            return k > 0 ? <Man key={i} x={330 + (i % 5) * 72} y={760 + Math.floor(i / 5) * 86} col={COL_SE} s={1.3} o={k} /> : null;
          })}
          <div style={{ position: 'absolute', left: 300, width: 400, top: 870, textAlign: 'center', opacity: clamp01((t - T.hazaar) / 0.3) }}>
            <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 64, color: COL_SE, textShadow: '0 4px 14px #000' }}>~10,000</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff', textShadow: '0 2px 8px #000' }}>स्वीडिश सैनिक</div>
          </div>
          <div style={{ position: 'absolute', left: 860, top: 760, fontFamily: EN, fontWeight: 900, fontSize: 60, color: 'rgba(255,255,255,0.8)', opacity: clamp01((t - T.russian + 0.1) / 0.3) }}>VS</div>
          {Array.from({ length: 48 }, (_, i) => {
            const k = clamp01((t - T.russian - (i % 8) * 0.03 - Math.floor(i / 8) * 0.1) / 0.25);
            return k > 0 ? <Man key={i} x={1060 + (i % 8) * 74} y={610 + Math.floor(i / 8) * 64} col={COL.russia} s={1.1} o={k} /> : null;
          })}
          <div style={{ position: 'absolute', left: 1060, width: 560, top: 990, textAlign: 'center', opacity: clamp01((t - T.kai + 0.1) / 0.3) }}>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#ff8d99', textShadow: '0 2px 8px #000' }}>कई गुना बड़ी रूसी सेना</span>
          </div>
          {tick > 0 && (
            <svg width={200} height={200} viewBox="0 0 200 200" style={{ position: 'absolute', left: 1240, top: 530, transform: `scale(${back(tick)})`, filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.7))' }}>
              <circle cx={100} cy={100} r={80} fill="rgba(12,14,18,0.85)" stroke={COL.gold} strokeWidth={8} />
              <path d={`M58 104 L88 134 L146 70`} stroke={COL.gold} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={160} strokeDashoffset={160 * (1 - tick)} />
            </svg>
          )}
        </div>
      )}
      <Words t={t} words={[['सिर्फ़', T.sirf], ['क़रीब', T.kareeb], ['10,000', T.das]]} y={70} size={100} hl={[2]} hlCol={COL_SE} out={T.russian - 0.1} en="ONLY ABOUT 10,000 MEN" enAt={T.hazaar} />
      <Words t={t} words={[['रूसी', T.russian], ['सेना', T.sena], ['कई', T.kai], ['गुना', T.guna], ['बड़ी', T.badi]]} y={70} size={100} hl={[2, 3]} hlCol={COL.russia} out={T.kaagaz - 0.1} en="THE RUSSIAN ARMY: MANY TIMES BIGGER" enAt={T.badi} />
      <Words t={t} words={[['कागज़', T.kaagaz], ['पर', T.par], ['लड़ाई', T.ladai], ['रूस', T.russia], ['की', T.russia + 0.45], ['थी', T.thi]]} y={70} size={100} hl={[3]} hlCol={COL.russia} out={POP0 + 0.1} en="ON PAPER, RUSSIA'S BATTLE" enAt={T.russia + 0.2} />

      {/* the blizzard */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={nv.x} ay={nv.y} tilt={c.tilt} push={0.07} truck={0.8} fx="snow" fxAmt={1.8}
        grade="contrast(1.06) saturate(0.8) brightness(0.95)"
        layers={[
          { src: PLATE('23'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('24'), x: 1060, y: 430, w: 700, depth: 70, blur: 2.2, flip: true, o: 0.55 },
        ]}
        title={{ hi: 'बर्फ़ीला तूफ़ान', en: 'A BLIZZARD · NARVA, 30 NOVEMBER 1700', x: 1100, y: 110, at: T.barfeela, size: 96 }}>
        {/* the wind, straight into the Russian lines */}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: 70 }, (_, i) => {
            const sp = 1700 + 900 * rnd(i + 3), y0 = 80 + 900 * rnd(i + 11), ph = rnd(i + 21);
            const x = 2100 - (((t - POP0) * sp + ph * 2600) % 2600), len = 120 + 160 * rnd(i + 31);
            return <path key={i} d={`M${x} ${y0} l${len} ${-len * 0.12}`} stroke="rgba(255,255,255,0.5)" strokeWidth={1.5 + 2 * rnd(i + 41)} strokeLinecap="round" />;
          })}
        </svg>
      </Shot>
      {t > POP0 && t < POP1 + 0.2 && (
        <Words t={t} words={[['हवा', T.hawa], ['सीधे', T.seedhe], ['रूसी', T.seedhe + 0.67], ['सैनिकों', T.sainikon], ['के', T.sainikon + 0.43], ['चेहरे', T.chehre], ['पर', T.chehre + 0.36]]} y={850} size={76} hl={[5]} out={POP1 - 0.1} en="WIND AND SNOW STRAIGHT INTO RUSSIAN FACES" enAt={T.sainikon} />
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3) + win(t, CLIP0 + 0.1, CLIP1, 0.3, 0.3)} text={t < POP1 + 0.3 ? 'IMAGE' : 'VIDEO'} />

      {/* the board: the Russian line, the Swedish attack out of the storm, the line breaks, the guns taken */}
      {lineO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: lineO }}>
          {Array.from({ length: 34 }, (_, i) => {
            const a = -1.05 + (2.1 * i) / 33;
            const bx = nv.x - 150 * sc + Math.cos(a) * -40 * sc, by = nv.y + Math.sin(a) * 210 * sc;
            const d = brk * (60 + 260 * rnd(i + 5)) * sc;
            const dir = 0.35 * (rnd(i + 9) - 0.5) + (i % 3 === 0 ? 0.6 : 0);
            return <circle key={i} cx={bx + Math.cos(dir) * d} cy={by + Math.sin(dir) * d * 0.7} r={7 * sc} fill={COL.russia} stroke="#fff" strokeWidth={1.5} opacity={1 - 0.45 * brk} />;
          })}
        </svg>
      )}
      {arrO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: Math.min(1, arrO) }}>
          {[-130, 0, 130].map((dy, i) => {
            const x0 = nv.x - 720 * sc, x1 = nv.x - (200 - 160 * brk) * sc, y = nv.y + dy * sc;
            const xe = x0 + (x1 - x0) * clamp01(arr * 1.1 - i * 0.05);
            return <path key={i} d={`M${x0} ${y} L${xe - 30} ${y} L${xe - 30} ${y - 22} L${xe + 14} ${y} L${xe - 30} ${y + 22} L${xe - 30} ${y} Z`} fill={COL_SE} stroke={COL_SE} strokeWidth={14} strokeLinejoin="round" opacity={0.95} />;
          })}
        </svg>
      )}
      {lineO > 0 && gunsK > 0 && Array.from({ length: 10 }, (_, i) => {
        const gx = nv.x - (110 - (i % 5) * 26) * sc + (i < 5 ? 0 : 30 * sc), gy = nv.y - 150 * sc + i * 32 * sc;
        const k = clamp01(take * 1.3 - i * 0.03);
        const x = gx + (-640 * sc) * k, y = gy + Math.sin(k * Math.PI) * -30;
        return <Gun key={i} x={x} y={y} col={k > 0.15 ? COL_SE : '#ff6b78'} o={gunsK} flip />;
      })}
      <Clip T0={S22_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V07.mp4" from={1.6} enter="dive" exit="dive" grade="contrast(1.05) saturate(0.85)" />
      {t > CLIP0 && t < CLIP1 + 0.2 && (
        <Words t={t} words={[['तूफ़ान', T.aad - 0.74], ['की', T.aad - 0.2], ['आड़', T.aad], ['में', T.aad + 0.22], ['हमला', T.hamla]]} y={850} size={84} hl={[4]} hlCol={COL_SE} out={CLIP1 - 0.1} en="THE SWEDES ATTACK UNDER COVER OF THE STORM" enAt={T.hamla} />
      )}
      <Words t={t} words={[['कुछ', T.kuch], ['ही', T.kuch + 0.2], ['घंटों', T.ghante], ['में', T.ghante + 0.35]]} y={70} size={96} hl={[2]} out={365.85} en="WITHIN A FEW HOURS" enAt={T.ghante + 0.2} />
      <Words t={t} words={[['स्वीड्स', T.swedes], ['हमला', T.swedes + 0.42]]} y={70} size={100} hl={[0]} hlCol={COL_SE} out={CLIP0 + 0.1} en="THE SWEDES ATTACK" enAt={T.swedes + 0.3} />
      <Words t={t} words={[['रूसी', 365.98], ['सेना', 366.36], ['बिखर', T.bikhar], ['गई', T.bikhar + 0.37]]} y={70} size={104} hl={[2]} hlCol={COL.russia} out={T.swedes2 - 0.05} en="THE RUSSIAN ARMY BROKE" enAt={T.bikhar + 0.2} />
      <Words t={t} words={[['लगभग', 368.36], ['सारी', T.saari], ['तोपें', T.topein], ['छीन', T.chheen], ['लीं', T.chheen + 0.34]]} y={70} size={104} hl={[2, 3]} hlCol={COL_SE} en="NEARLY ALL THE RUSSIAN GUNS, TAKEN" enAt={T.chheen + 0.1} />
      <PrevEnd src="russia/fx/s21_end.jpg" t={t} t0={S22_T0} dur={0.3} />
      <YearTag v={1700} o={win(t, S22_T0, POP0, 0.01, 0.3) + win(t, CLIP1, NEVER, 0.3, 0.1)} />
      <Credit text={`${CREDIT_MAP} · borders simplified · the battle drawn as a diagram, not to scale`} />
    </AbsoluteFill>
  );
};
