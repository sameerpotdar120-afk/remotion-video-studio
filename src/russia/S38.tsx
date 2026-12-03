import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PrevEnd, Shade, Words, YearTag, camKeys, drift } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { Face } from './S25';
import { NameBox } from './S32';
import { COL_AU, COL_PR } from './S37';
import { Ring } from './geo';

/** Scene 38 (12:01.20–12:15.70): "Catherine ke aakhir tak Russia ki aabadi kareeb paune 4 crore ho chuki thi. Peter ke zamane se
 * doguni se bhi zyada. Jo desh 1613 mein khatam hote-hote bacha tha, wo ab Europe ki sabse badi taqaton mein se ek tha."
 * Catherine at 60 rises on the right; her population bar counts up to 3.76 crore (1795) → Peter's 1.4 crore (1719) below it, a
 * ×2 mark that her bar runs past → the map pulls back: the small Tsardom of 1613 glows → Russia of 1796 fills out across
 * Europe and Asia, "one of Europe's great powers". Figures: revision counts, 1719 ≈ 14 million, 1795 ≈ 37.6 million. */
export const S38_T0 = 721.2, S38_T1 = 735.7;
export const S38_DUR = S38_T1 - S38_T0;
const NEVER = 1e9;
const T = {
  catherine: 721.62, aakhir: 722.28, aabadi: 723.48, kareeb: 723.94, paune: 724.48, crore: 725.1, thi: 725.82, peter: 726.3,
  zamane: 726.74, doguni: 727.34, zyada: 728.2, jo: 728.96, desh: 729.16, y1613: 729.46, khatam: 730.38, bacha: 731.2,
  wo: 731.74, ab: 732.22, europe: 732.68, sabse: 733.28, badi: 733.8, taqaton: 734.12, ek: 734.82, tha: 735.04,
};
const CAT_POP = 3.76, PETER_POP = 1.4, MAX = 4.2, BAR = 520;

// prettier-ignore
const KEYS: CK[] = [
  K(721.2, 23.2, 52.6, 1950, 35),     // where scene 37 ended
  K(724.0, 24.5, 52.8, 2600, 34),
  K(728.6, 30.0, 54.0, 4200, 32),
  K(731.4, 44.0, 56.0, 6800, 30),     // the small Tsardom of 1613
  K(735.7, 48.0, 54.0, 11000, 28),    // Russia of 1796, Europe and Asia
];

