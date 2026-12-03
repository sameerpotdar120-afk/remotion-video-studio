import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, CK, CREDIT_MAP, Credit, FlipClock, GEO, IMG, K, MapBoard, MapCard, PrevEnd, Shade, Stat, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, clamp01, easeOut, inOut, useFonts, win } from './Kit';

/** Scene 4 (0:29.05–0:36.16): "Aur jo raajvansh teen sau saal se duniya ke chhathe hisse par raaj kar raha tha, wo sirf
 * aath din mein khatm ho gaya."
 * The board pulls out from the Sea of Japan to the whole empire of 1914 → Nicholas II rises out of St Petersburg →
 * the Romanov bar fills 1613 → 1917 → "one sixth of the world's land" → the flip clock counts 8 days → the red drains
 * off the map and the Tsar sinks back into it. */
export const S04_T0 = 29.05, S04_T1 = 36.16;
export const S04_DUR = S04_T1 - S04_T0;
const COL_DIM = '#23262c';
const T = { aur: 29.05, raajvansh: 29.73, teen: 30.24, saal: 30.78, duniya: 31.38, chhathe: 31.91, raaj: 32.76, wo: 33.93, sirf: 34.05, aath: 34.33, din: 34.69, khatm: 35.07, gaya: 35.49 };

// prettier-ignore
const KEYS: CK[] = [
  K(29.05, 131.1, 38.9, 1480, 40),     // where scene 3 ended
  K(30.35, 95.0, 55.0, 10500, 22),     // the whole empire
  K(33.85, 92.0, 55.0, 9900, 22),
  K(35.1, 91.0, 55.0, 9500, 20),
  K(36.16, 90.5, 55.0, 9600, 20),
];

/** the Romanov bar: 1613 → 1917, the last eight days marked in gold */
const DynastyBar: React.FC<{ t: number }> = ({ t }) => {
  const o = win(t, T.raajvansh - 0.1, 99, 0.35, 0.1);
  if (o <= 0) return null;
  const x0 = 430, x1 = 1490, y = 905, f = inOut((t - T.teen) / 1.05);
  const drain = clamp01((t - T.khatm) / 0.6);
  const end = win(t, T.sirf, 99, 0.3, 0.1);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: y - 74, fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 2px 10px #000' }}>रोमानोव राजवंश</div>
      <div style={{ position: 'absolute', left: x0, top: y - 34, fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>THE ROMANOV DYNASTY</div>
      <div style={{ position: 'absolute', left: x0, top: y, width: x1 - x0, height: 22, borderRadius: 11, background: 'rgba(12,14,18,0.85)', border: '2px solid rgba(255,255,255,0.35)', overflow: 'hidden' }}>
        <div style={{ width: `${f * 100}%`, height: '100%', background: `linear-gradient(90deg, ${COL.russia}, #ff4d5e)`, filter: `grayscale(${drain})`, opacity: 1 - 0.5 * drain }} />
      </div>
      {([[x0, '1613'], [x1, '1917']] as const).map(([x, y0], i) => (
        <div key={i} style={{ position: 'absolute', left: x - 60, width: 120, top: y + 30, textAlign: 'center', fontFamily: NUM, fontSize: 34, color: COL.gold, opacity: i ? clamp01((f - 0.9) * 10) : 1 }}>{y0}</div>
      ))}
      <div style={{ position: 'absolute', left: (x0 + x1) / 2 - 150, width: 300, top: y - 66, textAlign: 'center', fontFamily: NUM, fontSize: 54, color: '#fff', textShadow: '0 3px 14px #000', opacity: clamp01((t - T.saal) / 0.25), transform: `scale(${0.8 + 0.2 * easeOut((t - T.saal) / 0.3)})` }}>
        300 <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 40 }}>साल</span>
      </div>
      {/* the last eight days: a gold hairline at the bar's end with a callout */}
      {end > 0 && (
        <>
          <div style={{ position: 'absolute', left: x1 - 4, top: y - 8, width: 6, height: 38, background: COL.gold, boxShadow: `0 0 14px ${COL.gold}`, opacity: end }} />
          <div style={{ position: 'absolute', left: x1 - 1, top: y - 130, width: 2, height: 118, background: COL.gold, opacity: end, transformOrigin: '50% 100%', transform: `scaleY(${easeOut(end)})` }} />
        </>
      )}
    </div>
  );
};

export const S04: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S04_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);
  const drain = clamp01((t - T.khatm) / 0.7);
  const sixth = win(t, T.duniya, 99, 0.3, 0.1) * (1 - drain);
  const pulse = 0.12 * Math.max(0, 1 - Math.abs(t - T.chhathe - 0.15) / 0.35);
  const ru = { rings: GEO.russia1914, col: COL.russia, o: (0.62 + pulse) * (1 - drain), line: 0.85 * (1 - 0.7 * drain) };
  const grey = { rings: GEO.russia1914, col: COL_DIM, o: 0.35 * drain, line: 0 };
  const spb = projLL(c, 30.32, 59.94);
  const cardH = 380;
  const days = t < T.sirf ? 0 : 1 + 7 * clamp01((t - (T.sirf + 0.1)) / 0.85);
  const clockO = win(t, T.sirf - 0.05, 99, 0.25, 0.1);
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={[grey, ru]} />
      <Shade c={c} />
      <MapCard src={IMG('03')} asp={ASP('03')} t={t} t0={T.raajvansh - 0.15} t1={T.khatm + 0.15} x={spb.x + 30} bottom={spb.y + 40} h={cardH} hi="निकोलस द्वितीय" en="NICHOLAS II · TSAR 1894–1917" />
      <Stat value="1/6" hi="दुनिया की ज़मीन" en="ONE SIXTH OF THE WORLD'S LAND" o={sixth} pop={(t - T.duniya) / 0.35} x={70} y={70} />
      <DynastyBar t={t} />
      <FlipClock v={days} x={1010} y={420} h={250} o={clockO} pop={(t - T.sirf + 0.05) / 0.3} label="दिन" en="23 FEB – 2 MAR 1917" gold={t > T.khatm} />
      <PrevEnd src="russia/fx/s03_end.jpg" t={t} t0={S04_T0} dur={0.4} />
      <AiTag o={win(t, T.raajvansh - 0.1, T.khatm + 0.45, 0.25, 0.3)} text="IMAGE" />
      <Credit text={`${CREDIT_MAP}; 1914 borders simplified · Nicholas II: AI illustration`} />
    </AbsoluteFill>
  );
};
