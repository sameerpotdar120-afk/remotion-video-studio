import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, NUM, back, clamp01, easeOut, rnd } from '../Kit';
import { Clip, LL, LineSpec, MapCard, RouteTok, Shot, Words, curve } from '../Doc';
import { CamKey, Flash, KWords, Phalanx, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, RegionLabel, SCN, indiaLine, wipeFill } from '../Shared';
import { ColorTok, JHELUM_HYD, MORPH_CAM, MorphOver, MorphStill } from './Morphs';
import { wt } from './T';

/** Scenes 54–60 (VO 770.81 → 887.27), the Hydaspes II: the flat sandy ground, elephants every ~30 m: a city wall and
 * its towers (V24); Alexander does not go at the elephants: his horse hits Porus's horse, Coenus closes from behind,
 * then the phalanx meets the elephants, and for the first time the world's strongest army learns what India is; the
 * elephants (V25 morph): crushing, lifting, the arrows at the mahouts, the axes, the wounded elephants trampling both
 * sides; Arrian: Porus did not run like Darius, he stayed on his elephant until a wound in the right shoulder; Ambhi
 * sent to him, and Porus turns his elephant to spear him; "like a king to a king"; the kingdom returned, and larger. */
const A = (w: string, n = 1) => wt(54, w, n);
const B = (w: string, n = 1) => wt(55, w, n);
const C = (w: string, n = 1) => wt(56, w, n);
const D = (w: string, n = 1) => wt(57, w, n);
const E = (w: string, n = 1) => wt(58, w, n);
const F = (w: string, n = 1) => wt(59, w, n);
const G = (w: string, n = 1) => wt(60, w, n);

const V25M_READY = false;
const [M_LON, M_LAT, M_MPP, M_TILT] = MORPH_CAM.V25;
const ELE = { src: 'alexander/cut/icon_elephant_white.png', asp: 1.43 };
/** the elephant line (as in the V25 morph frame) and the phalanx facing it */
const ELES: [number, number][] = Array.from({ length: 11 }, (_, i) => [73.697 + i * 0.0056, 32.855 + i * 0.0004]);
/** the same line drawn with fewer, larger tokens before the morph frame (the morph frame keeps its own 11) */
const ELES7: [number, number][] = Array.from({ length: 7 }, (_, i) => [73.697 + i * 0.0093, 32.855 + i * 0.00067]);
const PH: [number, number] = [73.726, 32.874];
const HORSE_P: [number, number] = [73.688, 32.858];
/** the kingdom Alexander gave back, and the land he added (sketched; an illustration) */
const ENLARGED = LL([[73.35, 33.25], [74.4, 33.35], [75.3, 32.8], [75.6, 32.1], [75.2, 31.3], [74.4, 30.9], [73.5, 31.4], [72.95, 32.2]]);

