import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { NameBox } from './S32';

/** Scene 44 (14:19.4–14:34.91): "Uske baad Russian generals ki ek war council baithti hai. Sawaal ek hi tha: Moscow bachaane ke
 * liye ek aur ladaai ladein? Ya nahin? Aur commander Mikhail Kutuzov wo faisla leta hai jo kisi ne socha nahin tha: Moscow
 * chhodo, sena bachao. [French…]"
 * The red army falls back from Borodino to Fili, the violet one close behind → the hut at Fili stands up out of the board
 * (the creator's GPT plate, the generals, Kutuzov on his bench): one question, fight again or not → the light closes on
 * Kutuzov → folds back into the board over Moscow: the city is let go (its outline goes dashed), the red army marches out
 * and away, safe; the violet arrow comes on toward the empty city. */
export const S44_T0 = 859.4, S44_T1 = 874.91;
export const S44_DUR = S44_T1 - S44_T0;
const T = {
  baad: 859.91, generals: 860.67, war: 861.53, council: 861.8, sawaal: 862.65, ekhi: 863.4, moscow: 864.0, bachaane: 864.69,
  ekaur: 865.45, ladaai: 865.95, ya: 866.67, nahin: 866.89, aur: 867.2, commander: 867.51, mikhail: 867.96, kutuzov: 868.42,
  faisla: 869.42, jo: 870.24, socha: 870.95, moscow2: 871.76, chhodo: 872.69, sena: 873.51, bachao: 873.89, french: 874.22,
};
const VIOLET = '#7A4FE0';
const BORO: [number, number] = [35.82, 55.52], FILI: [number, number] = [37.48, 55.746], MOSCOW: [number, number] = [37.62, 55.752];
const POP0 = 861.4, POP1 = 870.15;
const CITY = curve(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [MOSCOW[0] + 0.085 * Math.cos(a), MOSCOW[1] + 0.05 * Math.sin(a)] as [number, number]; }), 2);

// prettier-ignore
const KEYS: CK[] = [
  K(859.4, 35.81, 55.525, 140, 40),   // where scene 43 ended
  K(860.9, 36.65, 55.64, 270, 36),    // the road back from Borodino
  K(861.6, 37.48, 55.746, 120, 42),   // Fili
  K(870.15, 37.5, 55.745, 110, 42),
  K(872.2, 37.74, 55.71, 72, 38),     // Moscow is let go
  K(874.91, 37.7, 55.715, 80, 38),
];

const RU_BACK = curve([[35.9, 55.53], [36.3, 55.56], [36.8, 55.66], [37.2, 55.72], [37.44, 55.74]], 24);
const FR_ON = curve([[35.6, 55.5], [35.95, 55.52], [36.3, 55.55], [36.65, 55.62]], 18);
const RU_OUT = curve([[37.48, 55.746], [37.6, 55.75], [37.78, 55.73], [37.98, 55.68], [38.2, 55.6]], 24);
const FR_IN = curve([[36.7, 55.63], [37.05, 55.7], [37.35, 55.74], [37.56, 55.75]], 18);

