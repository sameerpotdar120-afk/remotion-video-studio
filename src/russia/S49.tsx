import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, Atmos, Burst, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_OT } from './S17';
import { Face } from './S25';
import { ShipIcon } from './S28';
import { NameBox } from './S32';

/** Scene 49 (16:06.05–16:40.69): "1853 mein Russia ek baar phir Turks se bhidta hai. Emperor Nicholas the First maang karta
 * hai ki Sultan ki Orthodox Christian praja ka rakshak Russia ko maana jaye. Sultan saaf mana kar deta hai. Shuruaat Russia ke
 * liye shandaar thi. Admiral Nakhimov, Sinop ki khaadi mein Turkish beda tabaah kar deta hai. Russian jahaaz aise gole daagte
 * hain jo takraate hi phat jaate hain. Par ye jeet ulti padti hai. Britain ke akhbaar ise narsanhaar kehte hain. Britain aur
 * France nahi chahte the ki Turks ki keemat par Russia aur taqatwar ho. To wo bhi yuddh mein kood padte hain."
 * The Ottoman Empire lights up round the Black Sea and Russia pushes over the Prut → Nicholas I's medallion at St Petersburg,
 * his demand flies to Constantinople as a letter → the Sultan tears it, REFUSED → Nakhimov's squadron crosses from Sevastopol
 * → dive onto Sinop bay: the Ottoman squadron at anchor, the Russian line opens fire → into the Veo shot of the shells →
 * back on the burning bay, the "victory" chip turns upside down → a London paper: the massacre of Sinope → Britain and
 * France light up and sail for the Black Sea. */
export const S49_T0 = 966.05, S49_T1 = 1000.69;
export const S49_DUR = S49_T1 - S49_T0;
const T = {
  mein: 966.05, russia: 966.29, turks: 967.49, bhidta: 968.04, emperor: 968.51, nicholas: 969.29, first: 969.91, maang: 970.27,
  ki: 971.22, sultan: 971.45, orthodox: 972.22, praja: 973.27, rakshak: 973.75, russia2: 974.13, maana: 974.89, sultan2: 975.35,
  saaf: 976.18, mana: 976.62, shuruaat: 977.42, shandaar: 979.05, admiral: 979.93, nakhimov: 980.73, sinop: 981.25, khaadi: 982.02,
  turkish: 982.58, beda: 982.98, tabaah: 983.27, rjahaz: 984.25, aise: 985.4, gole: 985.84, daagte: 986.15, jo: 986.84,
  takraate: 987.0, phat: 987.71, par: 988.36, jeet: 989.07, ulti: 989.47, padti: 990.04, britain: 990.49, akhbaar: 991.38,
  narsanhaar: 992.11, kehte: 992.89, britain2: 993.33, france: 994.31, nahi: 994.67, chahte: 995.0, turks2: 995.75, keemat: 996.29,
  russia3: 996.92, taqatwar: 997.84, to: 998.72, wo: 998.92, bhi: 999.11, yuddh: 999.35, kood: 1000.0, padte: 1000.24,
};
const G = GEO as unknown as Record<string, Ring[]>;
const COL_UK = '#FF6FA8', COL_FR = '#7A4FE0', PAPER = '#efe6cf';
const NIC = { w: 480, l: -80, tp: 15 };                 // IMG 57, face only
const SPB: [number, number] = [30.32, 59.94], CON: [number, number] = [28.98, 41.01], SEV: [number, number] = [33.52, 44.6];
const SINOP: [number, number] = [35.15, 42.025];
const CLIP0 = 983.45, CLIP1 = 988.3;
const PRUT = curve([[28.6, 47.0], [27.6, 46.0], [26.9, 45.0], [26.1, 44.43]], 24);
const LETTER = curve([[30.32, 59.94], [31.6, 55.5], [31.2, 49.0], [29.6, 44.0], [28.98, 41.01]], 40);
const CROSS = curve([[33.52, 44.62], [33.9, 43.9], [34.6, 43.0], [35.2, 42.35], [35.26, 42.03]], 30);
const UK_RT = curve([[-1.1, 50.6], [-3.5, 50.0], [-5.9, 49.2], [-7.4, 46.8], [-9.6, 43.0], [-9.3, 37.5], [-5.6, 35.95], [2.0, 37.6], [10.6, 37.6], [14.5, 35.9], [21.5, 36.4], [25.4, 39.2], [26.3, 40.05], [28.9, 41.0], [29.3, 41.4], [28.3, 42.6], [27.95, 43.2]], 80);
const FR_RT = curve([[5.9, 43.1], [7.4, 41.6], [7.8, 38.7], [11.0, 37.5], [14.5, 35.9], [20.8, 36.7], [25.3, 39.0], [26.2, 40.0], [28.9, 40.9], [29.2, 41.3], [28.5, 42.3], [27.95, 43.1]], 70);
const GRAB = curve([[33.6, 48.5], [31.6, 45.6], [29.9, 42.6], [28.98, 41.05]], 30);
// Sinop bay: the Ottoman squadron at anchor off the town, the Russian line to the east
const OTT_SHIPS: [number, number][] = [[35.1316, 42.0056], [35.1407, 41.9956], [35.1339, 41.9844], [35.143, 41.9744], [35.1361, 41.9633], [35.1453, 41.9533], [35.1327, 41.9433]];
const RU_SHIPS: [number, number][] = [[35.1761, 42.0067], [35.1796, 41.9933], [35.183, 41.98], [35.1864, 41.9667], [35.1899, 41.9533], [35.1933, 41.94]];

