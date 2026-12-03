import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_SE } from './S17';

/** Scene 25 (6:54.38–7:18.40): "1708 mein Charles laut kar aata hai. Is baar wo seedha Russia ke andar ghusta hai, Ukraine ki
 * taraf. Aur wahan Cossacks ka Hetman, Mazepa, Peter ka saath chhod kar Charles se mil jaata hai. Par Russians ek chaal chalte
 * hain: Sweden se aa raha saamaan aur rasad ka kafila raaste mein hi pakad kar loot lete hain. Charles ki sena ab dushman ke
 * desh mein hai. Bina khaane aur baarood ke. 1709..."
 * The Swedish arrow comes back out of Poland, through Minsk and Mogilev, then bends south into Ukraine → the Cossack
 * Hetmanate lights blue; Mazepa's portrait rises between Peter and Charles: the red tie snaps, a gold one forms, the
 * Hetmanate turns Swedish → the convoy rolls down from Riga, wagon by wagon; a red arrow hits it at Lesnaya, the wagons
 * scatter → the Swedish army sits alone in Ukraine, red all round: no bread, no powder → 1709. */
export const S25_T0 = 414.38, S25_T1 = 438.4;
export const S25_DUR = S25_T1 - S25_T0;
const NEVER = 1e9;
const T = {
  mein: 414.38, charles: 414.73, laut: 415.09, aata: 415.56, is: 416.33, baar: 416.53, wo: 416.82, seedha: 416.98, russia: 417.45,
  andar: 418.02, ghusta: 418.35, ukraine: 419.04, taraf: 419.64, aur: 420.31, wahan: 420.45, cossacks: 420.96, hetman: 421.62,
  mazepa: 422.45, peter: 422.89, saath: 423.65, chhod: 423.93, charles2: 424.4, mil: 425.07, jaata: 425.33, par: 425.69,
  russians: 426.2, ek: 426.73, chaal: 426.96, chalte: 427.29, sweden: 428.05, aa: 428.75, saamaan: 429.09, aur2: 429.65,
  rasad: 429.84, kafila: 430.13, raaste: 430.71, pakad: 431.64, loot: 432.09, lete: 432.38, charles3: 433.11, sena: 433.67,
  ab: 433.98, dushman: 434.24, desh: 434.8, bina: 435.64, khaane: 435.93, barood: 436.64, y1709: 437.75,
};
const LES: [number, number] = [30.85, 53.44], CAMP: [number, number] = [34.0, 50.37], BAT: [number, number] = [32.88, 51.34];

// prettier-ignore
const KEYS: CK[] = [
  K(414.38, 28.4, 59.1, 2600, 33),    // where scene 24 ended: the Baltic
  K(416.2, 26.0, 54.4, 3400, 31),     // Poland and Belarus
  K(418.4, 29.5, 53.4, 3200, 32),
  K(420.3, 32.2, 51.6, 2500, 34),     // Ukraine
  K(422.3, 32.8, 51.3, 2300, 35),
  K(425.6, 32.4, 51.6, 2600, 34),
  K(427.6, 29.0, 54.6, 3700, 31),     // wide: Riga down to Ukraine
  K(430.4, 29.4, 54.4, 3300, 32),
  K(431.6, 30.7, 53.7, 1800, 36),     // Lesnaya
  K(432.9, 31.0, 53.5, 1900, 36),
  K(434.2, 33.4, 51.2, 2700, 33),     // the army alone in Ukraine
  K(437.3, 33.9, 50.6, 2200, 35),
  K(438.4, 34.2, 50.1, 1900, 36),
];

