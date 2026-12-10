import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { H, W, proj as projM, projLL } from '../geo';
import { AiTag, COL, EN, HI, NUM, back, clamp01, easeOut } from '../Kit';
import { Atmos, Clip, LineSpec, MapCard, alongR, curve } from '../Doc';
import { CamKey, Flash, KWords, Phalanx, Scrubber, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, MiniCard, PlacePin, RegionLabel, indiaLine, river } from '../Shared';
import { ColorTok, JHELUM_HYD, MORPH_CAM, MorphStill, morphLines } from './Morphs';
import { wt } from './T';

/** Scenes 47–53 (VO 660.57 → 770.81), the Hydaspes I: the Jhelum in flood, 326 BC, Alexander on this bank and Porus
 * on that one (V19); Porus's army (Arrian) and his plan: elephants along the bank, horses will not face them; the
 * nights of noise until Porus stops answering (V20); the storm night: Craterus left in the main camp, Alexander ~27 km
 * upstream behind a wooded island (V21 morph), 5,000 horse and 6,000 foot; the second channel, chest-deep (V22);
 * morning: Porus's son, the chariots in the mud (V23), the son killed; Porus's hardest choice. */
const A = (w: string, n = 1) => wt(47, w, n);
const B = (w: string, n = 1) => wt(48, w, n);
const C = (w: string, n = 1) => wt(49, w, n);
const D = (w: string, n = 1) => wt(50, w, n);
const E = (w: string, n = 1) => wt(51, w, n);
const F = (w: string, n = 1) => wt(52, w, n);
const G = (w: string, n = 1) => wt(53, w, n);

const V21M_READY = false;
const [X_LON, X_LAT, X_MPP, X_TILT] = MORPH_CAM.V21;
/** the two camps across the Jhelum (south), the crossing upstream (north), the field where they meet */
const CAMP_A: [number, number] = [73.572, 32.805];
const CAMP_P: [number, number] = [73.648, 32.795];
const CROSS: [number, number] = [73.776, 33.072];
const ISLAND: [number, number] = [73.758, 33.066];
const UPSTREAM = curve([[73.572, 32.805], [73.6, 32.84], [73.64, 32.87], [73.678, 32.9], [73.705, 32.92], [73.722, 32.935]], 10);
const SON = curve([[73.66, 32.81], [73.7, 32.86], [73.735, 32.92], [73.76, 32.98], [73.775, 33.03]], 10);
const ELE = { src: 'alexander/cut/icon_elephant_white.png', asp: 1.43 };
/** along the east bank, opposite the main camp: where Porus's elephants stand */
const BANK_P: [number, number][] = [[73.628, 32.77], [73.632, 32.785], [73.637, 32.8], [73.642, 32.815], [73.648, 32.83], [73.656, 32.845]];
/** the feints: where Alexander's horsemen made their noise on the west bank, night after night */
const FEINT: [number, number][] = [[73.585, 32.83], [73.565, 32.78], [73.6, 32.86], [73.58, 32.815]];

