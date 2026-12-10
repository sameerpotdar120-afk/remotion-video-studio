import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { H, W, projLL } from '../geo';
import { AiTag, COL, EN, HEAVY, HI, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LL, LineSpec, MapCard, Shot, curve } from '../Doc';
import { CamKey, KWords, Phalanx, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Paper, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, PlacePin, RegionLabel, SCN, indiaLine, river, wipeFill } from '../Shared';
import { MORPH_CAM, MorphOver, MorphStill, morphLines } from './Morphs';
import { wt } from './T';

/** Scenes 31–34 (VO 407.05 → 477.81): Issus 333 BC on the strip between mountains and sea; Darius turns his chariot
 * and runs, and his army runs (V11); reason #2: a huge army resting on one man; the captured family, Darius's letter
 * (family back + all land to the Euphrates) and the answer; Tyre 332 BC, the island, the road over the sea (V12
 * morph), seven months, and today on the satellite map it is joined to the land. */
const A = (w: string, n = 1) => wt(31, w, n);
const B = (w: string, n = 1) => wt(32, w, n);
const C = (w: string, n = 1) => wt(33, w, n);
const D = (w: string, n = 1) => wt(34, w, n);

const V12M_READY = false;
const ISSUS: [number, number] = [36.2, 36.86];
const [T_LON, T_LAT, T_MPP, T_TILT] = MORPH_CAM.V12;
/** the narrow plain at Issus, between the Amanus range and the gulf */
const STRIP = curve([[36.05, 36.55], [36.12, 36.7], [36.17, 36.84], [36.2, 36.95], [36.22, 37.05]], 8);
/** what Darius offered: everything west of the Euphrates (sketched) */
const WEST_OF_EUPHRATES = LL([[26.0, 41.2], [36.5, 41.6], [38.6, 40.0], [38.3, 37.6], [38.0, 36.7], [40.2, 35.4], [40.6, 34.4], [38.5, 32.0], [35.0, 29.5], [34.5, 27.5], [32.5, 22.0], [25.0, 22.0], [25.0, 31.5], [29.0, 36.6], [26.0, 38.8]]);
/** ancient Tyre: the island and Alexander's causeway, sketched on today's isthmus */
const TYRE_ISLAND = curve([[35.188, 33.276], [35.196, 33.279], [35.201, 33.274], [35.199, 33.266], [35.192, 33.264], [35.187, 33.269], [35.188, 33.276]], 6);
const CAUSEWAY = curve([[35.218, 33.2705], [35.208, 33.2715], [35.199, 33.2725]], 6);

