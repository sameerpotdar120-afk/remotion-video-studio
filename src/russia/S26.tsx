import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';

/** Scene 26 (7:18.40–7:44.29): "1709 ki garmiyan, Poltava. Is baar Russian sena doguni se bhi badi hai. Aur Charles ladai se
 * pehle hi ghayal hai, itna ki use stretcher par litakar maidan mein le jaaya jaata hai. Swedish sena toot jaati hai. Teen din
 * baad jo bachi wo hathiyar daal deti hai. Charles aur Mazepa bhaagkar Turkon ke paas pahunchte hain. Narva ki haar ka badla
 * poora hua. Is ek din ke baad Sweden phir kabhi Europe ki wo taqat nahi bana."
 * Down to Poltava, summer → army blocks: 4 Swedish against 9 Russian, "×2+" → the map morphs into the battlefield (Veo V10)
 * while Charles is named wounded → the plate: the King carried on a stretcher across the field; the broken drum and the torn
 * flag fall into the foreground on "टूट" → back on the map: the rest retreat to the Dnieper, a white flag at Perevolochna
 * three days later → Charles and Mazepa flee to Bender in Ottoman land → Narva and Poltava joined: the debt is paid →
 * Sweden's colour drains to grey. */
export const S26_T0 = 438.4, S26_T1 = 464.29;
export const S26_DUR = S26_T1 - S26_T0;
const NEVER = 1e9;
const T = {
  ki: 438.4, garmiyan: 438.6, poltava: 439.49, is: 439.98, baar: 440.49, rusi: 440.82, sena: 441.2, doguni: 441.51, badi: 442.31,
  aur: 442.98, charles: 443.15, ladai: 443.56, pehle: 444.27, ghayal: 444.75, itna: 445.53, use: 446.22, stretcher: 446.42,
  litakar: 447.0, maidan: 447.45, jaata: 448.29, swedish: 449.05, sena2: 449.45, toot: 449.85, jaati: 450.22, teen: 451.0,
  din: 451.32, baad: 451.52, bachi: 451.88, hathiyar: 452.6, daal: 453.0, deti: 453.2, charles2: 453.9, mazepa: 454.54,
  bhaag: 455.02, turkon: 455.68, pahunch: 456.42, narva: 457.24, haar: 457.92, badla: 458.32, poora: 458.68, hua: 459.12,
  is2: 459.7, ek: 459.92, din2: 460.3, sweden: 460.9, phir: 461.46, kabhi: 461.78, europe: 462.12, taqat: 462.92, nahi: 463.3,
  bana: 463.7,
};
const CLIP0 = 442.85, CLIP1 = 446.3;
const POP1 = 450.95;
const POL: [number, number] = [34.55, 49.59], PER: [number, number] = [34.2, 49.06], BEN: [number, number] = [29.48, 46.83];
const NARVA: [number, number] = [28.2, 59.38];

// prettier-ignore
const KEYS: CK[] = [
  K(438.4, 34.2, 50.1, 1900, 36),     // where scene 25 ended
  K(440.0, 34.55, 49.62, 650, 42),    // Poltava
  K(442.5, 34.55, 49.62, 560, 43),
  K(443.2, 34.55, 49.6, 380, 46),     // dive (morph)
  K(450.9, 34.5, 49.5, 900, 40),
  K(453.4, 34.3, 49.2, 1100, 39),     // Perevolochna
  K(455.6, 32.0, 48.2, 2600, 34),     // flight to Bender
  K(457.1, 31.6, 48.6, 3000, 33),
  K(459.4, 30.2, 54.2, 6200, 29),     // Narva to Poltava, one board
  K(464.29, 22.0, 57.5, 7800, 28),    // Sweden, fading
];

const RETREAT = curve([[34.48, 49.55], [34.45, 49.4], [34.38, 49.25], [34.2, 49.06]], 6);
const FLIGHT = curve([[34.2, 49.06], [33.0, 48.4], [31.5, 47.6], [30.4, 47.1], [29.48, 46.83]], 8);
const DEBT = curve([NARVA, [31.5, 56.0], [33.2, 52.5], POL], 10);

/** army blocks, drawn in screen px around Poltava */
const SWE = [[-330, 70], [-250, 130], [-345, 160], [-265, 215]];
const RUS = [[60, -170], [160, -190], [260, -170], [80, -90], [180, -110], [280, -90], [90, -10], [190, -30], [290, -10]];
const Block: React.FC<{ x: number; y: number; col: string; k: number }> = ({ x, y, col, k }) => (
  <div style={{ position: 'absolute', left: x - 42, top: y - 18, width: 84, height: 36, borderRadius: 4, background: col, border: '3px solid #fff', boxShadow: '0 6px 12px rgba(0,0,0,0.6)', opacity: clamp01(k * 2), transform: `scale(${back(k)})` }} />
);

