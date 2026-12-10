import React from 'react';
import { AbsoluteFill } from 'remotion';
import { GEO, H, W, projLL } from '../geo';
import { AiTag, COL, HEAVY, NUM, back, clamp01, easeOut } from '../Kit';
import { Clip, LineSpec, MapCard, Shot } from '../Doc';
import { CamKey, camAt, live } from '../Nitish';
import { Heavy, Kick, Slam, Tape } from '../FX';
import { ASPX, Board2, CUT, PlacePin, RegionLabel, SCN, indiaLine, wipeFill } from '../Shared';
import { wt } from './T';

/** Scenes 40–42 (VO 542.93 → 581.05): the half-time count (question one nearly answered: Philip's army, a king who
 * runs, luck), and now India ahead, where the real trouble starts; three years in Bactria and Sogdiana (today's
 * Afghanistan, Uzbekistan, Tajikistan): ambush and vanish (V16); Samarkand: at a feast, drunk, Alexander kills Cleitus
 * with a spear (V17), the friend who saved his life at the Granicus. */
const A = (w: string, n = 1) => wt(40, w, n);
const B = (w: string, n = 1) => wt(41, w, n);
const C = (w: string, n = 1) => wt(42, w, n);

const SAMARKAND: [number, number] = [66.96, 39.65];
/** where the hill tribes struck (dots that flash and vanish) */
const AMBUSH: [number, number][] = [[68.6, 38.6], [70.2, 39.1], [67.4, 37.9], [69.6, 37.6], [71.2, 38.4], [66.6, 38.9]];

