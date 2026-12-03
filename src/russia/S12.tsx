import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, easeOut, inOut, useFonts, win } from './Kit';

/** Scene 12 (2:23.31–2:38.05): "Naye Tsar ko sabse pehle shaanti chahiye thi. 1617 mein Russia, Sweden ko Gulf of
 * Finland ka kinara de deta hai. Is ek samjhaute se, Russia ka Baltic Sea tak ka aakhri raasta bhi band ho jaata hai."
 * Back from 1917 to 1613: the red comes back → two wars on the borders (Sweden, Poland) → "शांति" → the treaty paper of
 * Stolbovo stands up out of the board and is signed and sealed → 1617 → Ingria, the coast of the Gulf of Finland, turns
 * Swedish → Russia's road to the Baltic runs up from Moscow and stops at a barrier: closed. */
export const S12_T0 = 143.31, S12_T1 = 158.05;
export const S12_DUR = S12_T1 - S12_T0;
const COL_PL = '#4C7BD9', COL_SE = '#F2C14E', COL_DIM = '#23262c', NEVER = 1e9;
const T = { naye: 143.31, sab: 144.05, pehle: 144.49, shanti: 144.84, y1617: 148.22, russia: 149.27, sweden: 149.89, gulf: 150.51, kinara: 151.78, de: 152.04, is: 152.84, samjh: 153.38, russia2: 154.38, baltic: 154.8, aakhri: 156.09, raasta: 156.4, band: 156.95 };
const STOL: [number, number] = [33.1, 59.62], MOS: [number, number] = [37.62, 55.75];
const PAPER0 = 145.55, PAPER1 = 149.75;

// prettier-ignore
const KEYS: CK[] = [
  K(143.31, 94.0, 55.0, 10200, 21),   // where scene 11 ended
  K(144.7, 34.5, 57.5, 4600, 30),     // back to the Tsardom of 1613
  K(147.0, 32.6, 59.3, 1900, 40),     // Stolbovo
  K(149.4, 31.0, 59.6, 1700, 40),
  K(150.6, 29.6, 59.7, 1300, 42),     // the Gulf of Finland, Ingria
  K(153.6, 29.8, 59.6, 1350, 42),
  K(155.0, 32.5, 58.2, 2600, 36),     // the road from Moscow
  K(158.05, 32.0, 58.4, 2400, 37),
];

/** Ingria: the south shore of the Gulf of Finland, Narva to Lake Ladoga (simplified) */
const INGRIA = [curve([[27.8, 59.35], [28.1, 59.75], [29.1, 59.95], [30.2, 59.9], [30.55, 60.05], [31.1, 60.2], [32.3, 60.1], [32.4, 59.7], [31.5, 59.3], [30.2, 59.05], [28.9, 58.95], [28.0, 59.0], [27.8, 59.35]], 6)];
const ROAD = curve([[37.62, 55.75], [35.9, 56.86], [33.6, 57.9], [31.3, 58.55], [31.5, 59.1], [31.9, 59.5]]);
const SEA = curve([[31.9, 59.5], [31.2, 59.9], [30.3, 59.93], [29.2, 60.0], [27.6, 59.95], [25.5, 59.75]]);
const BAR: [number, number] = [31.9, 59.5];
/** the two wars the new Tsar inherited */
const WARS: { at: [number, number]; d: number }[] = [{ at: [30.6, 58.6], d: 0 }, { at: [32.0, 54.8], d: 0.12 }];