// prettier-ignore
const KEYS: CK[] = [
  K(966.05, 33.6, 45.6, 3600, 31),    // where scene 48 ended
  K(968.2, 31.0, 45.2, 3700, 30),
  K(969.1, 31.0, 50.6, 5700, 28),     // St Petersburg to Constantinople
  K(975.3, 30.6, 49.8, 5500, 28),
  K(977.2, 30.0, 43.6, 2400, 30),     // the Sultan
  K(978.4, 33.9, 43.6, 1250, 31),     // the crossing
  K(980.9, 34.6, 43.0, 1050, 32),
  K(982.3, 35.17, 42.0, 34, 36),      // Sinop bay
  K(983.5, 35.17, 42.0, 30, 37),
  K(988.4, 35.16, 42.0, 32, 36),
  K(990.0, 35.0, 42.3, 420, 33),
  K(991.6, 30.0, 45.0, 5200, 29),
  K(993.4, 14.0, 47.0, 6600, 28),     // Britain and France
  K(996.9, 18.0, 46.5, 6800, 28),
  K(998.7, 14.0, 44.5, 7000, 28),
  K(1000.69, 17.0, 43.5, 6700, 28),
];

const Letter: React.FC<{ x: number; y: number; o: number; tear: number; s?: number }> = ({ x, y, o, tear, s = 1 }) => (o <= 0 ? null : (
  <div style={{ position: 'absolute', left: x - 60 * s, top: y - 42 * s, width: 120 * s, height: 84 * s, opacity: o }}>
    {[0, 1].map((h) => (
      <svg key={h} width={120 * s} height={84 * s} viewBox="0 0 120 84" style={{ position: 'absolute', left: 0, top: 0, clipPath: h ? 'polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 56% 62%, 48% 34%)' : 'polygon(0 0, 52% 0, 48% 34%, 56% 62%, 46% 100%, 0 100%)', transform: `translate(${(h ? 1 : -1) * 34 * tear}px, ${22 * tear * tear}px) rotate(${(h ? 1 : -1) * 22 * tear}deg)`, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.7))' }}>
        <rect x={3} y={3} width={114} height={78} rx={4} fill={PAPER} stroke="#8a7a5a" strokeWidth={2} />
        <path d="M4 6 L60 46 L116 6" fill="none" stroke="#8a7a5a" strokeWidth={2.5} />
        <circle cx={60} cy={46} r={11} fill={COL.russia} stroke="#7a0f1c" strokeWidth={2} />
      </svg>
    ))}
  </div>
));
const Stamp: React.FC<{ x: number; y: number; k: number; hi: string; en: string; col: string; rot?: number }> = ({ x, y, k, hi, en, col, rot = -8 }) => (k <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1 + 1.4 * (1 - clamp01(k * 1.6))})`, opacity: clamp01(k * 2.2), border: `6px solid ${col}`, borderRadius: 10, padding: '4px 22px 2px', textAlign: 'center', background: 'rgba(10,10,12,0.55)' }}>
    <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, color: col, lineHeight: 1.1 }}>{hi}</div>
    <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 6, color: col, marginTop: -4 }}>{en}</div>
  </div>
));
const Chip: React.FC<{ x: number; y: number; o: number; hi: string; en: string; col: string; size?: number }> = ({ x, y, o, hi, en, col, size = 40 }) => (o <= 0 ? null : (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * back(clamp01(o))})`, opacity: clamp01(o), padding: '8px 22px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.82)', border: `3px solid ${col}`, boxShadow: '0 10px 26px rgba(0,0,0,0.6)', textAlign: 'center', whiteSpace: 'nowrap' }}>
    <div style={{ fontFamily: HI, fontWeight: 800, fontSize: size, color: '#fff', lineHeight: 1.15 }}>{hi}</div>
    <div style={{ fontFamily: EN, fontWeight: 700, fontSize: size * 0.36, letterSpacing: 4, color: col }}>{en}</div>
  </div>
));
const Flash: React.FC<{ x: number; y: number; t: number; i: number; on: number; col?: string }> = ({ x, y, t, i, on, col = '#ffd27a' }) => {
  if (on <= 0) return null;
  const ph = (t * (2.3 + 0.4 * rnd(i)) + rnd(i + 9)) % 1, k = ph < 0.18 ? 1 - ph / 0.18 : 0;
  return k <= 0 ? null : <div style={{ position: 'absolute', left: x - 30, top: y - 40, width: 60, height: 60, borderRadius: 30, background: `radial-gradient(circle, #fff 0%, ${col} 35%, rgba(255,120,40,0) 70%)`, opacity: k * on, mixBlendMode: 'screen' }} />;
};
const Fire: React.FC<{ x: number; y: number; t: number; i: number; k: number }> = ({ x, y, t, i, k }) => (k <= 0 ? null : (
  <>
    {[0, 1, 2, 3].map((j) => { const u = (t * 0.7 + j / 4 + rnd(i * 3 + j)) % 1; return <div key={j} style={{ position: 'absolute', left: x - 14 + 18 * Math.sin(i + j) * u, top: y - 30 - 90 * u, width: 26 + 40 * u, height: 26 + 40 * u, borderRadius: '50%', background: '#3a3a3e', opacity: (1 - u) * 0.6 * k, filter: 'blur(4px)' }} />; })}
    <div style={{ position: 'absolute', left: x - 26, top: y - 54, width: 52, height: 60, borderRadius: '50% 50% 40% 40%', background: 'radial-gradient(circle at 50% 70%, #fff3b0 0%, #ffae3a 35%, #e2461c 65%, rgba(200,40,10,0) 80%)', opacity: k * (0.8 + 0.2 * Math.sin(t * 19 + i)), mixBlendMode: 'screen' }} />
  </>
));

