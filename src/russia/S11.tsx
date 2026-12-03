import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, Burst, CK, CREDIT_MAP, Credit, FillSpec, FlipClock, GEO, IMG, K, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Smoke, Stat, Words, YearTag, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, inOut, rnd, useFonts, win } from './Kit';

/** Scene 11 (2:03.05–2:23.31): "...mein, poore desh ke pratinidhi ek jagah jama hote hain, aur ek naya Tsar chunte hain.
 * Solah saal ka ek ladka, Mikhail Romanov. Us din kisi ko andaaza nahin tha ki ye ladka jo raajvansh shuru kar raha hai,
 * wo kareeb teen sau saal chalega. Theek March 1917 tak, jab wo aath din mein gir jaayega."
 * Delegates leave towns all over the land and converge on Moscow (the Zemsky Sobor) → the empty "?" frame from scene 7
 * returns → dive through candle smoke into the cathedral: boyars in the foreground, the sixteen-year-old Tsar → back out
 * to the whole map: the Romanov bar fills while the empire grows 1613 → 1914 → March 1917 → eight days → the red drains. */
export const S11_T0 = 123.05, S11_T1 = 143.31;
export const S11_DUR = S11_T1 - S11_T0;
const COL_PL = '#4C7BD9', COL_SE = '#F2C14E', COL_DIM = '#23262c', NEVER = 1e9;
const T = { pure: 123.44, desh: 123.69, prat: 124.11, ek: 124.64, jagah: 125.0, jama: 125.2, aur: 126.07, naya: 126.38, zaar: 126.78, chunte: 127.15, sola: 127.89, saal: 128.38, ladka: 129.15, mikhail: 130.05, romanov: 130.45, us: 131.11, raaj: 134.31, shuru: 134.71, kareeb: 136.13, teen: 136.47, chalega: 137.76, theek: 138.49, march: 138.82, y1917: 139.18, jab: 141.0, aath: 141.35, din: 141.67, gir: 142.31 };
const MOS: [number, number] = [37.62, 55.75];
const DIVE = 127.35, OUT = 133.35;

// prettier-ignore
const KEYS: CK[] = [
  K(123.05, 38.5, 56.0, 4300, 31),     // where scene 10 ended
  K(124.2, 43.0, 57.5, 6300, 29),      // the towns send their men
  K(126.0, 39.5, 56.2, 3600, 36),
  K(126.95, 37.62, 55.75, 1700, 46),   // Moscow
  K(127.6, 37.62, 55.75, 700, 55),     // the dive
  K(OUT, 37.62, 55.75, 700, 55),
  K(134.5, 72.0, 53.0, 10300, 22),     // the whole land, growing
  K(138.6, 95.0, 55.0, 10600, 22),
  K(143.31, 94.0, 55.0, 10200, 21),
];

/** towns that sent delegates to the assembly of 1613 */
const TOWNS: [number, number][] = [
  [49.1, 55.8], [44.0, 56.33], [39.9, 57.63], [39.9, 59.22], [35.9, 56.86], [39.7, 54.63], [37.6, 54.2], [36.25, 54.51],
  [40.93, 57.77], [40.5, 64.54], [56.25, 58.0], [48.03, 46.35], [40.4, 56.13], [46.3, 60.76], [68.25, 58.2], [42.0, 52.0],
  [45.0, 53.2], [38.2, 51.7], [33.6, 54.9], [44.0, 62.0],
];

/** the empire grows while the bar fills: [time it wipes in, era] */
const ERA: [number, string][] = [[134.6, '1700'], [135.1, '1725'], [135.6, '1796'], [136.1, '1815'], [136.6, '1856'], [137.1, '1881'], [137.6, '1914']];
const ringsOf = (y: string) => (y === '1914' ? GEO.russia1914 : GEO.era[y]);
const YEARS: [number, number][] = [[134.4, 1613], [134.6, 1700], [135.1, 1725], [135.6, 1796], [136.1, 1815], [136.6, 1856], [137.1, 1881], [137.6, 1914], [138.95, 1917]];

