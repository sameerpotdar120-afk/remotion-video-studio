import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';
import { Face } from './S25';

/** Scene 32 (9:27.58–9:46.55): "Ye darwaza khola ek ajeeb aurat ne, jo Russian bhi nahi thi. Catherine. Ek German rajkumari
 * jiski shaadi Russian gaddi ke waris se hui thi. 1762 mein uska pati Emperor banta hai. Par kuch hi mahinon mein Catherine
 * usi ko gaddi se hata deti hai. Aur khud Empress ban jaati hai. 1768…"
 * The locked door at Kerch swings open → a dark portrait with a "?" flies off to Germany, "NOT RUSSIAN" → it turns into
 * Catherine at Stettin → a gold route carries her to St Petersburg and two rings join her to Peter, the heir → 1762: a crown
 * lands on Peter → "कुछ ही महीनों में" the crown jumps to Catherine and Peter's portrait drops off the board → the plate pops
 * up out of St Petersburg: the Guard cheering, Catherine riding at its head, "एम्प्रेस" → back out, the year turns to 1768. */
export const S32_T0 = 567.58, S32_T1 = 586.55;
export const S32_DUR = S32_T1 - S32_T0;
const NEVER = 1e9;
const T = {
  ye: 567.58, darwaza: 567.75, khola: 568.16, ek: 568.55, ajeeb: 568.89, aurat: 569.27, ne: 569.55, jo: 569.71, russian: 570.15,
  bhi: 570.56, nahi: 570.69, thi: 570.96, catherine: 571.56, ek2: 571.98, german: 572.6, rajkumari: 573.02, jiski: 573.67,
  shaadi: 574.18, russian2: 574.55, gaddi: 575.02, waris: 575.51, hui: 576.04, y1762: 576.84, mein: 577.58, uska: 577.93,
  pati: 578.22, emperor: 578.53, banta: 578.98, par: 579.78, kuch: 579.93, mahinon: 580.29, catherine2: 580.89, usi: 581.36,
  gaddi2: 581.96, hata: 582.49, deti: 582.78, aur: 583.51, khud: 583.69, empress: 584.02, ban: 584.62, jaati: 584.78, y1768: 585.2,
};
const POP0 = 582.75, POP1 = 585.55;
const KERCH: [number, number] = [36.55, 45.3], STETTIN: [number, number] = [14.55, 53.43], SPB: [number, number] = [30.32, 59.94];

// prettier-ignore
const KEYS: CK[] = [
  K(567.58, 36.0, 45.2, 1700, 34),    // where scene 31 ended
  K(568.7, 36.3, 45.6, 1500, 35),     // the door opens
  K(570.9, 22.5, 56.2, 4000, 30),     // Germany to St Petersburg
  K(575.8, 25.0, 58.0, 3600, 31),
  K(579.6, 29.3, 59.7, 2400, 34),
  K(582.6, 30.2, 59.8, 1300, 38),     // St Petersburg
  K(585.55, 30.3, 59.9, 1200, 38),
  K(586.55, 29.0, 57.5, 2800, 33),
];

const ROUTE = curve([[14.55, 53.43], [17.5, 54.6], [21.0, 55.0], [24.1, 56.95], [26.7, 58.4], [28.6, 59.3], [30.32, 59.94]], 8);
export const CAT = { w: 1114, l: -287, tp: -103 };   // R3, three-quarter view at 33
const P3 = { w: 691, l: -252, tp: -47 };      // image 41

const lerp = (a: { x: number; y: number }, b: { x: number; y: number }, k: number) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

export const Crown: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <svg width={160} height={130} viewBox="0 0 160 130" style={{ position: 'absolute', left: x - 80, top: y - 65, opacity: o, transform: `scale(${s})`, filter: 'drop-shadow(0 0 16px rgba(255,210,63,0.7))' }}>
    <path d="M16 104 L8 34 L46 68 L80 16 L114 68 L152 34 L144 104 Z" fill={COL.gold} stroke="#7a5a10" strokeWidth={5} strokeLinejoin="round" />
    <rect x={14} y={104} width={132} height={18} rx={4} fill="#c9a227" stroke="#7a5a10" strokeWidth={4} />
    {[46, 80, 114].map((v) => <circle key={v} cx={v} cy={88} r={8} fill={COL.russia} />)}
  </svg>
);

export const NameBox: React.FC<{ x: number; y: number; hi: string; en: string; o: number }> = ({ x, y, hi, en, o }) =>
  o > 0 ? (
    <div style={{ position: 'absolute', left: x - 160, top: y, width: 320, textAlign: 'center', opacity: o }}>
      <div style={{ display: 'inline-block', padding: '6px 18px 4px', borderRadius: 8, background: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.6)' }}>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#1b1d21', lineHeight: 1.1 }}>{hi}</div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: '#666' }}>{en}</div>
      </div>
      <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 2, color: 'rgba(255,255,255,0.7)', marginTop: 4, textShadow: '0 2px 4px #000' }}>AI ILLUSTRATION</div>
    </div>
  ) : null;