const Letter: React.FC<{ v: number; at: number; out: number; x: number; y: number; rot: number; head: string; lines: [string, number][]; col: string; seed: number }> = ({ v, at, out, x, y, rot, head, lines, col, seed }) => {
  if (v < at - 0.05 || v > out + 0.2) return null;
  const k = back(clamp01((v - at) / 0.35)), o = clamp01((v - at + 0.05) / 0.12) * (1 - clamp01((v - out) / 0.2));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${k})`, opacity: o }}>
      <Paper w={760} h={340} seed={seed} tone="parch">
        <div style={{ padding: '30px 44px' }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 5, color: col }}>{head}</div>
          {lines.map(([t, a], i) => (
            <div key={i} style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, lineHeight: 1.25, color: '#1b1408', marginTop: 8, opacity: clamp01((v - a) / 0.2), transform: `translateY(${(1 - easeOut(clamp01((v - a) / 0.25))) * 14}px)` }}>{t}</div>
          ))}
        </div>
      </Paper>
    </div>
  );
};

export const C07: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [407.05, 27.3, 40.2, 300, 34],
    [A('तैंतीस') + 0.4, 36.0, 37.0, 700, 32, 'whip'],              // to Issus
    [A('पतली') - 0.2, 36.15, 36.85, 260, 40, 'io'],
    [A('Darius') - 0.1, 36.2, 36.86, 240, 40, 'lin'],
    [A('घुड़सवार') - 0.2, 36.2, 36.86, 220, 42, 'lin'],
    [B('यही') + 0.5, 36.4, 36.7, 600, 30, 'io'],
    [C('ख़त') - 0.1, 36.3, 36.7, 650, 30, 'lin'],
    [C('Euphrates') + 0.3, 35.5, 33.5, 2400, 22, 'io'],           // what Darius offered
    [C('जवाब') + 0.3, 35.6, 33.5, 2300, 22, 'lin'],
    [D('Tyre') - 0.4, 35.3, 33.3, 120, 34, 'io'],                  // Tyre
    [D('सड़क') - 0.3, T_LON, T_LAT, T_MPP, T_TILT, 'io'],             // the morph frame
    [D('आज') - 0.2, T_LON, T_LAT, T_MPP, T_TILT, 'hold'],
    [D('satellite') + 0.4, 35.203, 33.272, 9, 34, 'io'],           // today: joined to the land
    [477.81, 35.205, 33.272, 10, 33, 'lin'],
  ];
  const still = v >= D('सड़क') - 0.8 && v < D('आज');
  const c = live(camAt(KEYS, v), v, [A('भाग'), B('भागा'), D('गिरता')], still ? 0 : 1);
  const s31 = v < 429.13, s32 = v >= 429.13 && v < 439.17, s33 = v >= 439.17 && v < 453.82, s34 = v >= 453.82;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const pI = projLL(c, ...ISSUS);

  const fills = [
    { ...wipeFill(WEST_OF_EUPHRATES, COL.gold, v, C('सारी') - 0.1, 30, 37, 0.9, 0.42, 2.6e6), o: s33 && v >= C('सारी') - 0.1 ? 0.42 * (1 - fr(C('जवाब'), 0.5) * 0.5) : 0 },
  ];
  const causeK = clamp01((v - D('सड़क') + 0.2) / 0.9);
  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    ...(s31 && v < A('Darius') + 0.5 ? [{ ring: STRIP, f: easeOut((v - A('पतली')) / 0.7), col: COL.gold, w: 26, o: 0.45 }] : []),
    ...(s33 ? river('Euphrates', fr(C('Euphrates') - 0.1, 0.8), 1, 6) : []),
    ...(s34 && v < D('आज') ? morphLines('V12', causeK) : []),
    ...(s34 && v >= D('satellite') ? [
      { ring: TYRE_ISLAND, f: easeOut((v - D('द्वीप', 2)) / 0.8), col: '#ffffff', w: 4, o: 1, dash: '10 8' },
      { ring: CAUSEWAY, f: easeOut((v - D('सड़क', 2)) / 0.6), col: COL.gold, w: 10, o: 1, glow: true },
    ] : []),
  ];

  const shotI = { t0: A('घुड़सवार') - 0.1, t1: A('भागते') - 0.1 };
  const turned = v >= A('मोड़ता');
  const clip11 = { t0: A('भागते') - 0.1, t1: 429.0 };
  const shotF = { t0: C('Darius') - 0.1, t1: C('Darius', 2) - 0.1 };
  const tyreShot = { t0: D('द्वीप') - 0.2, t1: D('तो') - 0.1 };
  const morphAt = D('सड़क') + 0.6;
  const clip12 = { t0: V12M_READY ? morphAt + 1.0 : morphAt, t1: D('आज') - 0.15 };
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const collapse = fr(B('भागा'), 0.7);

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c07">
        {/* S31: the strip between mountains and sea; two armies */}
        <RegionLabel c={c} lon={36.42} lat={36.95} o={s31 && v < A('Darius') + 0.5 ? fr(A('पहाड़ों'), 0.25) : 0} hi="पहाड़" en="AMANUS RANGE" size={40} />
        <RegionLabel c={c} lon={35.8} lat={36.6} o={s31 && v < A('Darius') + 0.5 ? fr(A('समंदर'), 0.25) : 0} hi="समंदर" en="GULF OF ISSUS" size={40} col="#BFD8FF" />
        <PlacePin c={c} lon={ISSUS[0]} lat={ISSUS[1]} o={s31 || s33 || (s32 && v < B('इतनी') - 0.2) ? fr(A('Issus'), 0.2) : 0} hi="Issus" en="333 BC" size={38} side="l" col={COL.gold} />
        {s31 && v >= A('Darius', 2) - 0.2 && v < shotI.t0 + 0.3 && (() => {
          const g = projLL(c, 36.15, 36.8), e = projLL(c, 36.27, 36.92);
          return (<>
            <Phalanx x={g.x} y={g.y} s={1.2} o={fr(A('Darius', 2) - 0.2, 0.2)} dir={1} />
            <Phalanx x={e.x} y={e.y} s={2.2} o={fr(A('Darius', 2), 0.2)} col={COL.persia} dir={-1} seed={5} />
          </>);
        })()}
        <PlacePin c={c} lon={35.195} lat={33.272} o={s34 && v < D('द्वीप') ? fr(D('Tyre'), 0.2) : 0} hi="Tyre" en="332 BC" size={40} side="r" col={COL.gold} />
      </Board2>

      <Scrubber v={s34 ? 332 : 333} o={(s31 ? fr(A('तीन'), 0.25) * (1 - fr(A('Issus') + 0.8, 0.3)) : 0) + (s34 ? fr(D('तीन'), 0.25) * (1 - fr(D('Tyre') + 0.5, 0.3)) : 0)} from={345} to={325} />

      {/* ===== S31: Issus ===== */}
      {s31 && v < A('Darius', 2) && <MapCard src={CUT('D01')} asp={ASPX('D01')} t={v} t0={A('Darius') - 0.1} t1={A('Darius', 2) - 0.2} x={pI.x + 380} bottom={pI.y + 260} h={560} hi="दारा तृतीय" en="DARIUS III · SHAHANSHAH" bar={COL.persia} />}
      {s31 && v < A('घुड़सवार') && <Tape t={v} at={A('कहीं')} out={A('घुड़सवार') - 0.15} x={W / 2} y={H * 0.16} anchor="c" hi="Darius की सेना कहीं बड़ी" en="FAR LARGER" size={56} bg={COL.persia} />}
      <Shot t={v} t0={shotI.t0} t1={shotI.t1} enter="dive" exit="dive" ax={pI.x} ay={pI.y} push={0.12} truck={1.2} fx="dust" fxAmt={1}
        layers={[
          { src: SCN('26'), x: -50, y: -30, w: W + 100, depth: 8 },
          { src: CUT('27'), x: turned ? 1500 - 900 * 0 + 700 * easeOut(fr(A('मोड़ता'), 1.2)) : 900, y: 330, w: 820, depth: 30, flip: turned },
          { src: CUT('28'), x: -80, y: H - 760 + 60, w: 1350, depth: 90 },
        ]} />
      <AiTag o={on(shotI) || on(clip11) ? 1 : 0} text={on(clip11) ? 'VIDEO' : 'ILLUSTRATION'} />
      {on(shotI) && <Slam t={v} at={A('रथ')} out={A('मोड़ता') - 0.05} x={W * 0.7} y={H * 0.14} rot={-2}><Heavy parts={['सीधे ', ['Darius के रथ', 'red'], ' की तरफ़']} size={76} /></Slam>}
      {on(shotI) && <Slam t={v} at={A('मोड़ता')} out={shotI.t1} x={W * 0.65} y={H * 0.14} rot={-3}><Heavy parts={['रथ मोड़ा · ', ['भागा', 'red']]} size={96} /></Slam>}
      <Clip T0={-1.5} t={v} t0={clip11.t0} t1={clip11.t1} src="alexander/veo/V11.mp4" enter="dive" exit="dive" />
      {on(clip11) && <Slam t={v} at={A('पूरी')} out={clip11.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['पूरी सेना ', ['भाग खड़ी', 'red']]} size={100} /></Slam>}

      {/* ===== S32: reason #2, an army resting on one man ===== */}
      {s32 && (() => {
        const bx = W / 2, by = H * 0.62;
        const rows = [[0], [-1, 1], [-2, 0, 2]];
        return (
          <div style={{ position: 'absolute', inset: 0 }}>
            {v < B('इतनी') && (
              <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.3, display: 'flex', justifyContent: 'center', gap: 50, opacity: fr(B('दूसरी') - 0.1, 0.15) * (1 - fr(B('इतनी') - 0.2, 0.15)) }}>
                {[['#1', 'सेना', true], ['#2', 'एक आदमी', true], ['#3', 'क़िस्मत', true]].map(([n, hi], i) => (
                  <div key={String(n)} style={{ width: 360, height: 300, borderRadius: 26, background: 'rgba(12,14,18,0.86)', border: `3px solid ${i === 1 ? COL.red : COL.gold}`, textAlign: 'center', paddingTop: 26, transform: `scale(${i === 1 ? back(fr(B('दूसरी'), 0.35)) : 1})` }}>
                    <div style={{ fontFamily: NUM, fontSize: 120, lineHeight: 1, color: i === 1 ? '#ff6b6b' : COL.gold }}>{n}</div>
                    <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 54, color: '#fff', marginTop: 8 }}>{hi}</div>
                  </div>
                ))}
              </div>
            )}
            {v >= B('इतनी') - 0.1 && (<>
              {rows.flatMap((r, ri) => r.map((dx) => {
                const fall = collapse * (0.6 + 0.4 * Math.abs(dx) / 2);
                return <Phalanx key={`${ri}${dx}`} x={bx + dx * 150 + dx * 90 * fall} y={by - 120 - (2 - ri) * 110 + 260 * fall * fall} s={1.6} o={fr(B('इतनी') - 0.1 + ri * 0.08, 0.2) * (1 - fr(B('भागा') + 0.35, 0.35))} col={COL.persia} dir={-1} seed={ri * 3 + dx + 4} crack={collapse * 0.6} />;
              }))}
              {/* the one man under it all */}
              <div style={{ position: 'absolute', left: bx - 70 + 700 * easeOut(fr(B('भागा') - 0.1, 0.5)), top: by - 70, width: 140, height: 140, borderRadius: '50%', overflow: 'hidden', border: `5px solid ${COL.persia}`, background: '#111', opacity: fr(B('एक'), 0.2) }}>
                <Img src={staticFile(CUT('D01'))} style={{ width: 140 * 1.3, height: (140 * 1.3) / ASPX('D01'), marginLeft: -21 }} />
              </div>
              <div style={{ position: 'absolute', left: bx, top: by + 90, transform: 'translateX(-50%)', fontFamily: HEAVY, fontWeight: 800, fontSize: 44, color: '#fff', textShadow: '0 3px 10px #000', opacity: fr(B('आदमी'), 0.2) * (1 - fr(B('भागा'), 0.3)) }}>एक आदमी</div>
            </>)}
            {v >= B('राजा') - 0.05 && <Slam t={v} at={B('राजा')} out={439.1} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['राजा भागा, तो ', ['सेना भागी', 'red']]} size={92} /></Slam>}
          </div>
        );
      })()}

      {/* ===== S33: the family, the letter, the answer ===== */}
      <Shot t={v} t0={shotF.t0} t1={shotF.t1} enter="popup" exit="fold" ax={pI.x} ay={pI.y} push={0.06} truck={0.6}
        layers={[{ src: SCN('29'), x: -40, y: -20, w: W + 80, depth: 8 }, { src: CUT('30'), x: 420, y: H - 820 + 30, w: 820 * ASPX('30'), depth: 40 }]}
        title={{ hi: 'Darius का परिवार', en: "MOTHER, WIFE, DAUGHTERS · CAPTURED", x: 80, y: 80, at: shotF.t0 + 0.4, size: 80 }} />
      <AiTag o={on(shotF) ? 1 : 0} text="ILLUSTRATION" />
      <Letter v={v} at={C('ख़त')} out={C('सिकंदर') - 0.1} x={W * 0.32} y={H * 0.3} rot={-2} head="DARIUS WRITES" col={COL.persia} seed={21}
        lines={[['परिवार वापस दे दो,', C('परिवार')], ['Euphrates तक की ज़मीन ले लो', C('Euphrates')]]} />
      <RegionLabelScreen o={s33 && v >= C('सारी') ? fr(C('सारी'), 0.3) * (1 - fr(453.6, 0.2)) : 0} x={W * 0.3} y={H * 0.72} hi="Euphrates के पश्चिम: सब" en="ALL LAND WEST OF THE EUPHRATES" />
      <Letter v={v} at={C('जवाब')} out={453.7} x={W * 0.64} y={H * 0.36} rot={2} head="ALEXANDER ANSWERS" col="#8a5a12" seed={23}
        lines={[['अब Asia का राजा मैं हूँ।', C('Asia')], ['परिवार चाहिए, तो ख़ुद आकर माँगो।', C('परिवार', 2)]]} />

      {/* ===== S34: Tyre ===== */}
      {s34 && v < D('द्वीप') && <Tape t={v} at={D('किलोमीटर') - 0.3} out={D('द्वीप') - 0.2} x={W * 0.7} y={H * 0.22} anchor="c" hi="किनारे से ~1 km दूर, द्वीप पर" en="AN ISLAND CITY" size={52} />}
      {(() => {
        const q = projLL(c, 35.195, 33.272);
        return <Shot t={v} t0={tyreShot.t0} t1={tyreShot.t1} enter="popup" exit="fold" ax={q.x} ay={q.y} push={0.06} truck={0.4}
          layers={[{ src: SCN('31'), x: -40, y: -20, w: W + 80, depth: 6 }]} title={{ hi: 'Tyre', en: 'THE ISLAND CITY · 332 BC', x: 80, y: 80, at: tyreShot.t0 + 0.4, size: 96 }} />;
      })()}
      <AiTag o={on(tyreShot) ? 1 : 0} text="ILLUSTRATION" />
      {on(tyreShot) && <Slam t={v} at={D('मना')} out={tyreShot.t1} x={W * 0.7} y={H * 0.16} rot={-2}><Heavy parts={['अंदर आने से ', ['मना', 'red']]} size={80} /></Slam>}
      {s34 && v >= D('सड़क') - 0.3 && v < morphAt && <Slam t={v} at={D('सड़क')} out={morphAt} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['समंदर के ऊपर ', ['सड़क', 'gold']]} size={92} /></Slam>}
      {v >= morphAt - 0.25 && v < morphAt + 0.4 && <AbsoluteFill style={{ opacity: fr(morphAt - 0.25, 0.2) }}><MorphStill id="V12" /></AbsoluteFill>}
      {V12M_READY && v >= morphAt && v < clip12.t0 + 0.1 && (
        <Sequence from={Math.round((morphAt + 1.5) * 30)} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile('alexander/veo/V12-M.mp4')} muted playbackRate={7.9} style={{ width: W, height: H }} /></AbsoluteFill>
        </Sequence>
      )}
      <Clip T0={-1.5} t={v} t0={clip12.t0} t1={clip12.t1} src="alexander/veo/V12.mp4" enter={V12M_READY ? 'cut' : 'dive'} exit="dive" />
      <AiTag o={on(clip12) ? 1 : 0} />
      {on(clip12) && <Tape t={v} at={D('सात')} out={clip12.t1} x={W / 2} y={H * 0.14} anchor="c" hi="7 महीने की घेराबंदी" en="A SEVEN-MONTH SIEGE" size={60} />}
      {on(clip12) && <Slam t={v} at={D('गिरता')} out={clip12.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['Tyre ', ['गिरा', 'red']]} size={110} /></Slam>}
      {s34 && v >= D('satellite') - 0.1 && <Tape t={v} at={D('satellite') - 0.1} out={D('वो', 2) - 0.1} x={W / 2} y={H * 0.14} anchor="c" hi="आज का satellite map" en="SENTINEL-2 · TODAY" size={56} />}
      {s34 && v >= D('ज़मीन') - 0.05 && <Slam t={v} at={D('ज़मीन')} out={D('सिकंदर', 3) - 0.1} x={W / 2} y={H * 0.14} rot={-2}><Heavy parts={['द्वीप नहीं · ', ['ज़मीन से जुड़ा', 'gold']]} size={84} /></Slam>}
      {s34 && v >= D('सिकंदर', 3) - 0.05 && <Tape t={v} at={D('सिकंदर', 3)} out={477.7} x={W / 2} y={H * 0.84} anchor="c" hi="सिकंदर की सड़क पर सदियों तक रेत जमती रही" en="SAND BUILT UP ON THE CAUSEWAY OVER CENTURIES" size={50} />}
      {s34 && v >= D('द्वीप', 2) && (() => {
        const q = projLL(c, 35.194, 33.2715), r = projLL(c, 35.209, 33.2735);
        return (<>
          <div style={{ position: 'absolute', left: q.x - 110, top: q.y, transform: 'translate(-100%, -50%)', fontFamily: HEAVY, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 10px #000', opacity: fr(D('द्वीप', 2), 0.3), whiteSpace: 'nowrap' }}>पुराना द्वीप</div>
          <div style={{ position: 'absolute', left: r.x, top: r.y - 50, transform: 'translate(-50%, -50%)', fontFamily: HEAVY, fontWeight: 800, fontSize: 36, color: COL.gold, textShadow: '0 3px 10px #000', opacity: fr(D('सड़क', 2), 0.3), whiteSpace: 'nowrap' }}>सिकंदर की सड़क</div>
        </>);
      })()}

      <Kick t={v} hits={[A('तैंतीस') + 0.4, A('Darius'), A('मोड़ता'), A('भाग'), B('दूसरी'), B('भागा'), C('ख़त'), C('जवाब'), D('Tyre'), D('सड़क'), D('गिरता'), D('ज़मीन')]} amt={0.3} />
    </AbsoluteFill>
  );
};

/** a label in screen space with the region-label look */
const RegionLabelScreen: React.FC<{ o: number; x: number; y: number; hi: string; en: string }> = ({ o, x, y, hi, en }) => o <= 0.01 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, textAlign: 'center', whiteSpace: 'nowrap' }}>
    <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 52, color: '#FFE3A0', textShadow: '0 3px 0 #1a1a1c, 0 6px 16px rgba(0,0,0,0.95)' }}>{hi}</div>
    <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 18, letterSpacing: 3, color: 'rgba(255,255,255,0.88)', textShadow: '0 1px 6px #000' }}>{en}</div>
  </div>
);