export const C09: React.FC<{ v: number }> = ({ v }) => {
  const KEYS: CamKey[] = [
    [542.93, 49.0, 32.0, 3150, 18],
    [A('Philip') - 0.3, 48.2, 32.3, 3000, 18, 'lin'],
    [A('पर') - 0.1, 48.0, 32.4, 2950, 18, 'lin'],
    [A('भारत') - 0.4, 76.5, 26.0, 3700, 18, 'whip'],                // east: India
    [A('असली'), 76.3, 26.3, 3500, 18, 'lin'],
    [B('तीन') + 0.4, 67.6, 38.3, 1500, 26, 'whip'],                 // north: Bactria, Sogdiana
    [B('यानी'), 67.8, 38.2, 1450, 26, 'lin'],
    [B('Afghanistan'), 68.0, 37.2, 2400, 22, 'io'],                 // today's countries
    [B('यहाँ'), 68.2, 37.6, 2300, 22, 'lin'],
    [B('क़बीले') + 0.3, 69.0, 38.4, 900, 30, 'io'],
    [C('Samarkand') + 0.2, SAMARKAND[0], 39.5, 300, 36, 'io'],       // (under V16) Samarkand
    [581.05, SAMARKAND[0], 39.5, 270, 36, 'lin'],
  ];
  const c = live(camAt(KEYS, v), v, [A('भारत') - 0.4, B('तीन') + 0.4], 1);
  const s40 = v < 557.59, s41 = v >= 557.59 && v < 570.85, s42 = v >= 570.85;
  const fr = (a: number, d = 0.3) => clamp01((v - a) / d);
  const on = (s: { t0: number; t1: number }) => v >= s.t0 + 0.2 && v < s.t1;

  const clip16 = { t0: B('आमने-सामने') - 0.1, t1: C('Samarkand') - 0.15 };
  const clip17 = { t0: C('दावत') - 0.1, t1: C('Cleitus') - 0.1 };
  const flash = { t0: C('Granicus') - 0.15, t1: 580.95 };
  const pS = projLL(c, ...SAMARKAND);
  const nowO = (k: string, at: number) => (s41 && v >= at - 0.1 ? fr(at - 0.1, 0.6) * (1 - fr(B('क़बीले'), 0.4)) : 0) * (k ? 1 : 0);

  const fills = [
    { ...wipeFill(GEO.india, '#ff9933', v, A('भारत') - 0.1, 78, 23, 0.9, 0.38, 3.2e6), o: s40 && v >= A('भारत') - 0.1 ? 0.38 : 0 },
  ];
  const lines: LineSpec[] = [
    ...indiaLine(s40 && v >= A('भारत') - 0.2 ? 0.95 : 0.6, s40 && v >= A('भारत') - 0.2 ? 4 : 2.5),
    ...(['afghanistan', 'uzbekistan', 'tajikistan'] as const).flatMap((k, i) => {
      const at = [B('Afghanistan'), B('Uzbekistan'), B('Tajikistan')][i], o = nowO(k, at);
      return o <= 0 ? [] : GEO.now[k].filter((r) => r.length > 25).map((r) => ({ ring: [...r, r[0]], f: fr(at - 0.1, 0.7), col: '#ffffff', w: 3, o: 0.9 * o, dash: '12 9' }));
    }),
  ];

  return (
    <AbsoluteFill>
      <Board2 c={c} keys={KEYS} v={v} fills={fills} lines={lines} id="c09" dim={s40 && v < A('पर') - 0.1 ? 0.5 * fr(542.93, 0.4) * (1 - fr(A('पर') - 0.3, 0.3)) : 0}>
        <RegionLabel c={c} lon={79.0} lat={22.5} o={s40 && v >= A('भारत') ? fr(A('भारत'), 0.3) : 0} hi="भारत" en="INDIA" size={88} col="#FFD9A0" />
        <RegionLabel c={c} lon={67.0} lat={36.9} o={s41 && v < B('Afghanistan') - 0.2 ? fr(B('Bactria'), 0.25) * (1 - fr(B('Afghanistan') - 0.4, 0.3)) : 0} hi="Bactria" en="BAKHTRISH" size={52} />
        <RegionLabel c={c} lon={67.6} lat={39.7} o={s41 && v < B('Afghanistan') - 0.2 ? fr(B('Sogdiana'), 0.25) * (1 - fr(B('Afghanistan') - 0.4, 0.3)) : 0} hi="Sogdiana" en="SUGUDA" size={52} />
        <RegionLabel c={c} lon={66.0} lat={34.0} o={nowO('a', B('Afghanistan'))} hi="Afghanistan" en="TODAY" size={44} />
        <RegionLabel c={c} lon={64.0} lat={41.4} o={nowO('u', B('Uzbekistan'))} hi="Uzbekistan" en="TODAY" size={44} />
        <RegionLabel c={c} lon={71.2} lat={38.8} o={nowO('t', B('Tajikistan'))} hi="Tajikistan" en="TODAY" size={44} />
        {/* the ambushes: red strikes that flash on in the hills and vanish */}
        {s41 && v >= B('क़बीले') - 0.1 && v < clip16.t0 + 0.4 && AMBUSH.map(([lo, la], i) => {
          const at = B('क़बीले') + i * 0.14, q = projLL(c, lo, la), k = fr(at, 0.15), gone = fr(at + 0.55, 0.3);
          if (k <= 0) return null;
          return (
            <div key={i} style={{ position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%, -50%) scale(${back(k) * (1 - 0.6 * gone)})`, opacity: 1 - gone }}>
              <div style={{ width: 64, height: 64, borderRadius: 32, background: 'radial-gradient(closest-side, rgba(255,70,60,0.95), rgba(255,70,60,0.0))', boxShadow: '0 0 24px rgba(255,60,50,0.9)' }} />
              <div style={{ position: 'absolute', left: 14, top: 29, width: 36, height: 6, background: '#fff', transform: 'rotate(45deg)' }} />
              <div style={{ position: 'absolute', left: 14, top: 29, width: 36, height: 6, background: '#fff', transform: 'rotate(-45deg)' }} />
            </div>
          );
        })}
        <PlacePin c={c} lon={SAMARKAND[0]} lat={SAMARKAND[1]} o={s42 && v < flash.t0 ? fr(C('Samarkand'), 0.2) : 0} hi="Samarkand" en="MARAKANDA · 328 BC" size={44} side="l" col={COL.gold} />
      </Board2>

      {/* ===== S40: the count so far, and India ahead ===== */}
      {s40 && v < A('पर') && (() => {
        const tick = fr(A('जवाब'), 0.3);
        const slots: [string, string, number][] = [['#1', 'Philip की सेना', A('Philip')], ['#2', 'भागने वाला शहंशाह', A('भागने')], ['#3', 'क़िस्मत', A('क़िस्मत')]];
        return (
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - fr(A('पर') - 0.25, 0.2) }}>
            <div style={{ position: 'absolute', left: W / 2, top: H * 0.17, transform: `translate(-50%, -50%) scale(${back(fr(A('हिसाब') - 0.1, 0.3))})`, opacity: fr(A('हिसाब') - 0.1, 0.15), display: 'flex', alignItems: 'center', gap: 22, padding: '14px 34px 10px', borderRadius: 18, background: 'rgba(12,14,18,0.88)', border: `2px solid ${COL.gold}` }}>
              <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 58, color: '#fff', whiteSpace: 'nowrap' }}>सवाल #1: <span style={{ color: COL.gold }}>सिकंदर जीता कैसे?</span></div>
              <div style={{ width: 62, height: 62, borderRadius: 31, background: '#2fbf71', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${back(tick)})`, opacity: tick, fontFamily: NUM, fontSize: 44, color: '#fff' }}>✓</div>
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: H * 0.36, display: 'flex', justifyContent: 'center', gap: 46 }}>
              {slots.map(([n, hi, at]) => (
                <div key={n} style={{ width: 420, height: 300, borderRadius: 26, background: 'rgba(12,14,18,0.88)', border: `3px solid ${COL.gold}`, textAlign: 'center', paddingTop: 30, opacity: fr(at - 0.1, 0.15), transform: `scale(${back(fr(at - 0.1, 0.35))})` }}>
                  <div style={{ fontFamily: NUM, fontSize: 120, lineHeight: 1, color: COL.gold }}>{n}</div>
                  <div style={{ fontFamily: HEAVY, fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 12, padding: '0 16px' }}>{hi}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
      {s40 && v >= A('सामने') - 0.05 && v < A('असली') - 0.1 && <Slam t={v} at={A('सामने')} out={A('असली') - 0.15} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['अब सामने: ', ['भारत', 'saffron']]} size={104} /></Slam>}
      {s40 && v >= A('असली') - 0.05 && <Slam t={v} at={A('असली')} out={557.5} x={W / 2} y={H * 0.15} rot={-2}><Heavy parts={['असली ', ['दिक्कतें', 'red'], ' यहाँ से']} size={96} /></Slam>}

      {/* ===== S41: three years of ambush ===== */}
      {s41 && v >= B('तीन') - 0.05 && v < B('Afghanistan') - 0.2 && <Tape t={v} at={B('तीन')} out={B('Afghanistan') - 0.3} x={W / 2} y={H * 0.14} anchor="c" hi="3 साल · 329–327 ई.पू." en="BACTRIA AND SOGDIANA" size={60} />}
      <Clip T0={-1.5} t={v} t0={clip16.t0} t1={clip16.t1} src="alexander/veo/V16.mp4" from={0.5} enter="dive" exit="dive" />
      <AiTag o={on(clip16) ? 1 : 0} />
      {on(clip16) && <Slam t={v} at={B('घात')} out={B('ग़ायब') - 0.1} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['आमने-सामने नहीं · ', ['घात', 'red']]} size={92} /></Slam>}
      {on(clip16) && v >= B('ग़ायब') - 0.05 && <Slam t={v} at={B('ग़ायब')} out={clip16.t1} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['फिर पहाड़ों में ', ['ग़ायब', 'steel']]} size={92} /></Slam>}

      {/* ===== S42: Samarkand, the feast, Cleitus ===== */}
      <Clip T0={-1.5} t={v} t0={clip17.t0} t1={clip17.t1} src="alexander/veo/V17.mp4" from={0.3} enter="dive" exit="dive" ax={pS.x} ay={pS.y} />
      <AiTag o={on(clip17) ? 1 : 0} />
      {on(clip17) && <Slam t={v} at={C('दावत')} out={C('नशे') - 0.1} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['एक दावत · एक ', ['झगड़ा', 'red']]} size={88} /></Slam>}
      {on(clip17) && v >= C('नशे') - 0.05 && <Slam t={v} at={C('नशे')} out={clip17.t1} x={W / 2} y={H * 0.16} rot={-2}><Heavy parts={['नशे में · ', ['भाला', 'red']]} size={96} /></Slam>}
      {s42 && v < flash.t0 + 0.3 && (() => {
        const cardX = pS.x + 360, bottom = pS.y + 320, h = 600, x = fr(C('मार'), 0.25);
        return (<>
          <MapCard src={CUT('25')} asp={ASPX('25')} t={v} t0={C('Cleitus') - 0.05} t1={flash.t0 - 0.1} x={cardX} bottom={bottom} h={h} hi="Cleitus" en="ALEXANDER'S FRIEND" bar={COL.red} wmul={1.2} imgFilter={`contrast(1.06) saturate(${0.92 - 0.7 * x})`} />
          {x > 0 && v < flash.t0 && [45, -45].map((r, i) => (
            <div key={r} style={{ position: 'absolute', left: cardX - 230, top: bottom - h * 0.88, width: 460 * easeOut(clamp01(x * 2 - i)), height: 24, borderRadius: 12, background: COL.red, transform: `rotate(${r}deg)`, transformOrigin: r > 0 ? '0 50%' : '100% 50%', marginLeft: r > 0 ? 0 : 460 * (1 - easeOut(clamp01(x * 2 - i))), boxShadow: '0 4px 14px rgba(0,0,0,0.6)', opacity: 1 - fr(flash.t0 - 0.3, 0.25) }} />
          ))}
        </>);
      })()}
      {s42 && v >= C('वही') - 0.05 && v < flash.t0 && <Slam t={v} at={C('वही')} out={flash.t0 - 0.1} x={W * 0.36} y={H * 0.16} rot={-2}><Heavy parts={['वही ', ['दोस्त', 'gold']]} size={100} /></Slam>}
      {/* the memory: the Granicus, Cleitus cutting off the arm that would have killed Alexander */}
      <Shot t={v} t0={flash.t0} t1={flash.t1} enter="popup" exit="fold" ax={pS.x} ay={pS.y} push={0.06} truck={0.4} fx="dust" fxAmt={0.6} grade="grayscale(0.55) sepia(0.35) contrast(1.05)"
        layers={[
          { src: SCN('21'), x: -60, y: -30, w: W + 120, depth: 6, filter: 'contrast(1.1) brightness(0.85)' },
          { src: CUT('23'), x: 180, y: H - 980 + 40, w: 980 * ASPX('23'), depth: 70 },
        ]} />
      <AiTag o={on(flash) ? 1 : 0} text="ILLUSTRATION" />
      {on(flash) && <Tape t={v} at={C('Granicus')} out={flash.t1} x={120} y={H * 0.16} anchor="l" hi="Granicus, 334 ई.पू.: इसी ने जान बचाई" en="THE MAN WHO SAVED HIS LIFE" size={56} />}

      <Kick t={v} hits={[A('जवाब'), A('Philip'), A('भागने'), A('क़िस्मत'), A('भारत'), A('असली'), B('तीन'), B('घात'), B('ग़ायब'), C('Samarkand'), C('नशे'), C('मार'), C('Granicus')]} amt={0.3} />
    </AbsoluteFill>
  );
};
