import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { Face } from './S25';
import { Crown, NameBox } from './S32';

/** Scene 39 (12:15.70–12:34.60): "Aur ab wo kahani jiska vaada humne shuru mein kiya tha. 1801. Catherine ka beta Paul ab
 * Russia ka Emperor hai. Aur Paul ki dosti ho gayi hai France ke ek tezi se uthte General se, Napoleon. Dono ka dushman ek
 * hai, Britain. Aur Britain ki sabse badi daulat kahan thi? Bharat mein."
 * The board pulls back to Russia above India, the frame-0 picture, with a rewind chip → 1801: Paul's medallion at St
 * Petersburg, crowned → a gold line to Napoleon at Paris, a handshake in the middle → both lines turn on London: one enemy →
 * a line from London to India: India inside its official boundary, the Company's lands in pink, coins piling on Bengal. */
export const S39_T0 = 735.7, S39_T1 = 754.6;
export const S39_DUR = S39_T1 - S39_T0;
const NEVER = 1e9;
const T = {
  aur: 735.7, kahani: 736.62, vaada: 737.52, shuru: 738.18, y1801: 739.58, catherine: 740.73, beta: 741.25, paul: 741.51,
  russia: 742.22, emperor: 742.82, aur2: 743.44, paul2: 743.89, dosti: 744.35, france: 745.33, tezi: 746.35, uthte: 746.93,
  general: 747.24, napoleon: 747.91, dono: 748.84, dushman: 749.67, ek: 750.0, britain: 750.53, aur3: 751.25, britain2: 751.76,
  sabse: 752.25, badi: 752.69, daulat: 752.85, kahan: 753.16, thi: 753.4, bharat: 753.58, mein: 754.09,
};
export const PAUL = { w: 560, l: -201, tp: 27 };          // IMG 46
export const NAPO = { src: 'russia/img/NP02.png', w: 3680, l: -1604, tp: -77 };  // the creator's NP02 layer, face only
const SPB: [number, number] = [30.32, 59.94], PAR: [number, number] = [2.35, 48.86], LON: [number, number] = [-0.13, 51.51];
const CAL: [number, number] = [88.36, 22.57];

// prettier-ignore
const KEYS: CK[] = [
  K(735.7, 48.0, 54.0, 11000, 28),    // where scene 38 ended
  K(738.6, 66.0, 40.0, 12500, 28),    // Russia above India: the picture from frame 0
  K(740.4, 50.0, 50.0, 10500, 29),
  K(742.6, 28.0, 57.5, 4200, 32),     // Paul at St Petersburg
  K(745.6, 16.0, 54.0, 6800, 30),     // a line to Paris
  K(748.6, 13.0, 53.5, 6600, 30),
  K(750.8, 12.0, 53.0, 7200, 30),     // both turn on London
  K(752.6, 45.0, 38.0, 13500, 28),    // London to India
  K(754.6, 80.0, 23.5, 6200, 31),
];

const FRIEND = curve([SPB, [17.0, 57.6], PAR], 16);
const ON_LON_A = curve([SPB, [14.0, 58.5], [4.0, 55.0], LON], 12);
const ON_LON_B = curve([PAR, [1.6, 50.0], LON], 8);
const TO_INDIA = curve([LON, [-12.0, 40.0], [-20.0, 10.0], [10.0, -36.0], [45.0, -20.0], [68.0, 8.0], [80.0, 13.0], CAL], 10);

