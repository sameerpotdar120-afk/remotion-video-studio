import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_CR, COL_OT, COL_SE } from './S17';

/** Scene 19 (4:36.13–4:58.33): "Wo insaan tha ek jawaan Tsar, Peter. Aur Peter ko jahaazon ka junoon tha. Peter ne pehle
 * dakshin ka darwaaza khatkhataaya: Turkon ka Azov kila, jo Black Sea ki taraf jaane waala raasta rokta tha. Use jeetne
 * ke liye Peter ne samundar se door, nadi ke kinaare Voronezh mein poori Navy banwa daali, aur 1696 mein Azov jeet liya."
 * The "?" portrait from scene 18 turns into young Peter, name box → it opens into his shipyard (pop-up), Peter looking
 * up at the hulls: "jahaazon ka junoon" → folds back into the board; a gold arrow runs south and knocks twice on a
 * door at Azov → the Turkish fort, the way down the Don to the Black Sea, barred → north to Voronezh, ~500 km from the
 * sea, on the river → dive into the Veo shipyard: a whole navy → galleys sail down the Don, 1696, Azov turns red. */
export const S19_T0 = 276.13, S19_T1 = 298.33;
export const S19_DUR = S19_T1 - S19_T0;
const NEVER = 1e9;
const T = {
  wo: 276.13, insaan: 276.71, ek: 277.53, jawaan: 277.82, tsar: 278.18, peter: 279.05, aur: 279.84, jahaz: 280.64, junoon: 281.44,
  peter2: 282.51, dakshin: 283.29, darwaza: 283.85, khat: 284.18, turkon: 285.02, azov: 285.58, kila: 285.98, jo: 286.62, black: 286.73,
  raasta: 287.98, rokta: 288.35, jeetne: 289.55, samundar: 290.82, door: 291.55, nadi: 292.07, kinaare: 292.49, voronezh: 292.85,
  poori: 293.78, navy: 294.11, banwa: 294.49, aur2: 295.29, y1696: 295.56, azov2: 296.89, jeet: 297.2,
};
const POP0 = 279.75, POP1 = 282.4;          // the shipyard pops up out of the portrait
const CLIP0 = 293.25, CLIP1 = 295.3;        // the Veo shipyard
const MOS: [number, number] = [37.62, 55.75], VOR: [number, number] = [39.2, 51.67], AZ: [number, number] = [39.42, 47.1];

// prettier-ignore
const KEYS: CK[] = [
  K(276.13, 30.0, 54.0, 5600, 29),    // where scene 18 ended
  K(282.3, 31.0, 53.0, 5200, 30),
  K(284.0, 39.0, 50.5, 2900, 33),     // south from Moscow to Azov
  K(286.3, 39.2, 47.6, 1500, 38),     // Azov at the mouth of the Don
  K(288.8, 38.6, 46.8, 1900, 36),
  K(291.0, 39.6, 49.6, 2500, 34),     // north up the Don: Voronezh, far from the sea
  K(293.2, 39.3, 51.2, 1700, 37),
  K(295.4, 39.4, 50.0, 2400, 34),
  K(298.33, 39.3, 47.6, 1700, 37),    // down the Don to Azov
];
/** Moscow → Azov, the "knock" */
const SOUTH = curve([[37.62, 55.75], [38.3, 53.6], [39.0, 51.4], [39.4, 49.4], [39.45, 47.5]]);
/** the way out: down the Don from Voronezh, past Azov, across the Sea of Azov and through Kerch into the Black Sea */
const WAY = curve([[39.2, 51.67], [39.1, 51.45], [39.5, 50.95], [40.1, 50.4], [40.9, 49.7], [41.9, 49.3], [42.3, 48.6], [41.6, 47.8], [40.6, 47.55], [39.7, 47.23], [39.3, 47.1], [38.4, 46.6], [37.3, 45.9], [36.6, 45.3], [36.0, 44.6], [35.0, 43.8]], 10);
const AZ_F = 10 / 15;                       // the share of WAY where Azov sits (point 10 of 15 legs, close enough)
/** Azov and the Don delta, held by the Ottomans until 1696 */
export const AZOV_RING = [curve([[38.3, 47.55], [39.0, 47.75], [39.8, 47.75], [40.4, 47.4], [40.2, 46.85], [39.3, 46.7], [38.5, 46.85], [38.3, 47.55]], 4)];

