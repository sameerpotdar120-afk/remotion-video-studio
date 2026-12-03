import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, MapBoard, Pin, PrevEnd, Shade, Stat, Words, YearTag, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, clamp01, rnd, useFonts, win } from './Kit';

/** Scene 15 (3:19.96–3:36.40): "1700 aate-aate Russia nakshe par bahut bada ho chuka tha. Par ye badappan dhokha tha. Desh
 * ki lagbhag saari zindagi pashchim mein, Moscow ke aas-paas simti hui thi. Aabaadi kareeb dedh crore, aur wo bhi
 * andaaza hai, ki us waqt koi pakki ginti nahin hoti thi."
 * The board pulls out: the empire of 1700 wipes out from Moscow, huge → "धोखा": the red thins to a mirage → people
 * light up, nearly all of them in the west around Moscow, a few specks across Siberia → a warm glow over Moscow →
 * "~1.5 करोड़*" → "*अनुमान: no census back then". */
export const S15_T0 = 199.96, S15_T1 = 216.4;
export const S15_DUR = S15_T1 - S15_T0;
const NEVER = 1e9;
const T = { aate: 199.96, russia: 200.73, nakshe: 201.2, bahut: 201.62, bada: 202.05, par: 203.25, badappan: 203.49, dhokha: 204.05, desh: 205.16, saari: 205.93, zindagi: 206.42, pashchim: 206.85, moscow: 207.8, aas: 208.49, simti: 209.16, aabadi: 210.09, kareeb: 210.56, dedh: 210.96, crore: 211.4, aur: 211.93, andaza: 212.42, waqt: 213.93, pakki: 214.55, ginti: 215.02, nahin: 215.36 };
const MOS: [number, number] = [37.62, 55.75];

// prettier-ignore
const KEYS: CK[] = [
  K(199.96, 39.5, 55.8, 2900, 37),    // where scene 14 ended
  K(201.9, 83.0, 57.0, 9000, 20),     // the whole empire of 1700
  K(205.0, 81.0, 57.0, 8800, 21),
  K(207.0, 62.0, 56.0, 7600, 24),
  K(209.3, 44.0, 55.8, 4300, 31),     // Moscow and the west
  K(213.0, 43.0, 56.0, 4000, 32),
  K(216.4, 43.0, 59.0, 4600, 30),     // leaning north, towards the White Sea
];

