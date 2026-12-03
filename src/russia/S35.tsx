import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { ShipIcon } from './S28';

/** Scene 35 (10:30.16–10:55.53): "(1774) mein Turks samjhauta karte hain. Russia ko Black Sea tak pahunch milti hai. Aur Russian
 * vyapari jahaazon ko Straits se hokar Mediterranean jaane ka haq. Ye Straits samajh lo. Ye Black Sea se Mediterranean tak
 * jaane ka ek tang samudri darwaza hai. Is darwaze ki chaabi Turks ke paas hai. Aur iske kinare par basi hai unki rajdhani,
 * Constantinople. Ye Straits yaad rakhna. Is kahani ke aakhri pal mein ye phir aayenge."
 * The treaty paper of Küçük Kaynarca slides in; Azov, Kerch and Kinburn turn red and a gold way opens from the Sea of Azov
 * into the Black Sea; Crimea goes "independent" → a merchant ship sails out through the Bosporus, Marmara and the
 * Dardanelles → the camera settles on the Straits: both channels glow, "तंग", a gold key under the crescent, Constantinople
 * → a red "याद रखना" pin drops into the Straits and stays as the camera pulls back. */
export const S35_T0 = 630.16, S35_T1 = 655.53;
export const S35_DUR = S35_T1 - S35_T0;
const NEVER = 1e9;
const T = {
  mein: 630.16, turks: 630.51, samjhauta: 630.84, russia: 631.82, black: 632.75, tak: 633.27, pahunch: 633.45, milti: 633.76,
  aur: 634.49, russian: 634.69, vyapari: 635.04, jahaazon: 635.45, strait: 636.55, hokar: 636.93, med: 637.31, haq: 638.51,
  ye: 639.24, strait2: 639.47, samajh: 639.98, ye2: 640.98, black2: 641.15, med2: 641.91, ek: 643.33, tang: 643.56,
  samudri: 643.96, darwaza: 644.45, is: 645.04, darwaze: 645.51, chaabi: 646.11, turks2: 646.49, paas: 647.11, aur2: 647.45,
  kinare: 648.22, basi: 648.67, unki: 649.13, rajdhani: 649.49, const: 650.09, ye3: 651.18, straits3: 651.71, yaad: 652.24,
  rakhna: 652.64, is2: 652.96, kahani: 653.36, aakhri: 653.93, pal: 654.33, phir: 654.91, aayenge: 655.22,
};
const CON: [number, number] = [28.98, 41.01];

// prettier-ignore
const KEYS: CK[] = [
  K(630.16, 26.1, 38.55, 700, 36),    // where scene 34 ended
  K(631.9, 34.6, 45.6, 2500, 32),     // the north Black Sea coast
  K(634.3, 35.0, 45.6, 2100, 33),
  K(636.3, 29.6, 41.9, 1300, 35),     // out through the Straits
  K(638.8, 27.6, 40.6, 600, 38),
  K(641.6, 27.7, 40.65, 480, 40),     // the Straits
  K(644.9, 27.6, 40.6, 420, 41),
  K(647.6, 28.9, 41.0, 230, 44),      // Constantinople
  K(650.6, 28.85, 40.98, 260, 43),
  K(652.6, 27.9, 40.75, 520, 39),
  K(655.53, 29.5, 42.3, 2200, 33),
];

