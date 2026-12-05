import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { H, W } from '../geo';
import { Way, frameT } from '../Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, inOut, rnd } from '../Kit';

/** The Russian Empire Shorts kit (vertical, 1080 x 1920 design px, rendered at --scale=2 for 2160 x 3840).
 * Archive images (Wikimedia Commons, public domain / CC0 / CC BY, see public/russia/shorts/archive/SOURCES.json) stand up
 * out of the map like pop-up book pages, or fill the frame as 2.5D shots (a rembg cut-out over the blurred painting). */

// ---------------------------------------------------------------- the archive
export type Arc = { w: number; h: number; face?: [number, number, number]; credit: string; cut?: boolean };
// face: [x, y, width] as fractions of the image (for medallions)
export const ARC: Record<string, Arc> = {
  paul: { w: 1920, h: 3027, face: [0.674, 0.15, 0.13], cut: true, credit: 'Paul I: V. Borovikovsky, 1800 (public domain)' },
  alexander1: { w: 1300, h: 2044, face: [0.554, 0.235, 0.12], cut: true, credit: 'Alexander: V. Borovikovsky, c. 1802 (public domain)' },
  napoleon_fc: { w: 1047, h: 1600, face: [0.53, 0.11, 0.11], cut: true, credit: 'Napoleon: A.-J. Gros, 1802 (public domain)' },
  eic_house: { w: 1920, h: 1300, credit: 'East India House, London, 1802: Yale Center for British Art (CC0)' },
  cossacks_winter: { w: 1920, h: 2929, credit: 'Cossacks in winter: A. Baumgartner-Stoiloff (public domain)' },
  cossacks_camels: { w: 2048, h: 1240, credit: 'Orenburg Cossacks with camels, archive photo (public domain)' },
  mikhailovsky: { w: 500, h: 346, credit: "St Michael's Castle: A. Savinkov, 1825 (public domain)" },
  paul_murder: { w: 1920, h: 2806, credit: 'The killing of Paul I: J. Kuyper, via Wikimedia Commons, CC BY 4.0' },
  cossack_campaign: { w: 1280, h: 903, credit: 'Cossacks on campaign: K. Filippov, 1851 (public domain)' },
  don_cossack: { w: 1920, h: 2147, credit: 'Don Cossack, 1813: A. Orlovsky (CC0)' },
  // Short 2 (1812)
  napoleon_study: { w: 1920, h: 3181, credit: 'Napoleon in his study: J.-L. David, 1812, National Gallery of Art (public domain)' },
  kutuzov: { w: 1920, h: 3318, credit: 'Kutuzov: G. Dawe, 1829 (public domain)' },
  borodino: { w: 1920, h: 1544, credit: 'Borodino: L.-F. Lejeune, 1822 (public domain)' },
  moscow_fire: { w: 1280, h: 913, credit: 'The fire of Moscow, 1812: A. F. Smirnov, 1813 (public domain)' },
  retreat: { w: 960, h: 732, credit: "Napoleon's retreat from Moscow: A. Northen, 1851 (public domain)" },
  neman_crop: { w: 1760, h: 1280, credit: 'Crossing the Neman, 1812: engraving by C. Beyer (CC0)' },
  // Short 3 (Tsushima)
  nicholas2: { w: 1920, h: 2927, face: [0.485, 0.175, 0.17], cut: true, credit: 'Nicholas II: Boissonnas & Eggler, 1909 (public domain)' },
  togo: { w: 1280, h: 1790, face: [0.55, 0.2, 0.2], cut: true, credit: 'Admiral Tōgō Heihachirō, archive photo (public domain)' },
  dogger_bank: { w: 500, h: 321, credit: 'The Dogger Bank incident, 1904: Valentine postcard (public domain)' },
  port_arthur: { w: 960, h: 643, credit: 'Port Arthur, March 1904: W. L. Wyllie (public domain)' },
  mikasa: { w: 1920, h: 1158, credit: 'The battleship Mikasa, February 1905 (public domain)' },
  tsushima_print: { w: 330, h: 345, credit: 'The Battle of Tsushima: Nakamura Fusetsu, 1905 (public domain)' },
  soldiers_1917: { w: 500, h: 347, credit: "Soldiers' demonstration, Petrograd, February 1917 (public domain)" },
  abdication: { w: 1280, h: 1613, credit: 'Nicholas II: the abdication manifesto, March 1917 (public domain)' },
  michael: { w: 960, h: 1405, face: [0.49, 0.22, 0.13], credit: 'Grand Duke Michael Alexandrovich, 1906 (public domain)' },
  // Short 5 (the Wakhan)
  samarkand: { w: 1920, h: 1690, credit: 'Samarkand: S. Prokudin-Gorskii, 1905–1915, Library of Congress (public domain)' },
  nain_singh: { w: 1920, h: 2682, credit: 'Nain Singh (centre) and Kishan Singh: archive photo, BnF (public domain)' },
  nain_map: { w: 1920, h: 1326, credit: "Nain Singh's route through Tibet: H. Trotter, 1877 (public domain)" },
  wakhan: { w: 1920, h: 1440, credit: 'The Wakhan Corridor, 2019: Benoît Vicart (CC0)' },
  wakhan2: { w: 1920, h: 1440, credit: 'Sarhad-e-Broghil, Wakhan, 2019: Benoît Vicart (CC0)' },
};
export const ARCH = (n: string) => `russia/shorts/archive/${n}.jpg`;
export const CUT = (n: string) => `russia/shorts/cut/${n}.png`;
/** the documentary grade on archive pictures: a little warmer and harder, never grain */
export const GRADE = 'contrast(1.12) saturate(0.88) brightness(0.96) sepia(0.08)';

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------------------------------------------------------------- captions
export type Cap = [number, number, string];
/** burned-in Hindi captions, chunk by chunk; numbers and English names in gold. Kept clear of the Shorts UI. */
export const Caps: React.FC<{ t: number; caps: Cap[]; y?: number; o?: number }> = ({ t, caps, y = 1210, o = 1 }) => {
  const c = caps.find(([a, b]) => t >= a && t < b);
  if (!c || o <= 0) return null;
  const k = clamp01((t - c[0]) / 0.12);
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: y, textAlign: 'center', opacity: o }}>
      <div style={{ display: 'inline-block', transform: `scale(${0.86 + 0.14 * back(k)})`, fontFamily: HI, fontWeight: 800, fontSize: 80, lineHeight: 1.15 }}>
        {c[2].split(' ').map((w, i) => {
          const gold = /[0-9]/.test(w) || /^[A-Z]/.test(w);
          return (
            <span key={i} style={{ display: 'inline-block', margin: '0 12px', color: gold ? COL.gold : '#fff', WebkitTextStroke: '12px #0b0d10', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,0.7)' }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- tags and credits
/** "AI video" / "AI illustration" / "ARCHIVE" badge, top right under the Shorts top bar */
export const Badge: React.FC<{ text: string; o: number; col?: string }> = ({ text, o, col = 'rgba(12,14,18,0.86)' }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', right: 34, top: 200, opacity: o, padding: '8px 16px 6px', borderRadius: 10, background: col, border: '1.5px solid rgba(255,255,255,0.2)', fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: '#fff' }}>{text}</div>
  ) : null;
/** the small source credit, top left */
export const SCredit: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: 34, right: 230, top: 204, opacity: 0.75 * o, fontFamily: EN, fontWeight: 600, fontSize: 17, lineHeight: 1.3, color: 'rgba(255,255,255,0.9)', textShadow: '0 1px 4px #000' }}>{text}</div> : null;

// ---------------------------------------------------------------- name plates and stamps
/** a white name plate with a coloured top bar (Hindi name, small English line) */
export const Plate: React.FC<{ x: number; y: number; hi: string; en?: string; o: number; bar?: string; size?: number; sub?: string }> = ({ x, y, hi, en, o, bar = COL.russia, size = 64, sub }) => {
  if (o <= 0.01) return null;
  const k = clamp01(o);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - easeOut(k)) * 30}px) scale(${0.85 + 0.15 * back(k)})`, opacity: k, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: '#F7F7F2', borderTop: `8px solid ${bar}`, padding: '6px 28px 8px', boxShadow: '0 10px 28px rgba(0,0,0,0.6)' }}>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: '#0A0A0A', whiteSpace: 'nowrap' }}>{hi}</div>
        {en && <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size * 0.3, letterSpacing: 3, color: '#444', whiteSpace: 'nowrap' }}>{en}</div>}
      </div>
      {sub && <div style={{ marginTop: 8, fontFamily: HI, fontWeight: 700, fontSize: size * 0.5, color: '#fff', textShadow: '0 2px 10px #000' }}>{sub}</div>}
    </div>
  );
};
/** a big number or word that stamps down on its word (scale 2 → 1, a small kick), then fades */
export const Stamp: React.FC<{ t: number; at: number; out?: number; text: string; en?: string; y?: number; size?: number; col?: string; box?: boolean; rot?: number }> = ({ t, at, out = 1e9, text, en, y = 420, size = 200, col = '#fff', box = true, rot = -3 }) => {
  const k = clamp01((t - at) / 0.18), o = clamp01((t - at) / 0.06) * (1 - clamp01((t - out) / 0.2));
  if (o <= 0.01) return null;
  const sc = 1 + 1.2 * (1 - easeOut(k));
  const kick = k >= 1 ? Math.exp(-(t - at - 0.18) * 14) * Math.sin((t - at) * 60) * 6 : 0;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: o, transform: `translateY(${kick}px) rotate(${rot}deg) scale(${sc})` }}>
      <div style={{ display: 'inline-block', padding: box ? '14px 40px 6px' : 0, background: box ? 'rgba(12,14,18,0.82)' : undefined, border: box ? `4px solid ${col}` : undefined, borderRadius: 16, boxShadow: box ? '0 16px 50px rgba(0,0,0,0.6)' : undefined }}>
        <div style={{ fontFamily: /[0-9≈?]/.test(text) && !/[ऀ-ॿ]/.test(text) ? NUM : HI, fontWeight: 800, fontSize: size, lineHeight: 1, color: col, letterSpacing: 2, WebkitTextStroke: box ? undefined : '10px #0b0d10', paintOrder: 'stroke fill' }}>{text}</div>
        {en && <div style={{ fontFamily: EN, fontWeight: 800, fontSize: size * 0.13, letterSpacing: size * 0.03, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>{en}</div>}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- medallions
/** an archive portrait in a ring, with an optional crack across it */
export const Medal: React.FC<{ x: number; y: number; r: number; name: string; ring?: string; o: number; k?: number; crack?: number; q?: number; bw?: number }> = ({ x, y, r, name, ring = COL.gold, o, k = 1, crack = 0, q = 0, bw = 0 }) => {
  if (o <= 0.01) return null;
  const a = ARC[name], [fx, fy, fw] = a.face!;
  const inner = r * 2 - 20;
  const iw = (inner * 0.55) / fw, ih = (iw * a.h) / a.w;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `translateY(${(1 - inOut(k)) * 50}px) scale(${0.5 + 0.5 * back(k)})` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: '#14171c', border: `8px solid ${ring}`, boxShadow: `0 0 40px ${ring}88, 0 18px 40px rgba(0,0,0,0.75)` }} />
      <div style={{ position: 'absolute', left: 10, top: 10, width: inner, height: inner, borderRadius: r, overflow: 'hidden' }}>
        <Img src={staticFile(ARCH(name))} style={{ position: 'absolute', width: iw, height: ih, left: inner / 2 - fx * iw, top: inner / 2 - fy * ih, filter: `${GRADE} grayscale(${bw}) brightness(${1 - 0.5 * crack})` }} />
        {q > 0 && <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,12,16,0.62)', opacity: q, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: r * 1.3, color: COL.gold }}>?</div>}
      </div>
      {crack > 0 && (
        <svg width={2 * r} height={2 * r} viewBox="0 0 200 200" style={{ position: 'absolute', inset: 0 }}>
          {['M100 0 L92 40 L112 70 L88 104 L110 140 L96 200', 'M92 40 L60 52 L40 30', 'M112 70 L150 80 L176 64', 'M88 104 L50 118 L18 150', 'M110 140 L150 160 L170 190'].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={i ? 3 : 5} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(crack * 1.6 - i * 0.15)} style={{ filter: 'drop-shadow(0 0 4px #000)' }} />
          ))}
        </svg>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- archive pictures
/** a framed archive picture standing up out of the map at (x, y) like a pop-up book page: it rises from lying flat,
 * the camera pushes into it (a slow Ken Burns inside the frame), and it folds back down into the map at t1 */
export const PopCard: React.FC<{ t: number; t0: number; t1: number; name: string; x: number; y: number; w: number; hi?: string; en?: string; zoom?: [number, number, number, number]; tilt?: number; bar?: string }> = ({ t, t0, t1, name, x, y, w, hi, en, zoom = [0.5, 0.5, 1.0, 1.12], tilt = 30, bar = COL.gold }) => {
  const up = inOut((t - t0) / 0.55), down = inOut((t - t1) / 0.45);
  if (t < t0 || down >= 1) return null;
  const a = ARC[name], h = (w * a.h) / a.w;
  const stand = up * (1 - down);
  const rot = (1 - stand) * (90 - tilt * 0.3);
  const u = clamp01((t - t0) / Math.max(1, t1 - t0 + 0.45));
  const s = lerp(zoom[2], zoom[3], u);
  const sway = Math.sin((t - t0) * 0.9) * 4;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h - 24, width: w, height: h + 24, perspective: 1600, perspectiveOrigin: '50% 100%' }}>
      <div style={{ position: 'absolute', left: -w * 0.1, top: h + 4, width: w * 1.2, height: 50, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.65), transparent)', opacity: stand }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h + 24, transformOrigin: '50% 100%', transform: `rotateX(${rot}deg) rotateY(${sway * stand}deg)`, opacity: clamp01(up * 3) }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, background: '#F3EEE2', padding: 12, boxSizing: 'border-box', boxShadow: '0 30px 60px rgba(0,0,0,0.65)' }}>
          <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
            <Img src={staticFile(ARCH(name))} style={{ position: 'absolute', width: '100%', height: '100%', transform: `scale(${s})`, transformOrigin: `${zoom[0] * 100}% ${zoom[1] * 100}%`, filter: GRADE }} />
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${110 + 20 * Math.sin(t * 0.5)}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.14) 48%, rgba(255,255,255,0) 62%)` }} />
          </div>
        </div>
        {hi && (
          <div style={{ position: 'absolute', left: 0, right: 0, top: h - 6, textAlign: 'center' }}>
            <div style={{ display: 'inline-block', background: '#0d0f13', borderTop: `5px solid ${bar}`, padding: '6px 22px 6px' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap' }}>{hi}</div>
              {en && <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 3, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap' }}>{en}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/** an archive picture filling the vertical frame (cover), entering and leaving through the map. A Ken Burns move goes
 * from `from` to `to` ([focus x, focus y, scale]); with a cut-out the figure sits in front of the blurred painting and
 * moves at its own speed (2.5D parallax), and the whole picture turns a little in 3D. */
export const ArcShot: React.FC<{ t: number; t0: number; t1: number; name: string; from: [number, number, number]; to: [number, number, number]; enter?: Way; exit?: Way; ax?: number; ay?: number; tilt?: number;
  cut?: boolean; yaw?: number; fx?: 'snow' | 'dust' | 'embers' | 'none'; fxAmt?: number; tone?: string; children?: React.ReactNode }> = ({
  t, t0, t1, name, from, to, enter = 'popup', exit = 'fold', ax = W / 2, ay = H / 2, tilt = 34, cut = false, yaw = 4, fx = 'none', fxAmt = 1, tone = GRADE, children }) => {
  const fr = frameT(t, t0, t1, enter, exit, ax, ay, tilt);
  if (!fr.on) return null;
  const a = ARC[name];
  const u = inOut(clamp01((t - t0) / Math.max(0.6, t1 - t0 + 0.4)) * 0.92 + 0.04);
  const fx0 = lerp(from[0], to[0], u), fy0 = lerp(from[1], to[1], u), s = lerp(from[2], to[2], u);
  // cover: the picture's scale so it fills W x H at s = 1
  const base = Math.max(W / a.w, H / a.h) * s;
  const iw = a.w * base, ih = a.h * base;
  let left = W / 2 - fx0 * iw, top = H / 2 - fy0 * ih;
  left = Math.min(0, Math.max(W - iw, left));
  top = Math.min(0, Math.max(H - ih, top));
  const ry = lerp(-yaw, yaw, u);
  const fg = cut ? 1 + 0.045 * u : 1;
  return (
    <AbsoluteFill style={{ opacity: fr.o, transform: fr.tr, transformOrigin: '50% 50%' }}>
      <AbsoluteFill style={{ overflow: 'hidden', background: '#0b0d10', perspective: 1800 }}>
        <AbsoluteFill style={{ transform: `rotateY(${ry}deg) scale(1.06)` }}>
          <Img src={staticFile(ARCH(name))} style={{ position: 'absolute', left, top, width: iw, height: ih, filter: cut ? `${tone} blur(7px) brightness(0.72)` : tone }} />
          {cut && (
            <Img src={staticFile(CUT(name))} style={{ position: 'absolute', left, top, width: iw, height: ih, transform: `scale(${fg}) translateX(${-ry * 3}px)`, transformOrigin: `${fx0 * 100}% ${Math.min(1, fy0 + 0.3) * 100}%`, filter: `${tone} drop-shadow(0 20px 40px rgba(0,0,0,0.55))` }} />
          )}
          {children}
        </AbsoluteFill>
        {fx !== 'none' && <VAtmos kind={fx} t={t} t0={t0} amt={fxAmt} />}
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(8,5,2,0.62) 100%)' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 18%, transparent 55%, rgba(0,0,0,0.55) 100%)' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** a Veo clip filling the vertical frame (16:9 cropped to 9:16 around `cx`), entering and leaving through the map */
export const VClip: React.FC<{ t: number; t0: number; t1: number; src: string; from?: number; rate?: number; enter?: Way; exit?: Way; ax?: number; ay?: number; tilt?: number; cx?: number; grade?: string; scale?: number }> = ({
  t, t0, t1, src, from = 0, rate = 1, enter = 'dive', exit = 'dive', ax = W / 2, ay = H / 2, tilt = 34, cx = 0.5, grade = 'contrast(1.07) saturate(0.82) brightness(0.93)', scale = 1.04 }) => {
  const fr = frameT(t, t0, t1, enter, exit, ax, ay, tilt, enter === 'dive' ? 0.3 : 0.5, exit === 'dive' ? 0.3 : 0.45);
  if (!fr.on) return null;
  const u = clamp01((t - t0) / Math.max(0.5, t1 - t0));
  const vw = (H * 16) / 9;
  return (
    <Sequence from={Math.round(t0 * 30)} layout="none">
      <AbsoluteFill style={{ opacity: fr.o, transform: fr.tr }}>
        <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
          <AbsoluteFill style={{ transform: `scale(${scale + 0.04 * u})`, filter: grade }}>
            <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(from * 30)} playbackRate={rate} style={{ position: 'absolute', height: H, width: vw, left: W / 2 - cx * vw, top: 0 }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.5) 100%)' }} />
        </AbsoluteFill>
      </AbsoluteFill>
    </Sequence>
  );
};

// ---------------------------------------------------------------- atmosphere (vertical)
export const VAtmos: React.FC<{ kind: 'snow' | 'dust' | 'embers'; t: number; t0?: number; amt?: number }> = ({ kind, t, t0 = 0, amt = 1 }) => {
  const dt = t - t0, snow = kind === 'snow';
  if (kind === 'embers') {
    return (
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen' }}>
        {Array.from({ length: Math.round(120 * amt) }, (_, i) => {
          const z = rnd(i * 5 + 2), life = 1.8 + rnd(i) * 1.6, ph = ((dt + rnd(i + 4) * life) % life) / life;
          const x = rnd(i + 1) * W + 70 * Math.sin(dt * 1.3 + i) + ph * 140, y = H - ph * H * (0.6 + 0.6 * rnd(i + 2));
          return <circle key={i} cx={x} cy={y} r={1.4 + 3.2 * z} fill={rnd(i + 6) > 0.5 ? '#ffb347' : '#ff7a1a'} opacity={(1 - ph) * 0.9} />;
        })}
      </svg>
    );
  }
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: snow ? undefined : 'screen' }}>
      {Array.from({ length: Math.round((snow ? 190 : 110) * amt) }, (_, i) => {
        const z = rnd(i * 5 + 2);
        if (snow) {
          const x = ((rnd(i) * (W + 300) + dt * (40 + 110 * z) + 30 * Math.sin(dt * 1.3 + i)) % (W + 300)) - 150;
          const y = ((rnd(i * 3 + 1) * (H + 100) + dt * (70 + 220 * z)) % (H + 100)) - 50;
          return <circle key={i} cx={x} cy={y} r={1 + 5 * z * z} fill="#fff" opacity={0.35 + 0.5 * z} style={z > 0.85 ? { filter: 'blur(2.5px)' } : undefined} />;
        }
        const x = ((((rnd(i) * (W + 300) - dt * (40 + 220 * z)) % (W + 300)) + W + 300) % (W + 300)) - 150;
        const y = rnd(i * 3 + 1) * H - dt * 18 * z + 10 * Math.sin(dt * 2 + i);
        return <circle key={i} cx={x} cy={y} r={0.8 + 4 * z * z} fill="#ffd9a0" opacity={0.18 + 0.4 * z} style={z > 0.85 ? { filter: 'blur(2px)' } : undefined} />;
      })}
    </svg>
  );
};

/** a white flash (a hit) */
export const Flash: React.FC<{ t: number; at: number; dur?: number; col?: string; max?: number }> = ({ t, at, dur = 0.35, col = '#fff', max = 0.85 }) => {
  const k = (t - at) / dur;
  if (k < 0 || k > 1) return null;
  return <AbsoluteFill style={{ background: col, opacity: max * (1 - easeOut(k)) }} />;
};

// ---------------------------------------------------------------- the CTA
/** the long video's thumbnail rises out of the map, "पूरी video YouTube पर", optional chips, and on "link" an arrow down
 * to where Shorts shows the related-video link; a last scale kick on the final hit */
export const CTA: React.FC<{ t: number; t0: number; thumb: string; chips?: [string, number][]; linkAt: number; endAt: number }> = ({ t, t0, thumb, chips = [], linkAt, endAt }) => {
  if (t < t0) return null;
  const up = inOut((t - t0) / 0.7);
  const w = 940, h = (w * 9) / 16;
  const u = clamp01((t - t0) / 14);
  const chip = (at: number) => clamp01((t - at) / 0.25);
  const arr = clamp01((t - linkAt) / 0.4);
  const fin = clamp01((t - endAt) / 0.25);
  return (
    <>
      <div style={{ position: 'absolute', left: W / 2 - w / 2, top: 360, width: w, height: h + 30, perspective: 1600, perspectiveOrigin: '50% 100%' }}>
        <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotateX(${(1 - up) * 85}deg) rotateY(${Math.sin(t * 0.7) * 3}deg) scale(${1 + 0.03 * u + 0.04 * (1 - easeOut(fin)) * fin})`, opacity: clamp01(up * 3) }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: 22, overflow: 'hidden', border: '6px solid #fff', boxShadow: '0 30px 70px rgba(0,0,0,0.75), 0 0 60px rgba(255,210,63,0.25)' }}>
            <Img src={staticFile(`russia/shorts/cta/${thumb}`)} style={{ width: '100%', height: '100%' }} />
            <div style={{ position: 'absolute', right: 16, bottom: 14, padding: '4px 12px', borderRadius: 8, background: 'rgba(0,0,0,0.85)', fontFamily: EN, fontWeight: 800, fontSize: 30, color: '#fff' }}>29:00</div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360 + h + 50, textAlign: 'center', opacity: clamp01((t - t0 - 0.5) / 0.3) }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 18, padding: '10px 30px 8px', borderRadius: 16, background: '#E62117' }}>
          <svg width={60} height={42} viewBox="0 0 60 42"><rect width={60} height={42} rx={11} fill="#fff" /><path d="M24 12 L40 21 L24 30 Z" fill="#E62117" /></svg>
          <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 54, color: '#fff' }}>पूरी video YouTube पर</span>
        </div>
      </div>
      {chips.length > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 268, display: 'flex', justifyContent: 'center', gap: 24 }}>
          {chips.map(([s, at]) => (
            <div key={s} style={{ padding: '8px 26px 4px', borderRadius: 14, background: 'rgba(12,14,18,0.88)', border: `3px solid ${COL.gold}`, fontFamily: HI, fontWeight: 800, fontSize: 56, color: COL.gold, opacity: chip(at), transform: `scale(${back(chip(at))})` }}>{s}</div>
          ))}
        </div>
      )}
      {arr > 0 && (
        <svg width={300} height={300} viewBox="0 0 100 100" style={{ position: 'absolute', left: 90, top: 1380, opacity: arr, transform: `translate(${Math.sin(t * 6) * 8}px, ${Math.cos(t * 6) * 8}px)` }}>
          <path d="M80 10 C60 30 40 50 22 80" fill="none" stroke={COL.gold} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arr} />
          <path d="M12 66 L22 84 L40 76" fill="none" stroke={COL.gold} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={arr} />
        </svg>
      )}
      {arr > 0 && <div style={{ position: 'absolute', left: 330, top: 1440, fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff', opacity: arr, WebkitTextStroke: '8px #0b0d10', paintOrder: 'stroke fill' }}>link यहाँ है</div>}
    </>
  );
};

/** a round icon badge on the map (a "?" or a symbol), popping in */
export const Badge2: React.FC<{ x: number; y: number; r?: number; o: number; k?: number; ring?: string; children: React.ReactNode; label?: string }> = ({ x, y, r = 90, o, k = 1, ring = COL.gold, children, label }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `scale(${0.5 + 0.5 * back(k)})` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: 'rgba(12,14,18,0.92)', border: `6px solid ${ring}`, boxShadow: `0 0 30px ${ring}66, 0 14px 30px rgba(0,0,0,0.7)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
      {label && <div style={{ position: 'absolute', left: -60, right: -60, top: 2 * r + 10, textAlign: 'center', fontFamily: HI, fontWeight: 800, fontSize: r * 0.42, color: '#fff', WebkitTextStroke: '7px #0b0d10', paintOrder: 'stroke fill' }}>{label}</div>}
    </div>
  ) : null;