export const S39: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S39_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const inO = win(t, T.aur, NEVER, 0.6, 0.1);
  const eicO = win(t, T.daulat - 0.3, NEVER, 0.4, 0.1);
  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: 0.24 + 0.3 * zf, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.08 + 0.12 * zf, line: 0.5 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.08 + 0.16 * zf, line: 0.6 },
    { rings: GEO.india, col: COL.india, o: 0.4 * inO, line: 0.9 * inO },
    ...Object.values(GEO.eic1801).map((rings) => ({ rings, col: COL.eic, o: 0.85 * eicO, wipe: { lon: CAL[0], lat: CAL[1], g: clamp01((t - T.daulat + 0.3) / 1.0), R: 3.5e6 }, line: eicO }) as FillSpec),
  ];
  const turn = clamp01((t - T.dushman + 0.1) / 0.8);
  const lines: LineSpec[] = [
    { ring: FRIEND, f: inOut(clamp01((t - T.dosti + 0.2) / 1.0)), col: COL.gold, w: 9, dash: '16 10', glow: true, o: win(t, T.dosti - 0.2, T.dono + 0.4, 0.2, 0.4) },
    { ring: ON_LON_A, f: inOut(turn), col: COL.gold, w: 8, head: true, glow: true, o: win(t, T.dushman - 0.1, T.aur3 + 0.6, 0.2, 0.5) },
    { ring: ON_LON_B, f: inOut(turn), col: COL.gold, w: 8, head: true, glow: true, o: win(t, T.dushman - 0.1, T.aur3 + 0.6, 0.2, 0.5) },
    { ring: TO_INDIA, f: inOut(clamp01((t - T.britain2) / 1.7)), col: COL.eic, w: 9, dash: '14 10', head: true, glow: true, o: win(t, T.britain2 - 0.1, NEVER, 0.2, 0.1) },
  ];

  const spb = projLL(c, ...SPB), par = projLL(c, ...PAR), lon = projLL(c, ...LON), cal = projLL(c, ...CAL);
  const paulO = win(t, T.paul - 0.25, T.aur3 + 0.4, 0.25, 0.4), paulK = clamp01((t - T.paul + 0.25) / 0.4);
  const napO = win(t, T.napoleon - 0.3, T.aur3 + 0.4, 0.25, 0.4), napK = clamp01((t - T.napoleon + 0.3) / 0.4);
  const mid = projLL(c, 17.0, 56.0);
  const shakeK = clamp01((t - T.dosti) / 0.4);
  const swordK = clamp01((t - T.ek + 0.1) / 0.35);
  const R = 82;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* back to the promise */}
      <MapLabel c={c} lon={79.0} lat={22.0} hi="भारत" en="INDIA" size={40} o={win(t, T.kahani, T.y1801, 0.3, 0.4)} />
      {t < T.catherine + 0.3 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: win(t, T.vaada - 0.2, T.catherine, 0.25, 0.3) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '10px 26px 8px', borderRadius: 14, background: 'rgba(12,14,18,0.88)', border: `3px solid ${COL.gold}`, transform: `scale(${back(clamp01((t - T.vaada + 0.2) / 0.35))})` }}>
            <svg width={64} height={44} viewBox="0 0 64 44"><path d="M30 4 L4 22 L30 40 Z M60 4 L34 22 L60 40 Z" fill={COL.gold} /></svg>
            <div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>22,000 कोसैक्स → भारत</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 4, color: 'rgba(255,255,255,0.65)' }}>THE PROMISE FROM 0:00</div>
            </div>
          </div>
        </div>
      )}
      <Words t={t} words={[['और', T.aur], ['अब', 735.76], ['वो', 736.28], ['कहानी', T.kahani], ['जिसका', T.vaada - 0.44], ['वादा', T.vaada], ['हमने', 737.86], ['शुरू', T.shuru], ['में', 738.5], ['किया', 738.64], ['था', 738.86]]} y={70} size={92} hl={[3, 5]} hlCol={COL.gold} out={T.y1801 - 0.25} en="AND NOW, THE STORY WE PROMISED AT THE START" enAt={T.vaada} />
      <Words t={t} words={[['1801', T.y1801]]} y={70} size={150} hl={[0]} hlCol={COL.gold} out={T.catherine - 0.25} en="1801" enAt={T.y1801 + 0.1} />

      {/* Paul, Emperor */}
      <Face x={spb.x + 150} y={spb.y - 170} r={R} src={IMG('46')} w={PAUL.w} l={PAUL.l} tp={PAUL.tp} ring={t > T.emperor ? COL.gold : COL.russia} o={paulO} k={paulK} />
      <Crown x={spb.x + 150} y={spb.y - 170 - R - 26} s={0.45 * back(clamp01((t - T.emperor + 0.1) / 0.35))} o={paulO * clamp01((t - T.emperor + 0.1) / 0.2)} />
      <NameBox x={spb.x + 150} y={spb.y - 170 + R + 8} hi="पॉल I" en="PAUL I · EMPEROR" o={paulO * clamp01((t - T.paul) / 0.3)} />
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.paul - 0.2, T.aur3 + 0.4, 0.3, 0.4)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={22} side="l" col="#fff" />
      <Words t={t} words={[['कैथरीन', T.catherine], ['का', 741.05], ['बेटा', T.beta], ['पॉल', T.paul], ['अब', 741.89], ['रूस', T.russia], ['का', 742.62], ['एम्परर', T.emperor], ['है', 743.25]]} y={70} size={96} hl={[3, 7]} hlCol={COL.gold} out={T.aur2 - 0.05} en="CATHERINE'S SON PAUL IS NOW EMPEROR OF RUSSIA" enAt={T.paul} />

      {/* friends with Napoleon */}
      {shakeK > 0 && t < T.dono + 0.5 && (
        <svg width={120} height={90} viewBox="0 0 120 90" style={{ position: 'absolute', left: mid.x - 60, top: mid.y - 45, opacity: win(t, T.dosti, T.dono + 0.4, 0.2, 0.4), transform: `scale(${back(shakeK)}) rotate(${4 * Math.sin(t * 9)}deg)`, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.7))' }}>
          <circle cx={60} cy={45} r={42} fill="rgba(12,14,18,0.9)" stroke={COL.gold} strokeWidth={4} />
          <path d="M24 50 L44 36 L60 42 L76 34 L96 48 M44 36 L58 54 L70 50 M60 42 L72 56 L82 50" stroke={COL.gold} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <Face x={par.x + 190} y={par.y - 30} r={R} src={NAPO.src} w={NAPO.w} l={NAPO.l} tp={NAPO.tp} ring="#8f6fe0" o={napO} k={napK} />
      <NameBox x={par.x + 190} y={par.y - 30 + R + 8} hi="नेपोलियन" en="NAPOLEON · FRANCE" o={napO * clamp01((t - T.napoleon) / 0.3)} />
      <Pin c={c} lon={PAR[0]} lat={PAR[1]} o={win(t, T.france - 0.2, T.aur3 + 0.4, 0.3, 0.4)} hi="फ़्रांस" en="PARIS" size={22} side="r" col="#fff" />
      <Words t={t} words={[['और', T.aur2], ['पॉल', T.paul2], ['की', 744.2], ['दोस्ती', T.dosti], ['हो', 744.69], ['गई', 744.87], ['है', 745.0]]} y={70} size={104} hl={[3]} hlCol={COL.gold} out={T.france - 0.05} en="AND PAUL HAS MADE A FRIEND" enAt={T.dosti} />
      <Words t={t} words={[['फ़्रांस', T.france], ['के', 745.87], ['एक', 746.11], ['तेज़ी', T.tezi], ['से', 746.69], ['उठते', T.uthte], ['जनरल', T.general], ['से', 747.67]]} y={70} size={96} hl={[0, 6]} hlCol={COL.gold} out={T.napoleon - 0.25} en="A FAST-RISING GENERAL OF FRANCE" enAt={T.general} />
      <Words t={t} words={[['नेपोलियन', T.napoleon]]} y={70} size={140} hl={[0]} hlCol={COL.gold} out={T.dono - 0.3} en="NAPOLEON" enAt={T.napoleon + 0.1} />

      {/* one enemy: Britain */}
      {swordK > 0 && (
        <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: 'absolute', left: lon.x - 75, top: lon.y - 250, opacity: win(t, T.ek - 0.1, T.aur3 + 0.5, 0.15, 0.4), transform: `scale(${back(swordK)})`, transformOrigin: '75px 150px', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.7))' }}>
          <circle cx={75} cy={70} r={58} fill="rgba(12,14,18,0.9)" stroke={COL.russia} strokeWidth={5} />
          <g stroke="#fff" strokeWidth={8} strokeLinecap="round">
            <path d="M42 38 L104 100 M108 38 L46 100" />
            <path d="M36 88 L56 108 M114 88 L94 108" stroke={COL.gold} />
          </g>
        </svg>
      )}
      <Pin c={c} lon={LON[0]} lat={LON[1]} o={win(t, T.dushman - 0.1, NEVER, 0.3, 0.1)} hi="ब्रिटेन" en="BRITAIN · LONDON" size={t > T.britain - 0.1 && t < T.aur3 + 0.3 ? 32 : 24} side="l" col={t > T.britain - 0.1 ? COL.eic : '#fff'} />
      <Words t={t} words={[['दोनों', T.dono], ['का', 749.51], ['दुश्मन', T.dushman], ['एक', T.ek], ['है', 750.38]]} y={70} size={110} hl={[2, 3]} hlCol={COL.russia} out={T.britain - 0.3} en="THEY HAVE ONE ENEMY" enAt={T.dushman} />
      <Words t={t} words={[['ब्रिटेन', T.britain]]} y={70} size={140} hl={[0]} hlCol={COL.eic} out={T.aur3 - 0.25} en="BRITAIN" enAt={T.britain + 0.1} />

      {/* Britain's greatest wealth: India */}
      {eicO > 0 && (
        <svg width={260} height={200} viewBox="0 0 260 200" style={{ position: 'absolute', left: cal.x - 300, top: cal.y - 110, opacity: eicO }}>
          {Array.from({ length: 9 }, (_, i) => {
            const k = clamp01((t - T.daulat - 0.12 * i) / 0.3), col = i % 3, row = Math.floor(i / 3);
            const x = 70 + col * 46 + row * 22, y = 160 - row * 22 - (1 - inOut(k)) * 120;
            return (
              <g key={i} opacity={k > 0 ? 1 : 0}>
                <ellipse cx={x} cy={y + 6} rx={26} ry={9} fill="#8a6a1f" />
                <ellipse cx={x} cy={y} rx={26} ry={9} fill={COL.gold} stroke="#8a6a1f" strokeWidth={2} />
              </g>
            );
          })}
        </svg>
      )}
      <MapLabel c={c} lon={90.6} lat={20.4} hi="कंपनी का राज" en="EAST INDIA COMPANY, 1801" size={28} col="#ffc0de" o={win(t, T.bharat - 0.1, NEVER, 0.3, 0.1)} />
      <Words t={t} words={[['और', T.aur3], ['ब्रिटेन', T.britain2], ['की', 752.11], ['सबसे', T.sabse], ['बड़ी', T.badi], ['दौलत', T.daulat], ['कहाँ', T.kahan], ['थी', T.thi]]} y={70} size={96} hl={[5, 6]} hlCol={COL.gold} out={T.bharat - 0.25} en="AND WHERE WAS BRITAIN'S GREATEST WEALTH?" enAt={T.daulat} />
      <Words t={t} words={[['भारत', T.bharat], ['में', T.mein]]} y={70} size={140} hl={[0]} hlCol={COL.india} en="IN INDIA" enAt={T.bharat + 0.1} />

      <YearTag v={1801} o={clamp01((t - T.y1801) / 0.3)} />
      <PrevEnd src="russia/fx/s38_end.jpg" t={t} t0={S39_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified; India's boundary as per the Government of India · Paul I, Napoleon: AI illustration`} />
    </AbsoluteFill>
  );
};