/** the treaty: a paper drawn in code that stands up out of the board, fills with writing and takes a seal */
const Treaty: React.FC<{ t: number; x: number; y: number; tilt: number }> = ({ t, x, y, tilt }) => {
  const up = easeOut((t - PAPER0) / 0.5), down = inOut((t - PAPER1 + 0.45) / 0.45);
  const k = up * (1 - down);
  if (k <= 0.001) return null;
  const w = 330, h = 410;
  const ink = clamp01((t - PAPER0 - 0.45) / 1.6);
  const seal = clamp01((t - 147.75) / 0.3);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, perspective: 1400 }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotateX(${(1 - k) * tilt * 1.6}deg)`, opacity: Math.min(1, k * 3),
        background: 'linear-gradient(170deg, #f3e7c8, #e2cf9f 60%, #d4bd88)', borderRadius: 6, boxShadow: '0 18px 40px rgba(0,0,0,0.55), inset 0 0 40px rgba(120,80,20,0.25)', padding: '26px 28px' }}>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#3a2410', textAlign: 'center', lineHeight: 1.1 }}>स्टोलबोवो की संधि</div>
        <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#6b4a22', textAlign: 'center', marginTop: 6 }}>TREATY OF STOLBOVO · 1617</div>
        {Array.from({ length: 9 }, (_, i) => {
          const f = clamp01(ink * 9 - i);
          return <div key={i} style={{ height: 5, borderRadius: 3, background: 'rgba(58,36,16,0.55)', marginTop: i ? 14 : 26, width: `${f * (i === 8 ? 45 : 88 - (i % 3) * 9)}%` }} />;
        })}
        {seal > 0 && (
          <div style={{ position: 'absolute', right: 30, bottom: 26, width: 78, height: 78, borderRadius: 39, background: 'radial-gradient(circle at 40% 35%, #d23b3b, #8e1a1a 70%)', boxShadow: '0 3px 8px rgba(0,0,0,0.45)',
            transform: `scale(${1.6 - 0.6 * back(seal)})`, opacity: seal }} />
        )}
      </div>
    </div>
  );
};

export const S12: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S12_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  const back_ = clamp01((t - 143.5) / 0.9);   // from 1917 back to 1613
  const nb = win(t, 143.7, NEVER, 0.6, 0.1);
  const ing = clamp01((t - T.kinara) / 0.6);
  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL_DIM, o: 0.38 * (1 - back_), line: 0.3 * (1 - back_) },
    { rings: GEO.era['1613'], col: COL.russia, o: 0.5 * back_, wipe: { lon: MOS[0], lat: MOS[1], g: (t - 143.5) / 0.9, R: 5e6 }, line: 0.85 },
    { rings: GEO.plc1610, col: COL_PL, o: 0.55 * nb, line: 0.9 * nb },
    { rings: GEO.sweden1610, col: COL_SE, o: (0.55 + 0.15 * Math.max(0, 1 - Math.abs(t - T.sweden - 0.2) / 0.4)) * nb, line: 0.9 * nb },
    { rings: INGRIA, col: COL_SE, o: 0.72 * ing, wipe: { lon: 28.0, lat: 59.4, g: (t - T.kinara) / 0.7, R: 6e5 }, line: 1 },
  ];
  const road = inOut((t - T.russia2) / 1.3);
  const lines: LineSpec[] = [
    { ring: ROAD, f: road, col: COL.gold, w: 10, head: road < 0.98, o: win(t, T.russia2, NEVER, 0.05, 0.1) },
    { ring: SEA, f: inOut((t - T.baltic) / 0.9), col: 'rgba(255,255,255,0.9)', w: 7, dash: '5 13', o: win(t, T.baltic, NEVER, 0.1, 0.1) * (1 - 0.6 * clamp01((t - T.band) / 0.3)) },
  ];
  const year = yearAt([[143.6, 1613], [T.y1617, 1617]], t, 0.4);
  const stol = projLL(c, ...STOL);
  const bar = projLL(c, ...BAR);
  const shut = clamp01((t - T.band) / 0.25);
  const warO = win(t, T.sab, T.shanti + 0.3, 0.25, 0.4);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the wars the new Tsar inherited: crossed swords on both borders, gone on "shaanti" */}
      {warO > 0 && WARS.map((w, i) => {
        const p = projLL(c, ...w.at);
        const k = back(clamp01((t - T.sab - w.d) / 0.3));
        return (
          <svg key={i} width={120} height={120} style={{ position: 'absolute', left: p.x - 60, top: p.y - 60, opacity: warO, transform: `scale(${k})` }}>
            <circle cx={60} cy={60} r={44} fill="rgba(12,14,18,0.75)" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
            <path d="M34 34 L86 86 M86 34 L34 86" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
            <path d="M30 46 L46 30 M74 30 L90 46" stroke={COL.gold} strokeWidth={6} strokeLinecap="round" />
          </svg>
        );
      })}
      <Words t={t} words={[['शांति', T.shanti]]} y={70} size={110} hl={[0]} hlCol="#ffffff" out={PAPER0 + 0.3} en="FIRST, PEACE" enAt={T.shanti + 0.2} />

      <Pin c={c} lon={STOL[0]} lat={STOL[1]} o={win(t, PAPER0 - 0.3, T.y1617 + 1.2, 0.3, 0.4)} hi="स्टोलबोवो" en="STOLBOVO" size={30} side="r" />
      <Treaty t={t} x={stol.x} y={stol.y - 10} tilt={c.tilt} />

      <MapLabel c={c} lon={16.0} lat={62.8} hi="स्वीडन" en="SWEDEN" size={42} col="#ffe7a8" o={win(t, T.sweden - 0.1, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={26.0} lat={59.85} hi="फ़िनलैंड की खाड़ी" en="GULF OF FINLAND" size={34} col="#cfe3ff" o={win(t, T.gulf - 0.1, T.russia2, 0.3, 0.4)} />
      <MapLabel c={c} lon={29.6} lat={59.4} hi="इंग्रिया" en="INGRIA · TO SWEDEN" size={36} col="#ffe7a8" o={win(t, T.kinara + 0.3, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={20.0} lat={58.4} hi="बाल्टिक सागर" en="BALTIC SEA" size={40} col="#cfe3ff" o={win(t, T.baltic, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.russia2 - 0.3, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={32} side="r" />

      {/* the barrier: the road to the sea is shut */}
      {shut > 0 && (
        <div style={{ position: 'absolute', left: bar.x - 70, top: bar.y - 70, width: 140, height: 140, transform: `scale(${back(shut)}) rotate(-8deg)` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 58, height: 24, borderRadius: 6, background: `repeating-linear-gradient(135deg, ${COL.russia} 0 18px, #fff 18px 36px)`, boxShadow: '0 4px 14px rgba(0,0,0,0.6)' }} />
        </div>
      )}
      <Words t={t} words={[['रास्ता', T.raasta], ['बंद', T.band]]} y={70} size={110} hl={[1]} hlCol={COL.russia} en="THE LAST WAY TO THE BALTIC: CLOSED" enAt={T.band + 0.15} />

      <YearTag v={year} o={win(t, 143.6, NEVER, 0.4, 0.1)} />
      <PrevEnd src="russia/fx/s11_end.jpg" t={t} t0={S12_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · 1617 borders simplified`} />
    </AbsoluteFill>
  );
};