export const S32: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S32_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.12 + 0.36 * zf, line: 0.85 },
    { rings: GEO.baltic1710, col: COL.russia, o: 0.12 + 0.44 * zf, line: 0.9 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.1 + 0.25 * zf, line: 0.8 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.2 + 0.25 * zf, line: 0.9 },
    { rings: GEO.crimea1700, col: COL_OT, o: 0.2 + 0.25 * zf, line: 0.8 },
    { rings: AZOV_RING, col: COL.russia, o: 0.6, line: 0.9 },
  ];
  const routeF = inOut(clamp01((t - T.jiski) / 1.7));
  const lines: LineSpec[] = [
    { ring: ROUTE, f: routeF, col: COL.gold, w: 8, dash: '16 12', head: true, o: win(t, T.jiski - 0.1, T.y1762 + 0.4, 0.1, 0.5) },
  ];

  const ker = projLL(c, ...KERCH), stet = projLL(c, ...STETTIN), spb = projLL(c, ...SPB);
  // the door at Kerch swings open
  const doorO = win(t, S32_T0, T.ajeeb - 0.1, 0.01, 0.3);
  const open = inOut(clamp01((t - T.khola + 0.1) / 0.6));

  // Catherine's portrait: a dark "?" at first, flying to Stettin, then along the route to St Petersburg
  const R = 100;
  const centre = { x: 960, y: 470 };
  const atStet = { x: stet.x, y: stet.y - 140 };
  const atSpbL = { x: spb.x - 135, y: spb.y + 160 };
  const fly1 = inOut(clamp01((t - T.jo - 0.1) / 1.1));
  const fly2 = inOut(clamp01((t - T.jiski - 0.1) / 1.6));
  let cat = lerp(lerp(centre, atStet, fly1), atSpbL, fly2);
  const crownJump = inOut(clamp01((t - T.catherine2 + 0.05) / 0.5));
  const catK = clamp01((t - T.ajeeb - 0.1) / 0.4);
  const catO = win(t, T.ajeeb + 0.1, POP0 + 0.1, 0.2, 0.25);
  const reveal = clamp01((t - T.catherine + 0.15) / 0.45);
  const notRu = clamp01((t - T.nahi + 0.05) / 0.3);
  if (t > T.gaddi2) cat = lerp(cat, { x: spb.x, y: spb.y + 160 }, inOut(clamp01((t - T.gaddi2) / 0.6)));

  // Peter III, the heir, in St Petersburg
  const p3pos = { x: spb.x + 135, y: spb.y + 160 };
  const p3K = clamp01((t - T.russian2 + 0.15) / 0.4);
  const drop = inOut(clamp01((t - T.gaddi2 + 0.05) / 0.6));
  const p3O = win(t, T.russian2 - 0.15, POP0, 0.2, 0.2) * (1 - drop);
  const ringsK = clamp01((t - T.shaadi + 0.1) / 0.4);
  const crownO = win(t, T.emperor - 0.2, POP0 + 0.05, 0.15, 0.2);
  const crownIn = clamp01((t - T.emperor + 0.2) / 0.35);
  const crownAt = lerp({ x: p3pos.x, y: p3pos.y - R - 20 }, { x: cat.x, y: cat.y - R - 20 }, crownJump);
  const year = yearAt([[0, 1739], [T.shaadi, 1745], [T.y1762 - 0.1, 1762], [POP1 + 0.05, 1768]], t, 0.8);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the door south swings open */}
      {doorO > 0 && (
        <svg width={220} height={260} viewBox="0 0 220 260" style={{ position: 'absolute', left: ker.x - 110, top: ker.y - 230, opacity: doorO, transform: 'scale(0.7)', transformOrigin: '110px 240px', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.75))' }}>
          <defs>
            <radialGradient id="dlight" cx="0.5" cy="0.6" r="0.6"><stop offset="0" stopColor="#fff6d0" /><stop offset="1" stopColor={COL.gold} /></radialGradient>
          </defs>
          <path d="M20 240 L20 70 Q110 -10 200 70 L200 240 Z" fill={open > 0 ? 'url(#dlight)' : '#2b2f36'} stroke="#fff" strokeWidth={5} />
          <g transform={`translate(34 0) scale(${1 - 0.82 * open} 1) translate(-34 0)`}>
            <path d="M34 236 L34 76 Q72 36 106 30 L106 236 Z" fill={COL_OT} stroke="#1c1208" strokeWidth={3} />
            {[100, 150, 200].map((y) => <path key={y} d={`M34 ${y} L106 ${y}`} stroke="#3a2a14" strokeWidth={6} />)}
          </g>
          <g transform={`translate(186 0) scale(${1 - 0.82 * open} 1) translate(-186 0)`}>
            <path d="M114 236 L114 30 Q150 36 186 76 L186 236 Z" fill={COL_OT} stroke="#1c1208" strokeWidth={3} />
            {[100, 150, 200].map((y) => <path key={y} d={`M114 ${y} L186 ${y}`} stroke="#3a2a14" strokeWidth={6} />)}
          </g>
          {open < 0.3 && (
            <g transform={`translate(110 ${150 + 160 * clamp01((t - T.khola + 0.1) / 0.5) ** 2})`} opacity={1 - open * 3}>
              <path d="M-18 -10 L-18 -26 Q0 -48 18 -26 L18 -10" fill="none" stroke="#d7dbe0" strokeWidth={7} />
              <rect x={-26} y={-12} width={52} height={42} rx={6} fill={COL.gold} stroke="#7a5a10" strokeWidth={3} />
            </g>
          )}
        </svg>
      )}
      <Words t={t} words={[['ये', T.ye], ['दरवाज़ा', T.darwaza], ['खोला', T.khola]]} y={70} size={110} hl={[2]} hlCol={COL.gold} out={T.ek - 0.05} en="THE DOOR WAS OPENED" enAt={T.khola} />
      <Words t={t} words={[['एक', T.ek], ['अजीब', T.ajeeb], ['औरत', T.aurat], ['ने', T.ne], ['जो', T.jo], ['रशियन', T.russian], ['भी', T.bhi], ['नहीं', T.nahi], ['थी', T.thi]]} y={70} size={96} hl={[2, 5, 7]} hlCol={COL.russia} out={T.catherine - 0.05} en="BY AN UNLIKELY WOMAN, NOT EVEN RUSSIAN" enAt={T.russian} />

      {/* Stettin, the route to St Petersburg */}
      <Pin c={c} lon={STETTIN[0]} lat={STETTIN[1]} o={win(t, T.german - 0.2, T.y1762, 0.3, 0.4)} hi="श्टेटिन, प्रशिया" en="STETTIN, PRUSSIA · BORN 1729" size={26} side="l" />
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.jiski, NEVER, 0.3, 0.1)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={26} side="r" />

      {/* Peter III */}
      <Face x={p3pos.x} y={p3pos.y + 140 * drop} r={R} src={IMG('41')} w={P3.w} l={P3.l} tp={P3.tp} ring={t > T.emperor ? COL.gold : COL.russia} o={p3O} k={p3K} />
      {drop > 0 && drop < 1 && <div style={{ position: 'absolute', left: p3pos.x - R, top: p3pos.y - R + 140 * drop, width: 2 * R, height: 2 * R, borderRadius: R, background: `rgba(20,20,24,${0.6 * drop})`, opacity: p3O }} />}
      <NameBox x={p3pos.x} y={p3pos.y + R + 12} hi="पीटर तृतीय" en="PETER III · THE HEIR" o={win(t, T.russian2, T.gaddi2, 0.25, 0.2)} />

      {/* Catherine */}
      <Face x={cat.x} y={cat.y} r={R} src={PLATE('R3')} w={CAT.w} l={CAT.l} tp={CAT.tp} ring={t > T.catherine2 + 0.3 ? COL.gold : COL.russia} o={catO} k={catK} />
      {catO > 0 && reveal < 1 && (
        <div style={{ position: 'absolute', left: cat.x - R + 8, top: cat.y - R + 8, width: 2 * R - 16, height: 2 * R - 16, borderRadius: R, background: '#15181d', opacity: catO * (1 - reveal), display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `translateY(${(1 - inOut(catK)) * 40}px) scale(${0.6 + 0.4 * back(catK)})`, fontFamily: EN, fontWeight: 900, fontSize: 110, color: 'rgba(255,255,255,0.85)' }}>?</div>
      )}
      {notRu > 0 && (
        <div style={{ position: 'absolute', left: cat.x - 110, top: cat.y + 40, width: 220, textAlign: 'center', opacity: notRu * win(t, T.nahi, T.catherine + 0.2, 0.01, 0.3), transform: `rotate(-8deg) scale(${1.7 - 0.7 * inOut(notRu)})` }}>
          <span style={{ display: 'inline-block', padding: '4px 14px', border: `5px solid ${COL.russia}`, borderRadius: 8, background: 'rgba(12,14,18,0.8)', fontFamily: EN, fontWeight: 900, fontSize: 28, letterSpacing: 2, color: COL.russia }}>NOT RUSSIAN</span>
        </div>
      )}
      <NameBox x={cat.x} y={cat.y + R + 12} hi="कैथरीन" en={t < T.jiski ? 'SOPHIE OF ANHALT-ZERBST' : 'CATHERINE'} o={win(t, T.catherine, T.gaddi2, 0.25, 0.2)} />
      {ringsK > 0 && (
        <svg width={120} height={80} viewBox="0 0 120 80" style={{ position: 'absolute', left: spb.x - 60, top: spb.y + 120, opacity: win(t, T.shaadi - 0.1, T.y1762, 0.2, 0.4), transform: `scale(${back(ringsK)})` }}>
          <circle cx={44} cy={40} r={24} fill="none" stroke={COL.gold} strokeWidth={8} />
          <circle cx={76} cy={40} r={24} fill="none" stroke={COL.gold} strokeWidth={8} />
        </svg>
      )}
      {crownIn > 0 && <Crown x={crownAt.x} y={crownAt.y - 40 * Math.sin(Math.PI * crownJump)} s={0.7 * back(crownIn)} o={crownO} />}

      <Words t={t} words={[['कैथरीन', T.catherine]]} y={70} size={130} hl={[0]} hlCol={COL.gold} out={T.ek2 - 0.05} en="CATHERINE" enAt={T.catherine + 0.1} />
      <Words t={t} words={[['एक', T.ek2], ['जर्मन', T.german], ['राजकुमारी', T.rajkumari]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.jiski - 0.05} en="A GERMAN PRINCESS" enAt={T.german} />
      <Words t={t} words={[['जिसकी', T.jiski], ['शादी', T.shaadi], ['रशियन', T.russian2], ['गद्दी', T.gaddi], ['के', 575.35], ['वारिस', T.waris], ['से', 575.89], ['हुई', T.hui], ['थी', T.hui + 0.16]]} y={70} size={92} hl={[1, 5]} hlCol={COL.gold} out={T.y1762 - 0.05} en="MARRIED TO THE HEIR TO THE RUSSIAN THRONE · 1745" enAt={T.shaadi} />
      <Words t={t} words={[['1762', T.y1762], ['में', T.mein], ['उसका', T.uska], ['पति', T.pati], ['एम्परर', T.emperor], ['बनता', T.banta], ['है', T.banta + 0.37]]} y={70} size={100} hl={[0, 4]} hlCol={COL.gold} out={T.par - 0.05} en="IN 1762 HER HUSBAND BECOMES EMPEROR" enAt={T.emperor} />
      <Words t={t} words={[['पर', T.par], ['कुछ', T.kuch], ['ही', 580.18], ['महीनों', T.mahinon], ['में', 580.62]]} y={70} size={110} hl={[3]} hlCol={COL.russia} out={T.catherine2 - 0.05} en="BUT WITHIN SIX MONTHS" enAt={T.mahinon} />
      <Words t={t} words={[['कैथरीन', T.catherine2], ['उसी', T.usi], ['को', 581.78], ['गद्दी', T.gaddi2], ['से', 582.29], ['हटा', T.hata], ['देती', T.deti], ['है', T.deti + 0.3]]} y={70} size={96} hl={[0, 5]} hlCol={COL.russia} out={POP0 - 0.05} en="CATHERINE PUSHES HIM OFF THE THRONE" enAt={T.hata} />

      {/* the coup, 9 July 1762 */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={spb.x} ay={spb.y} tilt={c.tilt} push={0.06} truck={1.0} fx="dust" fxAmt={0.4}
        grade="contrast(1.05) saturate(0.92) brightness(0.98)"
        layers={[
          { src: PLATE('38'), x: -100, y: -60, w: 2120, depth: 30 },
          { src: IMG('39'), x: 1020, y: 360, w: 1000, depth: 70 },
          { src: IMG('40'), x: 120, y: 170, w: 1080, depth: 120 },
        ]} />
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <Words t={t} words={[['और', T.aur], ['ख़ुद', T.khud]]} y={880} size={84} out={T.empress - 0.05} en="AND SHE HERSELF" enAt={T.khud} />
          <Words t={t} words={[['एम्प्रेस', T.empress], ['बन', T.ban], ['जाती', T.jaati], ['है', T.jaati + 0.3]]} y={830} size={130} hl={[0]} hlCol={COL.gold} out={POP1 - 0.05} en="BECOMES EMPRESS · 9 JULY 1762" enAt={T.empress + 0.1} />
        </>
      )}
      <AiTag o={win(t, POP0 + 0.2, POP1, 0.3, 0.3)} text="IMAGE" />
      <Words t={t} words={[['1768', POP1 + 0.05]]} y={70} size={110} hl={[0]} hlCol={COL.gold} en="1768" enAt={NEVER} />

      <YearTag v={year} o={win(t, S32_T0, POP0, 0.01, 0.3) + win(t, POP1 + 0.1, NEVER, 0.2, 0.1)} />
      <PrevEnd src="russia/fx/s31_end.jpg" t={t} t0={S32_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · the 1744 journey simplified`} />
    </AbsoluteFill>
  );
};