const MARCH = curve([[21.01, 52.23], [23.83, 53.68], [25.6, 53.8], [27.56, 53.9], [29.0, 54.0], [30.33, 53.9]], 8);
const SOUTH = curve([[30.33, 53.9], [31.6, 53.3], [32.97, 52.58], [33.4, 51.6], [33.8, 50.9], [34.0, 50.37]], 8);
const CONVOY = curve([[24.1, 56.95], [25.6, 56.2], [27.0, 55.5], [28.6, 54.9], [30.3, 54.2], [30.85, 53.44]], 8);
const CONVOY_ON = curve([[30.85, 53.44], [31.9, 53.0], [32.97, 52.58]], 6);
const STRIKE = curve([[33.6, 54.6], [32.4, 54.1], [31.5, 53.7], [30.95, 53.48]], 6);
// the Cossack Hetmanate, 1708 (left-bank Ukraine, simplified)
const HET = [curve([[30.5, 50.4], [30.9, 51.5], [31.8, 52.2], [32.9, 52.5], [33.9, 52.2], [34.5, 51.3], [35.4, 50.3], [35.1, 49.4], [33.7, 49.0], [32.2, 49.2], [31.0, 49.7], [30.5, 50.4]], 4)];
const COL_COS = '#4FA3E0';

/** a supply wagon, drawn in code */
const Wagon: React.FC<{ x: number; y: number; o: number; red: number; rot?: number; roll: number }> = ({ x, y, o, red, rot = 0, roll }) => (
  <svg width={74} height={50} viewBox="0 0 74 50" style={{ position: 'absolute', left: x - 37, top: y - 44, opacity: o, transform: `rotate(${rot}deg) scale(1.35)`, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.75))' }}>
    <path d="M10 26 Q12 6 37 6 Q62 6 64 26 Z" fill={red > 0.5 ? '#7a2a30' : '#e9dfc4'} stroke="#3a2a18" strokeWidth={2} />
    <rect x={6} y={25} width={62} height={10} rx={2} fill="#6b4322" stroke="#3a2a18" strokeWidth={2} />
    {[18, 56].map((cx) => (
      <g key={cx} transform={`rotate(${roll} ${cx} 40)`}>
        <circle cx={cx} cy={40} r={8} fill="none" stroke="#2a1d10" strokeWidth={3} />
        <path d={`M${cx - 8} 40 L${cx + 8} 40 M${cx} 32 L${cx} 48`} stroke="#2a1d10" strokeWidth={2} />
      </g>
    ))}
  </svg>
);

/** a round icon that gets crossed out: bread or a powder keg */
const NoIcon: React.FC<{ x: number; y: number; t: number; at: number; o: number; kind: 'bread' | 'keg'; hi: string; en: string }> = ({ x, y, t, at, o, kind, hi, en }) => {
  if (o <= 0) return null;
  const k = back(clamp01((t - at + 0.2) / 0.3));
  const xk = clamp01((t - at - 0.15) / 0.3);
  return (
    <div style={{ position: 'absolute', left: x - 85, top: y - 85, width: 170, opacity: o, transform: `scale(${k})`, textAlign: 'center' }}>
      <svg width={170} height={170} viewBox="0 0 170 170">
        <circle cx={85} cy={85} r={78} fill="rgba(12,14,18,0.86)" stroke="#fff" strokeWidth={4} />
        {kind === 'bread' ? (
          <g>
            <path d="M38 98 Q36 62 85 58 Q134 62 132 98 Q132 110 85 112 Q38 110 38 98 Z" fill="#c98a3c" stroke="#6b4322" strokeWidth={3} />
            <path d="M62 72 L70 90 M84 68 L90 88 M104 72 L108 90" stroke="#f3d29a" strokeWidth={4} strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M55 52 Q85 44 115 52 Q122 85 115 118 Q85 126 55 118 Q48 85 55 52 Z" fill="#7a5230" stroke="#3a2a18" strokeWidth={3} />
            <path d="M52 66 Q85 60 118 66 M50 104 Q85 110 120 104" stroke="#2b2b2b" strokeWidth={6} fill="none" />
            <text x={85} y={92} textAnchor="middle" fontFamily={EN} fontWeight={900} fontSize={20} fill="#e9dfc4">POWDER</text>
          </g>
        )}
        <path d={`M30 30 L${30 + 110 * clamp01(xk * 2)} ${30 + 110 * clamp01(xk * 2)}`} stroke={COL.russia} strokeWidth={14} strokeLinecap="round" />
        {xk > 0.5 && <path d={`M140 30 L${140 - 110 * clamp01(xk * 2 - 1)} ${30 + 110 * clamp01(xk * 2 - 1)}`} stroke={COL.russia} strokeWidth={14} strokeLinecap="round" />}
      </svg>
      <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 8px #000', marginTop: 4 }}>{hi}</div>
      <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>{en}</div>
    </div>
  );
};