export const C12: React.FC<{ v: number }> = ({ v }) => {
  const morphAt = 803.6;
  const KEYS: CamKey[] = [
    [770.81, 73.67, 32.88, 70, 34],
    [A('समतल') + 0.5, 73.725, 32.862, 17, 34, 'io'],                  // the field
    [A('हाथी') + 0.2, 73.725, 32.862, 15, 32, 'lin'],
    [785.6, 73.725, 32.862, 14, 30, 'lin'],
    [B('हमला') - 0.1, 73.722, 32.862, 21, 32, 'io'],                     // the cavalry fight, Coenus
    [B('भिड़ती'), 73.725, 32.864, 16, 28, 'io'],
    [800.2, 73.725, 32.865, 15, 26, 'lin'],
    [802.9, M_LON, M_LAT, M_MPP, M_TILT, 'io'],                          // the morph frame
    [morphAt, M_LON, M_LAT, M_MPP, M_TILT, 'hold'],
    [C('मक़दूनी') - 0.2, 73.725, 32.865, 15, 28, 'io'],                 // (under V25)
    [818.05, 73.725, 32.864, 16, 30, 'lin'],
    [D('Porus', 2), 73.728, 32.861, 12, 32, 'io'],
    [E('Ambhi') - 0.3, 73.726, 32.866, 16, 32, 'io'],                    // Ambhi rides to Porus
    [E('सोचिए'), 73.726, 32.864, 17, 32, 'lin'],
    [868.6, 73.9, 32.5, 600, 28, 'io'],                                 // (under the last shot) out to the Punjab
    [G('राज्य'), 73.7, 32.4, 820, 26, 'io'],
    [G('इलाक़े') + 0.4, 74.2, 32.2, 1500, 24, 'io'],
    [G('सोचिए') - 0.1, 74.2, 32.2, 1450, 24, 'lin'],
    [G('भारत') - 0.2, 74.1, 32.25, 1300, 24, 'io'],
    [887.27, 74.1, 32.25, 1250, 24, 'lin'],
  ];
  const still = v >= morphAt - 0.8 && v < morphAt + 0.5;
  const c = live(camAt(KEYS, v), v, [B('भिड़ती'), C('बेक़ाबू'), E('भाला')], still ? 0 : 1);
  const s54 = v < 786.19, s55 = v >= 786.19 && v < 803.49, s56 = v >= 803.49 && v < 818.05, s57 = v >= 818.05 && v < 835.31;
  const s58 = v >= 835.31 && v < 853.59, s59 = v >= 853.59 && v < 869.75, s60 = v >= 869.75;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const P = (ll: [number, number]) => projLL(c, ll[0], ll[1]);

  const clip24 = { t0: A('Greek') - 0.1, t1: A('जैसे') - 0.1 };
  const clip25 = { t0: V25M_READY ? morphAt + 1.0 : morphAt, t1: C('मक़दूनी') - 0.1 };
  const shotP = { t0: D('Porus', 2) - 0.1, t1: 835.2 };
  const shotA = { t0: E('Ambhi', 2) - 0.1, t1: E('सोचिए') - 0.1 };
  const shotK = { t0: 853.5, t1: 869.65 };
  const clip08 = { t0: G('Thebes') - 0.1, t1: G('Persia') - 0.1 };
  const clip15 = { t0: G('Persia') - 0.1, t1: G('वो') - 0.1 };
  const kM = clamp01((v - 800.2) / 3.0);
  const battle = v >= A('समतल') - 0.3 && v < 853.6;
  const rampage = s56 ? fr(C('घायल') - 0.1, 0.3) : 0;
  const eleIn = (i: number) => s54 ? back(fr(A('हाथी') - 0.4 + i * 0.12, 0.3)) : 1;

  const fills = [
    { ...wipeFill(GEO.porus, COL.porus, v, G('राज्य') - 0.1, 73.6, 32.4, 0.9, 0.5, 1.4e6), o: s60 && v >= G('राज्य') - 0.1 ? 0.5 * (1 - 0.6 * fr(G('Thebes') - 0.3, 0.3)) : 0, grp: 'porus' },
    { ...wipeFill(ENLARGED, COL.porus, v, G('इलाक़े') - 0.1, 73.8, 32.3, 1.0, 0.5, 2.4e6), o: s60 && v >= G('इलाक़े') - 0.1 ? 0.5 * (1 - 0.6 * fr(G('Thebes') - 0.3, 0.3)) : 0, grp: 'porus' },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(0.7, 3),
    { ring: curve(JHELUM_HYD), f: 1, col: '#7fd0ff', w: 6, o: v < 868 ? 0.8 : 0 },
    ...(s55 && v >= B('घुड़सवारों') - 0.1 ? [{ ring: curve([[73.71, 32.876], [73.7, 32.868], [73.69, 32.861]], 6), f: easeOut(fr(B('घुड़सवारों') - 0.1, 0.6)), col: COL.gold, w: 9, o: 1 - fr(B('भिड़ती') + 0.4, 0.3), head: true, glow: true }] : []),
    ...(s55 && v >= B('Coenus') - 0.1 ? [{ ring: curve([[73.745, 32.878], [73.765, 32.866], [73.762, 32.85], [73.73, 32.843], [73.695, 32.846]], 8), f: easeOut(fr(B('Coenus') - 0.1, 1.2)), col: COL.gold, w: 9, o: 1 - fr(B('भिड़ती') + 0.4, 0.3), head: true, glow: true, dash: '16 10' }] : []),
    ...(s56 && v >= C('मक़दूनी') - 0.1 && v < C('कुल्हाड़ियों') ? ELES.filter((_, i) => i % 2 === 0).map(([lo, la], i) => ({ ring: curve([[lo + 0.001, la + 0.012], [lo, la + 0.002]], 4), f: easeOut(fr(C('तीर') - 0.1 + i * 0.06, 0.25)), col: COL.gold, w: 4, o: 1, head: true })) : []),
  ];

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c12" dim={s58 && v >= E('सोचिए') ? 0.35 * fr(E('सोचिए'), 0.4) : 0}>
        <RegionLabel c={c} lon={73.725} lat={32.835} o={s54 && v < A('हाथी') - 0.3 ? fr(A('समतल'), 0.3) * (1 - fr(A('हाथी') - 0.5, 0.3)) : 0} hi="समतल, रेतीली ज़मीन" en="FLAT, SANDY GROUND" size={52} />
        {battle && v < 800.2 && ELES7.map(([lo, la], i) => {
          const q = P([lo, la]);
          return <ColorTok key={i} src={ELE.src} asp={ELE.asp} x={q.x} y={q.y} h={54} col={COL.porus} pop={eleIn(i)} o={s54 ? fr(A('हाथी') - 0.4 + i * 0.12, 0.15) : 1} />;
        })}
        {battle && v < 800.2 && (() => {
          const contact = s55 ? easeOut(fr(B('भिड़ती') - 0.3, 0.8)) : 0;
          const q = P([PH[0], PH[1] - 0.012 * contact]);
          return <Phalanx x={q.x} y={q.y} s={1.6} o={fr(A('समतल'), 0.3)} lower={0.8} dir={1} />;
        })()}
        {/* the city wall and its towers, drawn along the elephant line */}
        {(s54 && v >= A('दीवार') - 0.2) && (() => {
          const pts = ELES7.map((e) => P([e[0], e[1] - 0.001]));
          const k = easeOut(fr(A('दीवार') - 0.2, 0.6)), tw = fr(A('बुर्ज') - 0.1, 0.4);
          return (
            <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
              {pts.slice(0, -1).map((p, i) => {
                const q = pts[i + 1], h = 40 * k;
                return <path key={i} d={`M${p.x},${p.y} L${q.x},${q.y} L${q.x},${q.y - h} L${p.x},${p.y - h} Z`} fill="rgba(230,200,140,0.32)" stroke="#fff" strokeWidth={3} />;
              })}
              {pts.map((p, i) => <rect key={`t${i}`} x={p.x - 16} y={p.y - 40 * k - 40 * tw} width={32} height={40 * k + 40 * tw} fill="rgba(230,200,140,0.45)" stroke={tw > 0 ? COL.gold : '#fff'} strokeWidth={tw > 0 ? 3 : 2} />)}
            </svg>
          );
        })()}
        {s55 && v < morphAt - 0.3 && (() => {
          const q = P(HORSE_P), k = fr(B('Porus') - 0.1, 0.3), hit = fr(B('हमला') - 0.1, 0.4);
          return [0, 1, 2].map((i) => <ColorTok key={i} src={CUT('46')} asp={ASPX('46')} x={q.x - 40 + i * 34 + (rnd(i + v) - 0.5) * 6 * hit} y={q.y + i * 8} h={44} col={COL.porus} pop={k} o={1 - 0.6 * fr(B('Coenus'), 0.6)} />);
        })()}
        {s55 && v >= B('Coenus') && v < B('भिड़ती') + 0.5 && (() => {
          const q = P([73.745, 32.85]);
          return <MapCard src={CUT('49')} asp={ASPX('49')} t={v} t0={B('Coenus') - 0.1} t1={B('भिड़ती')} x={q.x + 280} bottom={q.y + 260} h={460} hi="Coenus" en="CLOSES FROM BEHIND" bar={COL.gold} />;
        })()}
        {v >= 800.2 && v < morphAt + 0.2 && <MorphOver id="V25" c={c} k={kM} t={v} />}
        {/* after V25: the elephants maddened, trampling both lines */}
        {s56 && v >= C('मक़दूनी') - 0.1 && ELES.map(([lo, la], i) => {
          const w = rampage * (0.004 + 0.003 * rnd(i)) * Math.sin(v * (3 + rnd(i + 3) * 3) + i);
          const q = P([lo + w, la + rampage * 0.003 * Math.cos(v * 2.4 + i * 1.3)]);
          return <ColorTok key={i} src={ELE.src} asp={ELE.asp} x={q.x} y={q.y} h={52} col={rampage > 0 ? '#c0392b' : COL.porus} flip={rampage > 0 && Math.sin(v * 2 + i) > 0} />;
        })}
        {s56 && v >= C('मक़दूनी') - 0.1 && (() => {
          const q = P(PH);
          return <Phalanx x={q.x} y={q.y + 30} s={1.9} o={1} lower={0.8} dir={1} crack={rampage * 0.5} />;
        })()}
        {/* Porus on his elephant, the last one standing in the line */}
        {s57 && v < shotP.t0 + 0.3 && (() => {
          const q = P(ELES[5]), k = ((v - 818) * 1.2) % 1;
          return (<>
            <div style={{ position: 'absolute', left: q.x - 40 - 70 * k, top: q.y - 70 - 70 * k, width: 80 + 140 * k, height: 80 + 140 * k, borderRadius: '50%', border: `4px solid ${COL.gold}`, opacity: 1 - k }} />
            <ColorTok src={ELE.src} asp={ELE.asp} x={q.x} y={q.y} h={74} col={COL.gold} pop={back(fr(818.1, 0.35))} />
            {ELES.map(([lo, la], i) => i === 5 ? null : <ColorTok key={i} src={ELE.src} asp={ELE.asp} x={P([lo, la]).x} y={P([lo, la]).y} h={46} col="#7b8188" o={0.7} />)}
          </>);
        })()}
        {/* Ambhi rides out to Porus */}
        {s58 && v < shotA.t0 + 0.3 && (() => {
          const ring = curve([[73.73, 32.885], [73.727, 32.872], [73.726, 32.861]], 8);
          return (<>
            <ColorTok src={ELE.src} asp={ELE.asp} x={P(ELES[5]).x} y={P(ELES[5]).y} h={70} col={COL.gold} />
            <RouteTok c={c} ring={ring} f={easeOut(fr(E('Ambhi') - 0.1, 2.8)) * 0.9} src={CUT('53')} asp={ASPX('53')} h={120} o={fr(E('Ambhi') - 0.1, 0.3)} />
          </>);
        })()}
        <RegionLabel c={c} lon={73.6} lat={32.25} o={s60 && v >= G('राज्य') && v < G('Thebes') - 0.3 ? fr(G('राज्य'), 0.3) * (1 - fr(G('Thebes') - 0.5, 0.3)) : 0} hi="Porus का राज्य" en="RETURNED" size={52} />
        <RegionLabel c={c} lon={74.6} lat={31.6} o={s60 && v >= G('इलाक़े') && v < G('Thebes') - 0.3 ? fr(G('इलाक़े'), 0.3) * (1 - fr(G('Thebes') - 0.5, 0.3)) : 0} hi="+ और इलाक़े" en="AND MORE LAND ADDED" size={52} col="#FFE3A0" />
      </Board2>

      {/* ===== S54: the field, the wall ===== */}
      {s54 && v >= A('हाथी') - 0.05 && v < clip24.t0 && <Tape t={v} at={A('हाथी') - 0.3} out={clip24.t0 - 0.05} x={W / 2} y={H * 0.15} anchor="c" hi="सबसे आगे, हर ~30 मीटर पर एक हाथी" en="ELEPHANTS ACROSS THE FRONT, ~30 M APART" size={58} />}
      <Clip T0={-1.5} t={v} t0={clip24.t0} t1={clip24.t1} src="alexander/veo/V24.mp4" from={0.3} enter="dive" exit="dive" />
      <AiTag o={on(clip24) ? 1 : 0} />
      {on(clip24) && <Tape t={v} at={A('Greek')} out={clip24.t1} x={120} y={H * 0.16} anchor="l" hi="Greek लेखक लिखते हैं" en="ARRIAN, CURTIUS" size={54} />}
      {s54 && v >= A('दीवार') - 0.05 && v < A('बुर्ज') - 0.05 && <Slam t={v} at={A('दीवार')} out={A('बुर्ज') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['जैसे शहर की ', ['दीवार', 'gold']]} size={100} /></Slam>}
      {s54 && v >= A('बुर्ज') - 0.05 && <Slam t={v} at={A('बुर्ज')} out={786.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['और हाथी उसके ', ['बुर्ज', 'gold']]} size={100} /></Slam>}

      {/* ===== S55: the cavalry, Coenus, the phalanx meets the elephants ===== */}
      {s55 && v < B('पहले') && <Slam t={v} at={B('नहीं')} out={B('पहले') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['हाथियों के सामने ', ['सीधे नहीं', 'red']]} size={92} /></Slam>}
      {s55 && v >= B('cavalry') - 0.05 && v < B('Coenus') - 0.1 && <Tape t={v} at={B('cavalry')} out={B('Coenus') - 0.15} x={W / 2} y={H * 0.15} anchor="c" hi="पहले Porus की cavalry पर हमला" en="FIRST, PORUS'S HORSE" size={60} />}
      {s55 && v >= B('भिड़ती') - 0.05 && v < B('यहाँ') && <Slam t={v} at={B('भिड़ती')} out={B('यहाँ') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['Phalanx बनाम ', ['हाथी', 'gold']]} size={104} /></Slam>}
      <Flash t={v} at={B('भिड़ती')} peak={0.45} />
      {s55 && v >= B('दुनिया') - 0.05 && v < B('भारत') && <KWords t={v} words={[['दुनिया', B('दुनिया')], ['की', B('की', 2)], ['सबसे', B('सबसे')], ['ताक़तवर', B('ताक़तवर')], ['सेना', B('सेना')]]} y={H * 0.12} size={96} hl={[3]} hlCol={COL.gold} out={B('भारत') - 0.1} />}
      {s55 && v >= B('भारत') - 0.05 && <Slam t={v} at={B('भारत')} out={803.45} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['समझ आया: ', ['भारत', 'saffron'], ' क्या है']} size={110} /></Slam>}

      {/* ===== S56: the elephants (V25) ===== */}
      {v >= morphAt - 0.25 && v < morphAt + 0.4 && <AbsoluteFill style={{ opacity: fr(morphAt - 0.25, 0.2) }}><MorphStill id="V25" /></AbsoluteFill>}
      {V25M_READY && v >= morphAt && v < clip25.t0 + 0.1 && (
        <Sequence from={Math.round((morphAt + 1.5) * 30)} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile('alexander/veo/V25-M.mp4')} muted playbackRate={7.9} style={{ width: W, height: H }} /></AbsoluteFill>
        </Sequence>
      )}
      <Clip T0={-1.5} t={v} t0={clip25.t0} t1={clip25.t1} src="alexander/veo/V25.mp4" enter={V25M_READY ? 'cut' : 'dive'} exit="dive" />
      <AiTag o={on(clip25) ? 1 : 0} />
      {on(clip25) && <Slam t={v} at={C('कुचलते')} out={C('सूँड़') - 0.1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['कतारें ', ['कुचलते', 'red'], ' हाथी']} size={100} /></Slam>}
      {on(clip25) && v >= C('सूँड़') - 0.05 && <Slam t={v} at={C('सूँड़')} out={clip25.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['सूँड़ में उठाकर ', ['पटकते', 'red']]} size={96} /></Slam>}
      {s56 && v >= C('मक़दूनी') && v < C('कुल्हाड़ियों') && <Slam t={v} at={C('मक़दूनी')} out={C('कुल्हाड़ियों') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['महावतों पर ', ['तीर', 'gold']]} size={100} /></Slam>}
      {s56 && v >= C('कुल्हाड़ियों') - 0.05 && v < C('घायल') && <Slam t={v} at={C('कुल्हाड़ियों')} out={C('घायल') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['कुल्हाड़ी से ', ['सूँड़', 'red'], ' पर वार']} size={96} /></Slam>}
      {s56 && v >= C('घायल') - 0.05 && v < C('दोनों') && <Slam t={v} at={C('घायल')} out={C('दोनों') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['घायल हाथी ', ['बेक़ाबू', 'red']]} size={104} /></Slam>}
      {s56 && v >= C('दोनों') - 0.05 && <Slam t={v} at={C('दोनों')} out={818.0} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['दोनों तरफ़', 'red'], ' के सैनिक रौंदे']} size={96} /></Slam>}

      {/* ===== S57: Porus did not run ===== */}
      {s57 && v < D('Arrian') && <Slam t={v} at={D('Porus')} out={D('Arrian') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['और ', ['Porus', 'gold'], ' क्या करता है?']} size={100} /></Slam>}
      {s57 && v >= D('Arrian') - 0.05 && v < shotP.t0 + 0.3 && <MiniCard x={W * 0.24} y={H * 0.26} t={v} at={D('Arrian')} out={shotP.t0 + 0.2} hi="Arrian: सिकंदर का प्रशंसक" en="ARRIAN · ANABASIS V" rot={-4} />}
      {s57 && v >= D('ख़ुद') - 0.05 && v < shotP.t0 && <Tape t={v} at={D('ख़ुद')} out={shotP.t0 - 0.05} x={W * 0.62} y={H * 0.2} anchor="c" hi="फिर भी ख़ुद लिखते हैं:" en="AND EVEN HE WRITES" size={56} />}
      <Shot t={v} t0={shotP.t0} t1={shotP.t1} enter="popup" exit="fold" ax={P(ELES[5]).x} ay={P(ELES[5]).y} push={0.09} truck={0.8} fx="smoke" fxAmt={0.8} rise={30}
        layers={[
          { src: SCN('50'), x: -60, y: -30, w: W + 120, depth: 6, blur: 1.5 },
          { src: CUT('51'), x: W * 0.52 - (900 * ASPX('51')) / 2, y: H - 900 - 40, w: 900 * ASPX('51'), depth: 36 },
          { src: CUT('52'), x: -120, y: H - 420 + 60, w: 420 * ASPX('52'), depth: 110 },
        ]} />
      <AiTag o={on(shotP) || on(shotA) || on(shotK) ? 1 : 0} text="ILLUSTRATION" />
      {on(shotP) && <Words t={v} y={H * 0.08} size={88} words={[['Porus,', D('Porus', 2)], ['Darius', D('Darius')], ['की', D('की', 2)], ['तरह', D('तरह')], ['भागा', D('भागा')], ['नहीं', D('नहीं')]]} hl={[5]} hlCol={COL.gold} out={D('जब') - 0.1} en="PORUS DID NOT RUN LIKE DARIUS" enAt={D('नहीं')} />}
      {on(shotP) && v >= D('जब') - 0.05 && v < D('दाएँ') && <Slam t={v} at={D('डटा')} out={D('दाएँ') - 0.05} x={W / 2} y={H * 0.14} rot={-2}><Heavy parts={['अपने हाथी पर ', ['डटा रहा', 'gold']]} size={100} /></Slam>}
      {on(shotP) && v >= D('दाएँ') - 0.05 && <Tape t={v} at={D('दाएँ')} out={shotP.t1} x={W / 2} y={H * 0.14} anchor="c" hi="दाएँ कंधे में घाव के बाद ही हाथी मोड़ा" en="ONLY AFTER A WOUND IN THE RIGHT SHOULDER" size={58} />}

      {/* ===== S58: Ambhi ===== */}
      {s58 && <MapCard src={CUT('39')} asp={ASPX('39')} t={v} t0={E('Ambhi') - 0.1} t1={shotA.t0 - 0.2} x={W * 0.2} bottom={H * 0.92} h={480} hi="आम्भी, तक्षशिला" en="SENT WITH THE MESSAGE" bar="#6b6f76" />}
      {s58 && v >= E('हथियार') - 0.05 && v < shotA.t0 && <Tape t={v} at={E('हथियार')} out={shotA.t0 - 0.05} x={W / 2} y={H * 0.15} anchor="c" hi="संदेश: हथियार डाल दो" en="SURRENDER" size={62} />}
      <Shot t={v} t0={shotA.t0} t1={shotA.t1} enter="popup" exit="fold" ax={P(ELES[5]).x} ay={P(ELES[5]).y} push={0.08} truck={1.0} fx="dust" fxAmt={0.8}
        layers={[
          { src: SCN('50'), x: -60, y: -30, w: W + 120, depth: 6, blur: 3, filter: 'brightness(0.85)' },
          { src: CUT('53'), x: W - 640, y: H - 560 + 20, w: 560 * ASPX('53'), depth: 30, flip: true },
          { src: CUT('54'), x: 40, y: H - 980 + 50, w: 980 * ASPX('54'), depth: 60 },
        ]} />
      {on(shotA) && <Slam t={v} at={E('भाला')} out={shotA.t1} x={W * 0.62} y={H * 0.15} rot={-2}><Heavy parts={['घायल, फिर भी Ambhi पर ', ['भाला', 'red']]} size={84} /></Slam>}
      {s58 && v >= E('सोचिए') - 0.05 && (
        <>
          <MapCard src={CUT('A01')} asp={ASPX('A01')} t={v} t0={E('सिकंदर', 2) - 0.1} t1={853.4} x={W * 0.25} bottom={H * 0.92} h={500} hi="सिकंदर" en="THE INVADER" bar={COL.gold} />
          <MapCard src={CUT('39')} asp={ASPX('39')} t={v} t0={E('राजा') - 0.1} t1={853.4} x={W * 0.75} bottom={H * 0.92} h={500} hi="आम्भी" en="STOOD WITH THE ENEMY" bar={COL.red} imgFilter="grayscale(1) contrast(1.05)" />
          {v >= E('नफ़रत') - 0.05 && v < E('जितनी') && <Slam t={v} at={E('नफ़रत')} out={E('जितनी') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['सिकंदर से इतनी ', ['नफ़रत', 'red'], ' नहीं']} size={92} /></Slam>}
          {v >= E('जितनी') - 0.05 && <Slam t={v} at={E('जितनी')} out={853.5} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['जितनी ', ['अपने ही देश', 'saffron'], ' के उस राजा से']} size={84} /></Slam>}
        </>
      )}

      {/* ===== S59: like a king ===== */}
      <Shot t={v} t0={shotK.t0} t1={shotK.t1} enter="popup" exit="fold" ax={P(ELES[5]).x} ay={P(ELES[5]).y} push={0.12} truck={0.5} fx="dust" fxAmt={0.5}
        layers={[
          { src: SCN('55'), x: -60, y: -30, w: W + 120, depth: 6, blur: 6, filter: 'brightness(0.8)' },
          { src: CUT('57'), x: -60, y: H - 860 + 80, w: 860 * ASPX('57'), depth: 40 },
          { src: CUT('56'), x: W - 1060 * ASPX('56') + 40, y: H - 1060 + 40, w: 1060 * ASPX('56'), depth: 60 },
        ]} />
      {on(shotK) && v >= F('लंबे-चौड़े') - 0.1 && v < F('सिकंदर', 2) && (
        <div style={{ position: 'absolute', left: W * 0.56, top: H * 0.08, height: H * 0.86, width: 8, background: COL.gold, opacity: fr(F('लंबे-चौड़े') - 0.1, 0.3), transform: `scaleY(${easeOut(fr(F('लंबे-चौड़े') - 0.1, 0.6))})`, transformOrigin: '50% 100%', boxShadow: '0 0 14px rgba(255,210,63,0.7)' }}>
          {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: -16, top: i ? '100%' : 0, width: 40, height: 6, background: COL.gold }} />)}
          <div style={{ position: 'absolute', left: -230, top: '40%', fontFamily: NUM, fontSize: 90, color: COL.gold, textShadow: '0 4px 16px #000', whiteSpace: 'nowrap', opacity: fr(F('सवा') - 0.05, 0.15) }}>~2.25 m</div>
        </div>
      )}
      {on(shotK) && v >= F('Greek') - 0.05 && v < F('सिकंदर', 2) && <Tape t={v} at={F('Greek')} out={F('सिकंदर', 2) - 0.05} x={120} y={H * 0.12} anchor="l" hi="Porus: बहुत लंबे-चौड़े" en="GREEK WRITERS: A VERY TALL MAN" size={54} />}
      {on(shotK) && <Words t={v} y={H * 0.06} size={72} words={[['बताओ,', F('बताओ')], ['तुम्हारे', F('तुम्हारे')], ['साथ', F('साथ')], ['कैसा', F('कैसा')], ['व्यवहार', F('व्यवहार')], ['किया', F('किया')], ['जाए?', F('जाए')]]} hl={[4]} hlCol="#ffffff" out={F('Porus', 2) - 0.1} en="HOW SHALL I TREAT YOU?" enAt={F('कैसा')} />}
      {on(shotK) && v >= F('वैसा') - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.62 }}>
          <Words t={v} y={0} size={96} words={[['वैसा,', F('वैसा')], ['जैसा', F('जैसा')], ['एक', F('एक')], ['राजा', F('राजा')], ['दूसरे', F('दूसरे')], ['राजा', F('राजा', 2)], ['के', F('के')], ['साथ', F('साथ', 2)], ['करता', F('करता')], ['है।', F('करता') + 0.32]]} hl={[3, 5]} hlCol={COL.gold} en="AS A KING TREATS A KING" enAt={F('राजा', 2)} />
        </div>
      )}

      {/* ===== S60: the kingdom back, and larger ===== */}
      {s60 && v < G('सिकंदर') && <Slam t={v} at={G('असर')} out={G('सिकंदर') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['इस जवाब का ', ['असर', 'gold']]} size={100} /></Slam>}
      {s60 && v >= G('वापस') - 0.05 && v < G('इलाक़े') - 0.1 && <Slam t={v} at={G('वापस')} out={G('इलाक़े') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['राज्य ', ['वापस', 'gold']]} size={110} /></Slam>}
      {s60 && v >= G('इलाक़े') - 0.05 && v < G('सोचिए') && <Slam t={v} at={G('इलाक़े')} out={G('सोचिए') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['और ', ['इलाक़े', 'gold'], ' जोड़े']} size={110} /></Slam>}
      <Clip T0={-1.5} t={v} t0={clip08.t0} t1={clip08.t1} src="alexander/veo/V08.mp4" from={1.0} enter="dive" exit="cut" />
      <Clip T0={-1.5} t={v} t0={clip15.t0} t1={clip15.t1} src="alexander/veo/V15.mp4" from={2.0} enter="cut" exit="dive" />
      <AiTag o={on(clip08) || on(clip15) ? 1 : 0} />
      {on(clip08) && <Slam t={v} at={G('Thebes')} out={clip08.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['Thebes: ', ['मिट्टी में', 'red']]} size={100} /></Slam>}
      {on(clip15) && <Slam t={v} at={G('Persia')} out={clip15.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['Persia का महल: ', ['जला', 'red']]} size={100} /></Slam>}
      {s60 && <MapCard src={CUT('P01')} asp={ASPX('P01')} t={v} t0={G('भारत') - 0.1} t1={887.3} x={W * 0.27} bottom={H * 0.93} h={620} hi="पोरस" en="KING OF THE PAURAVAS" bar={COL.porus} />}
      {s60 && v >= G('भारत') - 0.05 && v < G('बड़ा') - 0.05 && <Slam t={v} at={G('भारत')} out={G('बड़ा') - 0.1} x={W * 0.62} y={H * 0.15} rot={-2}><Heavy parts={[['भारत', 'saffron'], ' के एक राजा को']} size={88} /></Slam>}
      {s60 && v >= G('बड़ा') - 0.05 && <Slam t={v} at={G('बड़ा')} out={887.25} x={W * 0.62} y={H * 0.15} rot={-2}><Heavy parts={['राज वापस, ', ['और बड़ा करके', 'gold']]} size={88} /></Slam>}

      <Kick t={v} hits={[A('हाथी'), A('दीवार'), A('बुर्ज'), B('नहीं'), B('हमला'), B('Coenus'), B('भिड़ती'), B('भारत'), C('कुचलते'), C('पटकते'), C('तीर'), C('कुल्हाड़ियों'), C('बेक़ाबू'), D('नहीं'), D('डटा'), E('भाला'), E('नफ़रत'), F('राजा', 2), G('वापस'), G('इलाक़े'), G('Thebes'), G('Persia'), G('बड़ा')]} amt={0.3} />
    </AbsoluteFill>
  );
};