export const S44: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S44_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);

  const let_go = inOut(clamp01((t - T.chhodo + 0.2) / 0.5));
  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: (0.1 + 0.38 * zf) * clamp01((c.mpp - 100) / 600 + 0.25), line: 0.9 * zf },
    { rings: [CITY], col: COL.gold, o: 0.42 * win(t, T.moscow2 - 0.3, 1e9, 0.4, 0.1) * (1 - 0.75 * let_go), wipe: { lon: MOSCOW[0], lat: MOSCOW[1], g: clamp01((t - T.moscow2 + 0.3) / 0.6), R: 12000 }, line: 0 },
  ];
  const lines: LineSpec[] = [
    { ring: RU_BACK, f: inOut(clamp01((t - T.baad + 0.3) / 1.6)), col: COL.russia, w: 14, head: true, glow: true, o: win(t, T.baad - 0.4, POP0 + 0.3, 0.3, 0.3) },
    { ring: FR_ON, f: inOut(clamp01((t - T.baad) / 1.6)), col: VIOLET, w: 12, head: true, glow: true, o: win(t, T.baad - 0.2, POP0 + 0.3, 0.3, 0.3) },
    { ring: CITY, f: 1, col: COL.gold, w: 6, dash: let_go > 0.5 ? '10 12' : undefined, glow: let_go < 0.5, o: win(t, T.moscow2 - 0.3, 1e9, 0.4, 0.1) },
    { ring: RU_OUT, f: inOut(clamp01((t - T.sena + 0.4) / 1.3)), col: COL.russia, w: 16, head: true, glow: true, o: win(t, T.sena - 0.4, 1e9, 0.2, 0.1) },
    { ring: FR_IN, f: inOut(clamp01((t - T.french + 0.4) / 1.1)), col: VIOLET, w: 14, head: true, glow: true, o: win(t, T.french - 0.4, 1e9, 0.2, 0.1) },
  ];
  const fili = projLL(c, ...FILI), mos = projLL(c, ...MOSCOW), out = projLL(c, 38.2, 55.6);
  const inShot = t > POP0 + 0.4 && t < POP1;
  const kz = clamp01((t - T.commander) / 0.9);   // the light closes on Kutuzov

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      <Pin c={c} lon={BORO[0]} lat={BORO[1]} o={win(t, 859.4, T.war, 0.1, 0.4)} hi="बोरोदिनो" en="BORODINO" size={26} side="l" col="#fff" />
      <Pin c={c} lon={FILI[0]} lat={FILI[1]} o={win(t, T.generals - 0.3, POP0 + 0.2, 0.3, 0.2)} hi="फ़िली" en="FILI · 13 SEPT 1812" size={30} side="l" col={COL.gold} />
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, POP1 + 0.3, 1e9, 0.4, 0.1)} hi="मॉस्को" en="MOSCOW" size={36} side="c" col={COL.gold} />
      <Words t={t} words={[['उसके', 859.4], ['बाद', T.baad], ['रशियन', 860.16], ['जनरल्स', T.generals], ['की', 861.11]]} y={70} size={110} hl={[3]} hlCol={COL.russia} out={T.war - 0.2} en="THEN THE RUSSIAN GENERALS" enAt={T.generals} />

      {/* the hut at Fili */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={fili.x} ay={fili.y} tilt={c.tilt} push={0.07} truck={1.0} fx="dust" fxAmt={0.35}
        grade="contrast(1.06) saturate(0.82) brightness(0.95)"
        layers={[
          { src: PLATE('50'), x: -60, y: -60, w: 2120, depth: 20 },
          { src: IMG('51'), x: 40, y: 440, w: 1180, depth: 70 },
          { src: IMG('52'), x: 1080, y: 520, w: 860, depth: 150 },
        ]}>
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse 30% 45% at 76% 62%, transparent 40%, rgba(6,4,2,0.78) 100%)', opacity: 0.85 * kz }} />
      </Shot>
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', opacity: win(t, T.war - 0.1, T.sawaal - 0.1, 0.3, 0.3) }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 92, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.9)' }}>
              एक <span style={{ color: COL.gold }}>वॉर काउंसिल</span> बैठती है
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 182, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 6, color: 'rgba(255,255,255,0.8)', opacity: win(t, T.council, T.sawaal - 0.1, 0.3, 0.3) }}>
            A COUNCIL OF WAR · THE HUT AT FILI
          </div>
          {/* the one question: fight again, or not */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center', gap: 40, opacity: win(t, T.ekaur - 0.2, T.aur - 0.1, 0.3, 0.35) }}>
            {[{ hi: 'एक और लड़ाई?', en: 'FIGHT AGAIN?', at: T.ekaur - 0.1, col: COL.russia }, { hi: 'या नहीं?', en: 'OR NOT?', at: T.ya - 0.1, col: '#fff' }].map((b) => (
              <div key={b.en} style={{ opacity: clamp01((t - b.at) / 0.3), transform: `scale(${back(clamp01((t - b.at) / 0.35))})`, padding: '10px 26px 6px', borderRadius: 12, background: 'rgba(12,14,18,0.86)', border: `3px solid ${b.col}`, textAlign: 'center' }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff', lineHeight: 1.1 }}>{b.hi}</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 5, color: 'rgba(255,255,255,0.7)' }}>{b.en}</div>
              </div>
            ))}
          </div>
          <NameBox x={1400} y={450} hi="मिखाइल कुतुज़ोव" en="FIELD MARSHAL MIKHAIL KUTUZOV" o={win(t, T.mikhail - 0.1, POP1 - 0.1, 0.3, 0.3)} />
          <Words t={t} words={[['सवाल', T.sawaal], ['एक', T.ekhi], ['ही', 863.71], ['था', 863.78]]} y={850} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.moscow - 0.15} en="THERE WAS ONE QUESTION" enAt={T.ekhi} />
          <Words t={t} words={[['मॉस्को', T.moscow], ['बचाने', T.bachaane], ['के', 865.09], ['लिए', 865.24], ['एक', T.ekaur], ['और', 865.8], ['लड़ाई', T.ladaai], ['लड़ें?', 866.22]]} y={850} size={96} hl={[0, 6]} hlCol={COL.gold} out={T.ya - 0.2} en="FIGHT ONE MORE BATTLE TO SAVE MOSCOW?" enAt={T.ladaai} />
          <Words t={t} words={[['या', T.ya], ['नहीं?', T.nahin]]} y={850} size={130} hl={[1]} hlCol={COL.gold} out={T.aur - 0.2} en="OR NOT?" enAt={T.nahin} />
          <Words t={t} words={[['और', T.aur], ['कमांडर', T.commander], ['मिखाइल', T.mikhail], ['कुतुज़ोव', T.kutuzov]]} y={850} size={110} hl={[2, 3]} hlCol={COL.gold} out={T.faisla - 0.45} en="AND THE COMMANDER, MIKHAIL KUTUZOV" enAt={T.kutuzov} />
          <Words t={t} words={[['वो', T.faisla - 0.47], ['फ़ैसला', T.faisla], ['लेता', 869.82], ['है', 870.07]]} y={850} size={120} hl={[1]} hlCol={COL.gold} out={POP1} en="MAKES THE DECISION" enAt={T.faisla} />
          <AiTag o={win(t, POP0 + 0.4, POP1 - 0.2, 0.3, 0.2)} text="IMAGE" />
        </>
      )}

      {/* Moscow let go, the army saved */}
      {let_go > 0.4 && (
        <div style={{ position: 'absolute', left: mos.x - 90, top: mos.y + 30, opacity: win(t, T.chhodo, 1e9, 0.3, 0.1), transform: `rotate(-8deg) scale(${back(clamp01((t - T.chhodo) / 0.3))})`, padding: '4px 16px 0', border: `4px solid ${COL.gold}`, borderRadius: 8, background: 'rgba(12,14,18,0.75)' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.gold, lineHeight: 1.1 }}>खाली छोड़ा</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: COL.gold, textAlign: 'center' }}>ABANDONED</div>
        </div>
      )}
      {t > T.bachao - 0.1 && (
        <div style={{ position: 'absolute', left: out.x - 300, top: out.y + 10, opacity: win(t, T.bachao - 0.1, 1e9, 0.3, 0.1), transform: `scale(${back(clamp01((t - T.bachao + 0.1) / 0.35))})`, padding: '6px 18px 2px', borderRadius: 10, background: 'rgba(12,14,18,0.88)', border: `3px solid ${COL.russia}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', lineHeight: 1.1 }}>सेना सुरक्षित</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: '#ffb3bd' }}>THE ARMY LIVES ON</div>
        </div>
      )}
      <Words t={t} words={[['जो', T.jo], ['किसी', 870.56], ['ने', 870.84], ['सोचा', T.socha], ['नहीं', 871.36], ['था', 871.6]]} y={70} size={110} hl={[3, 4]} hlCol={COL.gold} out={T.moscow2 - 0.15} en="THAT NO ONE EXPECTED" enAt={T.socha} />
      <Words t={t} words={[['मॉस्को', T.moscow2], ['छोड़ो', T.chhodo], ['सेना', T.sena], ['बचाओ', T.bachao]]} y={70} size={140} hl={[0, 1, 2, 3]} hlCol={COL.gold} out={T.french - 0.1} en="GIVE UP MOSCOW, SAVE THE ARMY" enAt={T.sena} />
      <Words t={t} words={[['फ़्रेंच', T.french]]} y={70} size={130} hl={[0]} hlCol={'#B9A2F2'} />

      <YearTag v={1812} o={inShot ? 0 : 1} />
      <PrevEnd src="russia/fx/s43_end.jpg" t={t} t0={S44_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · the council at Fili, Kutuzov: AI illustration`} />
    </AbsoluteFill>
  );
};