/** a Russian galley (oars and a lateen-style sail), drawn in code */
const Galley: React.FC<{ x: number; y: number; o: number; flip: boolean; s?: number }> = ({ x, y, o, flip, s = 1 }) => (
  <svg width={80} height={60} viewBox="0 0 80 60" style={{ position: 'absolute', left: x - 40 * s, top: y - 50 * s, width: 80 * s, height: 60 * s, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.7))' }}>
    {[14, 22, 30, 38, 46, 54, 62].map((v) => <line key={v} x1={v} y1={46} x2={v - 6} y2={56} stroke="#2a1a0c" strokeWidth={1.6} />)}
    <path d="M4 40 L76 40 L68 48 L12 48 Z" fill="#6b4524" stroke="#1e1208" strokeWidth={1.5} />
    <line x1={40} y1={40} x2={40} y2={6} stroke="#2a1a0c" strokeWidth={2.4} />
    <path d="M40 6 L64 34 L36 34 Z" fill="#efe7d4" stroke="#8a7b5c" strokeWidth={1} />
    <path d="M40 2 L48 5 L40 8 Z" fill={COL.russia} />
  </svg>
);

export const S19: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S19_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  const night = 0.55 * (1 - clamp01((t - POP1 + 0.2) / 0.8));
  const won = clamp01((t - T.jeet) / 0.35);
  const azO = clamp01((t - T.turkon + 0.1) / 0.5);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.5, line: 0.8 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.5, line: 0.8 },
    { rings: GEO.crimea1700, col: COL_CR, o: 0.55, line: 0.85 },
    { rings: AZOV_RING, col: COL_OT, o: 0.7 * azO * (1 - won), wipe: { lon: AZ[0], lat: AZ[1], g: (t - T.turkon + 0.1) / 0.5, R: 2.6e5 }, line: azO * (1 - won) },
    { rings: AZOV_RING, col: COL.russia, o: 0.75 * won, wipe: { lon: AZ[0], lat: AZ[1], g: (t - T.jeet) / 0.4, R: 2.6e5 }, line: won },
  ];
  const south = inOut((t - T.peter2) / 1.5);
  const way = inOut((t - T.jo) / 1.6);
  const don = win(t, T.nadi - 0.1, T.aur2, 0.4, 0.6);
  const lines: LineSpec[] = [
    { ring: SOUTH, f: south, col: COL.gold, w: 9, head: south < 0.98, o: win(t, T.peter2 - 0.05, T.turkon + 0.3, 0.1, 0.5) },
    { ring: WAY, f: AZ_F * 1.07 * way, col: COL.gold, w: 7, dash: '14 12', o: win(t, T.jo - 0.05, T.jeetne + 0.4, 0.1, 0.5) },
    ...GEO.rivers.Don.map((r) => ({ ring: r, f: 1, col: '#7fc4ff', w: 7, glow: true, o: don } as LineSpec)),
  ];

  // the portrait: "?" → young Peter
  const port = 1 - clamp01((t - POP0 - 0.1) / 0.3);
  const face = clamp01((t - T.jawaan + 0.1) / 0.5);
  const nameO = clamp01((t - T.peter + 0.1) / 0.3);
  // the knock at Azov
  const az = projLL(c, ...AZ);
  const doorO = win(t, T.darwaza - 0.3, T.jo + 0.2, 0.3, 0.5);
  const knock = (t0: number) => { const k = (t - t0) / 0.5; return k > 0 && k < 1 ? k : 0; };
  const shut = clamp01((t - T.rokta) / 0.25) * (1 - clamp01((t - T.jeetne - 0.2) / 0.4));
  // Voronezh, far from the sea
  const vor = projLL(c, ...VOR), sea = projLL(c, 38.9, 47.2);
  const rul = inOut((t - T.samundar) / 0.8);
  const rulO = win(t, T.samundar - 0.05, CLIP0, 0.1, 0.3);
  // the fleet down the Don (from Voronezh to Azov: the first AZ_F of WAY)
  const sail = inOut((t - T.aur2 + 0.1) / 1.9);
  const fleetO = win(t, CLIP1 - 0.1, NEVER, 0.3, 0.1);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={night} />
      <Shade c={c} />

      {/* "?" → Peter */}
      {port > 0 && (
        <div style={{ position: 'absolute', left: 960 - 150, top: 260, width: 300, height: 300, opacity: port, transform: `scale(${1 + 0.25 * clamp01((t - POP0 + 0.4) / 0.5)})` }}>
          <svg width={300} height={300} style={{ position: 'absolute', inset: 0 }}>
            <defs><clipPath id="s19q"><circle cx={150} cy={150} r={138} /></clipPath></defs>
            <circle cx={150} cy={150} r={142} fill="#1a1e25" stroke={COL.gold} strokeWidth={6} style={{ filter: `drop-shadow(0 0 ${18 + 24 * face}px rgba(255,210,63,0.75))` }} />
            <g clipPath="url(#s19q)" fill="#05070a" opacity={1 - face}>
              <ellipse cx={150} cy={128} rx={52} ry={62} />
              <path d="M40 300 Q46 206 150 196 Q254 206 260 300 Z" />
            </g>
            <text x={150} y={176} textAnchor="middle" fontFamily={EN} fontWeight={900} fontSize={110} fill={COL.gold} opacity={1 - face}>?</text>
          </svg>
          <div style={{ position: 'absolute', left: 12, top: 12, width: 276, height: 276, borderRadius: 138, overflow: 'hidden', opacity: face }}>
            <Img src={staticFile(IMG('19'))} style={{ position: 'absolute', width: 836, left: -180, top: -6, filter: `brightness(${0.6 + 0.4 * face}) contrast(1.05) saturate(0.85)` }} />
          </div>
          {face > 0 && face < 1 && <div style={{ position: 'absolute', inset: 12, borderRadius: 138, background: '#fff', opacity: 0.6 * Math.sin(face * Math.PI) }} />}
          {nameO > 0 && (
            <div style={{ position: 'absolute', left: -60, right: -60, top: 300, textAlign: 'center', opacity: nameO, transform: `translateY(${(1 - nameO) * 16}px)` }}>
              <div style={{ display: 'inline-block', padding: '6px 26px 4px', borderRadius: 8, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, lineHeight: 1.05, color: '#111' }}>पीटर</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 3, color: '#444' }}>PETER I · TSAR AT 24</div>
              </div>
              <div style={{ marginTop: 6, fontFamily: EN, fontSize: 13, color: 'rgba(255,255,255,0.7)', textShadow: '0 2px 6px #000' }}>AI illustration</div>
            </div>
          )}
        </div>
      )}
      <Words t={t} words={[['एक', T.ek], ['जवान', T.jawaan], ['ज़ार', T.tsar]]} y={70} size={100} hl={[2]} out={T.aur} en="A YOUNG TSAR" enAt={T.tsar + 0.1} />

      {/* the shipyard, out of the portrait */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={960} ay={410} tilt={c.tilt} push={0.07} truck={1}
        grade="contrast(1.05) saturate(0.85) brightness(0.96)"
        layers={[
          { src: PLATE('17'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('18'), x: 860, y: 660, w: 1060, depth: 90, blur: 1.2 },
          { src: IMG('19'), x: 110, y: 230, w: 560, depth: 170 },
        ]}
        fx="smoke" fxAmt={0.5}
        title={{ hi: 'जहाज़ों का जुनून', en: "PETER'S OBSESSION: SHIPS", x: 760, y: 96, at: T.jahaz - 0.05, size: 96 }} />
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />

      {/* knocking on the southern door */}
      {doorO > 0 && (
        <div style={{ position: 'absolute', left: az.x - 34, top: az.y - 110, width: 68, height: 92, opacity: doorO, transform: `scale(${1.5 * back(clamp01((t - T.darwaza + 0.3) / 0.35))}) translateX(${Math.sin(knock(T.darwaza) * Math.PI) * 4 + Math.sin(knock(T.khat) * Math.PI) * 4}px)`, transformOrigin: '50% 100%' }}>
          <svg width={68} height={92} viewBox="0 0 68 92">
            <path d="M4 92 L4 30 Q34 0 64 30 L64 92 Z" fill="#5b3b1d" stroke="#1e1208" strokeWidth={3} />
            {[18, 34, 50].map((x) => <line key={x} x1={x} y1={16} x2={x} y2={92} stroke="#3a240f" strokeWidth={2} />)}
            <path d="M4 52 L64 52 M4 74 L64 74" stroke="#2a2a2a" strokeWidth={5} />
            <circle cx={52} cy={62} r={4} fill={COL.gold} />
          </svg>
          {[T.darwaza, T.khat].map((k0, i) => { const k = knock(k0); return k > 0 ? <div key={i} style={{ position: 'absolute', left: 34 - 60 * k, top: 46 - 60 * k, width: 120 * k, height: 120 * k, borderRadius: '50%', border: `3px solid ${COL.gold}`, opacity: 1 - k }} /> : null; })}
        </div>
      )}
      <Words t={t} words={[['दक्षिण', T.dakshin], ['का', T.dakshin + 0.4], ['दरवाज़ा', T.darwaza]]} y={70} size={100} hl={[2]} out={T.turkon - 0.05} en="FIRST, THE SOUTHERN DOOR" enAt={T.khat} />
      <Pin c={c} lon={AZ[0]} lat={AZ[1]} o={win(t, T.azov - 0.1, CLIP0 - 0.4, 0.3, 0.4) + win(t, CLIP1 + 0.3, NEVER, 0.3, 0.1)} hi="अज़ोफ़ किला" en="AZOV FORTRESS" size={32} side="r" col={won > 0.5 ? '#fff' : '#ffd8b8'} />
      <Words t={t} words={[['तुर्कों', T.turkon], ['का', T.turkon + 0.34], ['अज़ोफ़', T.azov], ['किला', T.kila]]} y={70} size={100} hl={[2]} hlCol={COL_OT} out={T.jo - 0.05} en="THE TURKISH FORTRESS OF AZOV" enAt={T.kila + 0.1} />
      <MapLabel c={c} lon={37.4} lat={46.2} hi="आज़ोव सागर" en="SEA OF AZOV" size={28} col="#cfe3ff" o={win(t, T.jo, T.jeetne + 0.3, 0.3, 0.4)} />
      <MapLabel c={c} lon={35.3} lat={43.6} hi="काला सागर" en="BLACK SEA" size={34} col="#cfe3ff" o={win(t, T.black - 0.1, T.jeetne + 0.3, 0.3, 0.4)} />
      {shut > 0 && (
        <div style={{ position: 'absolute', left: az.x - 70, top: az.y - 70, width: 140, height: 140, transform: `scale(${back(clamp01((t - T.rokta) / 0.25))}) rotate(60deg)`, opacity: shut }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 60, height: 22, borderRadius: 5, background: `repeating-linear-gradient(135deg, ${COL.russia} 0 16px, #fff 16px 32px)`, boxShadow: '0 4px 14px rgba(0,0,0,0.6)' }} />
        </div>
      )}
      <Words t={t} words={[['ब्लैक', T.black], ['सी', T.black + 0.31], ['का', T.raasta - 0.3], ['रास्ता', T.raasta], ['बंद', T.rokta]]} y={70} size={100} hl={[4]} hlCol={COL.russia} out={T.jeetne - 0.1} en="THE WAY TO THE BLACK SEA: BLOCKED" enAt={T.rokta + 0.1} />

      {/* Voronezh, far from the sea, on a river */}
      <Pin c={c} lon={VOR[0]} lat={VOR[1]} o={win(t, T.voronezh - 0.15, CLIP0 - 0.1, 0.3, 0.3) + win(t, CLIP1 + 0.2, T.azov2 - 0.3, 0.3, 0.4)} hi="वोरोनेज़" en="VORONEZH" size={34} side="l" />
      {rulO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: rulO }}>
          <path d={`M${vor.x} ${vor.y} L${vor.x + (sea.x - vor.x) * rul} ${vor.y + (sea.y - vor.y) * rul}`} stroke="#fff" strokeWidth={4} strokeDasharray="10 10" />
          <circle cx={vor.x} cy={vor.y} r={7} fill="#fff" />
          {rul > 0.98 && <circle cx={sea.x} cy={sea.y} r={7} fill="#7fc4ff" />}
        </svg>
      )}
      {rulO > 0 && (
        <div style={{ position: 'absolute', left: (vor.x + sea.x) / 2 + 40, top: (vor.y + sea.y) / 2 - 40, opacity: rulO * clamp01((t - T.door + 0.2) / 0.3), whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 52, color: '#fff', textShadow: '0 3px 12px #000' }}>~500 <span style={{ fontFamily: HI, fontSize: 40 }}>किमी</span></div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#cfe3ff', textShadow: '0 2px 8px #000' }}>समुंदर से दूर</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.8)' }}>FROM THE SEA, STRAIGHT LINE</div>
        </div>
      )}
      <MapLabel c={c} lon={41.3} lat={50.3} hi="दोन नदी" en="RIVER DON" size={28} col="#cfe3ff" o={win(t, T.nadi, CLIP0 - 0.1, 0.3, 0.3)} />
      <Words t={t} words={[['नदी', T.nadi], ['के', T.nadi + 0.26], ['किनारे', T.kinaare]]} y={70} size={100} hl={[0]} hlCol="#7fc4ff" out={CLIP0 + 0.1} en="ON A RIVER, FAR FROM THE SEA" enAt={T.kinaare + 0.1} />

      {/* the Veo shipyard: a whole navy, on a river */}
      <Clip T0={S19_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V06.mp4" from={0.5} enter="dive" exit="dive" grade="contrast(1.05) saturate(0.88)" />
      {t > CLIP0 && t < CLIP1 + 0.3 && (
        <Words t={t} words={[['पूरी', T.poori], ['नेवी', T.navy]]} y={830} size={130} hl={[1]} out={CLIP1 - 0.05} en="A WHOLE NAVY · VORONEZH 1696" enAt={T.navy + 0.1} />
      )}
      <AiTag o={win(t, CLIP0 + 0.1, CLIP1, 0.3, 0.3)} text="VIDEO" />

      {/* down the Don; Azov taken */}
      {fleetO > 0 && [0, 1, 2, 3, 4].map((i) => {
        const fi = clamp01(sail * AZ_F - i * 0.022);
        const p = proj(c, ...alongR(WAY, Math.max(0.002, fi)));
        const p2 = proj(c, ...alongR(WAY, Math.min(1, fi + 0.01)));
        return <Galley key={i} x={p.x + (i % 2 ? 16 : -16)} y={p.y} o={fleetO * clamp01((sail - i * 0.03) * 8)} flip={p2.x < p.x - 0.5} s={1.25} />;
      })}
      {[0, 0.18].map((d, i) => { const k = (t - T.jeet - d) / 0.7; return k > 0 && k < 1 ? <div key={i} style={{ position: 'absolute', left: az.x - 240 * k, top: az.y - 240 * k, width: 480 * k, height: 480 * k, borderRadius: '50%', border: `${6 - 4 * k}px solid ${i ? '#fff' : COL.russia}`, opacity: 1 - k }} /> : null; })}
      <Words t={t} words={[['1696', T.y1696], ['अज़ोफ़', T.azov2], ['जीता', T.jeet]]} y={70} size={104} hl={[2]} hlCol={COL.russia} en="1696: AZOV TAKEN" enAt={T.jeet + 0.1} />

      <YearTag v={1696} o={win(t, T.y1696 - 0.1, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s18_end.jpg" t={t} t0={S19_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · ~500 km Voronezh to the Sea of Azov, straight line`} />
    </AbsoluteFill>
  );
};