/** a portrait in a ring */
export const Face: React.FC<{ x: number; y: number; r: number; src: string; w: number; l: number; tp: number; ring: string; o: number; k: number }> = ({ x, y, r, src, w, l, tp, ring, o, k }) => {
  if (o <= 0) return null;
  const s = r / 130;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `translateY(${(1 - inOut(k)) * 40}px) scale(${0.6 + 0.4 * back(k)})` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: '#1a1e25', border: `${6 * s}px solid ${ring}`, boxShadow: `0 0 30px ${ring}88, 0 14px 30px rgba(0,0,0,0.7)` }} />
      <div style={{ position: 'absolute', left: 10 * s, top: 10 * s, width: 2 * r - 20 * s, height: 2 * r - 20 * s, borderRadius: r, overflow: 'hidden' }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', width: w * s, left: l * s, top: tp * s, filter: 'contrast(1.05) saturate(0.85)' }} />
      </div>
    </div>
  );
};

export const S25: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S25_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.5);

  const turn = clamp01((t - T.mil + 0.1) / 0.6);
  const hetO = win(t, T.cossacks - 0.2, NEVER, 0.4, 0.1);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.5, line: 0.85 },
    { rings: GEO.plc1700, col: COL_SE, o: 0.25, hatch: true, line: 0.6 },
    { rings: HET, col: COL_COS, o: 0.6 * hetO * (1 - turn), line: 0.9 * (1 - turn) },
    { rings: HET, col: COL_SE, o: 0.5 * turn, line: 0.9 * turn },
  ];
  const lines: LineSpec[] = [
    { ring: MARCH, f: inOut(clamp01((t - T.laut + 0.1) / 1.9)), col: COL_SE, w: 13, head: t < T.ukraine - 0.6, glow: true, o: win(t, T.laut - 0.2, T.par, 0.1, 0.5) },
    { ring: SOUTH, f: inOut(clamp01((t - T.andar) / 1.7)), col: COL_SE, w: 13, head: true, glow: true, o: win(t, T.andar - 0.1, T.par, 0.1, 0.5) + win(t, T.charles3 - 0.3, NEVER, 0.4, 0.1) },
    { ring: CONVOY, f: inOut(clamp01((t - T.sweden + 0.2) / 2.2)), col: COL.gold, w: 7, dash: '18 12', o: win(t, T.sweden - 0.3, T.charles3, 0.2, 0.5) },
    { ring: CONVOY_ON, f: 1, col: COL.gold, w: 6, dash: '6 12', o: 0.6 * win(t, T.kafila, T.pakad, 0.3, 0.2) },
    { ring: STRIKE, f: inOut(clamp01((t - T.pakad + 0.35) / 0.45)), col: COL.russia, w: 15, head: true, glow: true, o: win(t, T.pakad - 0.28, T.charles3, 0.08, 0.5) },
  ];

  const les = projLL(c, ...LES), camp = projLL(c, ...CAMP);
  const hit = clamp01((t - T.pakad + 0.05) / 0.4);
  const scatter = clamp01((t - T.loot + 0.05) / 0.5);
  const cardO = win(t, T.mazepa - 0.25, T.par + 0.1, 0.25, 0.35);
  const snap = clamp01((t - T.chhod) / 0.35);
  const tie = clamp01((t - T.charles2 + 0.05) / 0.45);
  const year = yearAt([[S25_T0, 1708], [T.y1709, 1709]], t, 0.6);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Charles comes back: straight into Russia, then south */}
      <Words t={t} words={[['1708', T.mein - 0.3], ['में', T.mein], ['चार्ल्स', T.charles], ['लौटकर', T.laut], ['आता', T.aata], ['है', T.aata + 0.22]]} y={70} size={104} hl={[0, 2]} hlCol={COL_SE} out={T.is - 0.05} en="1708: CHARLES COMES BACK" enAt={T.laut} />
      <Words t={t} words={[['इस', T.is], ['बार', T.baar], ['वो', T.wo], ['सीधा', T.seedha], ['रूस', T.russia], ['के', T.andar - 0.15], ['अंदर', T.andar], ['घुसता', T.ghusta], ['है', T.ghusta + 0.3]]} y={70} size={96} hl={[3, 6]} hlCol={COL.russia} out={T.ukraine - 0.05} en="THIS TIME STRAIGHT INTO RUSSIA" enAt={T.andar} />
      <Words t={t} words={[['यूक्रेन', T.ukraine], ['की', T.ukraine + 0.47], ['तरफ़', T.taraf]]} y={70} size={110} hl={[0]} hlCol={COL.gold} out={T.wahan - 0.05} en="TOWARDS UKRAINE" enAt={T.taraf} />
      <Pin c={c} lon={30.33} lat={53.9} o={win(t, T.seedha, T.ukraine + 0.4, 0.3, 0.3)} hi="मोगिलेव" en="MOGILEV" size={24} side="l" />

      {/* the Hetmanate; Mazepa changes sides */}
      <MapLabel c={c} lon={33.4} lat={50.3} hi="कोसैक हेटमैनेट" en="COSSACK HETMANATE" size={32} o={win(t, T.cossacks, T.mazepa - 0.2, 0.3, 0.3) + win(t, T.par + 0.1, T.russians + 0.3, 0.3, 0.3)} col={t < T.mil ? '#bfe2ff' : COL.gold} />
      <Pin c={c} lon={BAT[0]} lat={BAT[1]} o={win(t, T.hetman, T.mazepa - 0.2, 0.3, 0.2)} hi="बटुरिन" en="BATURYN · MAZEPA'S CAPITAL" size={24} side="r" />
      <Words t={t} words={[['वहाँ', T.wahan], ['कोसैक्स', T.cossacks], ['का', T.cossacks + 0.53], ['हेटमैन', T.hetman]]} y={70} size={100} hl={[1, 3]} hlCol={COL_COS} out={T.mazepa - 0.1} en="THE HETMAN OF THE COSSACKS" enAt={T.hetman} />
      {cardO > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: cardO }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(7,9,12,0.45)' }} />
          {/* the ties: red to Peter snaps, gold to Charles forms */}
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            {snap < 1 && <>
              <path d={`M560 470 L${560 + 140 * (1 - snap * 0.3)} ${470 + 60 * snap}`} stroke={COL.russia} strokeWidth={9} strokeLinecap="round" opacity={win(t, T.peter - 0.1, NEVER, 0.2, 0.1) * (1 - snap)} />
              <path d={`M${830 - 130 * (1 - snap * 0.3)} ${470 + 60 * snap} L830 470`} stroke={COL.russia} strokeWidth={9} strokeLinecap="round" opacity={win(t, T.peter - 0.1, NEVER, 0.2, 0.1) * (1 - snap)} />
            </>}
            <path d={`M1090 470 L${1090 + (1360 - 1090) * inOut(tie)} 470`} stroke={COL.gold} strokeWidth={9} strokeLinecap="round" opacity={tie > 0 ? 1 : 0} />
          </svg>
          <Face x={560} y={470} r={95} src={IMG('19')} w={727} l={-157} tp={-5} ring={COL.russia} o={win(t, T.peter - 0.2, NEVER, 0.25, 0.1) * (1 - 0.55 * snap)} k={clamp01((t - T.peter + 0.2) / 0.35)} />
          <Face x={1360} y={470} r={95} src={IMG('25')} w={1909} l={-834} tp={20} ring={COL_SE} o={win(t, T.charles2 - 0.2, NEVER, 0.25, 0.1)} k={clamp01((t - T.charles2 + 0.2) / 0.35)} />
          <Face x={960} y={460} r={130} src={IMG('28')} w={744} l={-283} tp={-16} ring={t < T.mil ? COL_COS : COL.gold} o={1} k={clamp01((t - T.mazepa + 0.25) / 0.4)} />
          <div style={{ position: 'absolute', left: 660, width: 600, top: 606, textAlign: 'center', opacity: clamp01((t - T.mazepa) / 0.3) }}>
            <div style={{ display: 'inline-block', padding: '6px 24px 4px', borderRadius: 8, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 48, lineHeight: 1.05, color: '#111' }}>माज़ेपा</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 3, color: '#444' }}>IVAN MAZEPA · HETMAN OF THE COSSACKS</div>
            </div>
            <div style={{ marginTop: 6, fontFamily: EN, fontSize: 13, color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 6px #000' }}>AI illustration</div>
          </div>
          {[['पीटर', 'PETER I', 560, T.peter], ['चार्ल्स XII', 'CHARLES XII', 1360, T.charles2]].map(([hi, en, x, at]) => (
            <div key={en as string} style={{ position: 'absolute', left: (x as number) - 150, width: 300, top: 578, textAlign: 'center', opacity: clamp01((t - (at as number)) / 0.3) }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 3px 8px #000' }}>{hi}</div>
              <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>{en}</div>
            </div>
          ))}
        </div>
      )}
      <Words t={t} words={[['पीटर', T.peter], ['का', T.peter + 0.64], ['साथ', T.saath], ['छोड़कर', T.chhod]]} y={70} size={100} hl={[3]} hlCol={COL.russia} out={T.charles2 - 0.05} en="LEAVES PETER'S SIDE" enAt={T.chhod} />
      <Words t={t} words={[['चार्ल्स', T.charles2], ['से', T.mil - 0.2], ['मिल', T.mil], ['जाता', T.jaata], ['है', T.jaata + 0.25]]} y={70} size={100} hl={[0]} hlCol={COL_SE} out={T.par - 0.02} en="AND JOINS CHARLES" enAt={T.mil} />

      {/* the convoy from Riga, caught at Lesnaya */}
      <Words t={t} words={[['पर', T.par], ['रूसी', T.russians], ['एक', T.ek], ['चाल', T.chaal], ['चलते', T.chalte], ['हैं', T.chalte + 0.3]]} y={70} size={100} hl={[3]} hlCol={COL.russia} out={T.sweden - 0.05} en="BUT THE RUSSIANS MAKE A MOVE" enAt={T.chaal} />
      <Pin c={c} lon={24.1} lat={56.95} o={win(t, T.sweden - 0.2, T.pakad, 0.3, 0.3)} hi="रीगा" en="RIGA" size={26} side="l" />
      {t > T.sweden - 0.2 && t < T.charles3 + 0.3 && Array.from({ length: 6 }, (_, i) => {
        const go = clamp01((t - T.sweden - i * 0.18) / 3.4);
        const stop = Math.min(go, clamp01((T.pakad - T.sweden - i * 0.18) / 3.4));
        const fr = inOut(stop) * (0.97 - i * 0.07);
        if (fr <= 0) return null;
        const [ax, ay] = alongR(CONVOY, Math.max(0, fr));
        const p = proj(c, ax, ay);
        const a = rnd(i * 7 + 1) * Math.PI * 2;
        const dx = Math.cos(a) * 90 * inOut(scatter) * (0.6 + rnd(i + 3)), dy = Math.sin(a) * 60 * inOut(scatter);
        return <Wagon key={i} x={p.x + dx} y={p.y + dy} o={win(t, T.sweden - 0.2 + i * 0.18, T.charles3, 0.2, 0.3)} red={hit} rot={(rnd(i + 9) - 0.5) * 70 * scatter} roll={(t - T.sweden) * 360 * (t < T.pakad ? 1 : 0)} />;
      })}
      <Words t={t} words={[['स्वीडन', T.sweden], ['से', T.sweden + 0.48], ['आ', T.aa], ['रहा', T.aa + 0.15], ['सामान', T.saamaan], ['और', T.aur2], ['रसद', T.rasad], ['का', T.kafila - 0.12], ['काफ़िला', T.kafila]]} y={70} size={86} hl={[6, 8]} hlCol={COL.gold} out={T.raaste - 0.05} en="THE SUPPLY CONVOY COMING FROM SWEDEN" enAt={T.kafila} />
      {hit > 0 && t < T.charles3 && [0, 1, 2].map((k) => {
        const u = clamp01((t - T.pakad - k * 0.15) / 0.8);
        return u > 0 && u < 1 ? <div key={k} style={{ position: 'absolute', left: les.x - 30 - 120 * u, top: les.y - 30 - 120 * u, width: 60 + 240 * u, height: 60 + 240 * u, borderRadius: '50%', border: `${7 - 5 * u}px solid ${COL.russia}`, opacity: 1 - u }} /> : null;
      })}
      <Pin c={c} lon={LES[0]} lat={LES[1]} o={win(t, T.pakad, T.charles3, 0.3, 0.3)} hi="लेसनाया" en="LESNAYA · 1708" size={28} side="l" />
      <Words t={t} words={[['रास्ते', T.raaste], ['में', T.raaste + 0.69], ['ही', T.raaste + 0.82], ['पकड़कर', T.pakad], ['लूट', T.loot], ['लेते', T.lete], ['हैं', T.lete + 0.27]]} y={70} size={100} hl={[3, 4]} hlCol={COL.russia} out={T.charles3 - 0.05} en="CAUGHT ON THE WAY AND LOOTED" enAt={T.loot} />

      {/* alone in enemy country, with no bread and no powder */}
      {t > T.charles3 - 0.3 && [0, 1, 2].map((k) => {
        const u = ((t - T.dushman + k * 0.5) % 1.5) / 1.5;
        return t > T.dushman ? <div key={k} style={{ position: 'absolute', left: camp.x - 260 + 200 * u, top: camp.y - 170 + 130 * u, width: 520 - 400 * u, height: 340 - 260 * u, borderRadius: '50%', border: `5px solid ${COL.russia}`, opacity: 0.8 * u * win(t, T.dushman, T.y1709 + 0.3, 0.2, 0.4) }} /> : null;
      })}
      <Pin c={c} lon={CAMP[0]} lat={CAMP[1]} o={win(t, T.sena - 0.2, NEVER, 0.3, 0.1)} hi="चार्ल्स की सेना" en="THE SWEDISH ARMY · WINTER 1708–09" size={28} side="r" col={COL_SE} />
      <Words t={t} words={[['चार्ल्स', T.charles3], ['की', T.charles3 + 0.44], ['सेना', T.sena], ['अब', T.ab], ['दुश्मन', T.dushman], ['के', T.dushman + 0.43], ['देश', T.desh], ['में', T.desh + 0.2]]} y={70} size={96} hl={[4, 6]} hlCol={COL.russia} out={T.bina - 0.05} en="NOW DEEP IN ENEMY COUNTRY" enAt={T.desh} />
      <NoIcon x={1530} y={330} t={t} at={T.khaane} o={win(t, T.khaane - 0.2, T.y1709 + 0.2, 0.1, 0.4)} kind="bread" hi="खाना" en="NO FOOD" />
      <NoIcon x={1530} y={640} t={t} at={T.barood} o={win(t, T.barood - 0.2, T.y1709 + 0.2, 0.1, 0.4)} kind="keg" hi="बारूद" en="NO GUNPOWDER" />
      <Words t={t} words={[['बिना', T.bina], ['खाने', T.khaane], ['और', T.khaane + 0.36], ['बारूद', T.barood], ['के', T.barood + 0.36]]} y={70} size={104} hl={[1, 3]} hlCol={COL.russia} out={T.y1709 - 0.05} en="WITH NO FOOD AND NO GUNPOWDER" enAt={T.barood} />

      <YearTag v={year} o={win(t, S25_T0, T.mazepa - 0.2, 0.01, 0.3) + win(t, T.par + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s24_end.jpg" t={t} t0={S25_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · wagons drawn for illustration`} />
    </AbsoluteFill>
  );
};