export const C11: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [660.57, 73.6, 32.45, 280, 36],
    [A('देखिए') + 0.3, 73.64, 32.85, 70, 36, 'io'],                    // the map: the Jhelum
    [A('Hydaspes'), 73.64, 32.86, 66, 36, 'lin'],
    [A('बारिश') - 0.2, 73.62, 32.83, 60, 38, 'io'],
    [A('इस', 2) - 0.1, 73.61, 32.8, 40, 40, 'io'],                         // (under V19) the two camps
    [B('Arrian') + 0.2, 73.61, 32.8, 38, 40, 'lin'],
    [B('नदी') - 0.2, 73.615, 32.805, 34, 42, 'io'],
    [C('रात-रात') - 0.2, 73.6, 32.81, 36, 42, 'lin'],
    [C('Porus', 2), 73.6, 32.815, 34, 42, 'lin'],
    [D('मुख्य') - 0.2, 73.6, 32.81, 38, 40, 'lin'],
    [D('सिकंदर') - 0.1, 73.67, 32.93, 62, 36, 'io'],                    // upstream
    [D('द्वीप') - 0.3, 73.74, 33.04, 40, 40, 'io'],
    [D('पार') + 0.2, X_LON, X_LAT, X_MPP, X_TILT, 'io'],                // the morph frame
    [D('पार') + 0.4, X_LON, X_LAT, X_MPP, X_TILT, 'hold'],
    [E('यहाँ') + 0.2, 73.775, 33.066, 30, 42, 'io'],                     // (under V21) the second channel
    [E('द्वीप') + 0.2, 73.778, 33.067, 28, 42, 'lin'],
    [F('सुबह') + 0.4, 73.7, 32.93, 62, 36, 'io'],                       // morning: the son rides north
    [F('बारिश') - 0.2, 73.74, 32.98, 44, 38, 'io'],
    [G('Porus') - 0.2, 73.66, 32.9, 75, 34, 'io'],                      // the hardest choice
    [770.81, 73.67, 32.88, 70, 34, 'lin'],
  ];
  const morphAt = D('पार') + 0.4;
  const still = v >= morphAt - 0.8 && v < morphAt + 0.5;
  const c = live(camAt(KEYS, v), v, [A('उफ़ान'), C('चाल'), D('बिजली'), F('धँस')], still ? 0 : 1);
  const s47 = v < 677.47, s48 = v >= 677.47 && v < 696.87, s49 = v >= 696.87 && v < 712.59, s50 = v >= 712.59 && v < 733.85;
  const s51 = v >= 733.85 && v < 744.59, s52 = v >= 744.59 && v < 759.81, s53 = v >= 759.81;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;
  const P = (ll: [number, number]) => projLL(c, ll[0], ll[1]);

  const clip19 = { t0: A('बारिश') - 0.1, t1: A('इस', 2) - 0.15 };
  const clip20 = { t0: C('उसके') - 0.1, t1: C('Porus') - 0.15 };
  const clip21 = { t0: V21M_READY ? morphAt + 1.0 : morphAt, t1: E('यहाँ') - 0.1 };
  const clip22 = { t0: E('सैनिक') - 0.1, t1: 744.45 };
  const clip23 = { t0: F('कीचड़') - 0.1, t1: F('इस') - 0.1 };
  // night from the first night of noise until the morning; a warm dawn after
  const night = clamp01((v - C('रात-रात') + 0.3) / 0.8) * (1 - clamp01((v - F('सुबह')) / 1.2));
  const dawn = s52 ? clamp01((v - F('सुबह')) / 0.8) * (1 - clamp01((v - F('बेटे')) / 1.5)) : 0;
  const rain = (s47 && v >= A('बारिश') ? 0.8 : 0) + (s50 ? 1.3 * fr(D('तूफ़ान') - 0.2, 0.4) : 0) + (s51 ? 0.9 : 0);
  const flood = s47 ? fr(A('उफ़ान') - 0.2, 0.8) : 1;
  const k21 = clamp01((v - D('नदी') + 0.2) / 0.9);

  // Porus's elephants: along the bank (S48 on), sliding to face each feint (S49), staying put once he stops answering
  const feintT = [C('Porus') + 0.0, C('हाथी') + 0.1, C('कई') + 0.1, C('यही') + 0.1, C('शोर', 2) + 0.1];
  const feintAt = (i: number) => feintT[Math.min(i, feintT.length - 1)];
  let shift = 0;
  if (s49 || s50) {
    for (let i = 0; i < 4; i++) {
      const k = easeOut(clamp01((v - feintAt(i)) / 0.7)), back2 = easeOut(clamp01((v - feintAt(i) - 1.0) / 0.6));
      shift += (FEINT[i][1] - 32.8) * k * (1 - back2);
    }
  }
  const eleO = s47 ? (v >= A('उस') - 0.1 ? fr(A('उस') - 0.1, 0.3) : 0) : s48 ? 1 : (s49 || s50 || s53) ? 1 : 0;
  const eleFew = s53 && v >= G('छोड़ता') - 0.1;

  const lines: LineSpec[] = [
    ...indiaLine(0.6, 2.5),
    { ring: curve(JHELUM_HYD), f: fr(A('Jhelum') - 0.2, 1.0), col: '#7fd0ff', w: 6 + 10 * flood, o: 0.95 * (s47 || v >= A('Jhelum') ? 1 : 0) },
    ...(s50 && v >= D('सिकंदर') - 0.1 && v < morphAt ? [{ ring: UPSTREAM, f: easeOut(fr(D('सिकंदर') - 0.1, 1.4)), col: COL.gold, w: 7, o: 1, dash: '14 10' }] : []),
    ...(s50 && v >= D('नदी') - 0.3 ? morphLines('V21', k21) : []),
    ...(s51 && v >= E('द्वीप') - 0.2 ? [{ ring: curve([[73.786, 33.09], [73.789, 33.075], [73.791, 33.06], [73.79, 33.045]], 6), f: easeOut(fr(E('द्वीप') - 0.2, 0.6)), col: '#7fd0ff', w: 8, o: 1 }] : []),
    ...(s52 && v >= F('बेटे') - 0.1 ? [{ ring: SON, f: easeOut(fr(F('बेटे') - 0.1, 1.6)), col: COL.porus, w: 7, o: 1 - fr(F('इस') - 0.2, 0.4), dash: '14 10', head: true }] : []),
    ...(s48 && v >= B('तो') - 0.1 ? [{ ring: curve([CAMP_A, [73.6, 32.805]], 6), f: easeOut(fr(B('तो') - 0.1, 0.5)), col: COL.gold, w: 9, o: 1 - fr(696.6, 0.2), head: true }] : []),
    ...(s53 && v >= G('पीछे') - 0.1 ? [
      { ring: curve([[73.58, 32.81], [73.615, 32.8]], 6), f: easeOut(fr(G('पीछे') - 0.1, 0.5)), col: COL.gold, w: 8, o: 1, head: true },
      { ring: curve([[73.775, 33.03], [73.745, 32.96], [73.72, 32.9]], 6), f: easeOut(fr(G('सामने', 2) - 0.1, 0.6)), col: COL.gold, w: 8, o: 1, head: true },
      ...(v >= G('बाकी') - 0.1 ? [{ ring: curve([[73.66, 32.81], [73.69, 32.835], [73.715, 32.855]], 6), f: easeOut(fr(G('बाकी') - 0.1, 0.8)), col: COL.porus, w: 9, o: 1, head: true, glow: true }] : []),
    ] : []),
  ];

  const pA = P(CAMP_A), pP = P(CAMP_P);

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} lines={lines} id="c11" dim={s48 && v < B('नदी') - 0.2 ? 0.5 * fr(B('Arrian'), 0.4) * (1 - fr(B('नदी') - 0.5, 0.3)) : 0}>
        {night > 0 && <AbsoluteFill style={{ background: '#16264d', mixBlendMode: 'multiply', opacity: 0.55 * night }} />}
        {dawn > 0 && <AbsoluteFill style={{ background: '#ff9a4a', mixBlendMode: 'soft-light', opacity: 0.18 * dawn }} />}
        <RegionLabel c={c} lon={73.5} lat={32.97} o={s47 && v < A('बारिश') ? fr(A('Jhelum'), 0.3) : 0} hi="Jhelum" en="THE GREEKS: HYDASPES" size={56} col="#BFE6FF" />
        {/* the two camps */}
        {(s47 || s48 || s49 || s50 || s53) && (() => {
          const o = (s47 ? fr(A('इस', 2) - 0.1, 0.3) : 1) * (s50 ? 1 - fr(D('सिकंदर') + 0.5, 0.4) * 0.4 : 1);
          return o > 0 ? <Phalanx x={pA.x} y={pA.y} s={c.mpp > 50 ? 0.8 : 1.1} o={o} dir={1} /> : null;
        })()}
        {(s47 || s48 || s49 || s50 || s53) && BANK_P.map(([lo, la], i) => {
          if (eleFew && i % 2 === 1 && v >= G('बाकी') - 0.2) return null;
          const q = P([lo, la + (s49 || s50 ? shift * 0.85 : 0)]);
          const o = eleO;
          return <ColorTok key={i} src={ELE.src} asp={ELE.asp} x={q.x} y={q.y} h={c.mpp > 50 ? 30 : 42} col={COL.porus} o={o} pop={s47 ? back(clamp01((v - A('उस') - i * 0.07) / 0.35)) : 1} flip />;
        })}
        <PlacePin c={c} lon={CAMP_A[0] - 0.012} lat={CAMP_A[1] + 0.012} o={(s47 && v >= A('इस', 2) - 0.1 ? fr(A('इस', 2), 0.2) : 0) + (s50 && v >= D('Craterus') - 0.1 && v < D('सिकंदर') ? 1 : 0)} hi={s50 ? 'Craterus' : 'सिकंदर'} en={s50 ? 'THE MAIN CAMP' : 'WEST BANK'} size={40} side="l" col={COL.gold} />
        <PlacePin c={c} lon={CAMP_P[0] + 0.015} lat={CAMP_P[1] - 0.005} o={s47 && v >= A('उस') - 0.1 ? fr(A('उस'), 0.2) : 0} hi="Porus" en="EAST BANK" size={40} side="r" col={COL.porus} />
        {/* the scent and sound of the elephants rolling over the river */}
        {s48 && v >= B('घोड़े') - 0.1 && v < B('तो') + 0.6 && [0, 1, 2].map((i) => {
          const k = ((v - B('घोड़े')) * 0.9 + i / 3) % 1, q = P([73.64, 32.8]);
          return <div key={i} style={{ position: 'absolute', left: q.x - 60 - 360 * k, top: q.y - 60 - 200 * k, width: 120 + 720 * k, height: 120 + 400 * k, borderRadius: '50%', border: '4px solid rgba(255,170,120,0.8)', opacity: (1 - k) * 0.8 * (1 - fr(B('तो') + 0.3, 0.3)), clipPath: 'inset(0 50% 0 0)' }} />;
        })}
        {s48 && v >= B('नहीं') - 0.05 && (() => {
          const q = P([73.6, 32.805]), k = back(fr(B('नहीं'), 0.25));
          return <div style={{ position: 'absolute', left: q.x - 40, top: q.y - 40, width: 80, height: 80, transform: `scale(${k})`, opacity: 1 - fr(696.6, 0.2) }}>
            {[45, -45].map((r) => <div key={r} style={{ position: 'absolute', left: 0, top: 34, width: 80, height: 12, borderRadius: 6, background: COL.red, transform: `rotate(${r}deg)`, boxShadow: '0 3px 10px rgba(0,0,0,0.7)' }} />)}
          </div>;
        })()}
        {/* the feints: horsemen on the west bank, noise rings */}
        {(s49 || (s50 && v < D('तूफ़ान'))) && v >= C('Porus') - 0.1 && FEINT.map((f, i) => {
          const t0 = feintAt(i) - 0.2, k = fr(t0, 0.25) * (1 - fr(t0 + 1.4, 0.3));
          if (k <= 0) return null;
          const q = P(f), rk = ((v - t0) * 1.6) % 1;
          return (
            <React.Fragment key={i}>
              <div style={{ position: 'absolute', left: q.x - 30 - 50 * rk, top: q.y - 30 - 50 * rk, width: 60 + 100 * rk, height: 60 + 100 * rk, borderRadius: '50%', border: `3px solid ${COL.gold}`, opacity: k * (1 - rk) }} />
              <ColorTok src={CUT('16')} asp={ASPX('16')} x={q.x} y={q.y} h={46} col={COL.gold} pop={k} />
            </React.Fragment>
          );
        })}
        {/* the decoy: Craterus's camp fires */}
        {s50 && v >= D('पूरी') - 0.2 && v < morphAt - 0.5 && Array.from({ length: 22 }, (_, i) => {
          const q = P([CAMP_A[0] - 0.03 + (i % 6) * 0.01, CAMP_A[1] - 0.02 + Math.floor(i / 6) * 0.012]), fl = 0.7 + 0.3 * Math.sin(v * 11 + i * 1.7);
          return <div key={i} style={{ position: 'absolute', left: q.x - 7, top: q.y - 7, width: 14, height: 14, borderRadius: 7, background: '#ffb347', boxShadow: '0 0 14px 4px rgba(255,150,40,0.8)', opacity: fr(D('पूरी') - 0.2 + i * 0.02, 0.2) * fl * (1 - fr(morphAt - 0.9, 0.3)) }} />;
        })}
        {s50 && v >= D('द्वीप') - 0.2 && v < morphAt + 0.4 && (() => {
          const q = P(ISLAND);
          return <div style={{ position: 'absolute', left: q.x - 70, top: q.y - 30, width: 140, height: 60, borderRadius: '50%', border: '3px dashed #fff', background: 'rgba(80,140,70,0.35)', opacity: fr(D('द्वीप') - 0.2, 0.3) }} />;
        })()}
        <RegionLabel c={c} lon={ISLAND[0] - 0.02} lat={ISLAND[1] + 0.012} o={s50 && v >= D('जंगल') - 0.1 && v < morphAt - 0.85 ? fr(D('जंगल'), 0.3) : 0} hi="जंगल वाला द्वीप" en="A WOODED ISLAND" size={34} />
        {/* the second channel */}
        <RegionLabel c={c} lon={73.781} lat={33.071} o={s51 && v >= E('दूसरा') - 0.1 ? fr(E('दूसरा'), 0.3) * (1 - fr(E('सैनिक') - 0.3, 0.3)) : 0} hi={v >= E('द्वीप') ? 'एक और द्वीप!' : 'दूसरा किनारा?'} en={v >= E('द्वीप') ? 'ANOTHER ISLAND' : 'THE FAR BANK?'} size={60} col={v >= E('द्वीप') ? '#ff8a80' : '#fff'} />
        {/* the son's chariots, and the mud */}
        {s52 && v >= F('बेटे') && v < F('इस') && [0, 1, 2, 3].map((i) => {
          const f = Math.min(0.97, easeOut(fr(F('बेटे') - 0.1 + i * 0.15, 1.6)) * 0.95);
          const s = 1 - 0.5 * fr(F('धँस') + i * 0.1, 0.8);
          const proj = projM(c, ...alongR(SON, f));
          return <ColorTok key={i} src={CUT('44')} asp={ASPX('44')} x={proj.x - i * 26} y={proj.y + i * 16} h={40 * s} col={COL.porus} o={1 - fr(F('धँस') + 0.8, 0.4)} flip />;
        })}
        {s52 && v >= F('कीचड़') - 0.2 && v < F('इस') && (() => {
          const q = P([73.765, 33.0]);
          return <div style={{ position: 'absolute', left: q.x - 220, top: q.y - 110, width: 440, height: 220, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(92,62,30,0.85), rgba(92,62,30,0))', mixBlendMode: 'multiply', opacity: fr(F('कीचड़') - 0.2, 0.5) }} />;
        })()}
      </Board2>

      {rain > 0 && <AbsoluteFill style={{ opacity: Math.min(1, rain) }}><Atmos kind="rain" t={v} amt={Math.max(0.6, rain)} /></AbsoluteFill>}

      <Scrubber v={326} o={s47 ? fr(A('तीन'), 0.25) * (1 - fr(A('गर्मियाँ') + 0.4, 0.3)) : 0} from={345} to={320} />

      {/* ===== S47 ===== */}
      {s47 && v < A('Jhelum') && <Tape t={v} at={A('map')} out={A('Jhelum') - 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="ये map ध्यान से देखिए" en="WATCH THE MAP" size={60} />}
      {s47 && v >= A('Himalaya') - 0.05 && v < clip19.t0 && <Tape t={v} at={A('Himalaya')} out={clip19.t0 - 0.05} x={W / 2} y={H * 0.15} anchor="c" hi="Himalaya की बर्फ़ पिघल रही है" en="SNOWMELT AND THE MONSOON" size={58} />}
      <Clip T0={-1.5} t={v} t0={clip19.t0} t1={clip19.t1} src="alexander/veo/V19.mp4" from={0.4} enter="dive" exit="dive" />
      <AiTag o={on(clip19) ? 1 : 0} />
      {on(clip19) && <Slam t={v} at={A('उफ़ान')} out={clip19.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['नदी ', ['उफ़ान', 'steel'], ' पर']} size={110} /></Slam>}
      {s47 && v >= A('इस', 2) && <KWords t={v} words={[['इस तरफ़', A('इस', 2)], ['सिकंदर', A('सिकंदर')], ['·', A('उस')], ['उस तरफ़', A('उस')], ['Porus', A('Porus')]]} y={H * 0.12} size={86} hl={[1, 4]} hlCol={COL.gold} out={677.4} />}

      {/* ===== S48: Porus's army, Porus's plan ===== */}
      {s48 && v < B('नदी') && <MiniCard x={W * 0.18} y={H * 0.2} t={v} at={B('Arrian')} out={B('नदी') - 0.2} hi="Arrian के मुताबिक़" en="ARRIAN · ANABASIS V" rot={-4} />}
      {s48 && v < B('नदी') && (() => {
        const rows: [string, string, string, number][] = [['45', '30,000', 'पैदल', B('तीस')], ['46', '4,000', 'घुड़सवार', B('चार')], ['44', '300', 'रथ', B('तीन')], ['51', '200', 'हाथी', B('दो')]];
        return (
          <div style={{ position: 'absolute', left: W * 0.45, top: H * 0.12, width: W * 0.5, opacity: 1 - fr(B('नदी') - 0.3, 0.25) }}>
            {rows.map(([code, n, hi, at]) => {
              const k = fr(at - 0.1, 0.3);
              return (
                <div key={code} style={{ display: 'flex', alignItems: 'center', height: 200, opacity: k, transform: `translateX(${(1 - easeOut(k)) * 60}px)` }}>
                  <div style={{ width: 300, height: 190, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                    <Img src={staticFile(CUT(code))} style={{ maxWidth: 300, maxHeight: 190, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.8))' }} />
                  </div>
                  <div style={{ marginLeft: 30, fontFamily: NUM, fontSize: 110, color: '#ffd27a', textShadow: '0 5px 20px #000', lineHeight: 1 }}>{n}</div>
                  <div style={{ marginLeft: 22, fontFamily: HI, fontWeight: 800, fontSize: 58, color: '#fff', textShadow: '0 3px 12px #000' }}>{hi}</div>
                </div>
              );
            })}
          </div>
        );
      })()}
      <AiTag o={s48 && v >= B('तीस') - 0.1 && v < B('नदी') - 0.2 ? 1 : 0} text="ILLUSTRATION" />
      {s48 && v >= B('plan') - 0.05 && v < B('नदी') - 0.1 && <Slam t={v} at={B('plan')} out={B('नदी') - 0.15} x={W / 2} y={H * 0.86} rot={-2}><Heavy parts={['Porus का plan: simple, पर ', ['ज़बरदस्त', 'gold']]} size={76} /></Slam>}
      {s48 && v >= B('नदी') - 0.05 && v < B('घोड़े') - 0.1 && <Slam t={v} at={B('नदी')} out={B('घोड़े') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['किनारे पर ', ['हाथी', 'gold']]} size={100} /></Slam>}
      {s48 && v >= B('घोड़े') - 0.05 && v < B('तो') - 0.1 && <Tape t={v} at={B('घोड़े')} out={B('तो') - 0.15} x={W / 2} y={H * 0.15} anchor="c" hi="घोड़े हाथी की गंध और आवाज़ से डरते हैं" en="HORSES PANIC AT THE SMELL AND SOUND OF ELEPHANTS" size={56} />}
      {s48 && v >= B('नहीं') - 0.05 && <Slam t={v} at={B('नहीं')} out={696.8} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['घुड़सवार नदी पार ', ['नहीं', 'red'], ' कर पाएँगे']} size={84} /></Slam>}

      {/* ===== S49: the nights of noise ===== */}
      {s49 && v < clip20.t0 && <Slam t={v} at={C('चाल')} out={clip20.t0 - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['सिकंदर की ', ['चाल', 'gold']]} size={110} /></Slam>}
      <Clip T0={-1.5} t={v} t0={clip20.t0} t1={clip20.t1} src="alexander/veo/V20.mp4" from={0.3} enter="dive" exit="dive" />
      <AiTag o={on(clip20) ? 1 : 0} />
      {on(clip20) && <Slam t={v} at={C('शोर')} out={clip20.t1} x={W / 2} y={H * 0.8} rot={-2}><Heavy parts={['रात-रात भर ', ['शोर', 'gold']]} size={104} /></Slam>}
      {s49 && v >= C('कई') - 0.05 && v < C('फिर') && <Tape t={v} at={C('कई')} out={C('फिर') - 0.1} x={W / 2} y={H * 0.15} anchor="c" hi="कई रातों तक, यही" en="NIGHT AFTER NIGHT" size={60} />}
      {s49 && v >= C('ध्यान') - 0.05 && <Slam t={v} at={C('ध्यान')} out={712.5} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['Porus ने ', ['ध्यान देना छोड़ा', 'steel']]} size={92} /></Slam>}

      {/* ===== S50: the storm night, the crossing ===== */}
      {s50 && v < D('मुख्य') && <KWords t={v} words={[['तूफ़ान,', D('तूफ़ान')], ['बिजली,', D('बिजली')], ['मूसलाधार', D('मूसलाधार')], ['बारिश', D('बारिश')]]} y={H * 0.4} size={120} hl={[1]} hlCol="#bfe0ff" out={D('मुख्य') - 0.1} />}
      {s50 && v < D('तूफ़ान') && <Slam t={v} at={D('वो')} out={D('तूफ़ान') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['और फिर ', ['वो रात', 'steel']]} size={110} /></Slam>}
      <Flash t={v} at={D('बिजली')} peak={0.85} />
      <Flash t={v} at={D('बारिश') + 0.4} peak={0.5} />
      {s50 && <MapCard src={CUT('47')} asp={ASPX('47')} t={v} t0={D('Craterus') - 0.1} t1={D('सिकंदर') - 0.2} x={pA.x - 330} bottom={pA.y + 300} h={520} hi="Craterus" en="LEFT IN THE MAIN CAMP" bar={COL.gold} />}
      {s50 && v >= D('पूरी') - 0.05 && v < D('सिकंदर') - 0.1 && <Tape t={v} at={D('पूरी')} out={D('सिकंदर') - 0.15} x={W * 0.62} y={H * 0.15} anchor="c" hi="दिखावा: पूरी सेना यहीं है" en="A DECOY" size={58} />}
      {s50 && v >= D('सत्ताईस') - 0.05 && v < morphAt - 0.85 && <Tape t={v} at={D('सत्ताईस')} out={morphAt - 0.9} x={W / 2} y={H * 0.15} anchor="c" hi="~27 km ऊपर" en="UPSTREAM, IN THE STORM" size={64} />}
      {v >= morphAt - 0.25 && v < morphAt + 0.4 && <AbsoluteFill style={{ opacity: fr(morphAt - 0.25, 0.2) }}><MorphStill id="V21" /></AbsoluteFill>}
      {V21M_READY && v >= morphAt && v < clip21.t0 + 0.1 && (
        <Sequence from={Math.round((morphAt + 1.5) * 30)} layout="none">
          <AbsoluteFill><OffthreadVideo src={staticFile('alexander/veo/V21-M.mp4')} muted playbackRate={7.9} style={{ width: W, height: H }} /></AbsoluteFill>
        </Sequence>
      )}
      <Clip T0={-1.5} t={v} t0={clip21.t0} t1={clip21.t1} src="alexander/veo/V21.mp4" enter={V21M_READY ? 'cut' : 'dive'} exit="dive" />
      <AiTag o={on(clip21) ? 1 : 0} />
      {on(clip21) && v >= D('पाँच') - 0.05 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.62, display: 'flex', justifyContent: 'center', gap: 70 }}>
          {([['~5,000', 'घुड़सवार', D('पाँच')], ['~6,000', 'पैदल', D('छह')]] as [string, string, number][]).map(([n, hi, at]) => (
            <div key={hi} style={{ textAlign: 'center', opacity: fr(at - 0.05, 0.12), transform: `scale(${back(fr(at, 0.3))})` }}>
              <div style={{ fontFamily: NUM, fontSize: 130, lineHeight: 1, color: COL.gold, textShadow: '0 5px 24px #000' }}>{n}</div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff', textShadow: '0 3px 12px #000' }}>{hi}</div>
            </div>
          ))}
        </div>
      )}

      {/* ===== S51: another island, chest-deep ===== */}
      {s51 && v >= E('दिक्कत') - 0.05 && v < E('दूसरा') && <Slam t={v} at={E('दिक्कत')} out={E('दूसरा') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['पर एक ', ['दिक्कत', 'red']]} size={110} /></Slam>}
      <Clip T0={-1.5} t={v} t0={clip22.t0} t1={clip22.t1} src="alexander/veo/V22.mp4" from={0.3} enter="dive" exit="dive" />
      <AiTag o={on(clip22) ? 1 : 0} />
      {on(clip22) && <Slam t={v} at={E('छाती')} out={clip22.t1} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={[['छाती तक', 'steel'], ' पानी']} size={110} /></Slam>}

      {/* ===== S52: morning, Porus's son, the mud ===== */}
      {s52 && v < F('बेटे') && <Slam t={v} at={F('सुबह')} out={F('बेटे') - 0.1} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={[['सुबह', 'gold'], ' · Porus को ख़बर']} size={96} /></Slam>}
      {s52 && (() => {
        return <MapCard src={CUT('48')} asp={ASPX('48')} t={v} t0={F('बेटे') - 0.1} t1={F('कीचड़') - 0.3} x={W * 0.78} bottom={H * 0.9} h={460} hi="Porus का बेटा" en="PORUS'S SON" bar={COL.porus} />;
      })()}
      {s52 && v >= F('दो') - 0.05 && v < F('कीचड़') - 0.2 && <Tape t={v} at={F('दो')} out={F('कीचड़') - 0.25} x={W / 2} y={H * 0.15} anchor="c" hi="2,000 घुड़सवार · 120 रथ" en="SENT NORTH TO MEET HIM" size={62} />}
      <Clip T0={-1.5} t={v} t0={clip23.t0} t1={clip23.t1} src="alexander/veo/V23.mp4" from={0.3} enter="dive" exit="dive" />
      <AiTag o={on(clip23) ? 1 : 0} />
      {on(clip23) && <Slam t={v} at={F('धँस')} out={clip23.t1} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['रथ ', ['कीचड़', 'steel'], ' में धँसे']} size={104} /></Slam>}
      {s52 && v >= F('इस') - 0.1 && (() => {
        const x = fr(F('मारा'), 0.25), h = 460, bottom = H * 0.9, cx = W * 0.72;
        return (<>
          <MapCard src={CUT('48')} asp={ASPX('48')} t={v} t0={F('इस')} t1={759.6} x={cx} bottom={bottom} h={h} hi="Porus का बेटा" en="KILLED IN THE FIGHT" bar={COL.porus} imgFilter={`contrast(1.06) saturate(${0.92 - 0.8 * x})`} />
          {x > 0 && [45, -45].map((r, i) => (
            <div key={r} style={{ position: 'absolute', left: cx - 200, top: bottom - h * 0.9, width: 400 * easeOut(clamp01(x * 2 - i)), height: 22, borderRadius: 11, background: COL.red, transform: `rotate(${r}deg)`, transformOrigin: r > 0 ? '0 50%' : '100% 50%', marginLeft: r > 0 ? 0 : 400 * (1 - easeOut(clamp01(x * 2 - i))), boxShadow: '0 4px 14px rgba(0,0,0,0.6)', opacity: 1 - fr(759.5, 0.25) }} />
          ))}
        </>);
      })()}

      {/* ===== S53: the hardest choice ===== */}
      {s53 && v < G('पीछे') && <Slam t={v} at={G('मुश्किल')} out={G('पीछे') - 0.05} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['सबसे ', ['मुश्किल', 'red'], ' फ़ैसला']} size={104} /></Slam>}
      {s53 && v >= G('पीछे') - 0.05 && v < G('Porus', 2) && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.1, display: 'flex', justifyContent: 'center', gap: 40 }}>
          {([['पीछे: Craterus', G('Craterus')], ['सामने: सिकंदर', G('सिकंदर')]] as [string, number][]).map(([t, at]) => (
            <div key={t} style={{ padding: '10px 26px 4px', borderRadius: 14, background: 'rgba(12,14,18,0.86)', border: `2px solid ${COL.gold}`, fontFamily: HI, fontWeight: 800, fontSize: 56, color: '#fff', opacity: fr(at - 0.1, 0.15), transform: `scale(${back(fr(at - 0.1, 0.3))})` }}>{t}</div>
          ))}
        </div>
      )}
      {s53 && v >= G('बाकी') - 0.05 && <Slam t={v} at={G('बाकी')} out={770.75} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['Porus ', ['सिकंदर की तरफ़', 'gold'], ' बढ़ा']} size={92} /></Slam>}
      {s53 && v >= G('छोड़ता') - 0.05 && v < G('बाकी') && (() => {
        const q = P([73.64, 32.79]);
        return <div style={{ position: 'absolute', left: q.x + 40, top: q.y + 40, fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 10px #000', opacity: fr(G('छोड़ता') - 0.05, 0.2), whiteSpace: 'nowrap' }}>कुछ हाथी पीछे <span style={{ fontFamily: EN, fontSize: 18, letterSpacing: 3 }}>FACING CRATERUS</span></div>;
      })()}

      <Kick t={v} hits={[A('Jhelum'), A('छब्बीस'), A('उफ़ान'), A('सिकंदर'), A('Porus'), B('तीस'), B('चार'), B('तीन'), B('दो'), B('ज़बरदस्त'), B('नहीं'), C('चाल'), C('शोर'), D('बिजली'), D('Craterus'), D('सत्ताईस'), E('दिक्कत'), E('छाती'), F('बेटे'), F('धँस'), F('मारा'), G('मुश्किल'), G('बाकी')]} amt={0.3} />
    </AbsoluteFill>
  );
};
