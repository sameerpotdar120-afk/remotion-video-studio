import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, EN, HEAVY, HI, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, MapCard, Shot, curve } from '../Doc';
import { CamKey, Flash, KWords, Scrubber, Strobe, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, PlacePin, RegionLabel, SCN, indiaLine } from '../Shared';
import { MORPH_CAM, MorphOver, MorphStill, morphLines } from './Morphs';
import { wt } from './T';

/** Scenes 28–30 (VO 359.52 → 407.05): 334 BC, across the Hellespont (today's Dardanelles, Turkey), Europe to Asia,
 * 32,000 foot and 5,000 horse (V09); the Granicus (V10 morph), a Persian sword over Alexander's head, the strobe,
 * Cleitus cuts off the arm ("remember the name: Alexander will kill him"); reason #3, luck (#2 comes later). */
const A = (w: string, n = 1) => wt(28, w, n);
const B = (w: string, n = 1) => wt(29, w, n);
const C = (w: string, n = 1) => wt(30, w, n);

/** set true once the creator's V10-M (map frame → V10's first frame) is in public/alexander/veo/ */
const V10M_READY = false;
const [G_LON, G_LAT, G_MPP, G_TILT] = MORPH_CAM.V10;
const CROSS = curve([[26.25, 40.36], [26.36, 40.27], [26.42, 40.2], [26.55, 40.12]], 10);   // Sestos → Abydos

