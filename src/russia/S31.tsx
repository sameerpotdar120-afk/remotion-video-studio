import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { ShipIcon } from './S28';

/** Scene 31 (9:13.45–9:27.58): "Par dakshin ka darwaza agle 50 saal tak band hi raha. 1739 mein Russia Azov ek baar phir jeet
 * leta hai. Par is shart par ki wahan koi navy nahi rakhega. Matlab kinara mila, par samundar nahi."
 * The camera lands on the Kerch Strait, where a locked door in Ottoman colours stands across the way out → the year runs
 * 1721 → 1739 and "50 साल" fills → Azov is wiped back into Russian red → the Treaty of Belgrade slides in with one
 * condition; three Russian ships on the Sea of Azov are struck out, "NO NAVY" → "किनारा ✓" lights the shore at Azov in
 * gold, "समुंदर ✗" lays a red cross on the Black Sea; the door stays locked. */
export const S31_T0 = 553.45, S31_T1 = 567.58;
export const S31_DUR = S31_T1 - S31_T0;
const NEVER = 1e9;
const T = {
  par: 553.45, dakshin: 553.6, darwaza: 554.16, agle: 554.73, pachas: 555.15, saal: 555.64, tak: 555.96, band: 556.2, raha: 556.78,
  y1739: 557.0, mein: 558.42, russia: 558.65, azov: 559.09, ek: 559.73, baar: 560.0, phir: 560.2, jeet: 560.47, leta: 560.71,
  par2: 561.44, is: 561.6, shart: 561.85, ki: 562.38, wahan: 562.65, koi: 563.02, navy: 563.31, nahi: 563.73, rakhega: 563.89,
  matlab: 564.65, kinara: 565.07, mila: 565.65, par3: 566.27, samundar: 566.4, nahi2: 566.89,
};
const KERCH: [number, number] = [36.55, 45.3], AZOV: [number, number] = [39.42, 47.11], BLACK: [number, number] = [34.2, 43.4];

// prettier-ignore
const KEYS: CK[] = [
  K(553.45, 36.0, 51.0, 4400, 30),    // where scene 30 ended
  K(555.0, 37.0, 46.0, 1250, 36),     // the Kerch Strait
  K(557.6, 37.6, 46.2, 1100, 37),
  K(560.6, 38.6, 46.6, 720, 40),      // Azov
  K(563.9, 37.8, 46.3, 900, 38),
  K(567.58, 36.0, 45.2, 1700, 34),    // back to the Black Sea
];

// the shore Russia held at Azov after 1739 (illustrative)
const SHORE = curve([[38.25, 47.08], [38.7, 47.17], [39.1, 47.2], [39.35, 47.12]], 6);
// ships on the Sea of Azov
const SHIPS: [number, number][] = [[36.6, 46.75], [37.45, 46.4], [38.0, 46.95]];