/** where people lived around 1700: dense round Moscow and the old towns, thin along the Volga, specks in Siberia */
const PEOPLE: { lon: number; lat: number; at: number }[] = (() => {
  const out: { lon: number; lat: number; at: number }[] = [];
  const gauss = (i: number) => { const u = Math.max(1e-4, rnd(i)), v = rnd(i + 0.5); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  for (let i = 0; i < 230; i++) out.push({ lon: 38.5 + gauss(i * 3 + 1) * 4.2, lat: 55.6 + gauss(i * 3 + 2) * 1.9, at: T.zindagi - 0.1 + rnd(i + 700) * 0.9 });
  for (let i = 0; i < 26; i++) out.push({ lon: 44 + rnd(i + 300) * 8, lat: 49 + rnd(i + 330) * 8, at: T.zindagi + 0.2 + rnd(i + 360) * 0.8 });
  for (let i = 0; i < 16; i++) out.push({ lon: 62 + rnd(i + 400) * 70, lat: 53 + rnd(i + 430) * 9, at: T.pashchim + rnd(i + 460) * 0.8 });
  return out.filter((p) => p.lat < 63 && p.lat > 47);
})();

export const S15: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S15_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);
  const mos = projLL(c, ...MOS);

  // the empire of 1700 wipes out from Moscow; on "dhokha" it thins to a mirage
  const mirage = clamp01((t - T.dhokha) / 0.6);
  const flick = 0.5 + 0.5 * Math.sin(t * 19) * Math.sin(t * 6.1);
  const empO = (0.55 - 0.38 * mirage) * (1 - 0.25 * mirage * flick);
  const fills: FillSpec[] = [
    { rings: GEO.ru1640, col: COL.russia, o: empO, grp: 'ru', line: 0.85 * (1 - 0.5 * mirage) },
    { rings: GEO.era['1700'], col: COL.russia, o: empO, grp: 'ru', wipe: { lon: MOS[0], lat: MOS[1], g: (t - T.russia) / 1.0, R: 1.9e7 }, line: 0.85 * (1 - 0.5 * mirage) },
  ];

  const glow = win(t, T.pashchim - 0.2, NEVER, 0.8, 0.1) * (0.85 + 0.15 * Math.sin(t * 2.4));
  const pinO = win(t, T.moscow - 0.2, NEVER, 0.3, 0.1);
  const statO = win(t, T.aabadi - 0.05, NEVER, 0.25, 0.1);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} night={0.25 * mirage} />
      <Shade c={c} />

      {/* where the people were */}
      {glow > 0 && (
        <div style={{ position: 'absolute', left: mos.x - 420, top: mos.y - 300, width: 840, height: 600, borderRadius: '50%', opacity: glow, mixBlendMode: 'screen',
          background: 'radial-gradient(closest-side, rgba(255,196,90,0.55), rgba(255,160,60,0.22) 45%, rgba(255,160,60,0) 100%)' }} />
      )}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {PEOPLE.map((p, i) => {
          const k = clamp01((t - p.at) / 0.25);
          if (k <= 0) return null;
          const q = projLL(c, p.lon, p.lat);
          return <circle key={i} cx={q.x} cy={q.y} r={(2.6 + 1.6 * rnd(i + 900)) * (0.6 + 0.4 * k)} fill="#fff1cc" opacity={k * 0.95} style={{ filter: 'drop-shadow(0 0 3px rgba(255,200,90,0.9))' }} />;
        })}
      </svg>
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={pinO} hi="मॉस्को" en="MOSCOW" size={34} side="l" />

      <Words t={t} words={[['बहुत', T.bahut], ['बड़ा', T.bada]]} y={70} size={104} hl={[1]} out={T.par} en="HUGE ON THE MAP" enAt={T.bada + 0.15} />
      <Words t={t} words={[['पर', T.par], ['ये', T.par + 0.13], ['धोखा', T.dhokha]]} y={70} size={104} hl={[2]} hlCol={COL.russia} out={T.desh - 0.05} en="BUT IT WAS AN ILLUSION" enAt={T.dhokha + 0.15} />
      <Words t={t} words={[['सारी', T.saari], ['ज़िंदगी', T.zindagi], ['पश्चिम', T.pashchim], ['में', T.pashchim + 0.4]]} y={70} size={96} hl={[2]} out={T.aabadi - 0.1} en="ALMOST ALL OF LIFE: IN THE WEST" enAt={T.pashchim + 0.2} />

      {/* population, an estimate */}
      <Stat value="~1.5" hi="करोड़ लोग*" en="POPULATION AROUND 1700" o={statO} pop={(t - T.aabadi) / 0.35} x={70} y={70} anchor="r" gold={t > T.crore} />
      {t > T.andaza - 0.1 && (
        <div style={{ position: 'absolute', right: 74, top: 230, textAlign: 'right', opacity: clamp01((t - T.andaza + 0.1) / 0.25) }}>
          <div style={{ display: 'inline-block', padding: '4px 14px 2px', borderRadius: 8, background: 'rgba(12,14,18,0.86)', border: `2px dashed ${COL.gold}` }}>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: COL.gold }}>*अनुमान</span>
          </div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#fff', marginTop: 10, textShadow: '0 2px 8px #000', opacity: clamp01((t - T.pakki + 0.05) / 0.25) }}>तब कोई जनगणना नहीं होती थी</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', marginTop: 4, opacity: clamp01((t - T.pakki) / 0.25) }}>AN ESTIMATE · NO CENSUS BACK THEN</div>
        </div>
      )}

      <YearTag v={1700} o={win(t, S15_T0, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s14_end.jpg" t={t} t0={S15_T0} dur={0.35} />
      <Credit text={`${CREDIT_MAP} · 1700 borders simplified · population dots illustrative; ~15 million is an estimate`} />
    </AbsoluteFill>
  );
};