export const S38: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S38_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);
  const g = GEO as unknown as Record<string, Ring[]>;

  const big = clamp01((t - T.wo) / 1.6);
  const was = win(t, T.desh - 0.2, T.wo + 0.4, 0.4, 0.5);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: (0.16 + 0.3 * zf) * (1 - big), line: 0.85 * (1 - big) },
    { rings: GEO.baltic1710, col: COL.russia, o: (0.16 + 0.36 * zf) * (1 - big), line: 0.9 * (1 - big) },
    { rings: GEO.crimea1700, col: COL.russia, o: (0.16 + 0.36 * zf) * (1 - big), line: 0.9 * (1 - big) },
    { rings: AZOV_RING, col: COL.russia, o: 0.5 * (1 - big), line: 0.9 * (1 - big) },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.1 + 0.15 * zf, line: 0.6 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.1 + 0.2 * zf, line: 0.8 },
    { rings: g.prussia1772, col: COL_PR, o: 0.3, line: 0.8 },
    { rings: g.austria1772, col: COL_AU, o: 0.25, line: 0.8 },
    { rings: g.part72pr, col: COL_PR, o: 0.45, line: 0.8 },
    { rings: g.part93pr, col: COL_PR, o: 0.45, line: 0.8 },
    { rings: g.part95pr, col: COL_PR, o: 0.45, line: 0.8 },
    { rings: g.part72au, col: COL_AU, o: 0.45, line: 0.8 },
    { rings: g.part95au, col: COL_AU, o: 0.45, line: 0.8 },
    ...['part72ru', 'part93ru', 'part95ru'].map((k) => ({ rings: g[k], col: COL.russia, o: 0.45 * (1 - big), line: 0.8 * (1 - big) }) as FillSpec),
    // 1613: the Tsardom that nearly didn't survive
    { rings: GEO.era['1613'], col: COL.gold, o: 0.35 * was, line: was },
    // 1796: one of Europe's great powers
    { rings: GEO.era['1796'], col: COL.russia, o: 0.62 * big, wipe: { lon: 37.6, lat: 55.75, g: big }, line: 0.95 * big },
  ];
  const lines: LineSpec[] = GEO.era['1613'].map((ring) => ({ ring, f: 1, col: COL.gold, w: 7, glow: true, o: was }));

  const panelO = win(t, T.catherine - 0.3, T.jo + 0.1, 0.35, 0.45);
  const slide = 1 - inOut(clamp01((t - T.catherine + 0.3) / 0.5)) + inOut(clamp01((t - T.jo + 0.35) / 0.45));
  const catV = CAT_POP * inOut(clamp01((t - T.aabadi) / (T.crore + 0.2 - T.aabadi)));
  const petK = clamp01((t - T.peter + 0.15) / 0.6);
  const petV = PETER_POP * inOut(petK);
  const x2 = clamp01((t - T.doguni + 0.1) / 0.35);
  const portO = win(t, T.catherine - 0.3, T.jo + 0.2, 0.45, 0.5);
  const rise = inOut(clamp01((t - T.catherine + 0.3) / 0.7));
  const fmt = (v: number) => v.toFixed(2).replace(/0$/, '');
  const yearO = was > 0.5 ? 0 : 1;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(7,9,12,0.82), rgba(7,9,12,0.35) 55%, rgba(7,9,12,0.2))', opacity: panelO }} />

      {/* Catherine at 60 rises out of the board */}
      {portO > 0 && (
        <div style={{ position: 'absolute', left: 860, top: 380 + (1 - rise) * 160, width: 1120, height: 700, opacity: portO }}>
          <div style={{ position: 'absolute', left: 300, top: 40, width: 640, height: 640, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.75), transparent)' }} />
          <Img src={staticFile(IMG('45'))} style={{ position: 'absolute', left: 0, top: 0, width: 1120, filter: 'contrast(1.04) saturate(0.88)', WebkitMaskImage: 'linear-gradient(180deg, #000 72%, transparent 97%)', maskImage: 'linear-gradient(180deg, #000 72%, transparent 97%)' }} />
        </div>
      )}
      <NameBox x={1490} y={980} hi="कैथरीन द ग्रेट" en="CATHERINE THE GREAT" o={win(t, T.aakhir, T.jo, 0.3, 0.3)} />

      {/* population: Catherine's bar, then Peter's, the ×2 mark */}
      {panelO > 0 && (
        <div style={{ position: 'absolute', left: 90 - 900 * slide, top: 250, width: 780, opacity: panelO, transform: 'scale(1.3)', transformOrigin: '0 0' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, color: '#fff' }}>रूस की आबादी</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 16, letterSpacing: 5, color: 'rgba(255,255,255,0.65)', marginTop: -4 }}>RUSSIA'S POPULATION · REVISION COUNTS</div>
          {[
            { y: 110, yr: '1795', who: 'कैथरीन', v: catV, col: COL.gold, on: clamp01((t - T.catherine) / 0.3) },
            { y: 250, yr: '1719', who: 'पीटर', v: petV, col: '#c9ced6', on: petK },
          ].map((r) => (
            <div key={r.yr} style={{ position: 'absolute', left: 0, top: r.y, width: 780, opacity: clamp01(r.on * 2) }}>
              <div style={{ position: 'absolute', left: 0, top: 0, fontFamily: HI, fontWeight: 800, fontSize: 34, color: r.col }}>{r.who} <span style={{ fontFamily: EN, fontSize: 22, color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>{r.yr}</span></div>
              <div style={{ position: 'absolute', left: 0, top: 54, width: BAR, height: 44, borderRadius: 10, background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(255,255,255,0.15)' }} />
              <div style={{ position: 'absolute', left: 0, top: 54, width: (BAR * r.v) / MAX, height: 44, borderRadius: 10, background: r.col, boxShadow: r.col === COL.gold ? '0 0 24px rgba(255,210,63,0.5)' : undefined }} />
              <div style={{ position: 'absolute', left: (BAR * r.v) / MAX + 16, top: 48, fontFamily: 'RUAnton', fontSize: 46, color: '#fff', whiteSpace: 'nowrap' }}>
                ≈ {fmt(r.v)} <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 32 }}>करोड़</span>
              </div>
            </div>
          ))}
          {x2 > 0 && (
            <div style={{ position: 'absolute', left: (BAR * 2 * PETER_POP) / MAX - 2, top: 150, opacity: x2 }}>
              <div style={{ position: 'absolute', left: 0, top: 0, width: 5, height: 230 * inOut(x2), background: `repeating-linear-gradient(180deg, #fff 0 10px, transparent 10px 18px)` }} />
              <div style={{ position: 'absolute', left: -38, top: -50, width: 80, textAlign: 'center', fontFamily: EN, fontWeight: 900, fontSize: 36, color: '#fff', transform: `scale(${back(x2)})` }}>2×</div>
            </div>
          )}
          <Face x={250} y={268} r={36} src={IMG('19')} w={727} l={-157} tp={-5} ring="#c9ced6" o={clamp01(petK * 2)} k={petK} />
          <div style={{ position: 'absolute', left: 0, top: 400, padding: '6px 18px 2px', borderRadius: 10, background: COL.gold, opacity: clamp01((t - T.doguni) / 0.3), transform: `scale(${back(clamp01((t - T.doguni) / 0.35))})`, transformOrigin: 'left center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#1b1d21', lineHeight: 1.15 }}>दुगुनी से भी ज़्यादा</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: '#3a3010' }}>MORE THAN DOUBLE</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['कैथरीन', T.catherine], ['के', 722.08], ['आख़िर', T.aakhir], ['तक', 722.7], ['रूस', 722.92], ['की', 723.34], ['आबादी', T.aabadi]]} y={70} size={96} hl={[0, 6]} hlCol={COL.gold} out={T.kareeb - 0.05} en="BY THE END OF CATHERINE'S REIGN, RUSSIA'S POPULATION" enAt={T.aabadi} />
      <Words t={t} words={[['क़रीब', T.kareeb], ['पौने', T.paune], ['4', 724.8], ['करोड़', T.crore], ['हो', 725.5], ['चुकी', 725.6], ['थी', T.thi]]} y={70} size={110} hl={[1, 2, 3]} hlCol={COL.gold} out={T.peter - 0.05} en="HAD REACHED ABOUT 37.5 MILLION" enAt={T.crore} />
      <Words t={t} words={[['पीटर', T.peter], ['के', 726.62], ['ज़माने', T.zamane], ['से', 727.12], ['दुगुनी', T.doguni], ['से', 727.9], ['भी', 728.1], ['ज़्यादा', T.zyada]]} y={70} size={100} hl={[4, 7]} hlCol={COL.gold} out={T.jo - 0.05} en="MORE THAN DOUBLE PETER'S DAY" enAt={T.doguni} />

      {/* from 1613 to a great power */}
      <MapLabel c={c} lon={38.5} lat={57.2} hi="1613 का रूस" en="THE TSARDOM IN 1613" size={34} col={COL.gold} o={win(t, T.y1613 - 0.1, T.wo + 0.3, 0.3, 0.4)} />
      <MapLabel c={c} lon={56.0} lat={58.0} hi="यूरोप की बड़ी ताक़त" en="ONE OF EUROPE'S GREAT POWERS" size={44} col="#fff" o={win(t, T.sabse - 0.2, NEVER, 0.4, 0.1)} />
      <Words t={t} words={[['जो', T.jo], ['देश', T.desh], ['1613', T.y1613], ['में', 730.1], ['ख़त्म', T.khatam], ['होते-होते', 730.68], ['बचा', T.bacha], ['था', 731.48]]} y={70} size={100} hl={[2, 4]} hlCol={COL.gold} out={T.wo - 0.05} en="THE COUNTRY THAT BARELY SURVIVED 1613" enAt={T.khatam} />
      <Words t={t} words={[['वो', T.wo], ['अब', T.ab], ['यूरोप', T.europe], ['की', 733.12], ['सबसे', T.sabse], ['बड़ी', T.badi], ['ताक़तों', T.taqaton], ['में', 734.48], ['से', 734.64], ['एक', T.ek], ['था', T.tha]]} y={70} size={92} hl={[2, 4, 5, 6]} hlCol={COL.gold} en="WAS NOW ONE OF EUROPE'S GREATEST POWERS" enAt={T.badi} />

      <YearTag v={1795} o={yearO} />
      <PrevEnd src="russia/fx/s37_end.jpg" t={t} t0={S38_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · population: revision counts, rounded`} />
    </AbsoluteFill>
  );
};
