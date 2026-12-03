import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, Atmos, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, rnd, useFonts, win } from './Kit';

/** Scene 43 (14:09.62–14:19.4): "[Aur Moscow] se kuch hi door, Borodino gaon ke paas, wo ladaai hoti hai. Ek hi din mein dono
 * taraf ke dasiyon hazaar log maare jaate hain. Jeeta kaun, is par aaj tak bahas hai."
 * The camera dives from the Moscow road onto the field of Borodino (a new Sentinel-2 plate), where a red line and a violet
 * line face each other and the guns start to flash → through the field into the Veo shot of the guns and the smoke → back
 * out onto a smoking map: who won? Napoleon held the field, the Russian army got away; still argued over. */
export const S43_T0 = 849.62, S43_T1 = 859.4;
export const S43_DUR = S43_T1 - S43_T0;
const T = {
  se: 849.62, door: 850.16, borodino: 850.47, gaon: 851.22, paas: 851.62, wo: 851.96, ladaai: 852.18, ek: 852.89, din: 853.56,
  dono: 854.07, dasiyon: 854.85, hazaar: 855.38, log: 855.89, maare: 856.11, jeeta: 856.75, kaun: 857.49, is: 857.8, aaj: 858.4,
  bahas: 858.93,
};
const VIOLET = '#7A4FE0', LILAC = '#B9A2F2';
const BORO: [number, number] = [35.82, 55.52], MOSCOW: [number, number] = [37.62, 55.75];
const CLIP0 = 852.05, CLIP1 = 856.7;
const RU_LINE: [number, number][] = [[35.86, 55.6], [35.85, 55.555], [35.87, 55.52], [35.85, 55.485], [35.835, 55.45]];
const FR_LINE: [number, number][] = [[35.76, 55.6], [35.755, 55.555], [35.775, 55.52], [35.76, 55.485], [35.745, 55.45]];

// prettier-ignore
const KEYS: CK[] = [
  K(849.62, 35.2, 55.4, 1600, 33),    // where scene 42 ended
  K(850.7, 36.7, 55.66, 460, 34),     // Moscow and Borodino in one frame
  K(851.9, 35.81, 55.525, 95, 44),    // onto the field
  K(852.5, 35.81, 55.525, 80, 46),
  K(856.7, 35.81, 55.525, 90, 44),
  K(859.4, 35.81, 55.525, 140, 40),
];