export const S31: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S31_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const won = clamp01((t - T.russia + 0.1) / 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.12 + 0.36 * zf, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.12 + 0.3 * zf, line: 0.85 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.12 + 0.44 * zf, line: 0.9 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.2 + 0.25 * zf, line: 0.9 },
    { rings: GEO.crimea1700, col: COL_OT, o: 0.2 + 0.25 * zf, line: 0.8 },
    { rings: AZOV_RING, col: COL_OT, o: 0.55 * (1 - won), line: 0.9 },
    { rings: AZOV_RING, col: COL.russia, o: 0.6 * won + 0.2 * win(t, T.jeet, T.par2, 0.2, 0.4) * (0.5 + 0.5 * Math.sin(t * 7)), line: 0.95, wipe: { lon: AZOV[0], lat: AZOV[1], g: won } },
  ];
  const lines: LineSpec[] = [
    { ring: SHORE, f: inOut(clamp01((t - T.kinara + 0.1) / 0.6)), col: COL.gold, w: 12, glow: true, o: win(t, T.kinara - 0.2, NEVER, 0.1, 0.1) },
  ];

  const ker = projLL(c, ...KERCH), az = projLL(c, ...AZOV), bs = projLL(c, ...BLACK);
  const doorK = clamp01((t - T.darwaza + 0.3) / 0.45);
  const lockPulse = win(t, T.band - 0.05, T.y1739, 0.1, 0.4) + win(t, T.nahi2 - 0.1, NEVER, 0.1, 0.1);
  const barO = win(t, T.pachas - 0.2, T.y1739 + 0.3, 0.25, 0.35);
  const barF = inOut(clamp01((t - T.pachas) / 1.4));
  const paperO = win(t, T.par2 - 0.15, T.matlab, 0.2, 0.35);
  const paperK = clamp01((t - T.par2 + 0.15) / 0.45);
  const noNavy = clamp01((t - T.navy + 0.05) / 0.3);
  const shipsO = win(t, T.shart, T.matlab + 0.4, 0.3, 0.5);
  const seaX = clamp01((t - T.samundar + 0.05) / 0.35);
  const year = yearAt([[0, 1721], [T.y1739 - 0.2, 1739]], t, 0.9);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      <MapLabel c={c} lon={BLACK[0]} lat={BLACK[1]} hi="काला सागर" en="BLACK SEA" size={34} o={win(t, T.dakshin, NEVER, 0.4, 0.1)} />
      <MapLabel c={c} lon={36.7} lat={46.15} hi="अज़ोव सागर" en="SEA OF AZOV" size={24} o={win(t, T.darwaza, T.par2, 0.4, 0.3) * (1 - shipsO) + win(t, T.matlab, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={AZOV[0]} lat={AZOV[1]} o={win(t, T.y1739, NEVER, 0.3, 0.1)} hi="अज़ोव" en="AZOV" size={30} side="r" col={t > T.jeet ? COL.gold : '#fff'} />

      {/* the door south, at the Kerch Strait, locked */}
      {doorK > 0 && (
        <svg width={220} height={260} viewBox="0 0 220 260" style={{ position: 'absolute', left: ker.x - 110, top: ker.y - 230, transform: `scale(${back(doorK) * 0.7})`, transformOrigin: '110px 240px', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.75))' }}>
          <path d="M20 240 L20 70 Q110 -10 200 70 L200 240 Z" fill="#2b2f36" stroke="#fff" strokeWidth={5} />
          <path d="M34 236 L34 76 Q72 36 106 30 L106 236 Z" fill={COL_OT} stroke="#1c1208" strokeWidth={3} />
          <path d="M114 236 L114 30 Q150 36 186 76 L186 236 Z" fill={COL_OT} stroke="#1c1208" strokeWidth={3} />
          {[100, 150, 200].map((y) => <path key={y} d={`M34 ${y} L186 ${y}`} stroke="#3a2a14" strokeWidth={6} />)}
          <g transform={`translate(110 ${150}) scale(${1 + 0.12 * lockPulse * (0.5 + 0.5 * Math.sin(t * 9))})`}>
            <path d="M-18 -10 L-18 -26 Q0 -48 18 -26 L18 -10" fill="none" stroke="#d7dbe0" strokeWidth={7} />
            <rect x={-26} y={-12} width={52} height={42} rx={6} fill={COL.gold} stroke="#7a5a10" strokeWidth={3} />
            <circle cx={0} cy={6} r={6} fill="#3a2a10" />
          </g>
        </svg>
      )}
      <Words t={t} words={[['पर', T.par], ['दक्षिण', T.dakshin], ['का', T.darwaza - 0.16], ['दरवाज़ा', T.darwaza]]} y={70} size={110} hl={[1, 3]} hlCol={COL.russia} out={T.agle - 0.05} en="BUT THE DOOR TO THE SOUTH" enAt={T.darwaza} />
      <Words t={t} words={[['अगले', T.agle], ['50', T.pachas], ['साल', T.saal], ['तक', T.tak], ['बंद', T.band], ['ही', 556.6], ['रहा', T.raha]]} y={70} size={104} hl={[1, 2, 4]} hlCol={COL.russia} out={T.y1739 - 0.05} en="STAYED SHUT FOR THE NEXT 50 YEARS" enAt={T.band} />
      {barO > 0 && (
        <div style={{ position: 'absolute', left: 460, right: 460, top: 250, opacity: barO }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 30, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.15)' }} />
          <div style={{ position: 'absolute', left: 0, width: `${barF * 100}%`, top: 30, height: 14, borderRadius: 7, background: `linear-gradient(90deg, ${COL_OT}, #ffb36b)` }} />
          <div style={{ position: 'absolute', left: -14, top: 54, fontFamily: EN, fontWeight: 900, fontSize: 24, color: '#fff' }}>1721</div>
          <div style={{ position: 'absolute', right: -14, top: 54, fontFamily: EN, fontWeight: 900, fontSize: 24, color: 'rgba(255,255,255,0.6)' }}>1770s</div>
        </div>
      )}

      {/* 1739: Azov again */}
      <Words t={t} words={[['1739', T.y1739], ['में', T.mein], ['रूस', T.russia], ['अज़ोव', T.azov]]} y={70} size={104} hl={[0, 3]} hlCol={COL.gold} out={T.ek - 0.05} en="IN 1739, RUSSIA TAKES AZOV" enAt={T.azov} />
      <Words t={t} words={[['एक', T.ek], ['बार', T.baar], ['फिर', T.phir], ['जीत', T.jeet], ['लेता', T.leta], ['है', T.leta + 0.29]]} y={70} size={104} hl={[3]} hlCol={COL.gold} out={T.par2 - 0.05} en="ONCE AGAIN" enAt={T.phir} />
      {won > 0 && won < 1 && (
        <div style={{ position: 'absolute', left: az.x - 60, top: az.y - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${COL.gold}`, opacity: 1 - won, transform: `scale(${0.4 + 2.2 * won})` }} />
      )}

      {/* the Treaty of Belgrade: one condition */}
      {shipsO > 0 && SHIPS.map(([lon, lat], i) => {
        const p = projLL(c, lon, lat);
        const k = clamp01((t - T.shart - i * 0.12) / 0.3);
        const x = clamp01((noNavy - i * 0.15) / 0.5);
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - inOut(k)) * 20}px)`, opacity: k * (1 - 0.45 * x) }}>
              <ShipIcon x={p.x} y={p.y} col={COL.russia} o={shipsO} s={2} />
            </div>
            {x > 0 && (
              <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: 'absolute', left: p.x - 60, top: p.y - 90, opacity: shipsO, transform: `scale(${back(x)})` }}>
                <path d="M22 22 L98 98 M98 22 L22 98" stroke={COL.russia} strokeWidth={14} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 6px #000)' }} />
              </svg>
            )}
          </React.Fragment>
        );
      })}
      {paperO > 0 && (
        <div style={{ position: 'absolute', left: 1300, top: 250, width: 500, height: 330, opacity: paperO, transform: `translateY(${(1 - inOut(paperK)) * 120}px) rotate(${3 - 3 * inOut(paperK)}deg)` }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #f3e6c8, #e3cf9f)', borderRadius: 6, boxShadow: '0 16px 36px rgba(0,0,0,0.65)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 42, color: '#3a2a18' }}>बेलग्रेड की संधि</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 80, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: '#6b5232' }}>TREATY OF BELGRADE · 1739</div>
          <div style={{ position: 'absolute', left: 40, right: 40, top: 128, height: 4, background: 'rgba(58,42,24,0.3)' }} />
          <div style={{ position: 'absolute', left: 40, top: 148, fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#3a2a18', opacity: clamp01((t - T.ki) / 0.3) }}>शर्त:</div>
          <div style={{ position: 'absolute', left: 40, right: 30, top: 194, fontFamily: HI, fontWeight: 800, fontSize: 36, color: COL.russia, opacity: clamp01((t - T.koi + 0.1) / 0.3) }}>अज़ोव में कोई नेवी नहीं</div>
          <div style={{ position: 'absolute', left: 40, right: 30, top: 246, fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: '#6b5232', opacity: clamp01((t - T.koi + 0.1) / 0.3) }}>NO RUSSIAN FLEET ON THE AZOV OR BLACK SEA · AZOV'S WALLS TORN DOWN</div>
          {noNavy > 0 && (
            <div style={{ position: 'absolute', right: -30, top: -40, padding: '6px 18px', border: `6px solid ${COL.russia}`, borderRadius: 10, fontFamily: EN, fontWeight: 900, fontSize: 40, letterSpacing: 3, color: COL.russia, background: 'rgba(243,230,200,0.85)', transform: `rotate(-10deg) scale(${1.8 - 0.8 * inOut(noNavy)})`, opacity: noNavy }}>NO NAVY</div>
          )}
        </div>
      )}
      <Words t={t} words={[['पर', T.par2], ['इस', T.is], ['शर्त', T.shart], ['पर', T.shart + 0.22]]} y={70} size={110} hl={[2]} hlCol={COL.gold} out={T.ki - 0.05} en="BUT ON ONE CONDITION" enAt={T.shart} />
      <Words t={t} words={[['कि', T.ki], ['वहाँ', T.wahan], ['कोई', T.koi], ['नेवी', T.navy], ['नहीं', T.nahi], ['रखेगा', T.rakhega]]} y={70} size={104} hl={[3, 4]} hlCol={COL.russia} out={T.matlab - 0.05} en="IT WOULD KEEP NO NAVY THERE" enAt={T.navy} />

      {/* the shore yes, the sea no */}
      {seaX > 0 && (
        <svg width={360} height={360} viewBox="0 0 360 360" style={{ position: 'absolute', left: bs.x - 180, top: bs.y - 150, transform: `scale(${back(seaX)})`, opacity: 0.92 }}>
          <path d="M50 50 L310 310 M310 50 L50 310" stroke={COL.russia} strokeWidth={30} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 10px #000)' }} />
        </svg>
      )}
      {[
        { hi: 'किनारा', en: 'THE SHORE', ok: true, at: T.kinara, x: 560 },
        { hi: 'समुंदर', en: 'THE SEA', ok: false, at: T.samundar, x: 1060 },
      ].map((r) => {
        const k = clamp01((t - r.at + 0.1) / 0.35);
        return k > 0 ? (
          <div key={r.en} style={{ position: 'absolute', left: r.x, top: 860, width: 300, height: 110, borderRadius: 14, background: 'rgba(12,14,18,0.9)', border: `4px solid ${r.ok ? COL.gold : COL.russia}`, transform: `scale(${back(k)})`, boxShadow: '0 12px 28px rgba(0,0,0,0.6)' }}>
            <div style={{ position: 'absolute', left: 18, top: 18, width: 70, height: 70, borderRadius: 35, background: r.ok ? COL.gold : COL.russia, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width={44} height={44} viewBox="0 0 70 70">
                {r.ok ? <path d="M12 36 L28 52 L58 18" stroke="#1b1d21" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  : <path d="M16 16 L54 54 M54 16 L16 54" stroke="#fff" strokeWidth={10} strokeLinecap="round" />}
              </svg>
            </div>
            <div style={{ position: 'absolute', left: 104, top: 10, fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff' }}>{r.hi}</div>
            <div style={{ position: 'absolute', left: 106, top: 76, fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 4, color: 'rgba(255,255,255,0.7)' }}>{r.en}</div>
          </div>
        ) : null;
      })}
      <Words t={t} words={[['मतलब', T.matlab], ['किनारा', T.kinara], ['मिला', T.mila], ['पर', T.par3], ['समुंदर', T.samundar], ['नहीं', T.nahi2]]} y={70} size={110} hl={[1, 4]} hlCol={COL.gold} en="THE SHORE, YES. THE SEA, NO." enAt={T.samundar} />

      <YearTag v={year} />
      <PrevEnd src="russia/fx/s30_end.jpg" t={t} t0={S31_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified`} />
    </AbsoluteFill>
  );
};