/** the Romanov bar: fills 1613 → 1917 as the empire grows, ends on March 1917 */
const RomanovBar: React.FC<{ t: number; drain: number }> = ({ t, drain }) => {
  const o = win(t, T.raaj - 0.15, NEVER, 0.35, 0.1);
  if (o <= 0) return null;
  const x0 = 430, x1 = 1490, y = 905, f = inOut((t - T.raaj - 0.05) / 3.5);
  const end = win(t, T.march - 0.05, NEVER, 0.3, 0.1);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x0 - 30, top: y - 120, width: x1 - x0 + 60, height: 200, background: 'radial-gradient(ellipse at 50% 60%, rgba(0,0,0,0.6), transparent 70%)' }} />
      <div style={{ position: 'absolute', left: x0, top: y - 74, fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 2px 10px #000' }}>रोमानोव राजवंश</div>
      <div style={{ position: 'absolute', left: x0, top: y - 34, fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>THE ROMANOV DYNASTY</div>
      <div style={{ position: 'absolute', left: x0, top: y, width: x1 - x0, height: 22, borderRadius: 11, background: 'rgba(12,14,18,0.85)', border: '2px solid rgba(255,255,255,0.35)', overflow: 'hidden' }}>
        <div style={{ width: `${f * 100}%`, height: '100%', background: `linear-gradient(90deg, ${COL.russia}, #ff4d5e)`, filter: `grayscale(${drain})`, opacity: 1 - 0.5 * drain }} />
      </div>
      <div style={{ position: 'absolute', left: x0 - 60, width: 120, top: y + 30, textAlign: 'center', fontFamily: NUM, fontSize: 34, color: COL.gold }}>1613</div>
      <div style={{ position: 'absolute', left: x1 - 120, width: 240, top: y + 30, textAlign: 'center', opacity: clamp01((f - 0.9) * 10) }}>
        <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: COL.russia, opacity: end, marginRight: 8 }}>मार्च</span>
        <span style={{ fontFamily: NUM, fontSize: 34, color: end > 0.5 ? COL.russia : COL.gold }}>1917</span>
      </div>
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 200, width: 400, top: y - 66, textAlign: 'center', fontFamily: NUM, fontSize: 54, color: '#fff', textShadow: '0 3px 14px #000', opacity: clamp01((t - T.teen) / 0.25), transform: `scale(${0.8 + 0.2 * easeOut((t - T.teen) / 0.3)})` }}>
        ~300 <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 40 }}>साल</span>
      </div>
      {end > 0 && (
        <>
          <div style={{ position: 'absolute', left: x1 - 4, top: y - 8, width: 6, height: 38, background: COL.russia, boxShadow: `0 0 14px ${COL.russia}`, opacity: end }} />
          <div style={{ position: 'absolute', left: x1 - 1, top: y - 190, width: 2, height: 178, background: 'rgba(255,255,255,0.8)', opacity: win(t, T.jab, NEVER, 0.3, 0.1), transformOrigin: '50% 100%', transform: `scaleY(${easeOut((t - T.jab) / 0.3)})` }} />
        </>
      )}
    </div>
  );
};