export const S43: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S43_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 400) / 3000);
  const inClip = t > CLIP0 + 0.5 && t < CLIP1 - 0.5;

  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: (0.1 + 0.38 * zf) * clamp01((c.mpp - 200) / 700 + 0.25), line: 0.9 * zf },
  ];
  const lineO = win(t, T.borodino - 0.1, 1e9, 0.4, 0.1);
  const fight = clamp01((t - T.paas) / 0.6);
  const lines: LineSpec[] = [
    { ring: curve([BORO, [36.7, 55.75], MOSCOW], 20), f: inOut(clamp01((t - T.se) / 1.0)), col: COL.gold, w: 6, dash: '14 10', o: win(t, T.se, T.paas, 0.2, 0.4) },
    { ring: curve(RU_LINE, 20), f: inOut(clamp01((t - T.borodino) / 0.8)), col: COL.russia, w: 16, glow: true, o: lineO * (t > CLIP1 ? 0.75 : 1) },
    { ring: curve(FR_LINE, 20), f: inOut(clamp01((t - T.borodino - 0.2) / 0.8)), col: VIOLET, w: 16, glow: true, o: lineO * (t > CLIP1 ? 0.75 : 1) },
  ];
  const boro = projLL(c, ...BORO), mos = projLL(c, ...MOSCOW);
  const mid = projLL(c, (BORO[0] + MOSCOW[0]) / 2, (BORO[1] + MOSCOW[1]) / 2 + 0.12);
  const yearO = t > CLIP0 + 0.2 && t < CLIP1 + 0.2 ? 0 : 1;
  const whoO = win(t, T.jeeta - 0.1, 1e9, 0.3, 0.1);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* Moscow is close; the field */}
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, T.se - 0.5, T.paas, 0.1, 0.4)} hi="मॉस्को" en="MOSCOW" size={34} side="r" col={COL.gold} />
      <div style={{ position: 'absolute', left: mid.x - 90, top: mid.y - 70, opacity: win(t, T.se + 0.3, T.paas - 0.2, 0.3, 0.3), padding: '4px 14px 2px', borderRadius: 8, background: 'rgba(12,14,18,0.88)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
        <div style={{ fontFamily: NUM, fontSize: 34, color: '#fff', lineHeight: 1 }}>≈ 115 km</div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: COL.gold }}>FROM MOSCOW</div>
      </div>
      <Pin c={c} lon={BORO[0] + 0.02} lat={BORO[1]} o={win(t, T.borodino - 0.2, CLIP0 + 0.2, 0.3, 0.3)} hi="बोरोदिनो" en="BORODINO · 7 SEPT 1812" size={34} side="c" col="#fff" />
      {/* the guns start: flashes along both lines */}
      {fight > 0 && !inClip && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
          {Array.from({ length: 18 }, (_, i) => {
            const side = i % 2 ? RU_LINE : FR_LINE, u = (i >> 1) / 8, k = Math.min(side.length - 2, Math.floor(u * (side.length - 1))), q = u * (side.length - 1) - k;
            const p = projLL(c, side[k][0] + (side[k + 1][0] - side[k][0]) * q, side[k][1] + (side[k + 1][1] - side[k][1]) * q);
            const ph = (t * (0.9 + rnd(i) * 0.8) + rnd(i + 30)) % 1, a = Math.max(0, 1 - ph * 5) * fight;
            return <circle key={i} cx={p.x + (i % 2 ? 1 : -1) * 6} cy={p.y} r={8 + 26 * ph} fill={i % 2 ? '#ffd9a0' : '#e6dcff'} opacity={a} />;
          })}
        </svg>
      )}
      <Words t={t} words={[['और', 849.0], ['मॉस्को', 849.3], ['से', T.se], ['कुछ', 849.82], ['ही', 850.0], ['दूर', T.door]]} y={70} size={110} hl={[1]} hlCol={COL.gold} out={T.borodino - 0.22} en="NOT FAR FROM MOSCOW" enAt={T.door} />
      <Words t={t} words={[['बोरोदिनो', T.borodino], ['गाँव', T.gaon], ['के', 851.45], ['पास', T.paas]]} y={70} size={120} hl={[0]} hlCol={COL.gold} out={T.wo - 0.15} en="NEAR THE VILLAGE OF BORODINO" enAt={T.borodino + 0.3} />

      {/* into the battle */}
      <Clip T0={S43_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V13.mp4" from={0} rate={1} enter="dive" exit="dive" ax={boro.x} ay={boro.y} tilt={c.tilt} grade="contrast(1.06) saturate(0.85)" />
      {t > CLIP0 && t < CLIP1 + 0.2 && (
        <>
          <Words t={t} words={[['वो', T.wo], ['लड़ाई', T.ladaai], ['होती', 852.47], ['है', 852.76]]} y={840} size={120} hl={[1]} hlCol={COL.russia} out={T.ek - 0.15} en="THE BATTLE IS FOUGHT" enAt={T.ladaai} />
          <Words t={t} words={[['एक', T.ek], ['ही', 853.47], ['दिन', T.din], ['में', 853.75], ['दोनों', T.dono], ['तरफ़', 854.36], ['के', 854.65]]} y={840} size={110} hl={[0, 1, 2]} hlCol={COL.gold} out={T.dasiyon - 0.2} en="IN A SINGLE DAY, ON BOTH SIDES" enAt={T.din} />
          <Words t={t} words={[['दसियों', T.dasiyon], ['हज़ार', T.hazaar], ['लोग', T.log], ['मारे', T.maare], ['जाते', 856.36], ['हैं', 856.6]]} y={840} size={120} hl={[0, 1, 3]} hlCol={COL.russia} out={856.45} en="TENS OF THOUSANDS ARE KILLED" enAt={T.hazaar} />
          <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
        </>
      )}

      {/* who won? */}
      <div style={{ position: 'absolute', inset: 0, opacity: win(t, CLIP1 - 0.2, 1e9, 0.6, 0.1) * 0.9 }}>
        <Atmos kind="smoke" t={t} t0={CLIP1 - 0.2} amt={0.7} />
      </div>
      {whoO > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: whoO }}>
          {[
            { hi: 'मैदान नेपोलियन के पास', en: 'NAPOLEON HELD THE FIELD', col: VIOLET, at: T.kaun - 0.2 },
            null,
            { hi: 'रूसी सेना बचकर निकली', en: "RUSSIA'S ARMY GOT AWAY", col: COL.russia, at: T.is - 0.1 },
          ].map((b, i) => b ? (
            <div key={i} style={{ opacity: clamp01((t - b.at) / 0.3), transform: `scale(${back(clamp01((t - b.at) / 0.35))})`, padding: '10px 22px 6px', borderRadius: 12, background: 'rgba(12,14,18,0.9)', border: `3px solid ${b.col}`, textAlign: 'center' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>{b.hi}</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: b.col === VIOLET ? LILAC : '#ffb3bd' }}>{b.en}</div>
            </div>
          ) : (
            <div key={i} style={{ fontFamily: NUM, fontSize: 150, color: COL.gold, lineHeight: 1, transform: `scale(${back(clamp01((t - T.kaun + 0.3) / 0.35))}) rotate(${Math.sin(t * 2) * 4}deg)`, textShadow: '0 0 30px rgba(255,210,63,0.5)' }}>?</div>
          ))}
        </div>
      )}
      <Words t={t} words={[['जीता', T.jeeta], ['कौन', T.kaun]]} y={70} size={140} hl={[1]} hlCol={COL.gold} out={T.is - 0.2} en="WHO WON?" enAt={T.kaun} />
      <Words t={t} words={[['इस', T.is], ['पर', T.is + 0.36], ['आज', T.aaj], ['तक', 858.75], ['बहस', T.bahas], ['है', 859.24]]} y={70} size={120} hl={[2, 3, 4]} hlCol={COL.gold} en="IT IS STILL ARGUED OVER TODAY" enAt={T.bahas} />

      <YearTag v={1812} o={yearO} />
      <PrevEnd src="russia/fx/s42_end.jpg" t={t} t0={S43_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · battle lines schematic · battle: AI video`} />
    </AbsoluteFill>
  );
};