/** a page of the strobe: the Granicus plate with one cut-out on it */
const Page: React.FC<{ cut?: string; x?: number; h?: number; flip?: boolean; dark?: boolean }> = ({ cut, x = 900, h = 900, flip, dark }) => (
  <AbsoluteFill style={{ background: '#050505' }}>
    {!dark && <Img src={staticFile(SCN('21'))} style={{ position: 'absolute', left: -60, top: -30, width: W + 120, filter: 'contrast(1.1) brightness(0.85)' }} />}
    {cut && <Img src={staticFile(CUT(cut))} style={{ position: 'absolute', left: x, top: H - h + 30, height: h, width: h * ASPX(cut), transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.6))' }} />}
  </AbsoluteFill>
);

export const C06: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [359.52, 23.6, 39.3, 900, 30],
    [A('चौंतीस') + 0.3, 25.6, 40.0, 700, 32, 'io'],
    [A('Hellespont') + 0.3, 26.4, 40.22, 220, 40, 'io'],      // the strait
    [A('Turkey') - 0.1, 26.42, 40.2, 230, 40, 'lin'],
    [A('Europe') - 0.3, 26.6, 40.4, 900, 32, 'io'],            // Europe and Asia either side
    [A('Asia') + 0.6, 26.8, 40.2, 950, 32, 'lin'],
    [B('Granicus') + 0.2, 27.15, 40.2, 260, 40, 'io'],         // down to the Granicus
    [B('लड़ाई', 2) - 0.2, G_LON, G_LAT, G_MPP, G_TILT, 'io'],    // the morph frame
    [B('याद') - 0.5, G_LON, G_LAT, G_MPP, G_TILT, 'hold'],
    [B('याद') + 0.2, 27.22, 40.21, 120, 40, 'io'],
    [C('बार') - 0.2, 27.25, 40.2, 260, 36, 'io'],
    [407.05, 27.3, 40.2, 300, 34, 'lin'],
  ];
  const still = v >= B('लड़ाई', 2) - 0.8 && v < B('याद');
  const c = live(camAt(KEYS, v), v, [A('पार'), B('काट')], still ? 0 : 1);
  const s28 = v < 374.96, s29 = v >= 374.96 && v < 395.57, s30 = v >= 395.57;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);

  const tokK = clamp01((v - B('Granicus') - 0.3) / 1.5);
  const morphAt = B('लड़ाई', 2) + 0.2;
  const clip10 = { t0: V10M_READY ? morphAt + 1.2 : morphAt, t1: B('तलवार') - 0.05 };
  const shotA = { t0: B('तलवार') - 0.05, t1: B('वार', 3) - 0.05 };
  const strobeAt = B('वार', 3) - 0.05, strobeEnd = B('सिकंदर', 2) - 0.1;
  const shotC = { t0: strobeEnd, t1: B('ये') - 0.1 };
  const inImg = v >= clip10.t0 && v < shotC.t1 + 0.3;

  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...(s28 && v >= A('पार') - 0.2 ? [{ ring: CROSS, f: easeOut((v - A('पार') + 0.2) / 1.0), col: COL.gold, w: 9, o: 1, head: true, glow: true }] : []),
    ...(s28 && v >= A('Turkey') ? GEO.now.turkey.filter((r) => r.length > 25).map((r) => ({ ring: [...r, r[0]], f: easeOut((v - A('Turkey')) / 0.9), col: '#ffffff', w: 3, o: 0.85, dash: '12 9' })) : []),
    ...(s29 || s30 ? morphLines('V10', 1) : []),
  ];
  const pG = projLL(c, 27.215, 40.2);

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} lines={lines} id="c06">
        <RegionLabel c={c} lon={26.35} lat={40.24} o={s28 && v < A('Europe') - 0.3 ? fr(A('Hellespont'), 0.3) : 0} hi="Hellespont" en={v > A('Dardanelles') ? 'आज: DARDANELLES' : 'THE STRAIT'} size={44} />
        <RegionLabel c={c} lon={26.4} lat={41.05} o={s28 ? fr(A('Europe'), 0.25) : 0} hi="EUROPE" en="यूरोप" size={78} col="#BFD8FF" />
        <RegionLabel c={c} lon={27.5} lat={39.75} o={s28 ? fr(A('Asia'), 0.25) : 0} hi="ASIA" en="एशिया" size={78} col="#FFD0A0" />
        <RegionLabel c={c} lon={28.6} lat={39.4} o={s28 ? fr(A('Turkey') + 0.3, 0.3) * (1 - fr(A('Asia') - 0.3, 0.2)) : 0} hi="आज का Turkey" en="TODAY'S BORDER" size={46} />
        {/* the Granicus: the morph frame's riders build up */}
        {s29 && v < morphAt && <MorphOver id="V10" c={c} k={tokK} t={v} />}
        <PlacePin c={c} lon={27.215} lat={40.24} o={(s30 && v < C('तीसरी') - 0.2) || (s29 && v > B('याद')) ? 1 : 0} hi="Granicus" en="334 BC" size={36} side="r" col={COL.gold} />
      </Board2>

      <Scrubber v={334} o={s28 ? fr(A('तीन'), 0.25) * (1 - fr(A('Hellespont') + 0.6, 0.3)) : 0} from={345} to={325} />
      {/* ===== S28 ===== */}
      <KWords t={v} words={[['Europe', A('Europe')], ['→', A('से', 2)], ['Asia', A('Asia')]]} y={H * 0.84} size={120} hl={[2]} out={A('Greek') - 0.1} />
      <Clip T0={-1.5} t={v} t0={A('Greek') - 0.15} t1={B('Granicus') - 0.3} src="alexander/veo/V09.mp4" enter="dive" exit="dive" />
      <AiTag o={v >= A('Greek') && v < B('Granicus') - 0.3 ? 1 : 0} />
      {v >= A('Greek') && v < B('Granicus') - 0.2 && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', left: 60, top: 50, padding: '10px 16px', borderRadius: 10, background: 'rgba(10,12,15,0.8)', fontFamily: EN, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: '#fff', opacity: fr(A('Greek'), 0.2) }}>ACCORDING TO GREEK WRITERS</div>
          {[[A('बत्तीस'), '32,000', 'पैदल', W * 0.3], [A('पाँच'), '5,000', 'घुड़सवार', W * 0.7]].map(([at, n, hi, x]) => (
            <div key={String(hi)} style={{ position: 'absolute', left: x as number, top: H * 0.72, transform: `translate(-50%, -50%) scale(${back(fr(at as number, 0.3))})`, opacity: fr((at as number) - 0.05, 0.12), textAlign: 'center' }}>
              <div style={{ fontFamily: NUM, fontSize: 140, lineHeight: 1, color: COL.gold, textShadow: '0 6px 24px #000' }}>{n}</div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 3px 12px #000' }}>{hi}</div>
            </div>
          ))}
        </div>
      )}

      {/* ===== S29: the Granicus ===== */}
      {s29 && v < B('लड़ाई', 2) && <KWords t={v} words={[['पहली', B('पहली')], ['बड़ी', B('बड़ी')], ['लड़ाई', B('लड़ाई')]]} y={H * 0.18} size={110} hl={[2]} out={B('लड़ाई', 2) - 0.3} />}
      {s29 && v < B('लड़ाई', 2) && <Tape t={v} at={B('Granicus') + 0.2} out={B('लड़ाई', 2) - 0.3} x={W / 2} y={H * 0.84} anchor="c" hi="Granicus नदी · 334 ई.पू." en="THE FIRST BIG BATTLE" size={54} />}
      {v >= B('लड़ाई', 2) - 0.3 && v < morphAt + 0.3 && <AbsoluteFill style={{ opacity: fr(B('लड़ाई', 2) - 0.3, 0.2) }}><MorphStill id="V10" /></AbsoluteFill>}
      {V10M_READY && v >= morphAt && v < clip10.t0 + 0.1 && (
        <Sequence from={Math.round((morphAt + 1.5) * 30)} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile('alexander/veo/V10-M.mp4')} muted playbackRate={6.6} style={{ width: W, height: H }} /></AbsoluteFill>
        </Sequence>
      )}
      <Clip T0={-1.5} t={v} t0={clip10.t0} t1={clip10.t1} src="alexander/veo/V10.mp4" enter={V10M_READY ? 'cut' : 'dive'} exit="cut" />
      {/* the sword over his head */}
      <Shot t={v} t0={shotA.t0} t1={shotA.t1} layers={[{ src: SCN('21'), x: -60, y: -30, w: W + 120, depth: 6, filter: 'contrast(1.1) brightness(0.85)' }, { src: CUT('22'), x: 980, y: H - 980 + 40, w: 980 * ASPX('22'), depth: 50 }]} enter="cut" exit="cut" push={0.1} fx="dust" fxAmt={0.8} />
      {v >= B('सिर') - 0.05 && v < shotA.t1 && (
        <div style={{ position: 'absolute', left: 120, top: 150, width: 460, height: 520, transform: `rotate(-3deg) scale(${back(fr(B('सिर'), 0.3))})`, background: '#F4F2EC', padding: 14, boxShadow: '0 18px 40px rgba(0,0,0,0.7)' }}>
          <div style={{ width: '100%', height: 420, background: '#14161a', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Img src={staticFile(CUT('24'))} style={{ height: 380, width: 380 * ASPX('24') }} />
          </div>
          <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 30, color: '#111', marginTop: 8 }}>सिर के ठीक ऊपर</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 2, color: '#444' }}>HIS HELMET'S CREST WAS CUT OFF (PLUTARCH)</div>
        </div>
      )}
      {v >= B('तलवार') && v < shotA.t1 && <Slam t={v} at={B('तलवार')} out={shotA.t1} x={W * 0.55} y={H * 0.12} rot={-2}><Heavy parts={['Persian ', ['तलवार', 'red'], ' उठ चुकी']} size={86} /></Slam>}
      {/* "before the blow falls": the strobe */}
      {v >= strobeAt && v < strobeEnd && (
        <Strobe t={v} at={strobeAt} step={0.08} pages={Array.from({ length: 24 }, (_, i) => [<Page key="a" cut="22" x={980} h={980} />, <Page key="b" dark cut="24" x={W / 2 - 260} h={700} />, <Page key="c" cut="23" x={300} h={950} />][i % 3])} />
      )}
      {/* Cleitus */}
      <Shot t={v} t0={shotC.t0} t1={shotC.t1} layers={[
        { src: SCN('21'), x: -60, y: -30, w: W + 120, depth: 6, filter: 'contrast(1.1) brightness(0.85)' },
        { src: CUT('22'), x: 1180, y: H - 820 + 60, w: 820 * ASPX('22'), depth: 30, filter: 'brightness(0.75)' },
        { src: CUT('23'), x: 180, y: H - 980 + 40, w: 980 * ASPX('23'), depth: 70 },
      ]} enter="cut" exit="fold" ax={pG.x} ay={pG.y} push={0.08} fx="dust" fxAmt={0.8} />
      <AiTag o={inImg ? 1 : 0} text={v < shotA.t0 ? 'VIDEO' : 'ILLUSTRATION'} />
      <Flash t={v} at={B('काट')} peak={0.55} />
      {v >= B('Cleitus') - 0.05 && v < shotC.t1 && <Tape t={v} at={B('Cleitus')} out={shotC.t1} x={120} y={H * 0.16} anchor="l" hi="Cleitus · सिकंदर का दोस्त" en="'BLACK' CLEITUS" size={56} />}
      {v >= B('काट') - 0.05 && v < shotC.t1 && <Slam t={v} at={B('काट')} out={shotC.t1} x={W * 0.68} y={H * 0.16} rot={-3}><Heavy parts={[['हाथ काट', 'red'], ' दिया']} size={96} /></Slam>}
      {/* remember the name */}
      {(s29 || s30) && <MapCard src={CUT('25')} asp={ASPX('25')} t={v} t0={B('याद') - 0.05} t1={C('बार') - 0.2} x={pG.x + 340} bottom={pG.y + 300} h={620} hi="Cleitus" en="ALEXANDER'S FRIEND" bar={COL.red} wmul={1.2} />}
      {s29 && v >= B('याद') && (
        <div style={{ position: 'absolute', left: pG.x + 340, top: pG.y - 300, width: 560, height: 560, transform: 'translate(-50%, 0)', borderRadius: '50%', boxShadow: `0 0 ${60 + 40 * Math.sin(v * 7)}px ${COL.red}`, opacity: 0.35 * fr(B('याद'), 0.4), pointerEvents: 'none' }} />
      )}
      {s29 && v >= B('याद') && v < B('क्योंकि') && <Tape t={v} at={B('याद')} out={B('क्योंकि')} x={W * 0.28} y={H * 0.22} anchor="c" hi="ये नाम याद रखिए" en="REMEMBER THIS NAME" size={60} bg="rgba(240,240,236,0.95)" col="#111" />}
      {s29 && v >= B('मारा') - 0.05 && <Slam t={v} at={B('मारा')} out={395.5} x={W * 0.3} y={H * 0.3} rot={-3}><Heavy parts={['सिकंदर के हाथों ', ['मारा जाएगा', 'red']]} size={70} /></Slam>}
      {s29 && v >= B('क्योंकि') && v < B('मारा') && <KWords t={v} words={[['यही', B('यही')], ['दोस्त', B('दोस्त', 2)]]} x={W * 0.3} y={H * 0.3} size={110} hl={[1]} out={B('मारा') - 0.05} />}

      {/* ===== S30: reason #3, luck ===== */}
      {s30 && v >= C('बार') - 0.05 && v < C('तीसरी') && (
        <div style={{ position: 'absolute', left: W / 2, top: H * 0.45, transform: `translate(-50%, -50%) scale(${back(fr(C('बार'), 0.3))})`, textAlign: 'center', opacity: 1 - fr(C('तीसरी') - 0.2, 0.2) }}>
          <Img src={staticFile(CUT('24'))} style={{ height: 380, width: 380 * ASPX('24'), filter: 'drop-shadow(0 16px 30px #000)' }} />
          <div style={{ marginTop: 10 }}><Heavy parts={['मौत के ', ['बिल्कुल पास', 'red'], ' से']} size={78} /></div>
        </div>
      )}
      {s30 && v >= C('तीसरी') - 0.1 && (() => {
        const slots: [string, string, number, boolean][] = [['#1', 'सेना', C('तीसरी') - 0.1, true], ['#2', '?', C('दूसरी'), false], ['#3', 'क़िस्मत', C('क़िस्मत'), true]];
        return (
          <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.3, display: 'flex', justifyContent: 'center', gap: 50, opacity: 1 - fr(406.9, 0.15) }}>
            {slots.map(([n, hi, at, lit], i) => {
              const k = back(fr(at, 0.3));
              return (
                <div key={n} style={{ width: 360, height: 330, borderRadius: 26, background: lit ? 'rgba(12,14,18,0.86)' : 'rgba(12,14,18,0.5)', border: `3px solid ${lit ? COL.gold : 'rgba(255,255,255,0.3)'}`, textAlign: 'center', transform: `scale(${k})`, opacity: fr(at - 0.05, 0.12), paddingTop: 26 }}>
                  <div style={{ fontFamily: NUM, fontSize: 130, lineHeight: 1, color: lit ? COL.gold : 'rgba(255,255,255,0.4)' }}>{n}</div>
                  <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 62, color: lit ? '#fff' : 'rgba(255,255,255,0.5)', marginTop: 10 }}>{hi}</div>
                  {i === 1 && <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>COMING LATER</div>}
                </div>
              );
            })}
          </div>
        );
      })()}

      <Kick t={v} hits={[A('पार'), A('Asia'), A('बत्तीस'), A('पाँच'), B('Granicus'), B('तलवार'), B('काट'), B('Cleitus', 2), B('मारा'), C('तीसरी'), C('क़िस्मत')]} amt={0.3} />
    </AbsoluteFill>
  );
};