export const S26: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S26_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);

  const grey = clamp01((t - T.sweden + 0.1) / 1.6);
  const zf = clamp01((c.mpp - 500) / 1500); // close in, the red thins so the steppe shows
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.14 + 0.36 * zf, line: 0.85 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.5 * (1 - grey), line: 0.85 },
    { rings: GEO.sweden1700, col: '#8a8f96', o: 0.38 * grey, line: 0.5 * grey },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.55 * win(t, T.charles2 - 0.4, T.narva + 0.4, 0.5, 0.5), line: 0.9 },
  ];
  const lines: LineSpec[] = [
    { ring: RETREAT, f: inOut(clamp01((t - T.teen + 0.2) / 1.3)), col: COL_SE, w: 10, head: true, o: win(t, T.teen - 0.2, T.charles2, 0.2, 0.4) },
    { ring: FLIGHT, f: inOut(clamp01((t - T.bhaag + 0.3) / 1.4)), col: COL_SE, w: 8, dash: '20 12', head: true, o: win(t, T.charles2 - 0.1, T.narva, 0.2, 0.4) },
    { ring: DEBT, f: inOut(clamp01((t - T.narva + 0.1) / 1.2)), col: COL.gold, w: 10, glow: true, o: win(t, T.narva - 0.2, T.is2 + 0.4, 0.2, 0.4) },
  ];

  const pol = projLL(c, ...POL), per = projLL(c, ...PER), nv = projLL(c, ...NARVA);
  const blkO = win(t, T.is - 0.1, CLIP0 + 0.2, 0.2, 0.3);
  const flagO = win(t, T.hathiyar - 0.2, T.charles2 + 0.5, 0.2, 0.4);
  const stampK = clamp01((t - T.badla + 0.1) / 0.25);
  const year = 1709;

  // the stretcher crosses to the left; the broken drum and flag fall in on "टूट"
  const u = clamp01((t - CLIP1) / (POP1 - CLIP1));
  const drum = inOut(clamp01((t - T.toot + 0.1) / 0.45));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* summer 1709, Poltava */}
      <Pin c={c} lon={POL[0]} lat={POL[1]} o={win(t, T.poltava - 0.3, CLIP0, 0.3, 0.2) + win(t, POP1 + 0.2, T.narva + 2.2, 0.3, 0.4)} hi="पोल्टावा" en="POLTAVA" size={34} side="r" />
      <Words t={t} words={[['1709', T.ki - 0.2], ['की', T.ki], ['गर्मियाँ', T.garmiyan], ['पोल्टावा', T.poltava]]} y={70} size={110} hl={[0, 3]} hlCol={COL.gold} out={T.is - 0.05} en="SUMMER 1709 · POLTAVA" enAt={T.poltava} />

      {/* twice as many Russians, and more */}
      {blkO > 0 && (
        <div style={{ position: 'absolute', inset: 0, opacity: blkO }}>
          {SWE.map(([dx, dy], i) => <Block key={`s${i}`} x={pol.x + dx} y={pol.y + dy} col={COL_SE} k={clamp01((t - T.is - i * 0.08) / 0.3)} />)}
          {RUS.map(([dx, dy], i) => <Block key={`r${i}`} x={pol.x + dx} y={pol.y + dy} col={COL.russia} k={clamp01((t - T.rusi - i * 0.07) / 0.3)} />)}
          <div style={{ position: 'absolute', left: pol.x - 420, top: pol.y + 250, width: 240, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL_SE, textShadow: '0 3px 8px #000', opacity: clamp01((t - T.is) / 0.3) }}>स्वीडन</div>
          <div style={{ position: 'absolute', left: pol.x + 60, top: pol.y + 40, width: 260, textAlign: 'center', opacity: clamp01((t - T.doguni) / 0.3), transform: `scale(${back(clamp01((t - T.doguni) / 0.35))})` }}>
            <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 74, lineHeight: 1, color: '#fff', textShadow: '0 4px 12px #000' }}>×2+</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#ff6a78', textShadow: '0 3px 8px #000' }}>रूसी सेना</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['इस', T.is], ['बार', T.baar], ['रूसी', T.rusi], ['सेना', T.sena], ['दोगुनी', T.doguni], ['से', T.badi - 0.24], ['भी', T.badi - 0.11], ['बड़ी', T.badi]]} y={70} size={100} hl={[4]} hlCol={COL.russia} out={T.aur - 0.05} en="THIS TIME THE RUSSIAN ARMY IS MORE THAN TWICE AS BIG" enAt={T.doguni} />

      {/* the map becomes the battlefield; the King is wounded before the battle */}
      <Clip T0={S26_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V10.mp4" from={1.8} rate={1.3} enter="dive" exit="cut" ax={pol.x} ay={pol.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      <Words t={t} words={[['चार्ल्स', T.charles], ['लड़ाई', T.ladai], ['से', T.pehle - 0.2], ['पहले', T.pehle], ['ही', T.pehle + 0.35], ['घायल', T.ghayal]]} y={70} size={100} hl={[0, 5]} hlCol={COL.russia} out={T.itna - 0.05} en="CHARLES IS WOUNDED BEFORE THE BATTLE" enAt={T.ghayal} />

      <Shot t={t} t0={CLIP1 - 0.05} t1={POP1} enter="cut" exit="fold" ax={pol.x} ay={pol.y} tilt={c.tilt} push={0.05} truck={0.7} fx="smoke" fxAmt={0.7}
        grade="contrast(1.05) saturate(0.85) brightness(0.97)"
        layers={[
          { src: PLATE('29'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('30'), x: 860 - 330 * u, y: 470, w: 1150, depth: 60 },
          { src: IMG('31'), x: -90, y: 650 + 480 * (1 - drum), w: 950, depth: 140, o: drum },
        ]}
        title={{ hi: 'पोल्टावा', en: 'POLTAVA · 8 JULY 1709', x: 90, y: 90, at: T.stretcher - 0.2, size: 104 }} />
      {t > CLIP1 - 0.1 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['इतना', T.itna], ['कि', T.itna + 0.36], ['उसे', T.use], ['स्ट्रेचर', T.stretcher], ['पर', T.litakar - 0.13]]} y={880} size={80} hl={[3]} out={T.litakar - 0.02} en="SO BADLY THAT, ON A STRETCHER" enAt={T.stretcher} />
          <Words t={t} words={[['लिटाकर', T.litakar], ['मैदान', T.maidan], ['में', T.maidan + 0.42], ['ले', T.jaata - 0.24], ['जाया', T.jaata - 0.1], ['जाता', T.jaata], ['है', T.jaata + 0.29]]} y={880} size={76} hl={[1]} out={T.swedish - 0.05} en="HE IS CARRIED ONTO THE FIELD" enAt={T.maidan} />
          <Words t={t} words={[['स्वीडिश', T.swedish], ['सेना', T.sena2], ['टूट', T.toot], ['जाती', T.jaati], ['है', T.jaati + 0.34]]} y={880} size={84} hl={[2]} hlCol={COL.russia} out={POP1 - 0.05} en="THE SWEDISH ARMY BREAKS" enAt={T.toot} />
        </>
      )}
      <AiTag o={win(t, CLIP0 + 0.2, POP1, 0.3, 0.3)} text={t < CLIP1 ? 'VIDEO' : 'IMAGE'} />

      {/* three days later: the rest lay down their arms */}
      {flagO > 0 && (
        <div style={{ position: 'absolute', left: per.x - 10, top: per.y - 120, opacity: flagO, transform: `scale(${back(clamp01((t - T.hathiyar + 0.2) / 0.35))})`, transformOrigin: '10px 120px' }}>
          <svg width={110} height={124} viewBox="0 0 110 124">
            <line x1={10} y1={4} x2={10} y2={122} stroke="#d9d2c0" strokeWidth={5} strokeLinecap="round" />
            <path d={`M12 8 Q40 ${6 * Math.sin(t * 6)} 64 10 T104 10 L104 56 Q80 ${48 + 6 * Math.sin(t * 6 + 1)} 56 56 T12 56 Z`} fill="#fbfaf5" stroke="#bbb" strokeWidth={1.5} />
          </svg>
          <div style={{ position: 'absolute', left: 112, top: 10, whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 2px 8px #000' }}>हथियार डाले</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 6px #000' }}>SURRENDER AT PEREVOLOCHNA · 11 JULY 1709</div>
          </div>
        </div>
      )}
      <div style={{ position: 'absolute', right: 70, top: 220, opacity: win(t, T.teen - 0.1, T.charles2, 0.2, 0.3), transform: `scale(${back(clamp01((t - T.teen + 0.1) / 0.3))})`, transformOrigin: '100% 0%',
        padding: '10px 26px 6px', borderRadius: 18, background: 'rgba(12,14,18,0.86)', border: '2px solid rgba(255,255,255,0.25)', textAlign: 'center' }}>
        <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 70, lineHeight: 1, color: '#fff' }}>+3</div>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>दिन</div>
      </div>
      <Words t={t} words={[['तीन', T.teen], ['दिन', T.din], ['बाद', T.baad], ['जो', T.bachi - 0.14], ['बची', T.bachi], ['वो', T.bachi + 0.34]]} y={70} size={100} hl={[0, 1]} out={T.hathiyar - 0.05} en="THREE DAYS LATER, WHAT WAS LEFT" enAt={T.bachi} />
      <Words t={t} words={[['हथियार', T.hathiyar], ['डाल', T.daal], ['देती', T.deti], ['है', T.deti + 0.26]]} y={70} size={110} hl={[0]} out={T.charles2 - 0.05} en="LAYS DOWN ITS ARMS" enAt={T.daal} />

      {/* Charles and Mazepa run to the Turks */}
      <Pin c={c} lon={BEN[0]} lat={BEN[1]} o={win(t, T.turkon - 0.3, T.narva + 0.3, 0.3, 0.3)} hi="बेंडर" en="BENDER · OTTOMAN EMPIRE" size={30} side="l" col={COL_OT} />
      <Words t={t} words={[['चार्ल्स', T.charles2], ['और', T.mazepa - 0.18], ['माज़ेपा', T.mazepa], ['भागकर', T.bhaag], ['तुर्कों', T.turkon], ['के', T.pahunch - 0.16], ['पास', T.pahunch - 0.05], ['पहुँचते', T.pahunch], ['हैं', T.pahunch + 0.4]]} y={70} size={90} hl={[3, 4]} hlCol={COL_OT} out={T.narva - 0.05} en="CHARLES AND MAZEPA FLEE TO THE TURKS" enAt={T.turkon} />

      {/* Narva repaid */}
      <Pin c={c} lon={NARVA[0]} lat={NARVA[1]} o={win(t, T.narva - 0.2, T.is2 + 0.6, 0.3, 0.4)} hi="नार्वा · 1700" en="NARVA" size={30} side="r" />
      {stampK > 0 && (
        <div style={{ position: 'absolute', left: (nv.x + pol.x) / 2 - 190, top: (nv.y + pol.y) / 2 - 80, width: 380, height: 160, opacity: win(t, T.badla - 0.1, T.is2 + 0.5, 0.05, 0.4), transform: `rotate(-10deg) scale(${2 - 1 * inOut(stampK)})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', border: `8px solid ${COL.gold}`, borderRadius: 14, background: 'rgba(255,210,63,0.12)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 70, lineHeight: 1, color: COL.gold }}>बदला पूरा</div>
            <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 18, letterSpacing: 5, color: COL.gold }}>NARVA REPAID</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['नार्वा', T.narva], ['की', T.narva + 0.5], ['हार', T.haar], ['का', T.haar + 0.28], ['बदला', T.badla], ['पूरा', T.poora], ['हुआ', T.hua]]} y={70} size={100} hl={[4]} hlCol={COL.gold} out={T.is2 - 0.05} en="NARVA'S DEFEAT, PAID BACK IN FULL" enAt={T.badla} />

      {/* Sweden never again */}
      <Words t={t} words={[['इस', T.is2], ['एक', T.ek], ['दिन', T.din2], ['के', T.din2 + 0.14], ['बाद', T.din2 + 0.28], ['स्वीडन', T.sweden], ['फिर', T.phir], ['कभी', T.kabhi]]} y={70} size={96} hl={[5]} hlCol={COL_SE} out={T.europe - 0.05} en="AFTER THIS ONE DAY, SWEDEN NEVER AGAIN" enAt={T.kabhi} />
      <Words t={t} words={[['यूरोप', T.europe], ['की', T.europe + 0.38], ['वो', T.europe + 0.56], ['ताक़त', T.taqat], ['नहीं', T.nahi], ['बना', T.bana]]} y={70} size={100} hl={[3]} hlCol={COL_SE} en="BECAME THAT EUROPEAN POWER" enAt={T.taqat} />
      <Pin c={c} lon={18.07} lat={59.33} o={win(t, T.sweden - 0.2, NEVER, 0.3, 0.1)} hi="स्वीडन" en="SWEDEN" size={34} side="r" col={t < T.sweden + 0.8 ? COL_SE : '#b9bec4'} />

      <YearTag v={year} o={win(t, S26_T0, CLIP0, 0.01, 0.3) + win(t, POP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s25_end.jpg" t={t} t0={S26_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · army blocks schematic`} />
    </AbsoluteFill>
  );
};