export const S11: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S11_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);
  const mos = projLL(c, ...MOS);

  // the map: scene 10's neighbours fade; the Tsardom stays red; after the shot the empire grows, then drains on "gir"
  const nb = 1 - clamp01((t - S11_T0 - 0.4) / 1.0);
  const drain = clamp01((t - T.gir) / 0.7);
  const empO = 0.55 * (1 - drain);
  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL_DIM, o: 0.38 * drain, line: 0.3 * drain },
    { rings: GEO.plc1610, col: COL_PL, o: 0.6 * nb, line: 0.9 * nb },
    { rings: GEO.sweden1610, col: COL_SE, o: 0.6 * nb, line: 0.9 * nb },
    { rings: GEO.era['1613'], col: COL.russia, o: empO, grp: 'emp', line: 0.85 * (1 - clamp01((t - ERA[0][0]) / 0.6)) * (1 - 0.7 * drain) },
  ];
  ERA.forEach(([te, y], i) => {
    if (t < te) return;
    const gNext = i < ERA.length - 1 ? clamp01((t - ERA[i + 1][0]) / 0.6) : 0;
    fills.push({ rings: ringsOf(y), col: COL.russia, o: empO, grp: 'emp', wipe: { lon: MOS[0], lat: MOS[1], g: (t - te) / 0.6, R: 1.9e7 }, line: 0.85 * (1 - gNext) * (1 - 0.7 * drain) });
  });

  // the delegates: a light at every town, then each travels to Moscow
  const delO = win(t, T.pure - 0.1, T.naya, 0.2, 0.4);
  const arrive = Math.max(0, 1 - Math.abs(t - 125.55) / 0.45);
  const dels = TOWNS.map(([lon, lat], i) => {
    const p = projLL(c, lon, lat);
    const k = clamp01((t - T.pure - i * 0.04) / 0.25);
    const q = inOut((t - T.prat - 0.1 - rnd(i + 11) * 0.35) / 1.1);
    return { p, k, x: p.x + (mos.x - p.x) * q, y: p.y + (mos.y - p.y) * q, q };
  });

  // the empty "?" frame (scene 7) comes back at Moscow; on "chunte" its border turns gold
  const empty = win(t, T.aur, DIVE - 0.05, 0.3, 0.15);
  const pick = clamp01((t - T.chunte) / 0.25);
  const year = (() => {
    let v = YEARS[0][1];
    for (const [ty, y] of YEARS) if (t >= ty) v = y;
    return v;
  })();
  const inShot = t > DIVE && t < OUT + 0.2;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} night={0.2 * drain} />
      <Shade c={c} />

      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: delO }}>
        {dels.map((d, i) => (
          <g key={i} opacity={d.k}>
            <line x1={d.p.x} y1={d.p.y} x2={d.x} y2={d.y} stroke="rgba(255,236,190,0.55)" strokeWidth={2.5} strokeDasharray="3 9" strokeLinecap="round" />
            <circle cx={d.p.x} cy={d.p.y} r={4} fill="rgba(255,255,255,0.7)" />
            <circle cx={d.x} cy={d.y} r={7} fill="#fff4d6" style={{ filter: 'drop-shadow(0 0 5px rgba(255,210,63,0.95))' }} />
          </g>
        ))}
        {arrive > 0 && <circle cx={mos.x} cy={mos.y} r={30 + 50 * arrive} fill="none" stroke={COL.gold} strokeWidth={4} opacity={arrive * delO} />}
      </svg>
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, S11_T0, DIVE - 0.3, 0.01, 0.2) + win(t, OUT + 0.5, T.raaj + 0.6, 0.3, 0.3)} hi="मॉस्को" en="MOSCOW" size={34} side="l" />

      <Words t={t} words={[['ज़ेम्स्की', T.prat], ['सोबोर', T.prat + 0.3]]} y={70} size={96} hl={[1]} out={T.aur - 0.05} en="THE ASSEMBLY OF THE LAND · 1613" enAt={T.ek} />
      <Words t={t} words={[['एक', T.aur + 0.2], ['नया', T.naya], ['ज़ार', T.zaar]]} y={70} size={96} hl={[2]} out={DIVE - 0.1} en="A NEW TSAR" enAt={T.zaar + 0.1} />

      {empty > 0 && (
        <div style={{ position: 'absolute', left: mos.x + 30, top: mos.y - 300, width: 220, height: 270, opacity: empty, transform: `scale(${back(clamp01((t - T.aur) / 0.35))})`, transformOrigin: '20% 100%' }}>
          <div style={{ position: 'absolute', inset: 0, border: `4px ${pick > 0.5 ? 'solid' : 'dashed'} ${pick > 0 ? COL.gold : 'rgba(255,255,255,0.85)'}`, borderRadius: 14, background: 'rgba(12,14,18,0.45)',
            boxShadow: `0 0 ${30 * pick}px rgba(255,210,63,${0.8 * pick})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: 150, color: COL.gold }}>?</div>
        </div>
      )}

      {/* dive through candle smoke into the cathedral: the boyars, the sixteen-year-old Tsar */}
      <Burst t={t} t0={DIVE - 0.1} col="#fff1cf" col2="#e6c98a" />
      <Shot t={t} t0={DIVE + 0.2} t1={OUT} enter="dive" exit="dive" fx="dust" fxAmt={0.7} push={0.08} truck={1}
        grade="contrast(1.05) saturate(0.9) brightness(0.96)"
        layers={[
          { src: PLATE('11'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('13'), x: 800, y: 250, w: 900, depth: 70 },
          { src: IMG('12'), x: -230, y: 450, w: 1300, depth: 170, blur: 2.5, filter: 'brightness(0.68) saturate(0.9)' },
        ]}
        title={{ hi: 'मिखाइल रोमानोव', en: 'MICHAEL ROMANOV · TSAR 1613–1645', x: 110, y: 110, at: T.mikhail, size: 96 }}
      />
      {inShot && (
        <Stat value="16" hi="साल का लड़का" en="A BOY OF SIXTEEN" o={win(t, T.sola, OUT - 0.15, 0.25, 0.25)} pop={(t - T.sola) / 0.35} x={70} y={120} anchor="r" />
      )}
      <Smoke t={t} t0={DIVE - 0.2} peak={DIVE + 0.18} t1={DIVE + 0.65} col="#efe4cc" seed={23} rise={0.6} />
      <Smoke t={t} t0={OUT - 0.3} peak={OUT + 0.1} t1={OUT + 0.7} col="#efe4cc" seed={29} rise={0.6} />

      {/* back on the map: the dynasty runs ~300 years while the empire grows, to March 1917 */}
      <RomanovBar t={t} drain={drain} />
      <YearTag v={year} o={win(t, T.raaj - 0.1, NEVER, 0.3, 0.1)} />
      <FlipClock v={t < T.aath ? 1 : 1 + 7 * clamp01((t - T.aath) / 0.8)} x={1180} y={390} h={220} o={win(t, T.jab, NEVER, 0.25, 0.1)} pop={(t - T.jab) / 0.3} label="दिन" en="23 FEB – 2 MAR 1917" gold={t > T.gir} />

      <PrevEnd src="russia/fx/s10_end.jpg" t={t} t0={S11_T0} dur={0.3} />
      <AiTag o={win(t, DIVE + 0.2, OUT + 0.3, 0.3, 0.3)} text="IMAGE" />
      <Credit text={`${CREDIT_MAP} · borders simplified · Michael Romanov, boyars, the cathedral: AI illustration`} />
    </AbsoluteFill>
  );
};