export const S49: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S49_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const NEVER = 99999;

  const fills: FillSpec[] = [
    { rings: GEO.era['1815'], col: COL.russia, o: (0.08 + 0.44 * zf) * clamp01((c.mpp - 120) / 400), line: 0.8 },
    { rings: G.ottoman1853, col: COL_OT, o: (0.05 + 0.49 * zf) * clamp01((c.mpp - 120) / 400) * win(t, T.turks - 0.3, NEVER, 0.5, 0.1), wipe: { lon: CON[0], lat: CON[1], g: (t - T.turks + 0.2) / 1.0, R: 3.2e6 }, line: 0.8 },
    { rings: G.uk1853, col: COL_UK, o: 0.58 * win(t, T.britain2 - 0.1, NEVER, 0.4, 0.1), wipe: { lon: -1.5, lat: 52.5, g: (t - T.britain2 + 0.1) / 0.7, R: 1.1e6 }, line: 0.9 },
    { rings: G.france1853, col: COL_FR, o: 0.6 * win(t, T.france - 0.1, NEVER, 0.4, 0.1), wipe: { lon: 2.35, lat: 48.86, g: (t - T.france + 0.1) / 0.7, R: 1.1e6 }, line: 0.9 },
  ];
  const lines: LineSpec[] = [
    { ring: PRUT, f: inOut(clamp01((t - T.bhidta + 0.2) / 0.9)), col: COL.russia, w: 16, head: true, glow: true, o: win(t, T.bhidta - 0.3, T.emperor + 0.6, 0.2, 0.5) } as LineSpec,
    { ring: LETTER, f: inOut(clamp01((t - T.ki + 0.1) / 1.6)), col: COL.gold, w: 4, dash: '4 14', o: win(t, T.ki - 0.2, T.mana + 0.4, 0.2, 0.4) } as LineSpec,
    { ring: CROSS, f: inOut(clamp01((t - T.shuruaat - 0.1) / 3.2)), col: COL.russia, w: 6, dash: '6 12', head: true, o: win(t, T.shuruaat - 0.1, T.khaadi, 0.2, 0.4) } as LineSpec,
    { ring: GRAB, f: inOut(clamp01((t - T.russia3 + 0.1) / 0.9)), col: COL.russia, w: 18, head: true, glow: true, o: win(t, T.russia3 - 0.2, T.to + 0.2, 0.2, 0.4) } as LineSpec,
    { ring: UK_RT, f: inOut(clamp01((t - T.to + 0.2) / 1.9)), col: COL_UK, w: 14, head: true, glow: true, o: win(t, T.to - 0.3, NEVER, 0.2, 0.1) } as LineSpec,
    { ring: FR_RT, f: inOut(clamp01((t - T.wo + 0.1) / 1.6)), col: COL_FR, w: 14, head: true, glow: true, o: win(t, T.wo - 0.2, NEVER, 0.2, 0.1) } as LineSpec,
  ];

  const spb = projLL(c, ...SPB), con = projLL(c, ...CON);
  const year = yearAt([[0, 1853], [T.to, 1854]], t, 0.6);
  const inClip = t > CLIP0 + 0.25 && t < CLIP1 - 0.25;

  // the letter: St Petersburg to Constantinople, then torn
  const lk = inOut(clamp01((t - T.ki + 0.1) / 1.6));
  const lp = (() => { const n = LETTER.length - 1, i = Math.min(n - 1, Math.floor(lk * n)), u = lk * n - i; const a = LETTER[i], b = LETTER[i + 1]; return projLL(c, ...toLL([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])); })();
  const tear = inOut(clamp01((t - T.mana + 0.05) / 0.5));

  // the crossing: Nakhimov's squadron along CROSS
  const ck = inOut(clamp01((t - T.shuruaat - 0.1) / 3.2));
  const sinopNear = clamp01((1200 - c.mpp) / 1100);         // ships on the bay only once the camera is down
  const fire = clamp01((t - T.tabaah + 0.2) / 0.6);
  const flashOn = win(t, T.turkish - 0.1, T.ulti, 0.2, 0.6);
  const jeetRot = inOut(clamp01((t - T.ulti) / 0.55));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* 1853: Russia and the Turks again */}
      <MapLabel c={c} lon={33.5} lat={39.4} hi="ऑटोमन साम्राज्य" en="OTTOMAN EMPIRE" size={40} col="#ffd8b8" o={win(t, T.turks + 0.2, T.saaf, 0.4, 0.4) * clamp01((c.mpp - 1800) / 800)} />
      <MapLabel c={c} lon={34.0} lat={43.2} hi="काला सागर" en="BLACK SEA" size={34} col="#fff" o={win(t, 0, T.emperor, 0.01, 0.4)} />
      {(() => { const p = projLL(c, 26.6, 44.9), k = clamp01((t - T.bhidta - 0.5) / 0.3); return k > 0 && t < T.emperor + 0.6 ? (
        <div style={{ position: 'absolute', left: p.x - 70, top: p.y - 70, width: 140, height: 140, borderRadius: 70, border: `5px solid ${COL.gold}`, opacity: (1 - k) * 0.9 + 0.001, transform: `scale(${0.4 + 1.2 * k})` }} />) : null; })()}
      <Chip x={projLL(c, 25.4, 46.2).x} y={projLL(c, 25.4, 46.2).y} o={win(t, T.bhidta + 0.1, T.emperor + 0.6, 0.3, 0.4)} hi="प्रूट पार" en="RUSSIA CROSSES THE PRUT · JULY 1853" col={COL.russia} size={30} />
      <Words t={t} words={[['1853', T.mein - 0.3], ['में', T.mein], ['रशिया', T.russia], ['एक', 966.71], ['बार', 966.93], ['फिर', 967.15], ['तुर्क्स', T.turks], ['से', 967.87], ['भिड़ता', T.bhidta], ['है', 968.36]]} y={70} size={96} hl={[0, 6]} hlCol={COL_OT} out={T.emperor - 0.35} en="IN 1853 RUSSIA CLASHED WITH THE TURKS AGAIN" enAt={T.turks} />

      {/* Nicholas I and his demand */}
      {(() => { const o = win(t, T.nicholas - 0.4, T.shuruaat - 0.2, 0.35, 0.4), k = clamp01((t - T.nicholas + 0.4) / 0.6), x = spb.x + 210, y = spb.y + 40; return o > 0 ? (
        <>
          <Face x={x} y={y} r={104} src={IMG('57')} w={NIC.w} l={NIC.l} tp={NIC.tp} ring={COL.russia} o={o} k={k} />
          <NameBox x={x} y={y + 112} hi="निकोलस I" en="NICHOLAS I · EMPEROR" o={o * clamp01((t - T.nicholas) / 0.3)} />
        </>) : null; })()}
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.emperor - 0.1, T.shuruaat - 0.2, 0.3, 0.4)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={26} side="l" />
      <Pin c={c} lon={CON[0]} lat={CON[1]} o={win(t, T.ki, T.shuruaat + 0.6, 0.3, 0.4)} hi="सुल्तान · कुस्तुंतुनिया" en="THE SULTAN · CONSTANTINOPLE" size={26} side="l" col={COL_OT} />
      <Letter x={lp.x} y={lp.y - 30} o={win(t, T.ki - 0.05, T.mana + 0.75, 0.2, 0.3)} tear={tear} s={1 + 0.3 * clamp01((t - T.sultan2) / 0.6)} />
      <Chip x={con.x + 330} y={con.y - 150} o={win(t, T.orthodox, T.sultan2 + 0.2, 0.3, 0.3)} hi="ऑर्थोडॉक्स क्रिश्चियन प्रजा" en="THE SULTAN'S ORTHODOX CHRISTIAN SUBJECTS" col={COL.gold} size={34} />
      <Chip x={con.x + 330} y={con.y - 60} o={win(t, T.rakshak, T.sultan2 + 0.2, 0.3, 0.3)} hi="रक्षक = रशिया?" en="THEIR PROTECTOR: RUSSIA?" col={COL.russia} size={40} />
      <Stamp x={con.x + 230} y={con.y - 110} k={clamp01((t - T.mana + 0.05) / 0.35) * win(t, T.mana - 0.1, T.shuruaat + 0.5, 0.01, 0.4)} hi="मना" en="REFUSED" col={COL.russia} />
      <Words t={t} words={[['एम्परर', T.emperor], ['निकोलस', T.nicholas], ['द', 969.75], ['फ़र्स्ट', T.first], ['माँग', T.maang], ['करता', 970.73], ['है', 971.0]]} y={70} size={100} hl={[1, 4]} hlCol={COL.russia} out={T.ki - 0.15} en="EMPEROR NICHOLAS I DEMANDS" enAt={T.maang} />
      <Words t={t} words={[['कि', T.ki], ['सुल्तान', T.sultan], ['की', 971.98], ['ऑर्थोडॉक्स', T.orthodox], ['क्रिश्चियन', 972.91], ['प्रजा', T.praja], ['का', 973.58], ['रक्षक', T.rakshak], ['रशिया', T.russia2], ['को', 974.76], ['माना', T.maana], ['जाए', 975.13]]} y={70} size={74} hl={[1, 7, 8]} hlCol={COL.gold} out={T.sultan2 - 0.15} en="THAT RUSSIA BE RECOGNISED AS PROTECTOR OF THE SULTAN'S ORTHODOX SUBJECTS" enAt={T.rakshak} />
      <Words t={t} words={[['सुल्तान', T.sultan2], ['साफ़', T.saaf], ['मना', T.mana], ['कर', 976.85], ['देता', 977.0], ['है', 977.29]]} y={70} size={110} hl={[2]} hlCol={COL.russia} out={T.shuruaat - 0.1} en="THE SULTAN FLATLY REFUSES" enAt={T.mana} />

      {/* Nakhimov's squadron crosses to Sinop */}
      <Pin c={c} lon={SEV[0]} lat={SEV[1]} o={win(t, T.shuruaat, T.khaadi, 0.3, 0.3)} hi="सेवस्तोपोल" en="SEVASTOPOL" size={26} side="l" />
      {[0, 1, 2, 3, 4].map((i) => {
        const k = clamp01(ck - 0.035 * i), n = CROSS.length - 1, j = Math.min(n - 1, Math.floor(k * n)), u = k * n - j;
        const m = [CROSS[j][0] + (CROSS[j + 1][0] - CROSS[j][0]) * u, CROSS[j][1] + (CROSS[j + 1][1] - CROSS[j][1]) * u] as [number, number];
        const p = projLL(c, ...toLL(m));
        return <ShipIcon key={i} x={p.x + 26 * Math.sin(i * 2.1)} y={p.y + 18 * (i % 2)} col={COL.russia} o={win(t, T.shuruaat + 0.05 * i, T.sinop + 0.5, 0.3, 0.4) * (1 - sinopNear)} s={1.15} />;
      })}
      {(() => { const k = ck, n = CROSS.length - 1, j = Math.min(n - 1, Math.floor(k * n)), u = k * n - j; const p = projLL(c, ...toLL([CROSS[j][0] + (CROSS[j + 1][0] - CROSS[j][0]) * u, CROSS[j][1] + (CROSS[j + 1][1] - CROSS[j][1]) * u])); return (
        <NameBox x={p.x + 40} y={p.y + 30} hi="एडमिरल नख़ीमोव" en="ADMIRAL NAKHIMOV" o={win(t, T.admiral - 0.1, T.khaadi - 0.2, 0.3, 0.3) * (1 - sinopNear)} />); })()}
      <Words t={t} words={[['शुरुआत', T.shuruaat], ['रशिया', 978.29], ['के', 978.76], ['लिए', 978.87], ['शानदार', T.shandaar], ['थी', 979.71]]} y={70} size={110} hl={[4]} hlCol={COL.gold} out={T.admiral - 0.15} en="THE START WAS BRILLIANT FOR RUSSIA" enAt={T.shandaar} />
      <Words t={t} words={[['एडमिरल', T.admiral], ['नख़ीमोव', T.nakhimov], ['सिनोप', T.sinop], ['की', 981.87], ['खाड़ी', T.khaadi], ['में', 982.35]]} y={70} size={104} hl={[1, 2]} hlCol={COL.gold} out={T.turkish - 0.15} en="ADMIRAL NAKHIMOV, IN THE BAY OF SINOP" enAt={T.sinop} />

      {/* Sinop bay */}
      <Pin c={c} lon={SINOP[0]} lat={SINOP[1]} o={win(t, T.sinop + 0.3, CLIP0 + 0.3, 0.3, 0.2) + win(t, CLIP1 - 0.2, T.jeet - 0.15, 0.3, 0.25)} hi="सिनोप" en="SINOP · 30 NOVEMBER 1853" size={34} side="l" col={COL_OT} />
      {OTT_SHIPS.map(([lo, la], i) => { const p = projLL(c, lo, la), burn = clamp01(fire * 1.6 - 0.12 * i); return (
        <React.Fragment key={i}>
          <ShipIcon x={p.x} y={p.y} col={COL_OT} o={sinopNear * win(t, T.sinop, T.akhbaar, 0.3, 0.4) * (1 - 0.55 * burn)} s={1.25} />
          <Fire x={p.x} y={p.y - 30} t={t} i={i} k={burn * sinopNear * win(t, T.tabaah - 0.3, T.akhbaar, 0.2, 0.4)} />
        </React.Fragment>); })}
      {RU_SHIPS.map(([lo, la], i) => { const p = projLL(c, lo, la), o = sinopNear * win(t, T.sinop + 0.2 + 0.08 * i, T.akhbaar, 0.3, 0.4); return (
        <React.Fragment key={i}>
          <ShipIcon x={p.x} y={p.y} col={COL.russia} o={o} s={1.25} />
          <Flash x={p.x - 30} y={p.y - 20} t={t} i={i} on={o * flashOn} />
        </React.Fragment>); })}
      {[0, 1, 2].map((i) => { const p = projLL(c, ...OTT_SHIPS[i * 2]); return (
        <div key={i} style={{ position: 'absolute', left: p.x - 960, top: p.y - 560, width: 1920, height: 1080, opacity: sinopNear }}>
          <Burst t={t} t0={T.tabaah + 0.05 + 0.18 * i} col="#ffb347" col2="#fff2c0" n={44} dur={0.8} />
        </div>); })}
      <Atmos kind="smoke" t={t} t0={T.tabaah} amt={0.55 * sinopNear * win(t, T.tabaah, T.akhbaar, 0.6, 0.6)} />
      <Words t={t} words={[['टर्किश', T.turkish], ['बेड़ा', T.beda], ['तबाह', T.tabaah], ['कर', 983.65], ['देता', 983.78], ['है', 984.07]]} y={70} size={112} hl={[2]} hlCol={COL_OT} out={CLIP0 + 0.25} en="DESTROYS THE TURKISH FLEET" enAt={T.tabaah} />

      {/* the shells */}
      <Clip T0={S49_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V16.mp4" from={2.25} rate={1} enter="dive" exit="dive" ax={960} ay={560} tilt={c.tilt} grade="contrast(1.06) saturate(0.85)" />
      {inClip && (
        <>
          <Words t={t} words={[['रशियन', T.rjahaz], ['जहाज़', 985.0], ['ऐसे', T.aise], ['गोले', T.gole], ['दाग़ते', T.daagte], ['हैं', 986.51]]} y={840} size={104} hl={[3]} hlCol={COL.gold} out={T.jo - 0.12} en="RUSSIAN SHIPS FIRE SHELLS" enAt={T.gole} />
          <Words t={t} words={[['जो', T.jo], ['टकराते', T.takraate], ['ही', 987.53], ['फट', T.phat], ['जाते', 987.95], ['हैं', 988.25]]} y={840} size={110} hl={[3]} hlCol={COL.gold} out={CLIP1 - 0.25} en="THAT BURST ON IMPACT" enAt={T.phat} />
          <Chip x={1540} y={170} o={win(t, T.gole, CLIP1 - 0.3, 0.3, 0.2)} hi="फटने वाले गोले" en="EXPLOSIVE SHELLS · PAIXHANS GUNS" col={COL.gold} size={38} />
          <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
        </>
      )}

      {/* the victory turns upside down */}
      {(() => { const o = win(t, T.jeet - 0.1, T.akhbaar, 0.3, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 520, transform: `translate(-50%, -50%) rotate(${180 * jeetRot}deg) scale(${0.9 + 0.1 * back(clamp01((t - T.jeet + 0.1) / 0.4))})`, opacity: o, padding: '10px 40px 6px', borderRadius: 16, background: 'rgba(8,10,14,0.82)', border: `5px solid ${jeetRot > 0.5 ? COL.russia : COL.gold}`, textAlign: 'center', boxShadow: '0 14px 40px rgba(0,0,0,0.7)' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 96, color: jeetRot > 0.5 ? COL.russia : COL.gold, lineHeight: 1.1 }}>जीत</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 24, letterSpacing: 8, color: '#fff' }}>VICTORY</div>
        </div>) : null; })()}
      <Words t={t} words={[['पर', T.par], ['ये', 988.89], ['जीत', T.jeet], ['उल्टी', T.ulti], ['पड़ती', T.padti], ['है', 990.35]]} y={70} size={112} hl={[2, 3]} hlCol={COL.russia} out={T.britain - 0.12} en="BUT THE VICTORY BACKFIRES" enAt={T.ulti} />

      {/* a London paper */}
      {(() => { const k = clamp01((t - T.britain + 0.05) / 0.5), o = win(t, T.britain - 0.05, T.britain2 + 0.2, 0.2, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 560, width: 860, transform: `translate(-50%, -50%) translateY(${(1 - back(k)) * 500}px) rotate(${-4 + 2 * (1 - k)}deg) scale(${1 + 0.04 * clamp01((t - T.narsanhaar) / 1.2)})`, opacity: o, background: PAPER, borderRadius: 6, padding: '22px 36px 26px', boxShadow: '0 24px 60px rgba(0,0,0,0.75)', color: '#1d1a14' }}>
          <div style={{ fontFamily: 'RUSerif', fontSize: 64, textAlign: 'center', lineHeight: 1, letterSpacing: 2 }}>The Morning Paper</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '3px double #1d1a14', borderBottom: '3px double #1d1a14', margin: '10px 0 16px', padding: '4px 0', fontFamily: EN, fontWeight: 700, fontSize: 15, letterSpacing: 3 }}>
            <span>LONDON</span><span>DECEMBER 1853</span><span>ONE PENNY</span>
          </div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 96, textAlign: 'center', lineHeight: 1.1, color: '#8e1020', opacity: clamp01((t - T.narsanhaar + 0.1) / 0.3) }}>सिनोप का नरसंहार</div>
          <div style={{ fontFamily: 'RUSerif', fontSize: 50, textAlign: 'center', lineHeight: 1.1, marginTop: 4, opacity: clamp01((t - T.narsanhaar) / 0.3) }}>THE MASSACRE OF SINOPE</div>
          <div style={{ display: 'flex', gap: 18, marginTop: 18 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ flex: 1 }}>{[0, 1, 2, 3, 4].map((j) => <div key={j} style={{ height: 7, margin: '7px 0', background: '#1d1a1444', width: `${78 + 22 * rnd(i * 7 + j)}%` }} />)}</div>)}
          </div>
          <div style={{ position: 'absolute', right: 14, bottom: 6, fontFamily: EN, fontSize: 11, letterSpacing: 2, color: '#1d1a1499' }}>ILLUSTRATIVE · NOT A REAL PAGE</div>
        </div>) : null; })()}
      <Words t={t} words={[['ब्रिटेन', T.britain], ['के', 991.22], ['अख़बार', T.akhbaar], ['इसे', 991.84], ['नरसंहार', T.narsanhaar], ['कहते', T.kehte], ['हैं', 993.22]]} y={70} size={104} hl={[0, 4]} hlCol={COL.russia} out={T.britain2 - 0.12} en="BRITISH PAPERS CALL IT A MASSACRE" enAt={T.narsanhaar} />

      {/* Britain and France */}
      <MapLabel c={c} lon={-2.2} lat={53.4} hi="ब्रिटेन" en="BRITAIN" size={34} col="#fff" o={win(t, T.britain2 + 0.2, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={2.4} lat={46.6} hi="फ़्रांस" en="FRANCE" size={34} col="#fff" o={win(t, T.france + 0.2, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={33.5} lat={39.4} hi="ऑटोमन" en="OTTOMAN EMPIRE" size={30} col="#ffd8b8" o={win(t, T.turks2 - 0.2, NEVER, 0.3, 0.1)} />
      {(() => { const p = projLL(c, 30.8, 43.8); return <Chip x={p.x + 30} y={p.y - 110} o={win(t, T.taqatwar - 0.1, T.to + 0.3, 0.3, 0.4)} hi="रशिया और ताक़तवर?" en="A STRONGER RUSSIA?" col={COL.russia} size={34} />; })()}
      {(() => { const p = projLL(c, 27.95, 43.2), o = win(t, T.yuddh, NEVER, 0.3, 0.1); return <Chip x={p.x + 40} y={p.y - 120} o={o} hi="युद्ध · 1854" en="BRITAIN AND FRANCE AT WAR WITH RUSSIA" col={COL.gold} size={34} />; })()}
      <Words t={t} words={[['ब्रिटेन', T.britain2], ['और', 994.11], ['फ़्रांस', T.france], ['नहीं', T.nahi], ['चाहते', T.chahte], ['थे', 995.33]]} y={70} size={110} hl={[0, 2]} hlCol={COL.gold} out={T.turks2 - 0.4} en="BRITAIN AND FRANCE DID NOT WANT" enAt={T.nahi} />
      <Words t={t} words={[['कि', 995.53], ['तुर्क्स', T.turks2], ['की', 996.16], ['क़ीमत', T.keemat], ['पर', 996.62], ['रशिया', T.russia3], ['और', 997.6], ['ताक़तवर', T.taqatwar], ['हो', 998.32]]} y={70} size={92} hl={[1, 5, 7]} hlCol={COL.russia} out={T.to - 0.12} en="RUSSIA GROWING STRONGER AT THE TURKS' EXPENSE" enAt={T.russia3} />
      <Words t={t} words={[['तो', T.to], ['वो', T.wo], ['भी', T.bhi], ['युद्ध', T.yuddh], ['में', 999.82], ['कूद', T.kood], ['पड़ते', T.padte], ['हैं', 1000.58]]} y={70} size={110} hl={[3, 5]} hlCol={COL.gold} en="SO THEY JUMP INTO THE WAR TOO" enAt={T.yuddh} />

      <YearTag v={year} o={inClip ? 0 : 1} />
      <PrevEnd src="russia/fx/s48_end.jpg" t={t} t0={S49_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Nicholas I: AI illustration · Sinop: AI video`} />
    </AbsoluteFill>
  );
};

const toLL = ([x, y]: [number, number] | number[]): [number, number] => [x / 6378137 * 180 / Math.PI, (2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2) * 180 / Math.PI];