const WAY = curve([[39.2, 47.05], [37.9, 46.6], [37.0, 46.0], [36.6, 45.35], [36.4, 44.8], [35.6, 44.1]], 10);
const ROUTE = curve([[30.3, 42.9], [29.4, 41.6], [29.13, 41.23], [29.06, 41.12], [29.0, 41.03], [28.6, 40.85], [27.6, 40.7], [26.95, 40.55], [26.68, 40.42], [26.45, 40.2], [26.22, 40.04], [25.8, 39.85]], 6);
const BOSPORUS = curve([[29.13, 41.23], [29.07, 41.15], [29.05, 41.08], [29.0, 41.03], [28.99, 41.0]], 6);
const DARDANELLES = curve([[26.68, 40.42], [26.55, 40.3], [26.4, 40.15], [26.33, 40.1], [26.2, 40.03]], 6);
const GAINS: [string, string, number, number, number][] = [
  ['अज़ोव', 'AZOV', 39.42, 47.11, 632.9], ['केर्च', 'KERCH', 36.47, 45.36, 633.2], ['किनबर्न', 'KINBURN', 31.52, 46.56, 633.5],
];

export const S35: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S35_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 300) / 3000);

  const free = clamp01((t - T.russia) / 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.12 + 0.36 * zf, line: 0.85 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.12 + 0.44 * zf, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.1 + 0.25 * zf, line: 0.8 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.12 + 0.25 * zf, line: 0.9 },
    { rings: GEO.crimea1700, col: COL_OT, o: (0.2 + 0.25 * zf) * (1 - free), line: 0.8 },
    { rings: GEO.crimea1700, col: '#c9ced6', o: 0.35 * free * (0.3 + 0.7 * zf), line: 0.8, hatch: true },
    { rings: AZOV_RING, col: COL.russia, o: 0.6, line: 0.9 },
  ];
  const shipF = inOut(clamp01((t - T.russian) / 3.6));
  const glow = win(t, T.ek - 0.2, T.ye3, 0.3, 0.5) * (0.65 + 0.35 * Math.sin(t * 5));
  const lines: LineSpec[] = [
    { ring: WAY, f: inOut(clamp01((t - T.pahunch + 0.1) / 0.8)), col: COL.gold, w: 10, dash: '18 12', head: true, glow: true, o: win(t, T.pahunch - 0.2, T.strait2, 0.1, 0.5) },
    { ring: ROUTE, f: Math.min(1, shipF + 0.02), col: '#fff', w: 6, dash: '12 10', o: win(t, T.russian - 0.1, T.ek, 0.1, 0.5) },
    { ring: BOSPORUS, f: 1, col: COL.gold, w: 14, glow: true, o: glow },
    { ring: DARDANELLES, f: 1, col: COL.gold, w: 14, glow: true, o: glow },
  ];

  const year = yearAt([[0, 1770], [T.mein - 0.3, 1774]], t, 0.6);
  const paperO = win(t, T.turks - 0.2, T.ye - 0.2, 0.2, 0.35);
  const paperK = clamp01((t - T.turks + 0.2) / 0.45);
  const shipO = win(t, T.russian - 0.2, T.ek, 0.25, 0.4);
  const p = proj(c, ...alongR(ROUTE, shipF)), q = proj(c, ...alongR(ROUTE, Math.min(1, shipF + 0.01)));
  const con = projLL(c, ...CON);
  const keyK = clamp01((t - T.chaabi + 0.15) / 0.4);
  const keyO = win(t, T.chaabi - 0.15, T.ye3 + 0.3, 0.2, 0.4);
  const pinK = clamp01((t - T.yaad + 0.25) / 0.45);
  const pinAt = projLL(c, 27.5, 40.55);
  const tang = projLL(c, 26.42, 40.17);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Küçük Kaynarca: Azov, Kerch, Kinburn; Crimea "independent" */}
      {paperO > 0 && (
        <div style={{ position: 'absolute', left: 1320, top: 250, width: 500, height: 310, opacity: paperO, transform: `translateY(${(1 - inOut(paperK)) * 120}px) rotate(${3 - 3 * inOut(paperK)}deg)` }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #f3e6c8, #e3cf9f)', borderRadius: 6, boxShadow: '0 16px 36px rgba(0,0,0,0.65)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#3a2a18' }}>कुचुक कायनार्जा की संधि</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 74, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: '#6b5232' }}>TREATY OF KÜÇÜK KAYNARCA · 1774</div>
          {[
            { hi: 'ब्लैक सी तक पहुँच', en: 'A WAY TO THE BLACK SEA', at: T.pahunch, y: 120 },
            { hi: 'स्ट्रेट्स से व्यापार का हक़', en: 'MERCHANT SHIPS THROUGH THE STRAITS', at: T.haq - 0.2, y: 205 },
          ].map((r) => {
            const k = clamp01((t - r.at) / 0.3);
            return (
              <div key={r.en} style={{ position: 'absolute', left: 36, right: 24, top: r.y, opacity: clamp01(k * 2) }}>
                <div style={{ position: 'absolute', left: 0, top: 4, width: 46, height: 46, borderRadius: 23, background: COL.russia, transform: `scale(${back(k)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width={30} height={30} viewBox="0 0 70 70"><path d="M12 36 L28 52 L58 18" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <div style={{ position: 'absolute', left: 62, top: 0, fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#3a2a18' }}>{r.hi}</div>
                <div style={{ position: 'absolute', left: 64, top: 46, fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#6b5232' }}>{r.en}</div>
              </div>
            );
          })}
        </div>
      )}
      {GAINS.map(([hi, en, lon, lat, at]) => (
        <Pin key={en} c={c} lon={lon} lat={lat} o={win(t, at, T.strait, 0.3, 0.4)} hi={hi} en={en} size={24} side={en === 'KINBURN' ? 'l' : 'r'} col={COL.russia} />
      ))}
      <MapLabel c={c} lon={34.2} lat={45.0} hi="क्रीमिया: आज़ाद" en="CRIMEA: 'INDEPENDENT'" size={26} o={win(t, T.russia + 0.3, T.vyapari, 0.3, 0.3)} />
      <Words t={t} words={[['1774', T.mein - 0.35], ['में', T.mein], ['तुर्क्स', T.turks], ['समझौता', T.samjhauta], ['करते', 631.44], ['हैं', 631.73]]} y={70} size={104} hl={[0, 3]} hlCol={COL.gold} out={T.russia - 0.05} en="1774: THE TURKS MAKE PEACE" enAt={T.samjhauta} />
      <Words t={t} words={[['रूस', T.russia], ['को', 632.56], ['ब्लैक', T.black], ['सी', 633.09], ['तक', T.tak], ['पहुँच', T.pahunch], ['मिलती', T.milti], ['है', 634.11]]} y={70} size={100} hl={[2, 3, 5]} hlCol={COL.gold} out={T.aur - 0.05} en="RUSSIA GETS A WAY TO THE BLACK SEA" enAt={T.pahunch} />

      {/* a merchant ship out through the Straits */}
      {shipO > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, transform: q.x < p.x - 0.5 ? 'scaleX(-1)' : undefined, transformOrigin: `${p.x}px ${p.y}px` }}>
          <ShipIcon x={p.x} y={p.y} col="#f3e6c8" o={shipO} s={1.4} />
        </div>
      )}
      <MapLabel c={c} lon={31.5} lat={43.3} hi="काला सागर" en="BLACK SEA" size={30} o={win(t, T.aur, NEVER, 0.4, 0.1)} />
      <MapLabel c={c} lon={25.3} lat={39.3} hi="भूमध्य सागर" en="TO THE MEDITERRANEAN" size={26} o={win(t, T.med - 0.2, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={28.0} lat={40.75} hi="मरमरा" en="SEA OF MARMARA" size={22} o={win(t, T.hokar, NEVER, 0.3, 0.1)} />
      <Words t={t} words={[['और', T.aur], ['रशियन', T.russian], ['व्यापारी', T.vyapari], ['जहाज़ों', T.jahaazon], ['को', 635.89]]} y={70} size={100} hl={[2, 3]} hlCol={COL.gold} out={T.strait - 0.05} en="AND RUSSIAN MERCHANT SHIPS" enAt={T.vyapari} />
      <Words t={t} words={[['स्ट्रेट्स', T.strait], ['से', 636.71], ['होकर', T.hokar], ['मेडिटेरेनियन', T.med], ['जाने', 638.04], ['का', 638.36], ['हक़', T.haq]]} y={70} size={96} hl={[0, 6]} hlCol={COL.gold} out={T.ye - 0.05} en="GET THE RIGHT TO SAIL THROUGH THE STRAITS" enAt={T.haq} />

      {/* the Straits: a narrow sea door */}
      <MapLabel c={c} lon={29.4} lat={41.25} hi="बॉस्फ़ोरस" en="BOSPORUS" size={26} col={COL.gold} o={win(t, T.strait2, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={26.0} lat={40.42} hi="डार्डनेल्स" en="DARDANELLES" size={26} col={COL.gold} o={win(t, T.strait2 + 0.2, NEVER, 0.3, 0.1)} />
      {t > T.tang - 0.2 && (
        <div style={{ position: 'absolute', left: tang.x + 40, top: tang.y + 10, opacity: win(t, T.tang - 0.2, T.is, 0.2, 0.3), transform: `scale(${back(clamp01((t - T.tang + 0.2) / 0.35))})`, padding: '4px 14px', borderRadius: 8, background: COL.gold, fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#1b1d21' }}>
          तंग: बस 1.2 किमी
        </div>
      )}
      <Words t={t} words={[['ये', T.ye], ['स्ट्रेट्स', T.strait2], ['समझ', T.samajh], ['लो', 640.51]]} y={70} size={110} hl={[1]} hlCol={COL.gold} out={T.ye2 - 0.05} en="UNDERSTAND THE STRAITS" enAt={T.strait2} />
      <Words t={t} words={[['ये', T.ye2], ['ब्लैक', T.black2], ['सी', 641.49], ['से', 641.69], ['मेडिटेरेनियन', T.med2], ['तक', 642.56], ['जाने', 642.76], ['का', 643.07]]} y={70} size={92} hl={[1, 2, 4]} hlCol={COL.gold} out={T.ek - 0.05} en="THE WAY FROM THE BLACK SEA TO THE MEDITERRANEAN" enAt={T.med2} />
      <Words t={t} words={[['एक', T.ek], ['तंग', T.tang], ['समुद्री', T.samudri], ['दरवाज़ा', T.darwaza], ['है', 644.93]]} y={70} size={110} hl={[1, 3]} hlCol={COL.gold} out={T.is - 0.05} en="A NARROW SEA DOOR" enAt={T.darwaza} />

      {/* the key is with the Turks; Constantinople on its shore */}
      {keyO > 0 && (
        <svg width={260} height={170} viewBox="0 0 260 170" style={{ position: 'absolute', left: con.x - 130, top: con.y - 230, opacity: keyO, transform: `scale(${back(keyK)})`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.7))' }}>
          <circle cx={70} cy={80} r={62} fill="rgba(12,14,18,0.88)" stroke={COL_OT} strokeWidth={5} />
          <circle cx={64} cy={80} r={32} fill={COL_OT} />
          <circle cx={76} cy={77} r={27} fill="rgba(12,14,18,1)" />
          <path d="M98 67 l4 10 l11 1 l-8 7 l3 11 l-10 -6 l-10 6 l3 -11 l-8 -7 l11 -1 z" fill={COL_OT} />
          <g transform={`rotate(${-20 + 20 * inOut(keyK)} 180 80)`}>
            <circle cx={165} cy={80} r={22} fill="none" stroke={COL.gold} strokeWidth={10} />
            <path d="M187 80 L248 80 M232 80 L232 100 M244 80 L244 96" stroke={COL.gold} strokeWidth={10} strokeLinecap="round" />
          </g>
        </svg>
      )}
      <Pin c={c} lon={CON[0]} lat={CON[1]} o={win(t, T.basi - 0.2, NEVER, 0.3, 0.1)} hi="कॉन्स्टैन्टिनोपल" en="CONSTANTINOPLE · THE OTTOMAN CAPITAL" size={t > T.const - 0.1 ? 34 : 26} side="r" col={t > T.const - 0.1 ? COL.gold : '#fff'} />
      <Words t={t} words={[['इस', T.is], ['दरवाज़े', T.darwaze], ['की', 645.98], ['चाबी', T.chaabi], ['तुर्क्स', T.turks2], ['के', 646.96], ['पास', T.paas], ['है', 647.33]]} y={70} size={96} hl={[3, 4]} hlCol={COL_OT} out={T.aur2 - 0.05} en="AND THE TURKS HOLD THE KEY" enAt={T.chaabi} />
      <Words t={t} words={[['और', T.aur2], ['इसके', 647.85], ['किनारे', T.kinare], ['पर', 648.53], ['बसी', T.basi], ['है', 648.96], ['उनकी', T.unki], ['राजधानी', T.rajdhani]]} y={70} size={92} hl={[7]} hlCol={COL_OT} out={T.const - 0.05} en="AND ON ITS SHORE STANDS THEIR CAPITAL" enAt={T.rajdhani} />
      <Words t={t} words={[['कॉन्स्टैन्टिनोपल', T.const]]} y={70} size={120} hl={[0]} hlCol={COL.gold} out={T.ye3 - 0.05} en="CONSTANTINOPLE" enAt={T.const + 0.1} />

      {/* remember this */}
      {pinK > 0 && (
        <div style={{ position: 'absolute', left: pinAt.x - 60, top: pinAt.y - 150 - 220 * (1 - inOut(pinK)), width: 120, opacity: clamp01(pinK * 3) }}>
          <svg width={120} height={150} viewBox="0 0 120 150" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.7))' }}>
            <path d="M60 146 C40 110 14 86 14 56 A46 46 0 1 1 106 56 C106 86 80 110 60 146 Z" fill={COL.russia} stroke="#fff" strokeWidth={5} />
            <circle cx={60} cy={56} r={18} fill="#fff" />
          </svg>
          <div style={{ position: 'absolute', left: 130, top: 20, whiteSpace: 'nowrap', padding: '6px 16px 4px', borderRadius: 8, background: '#fff', opacity: clamp01((t - T.rakhna + 0.1) / 0.3) }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: COL.russia, lineHeight: 1.1 }}>याद रखना</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: '#555' }}>REMEMBER THE STRAITS</div>
          </div>
        </div>
      )}
      {pinK >= 1 && <div style={{ position: 'absolute', left: pinAt.x - 30, top: pinAt.y - 8, width: 60, height: 16, borderRadius: 30, border: `3px solid ${COL.russia}`, opacity: 1 - ((t * 1.2) % 1), transform: `scale(${1 + 1.5 * ((t * 1.2) % 1)})` }} />}
      <Words t={t} words={[['ये', T.ye3], ['स्ट्रेट्स', T.straits3], ['याद', T.yaad], ['रखना', T.rakhna]]} y={70} size={120} hl={[1, 2, 3]} hlCol={COL.russia} out={T.is2 - 0.05} en="REMEMBER THE STRAITS" enAt={T.yaad} />
      <Words t={t} words={[['इस', T.is2], ['कहानी', T.kahani], ['के', 653.73], ['आख़िरी', T.aakhri], ['पल', T.pal], ['में', 654.49], ['ये', 654.8], ['फिर', T.phir], ['आएँगे', T.aayenge]]} y={70} size={92} hl={[3, 4]} hlCol={COL.gold} en="THEY COME BACK AT THE VERY END OF THIS STORY" enAt={T.aakhri} />

      <YearTag v={year} />
      <PrevEnd src="russia/fx/s34_end.jpg" t={t} t0={S35_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified`} />
    </AbsoluteFill>
  );
};
