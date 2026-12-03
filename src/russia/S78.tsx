import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Credit, IMG, K, LineSpec, MapBoard, MapCard, PLATE, Pin, PrevEnd, Shade, Shot, Tok, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 78 (26:46.42–26:54.67): "...apni aur apne bete ki taraf se gaddi chhod deta hai, apne bhai Michael ke haq mein.
 * Agle din Michael taaj lene se mana kar deta hai."
 * The carriage at Pskov pops up: Nicholas signs, the abdication paper ticks "for himself" and "for his son" → back on the
 * map the crown travels from Pskov to his brother Michael in Petrograd → the next day, 16 March: Michael says no, the crown
 * is stamped REFUSED and sinks into the map. */
export const S78_T0 = 1606.42, S78_T1 = 1614.67;
export const S78_DUR = S78_T1 - S78_T0;
const T = {
  apni: 1606.92, aur: 1607.31, apne: 1607.57, bete: 1607.83, taraf: 1608.29, gaddi: 1608.75, chhod: 1609.09, deta: 1609.41,
  apne2: 1610.06, bhai: 1610.33, michael: 1610.62, haq: 1611.24, agle: 1612.0, din: 1612.28, michael2: 1612.5, taaj: 1612.94,
  lene: 1613.36, mana: 1613.84, kar: 1614.08,
};
const NEVER = 99999;
const SHOT0 = 1606.5, SHOT1 = 1609.95;
const PSKOV: [number, number] = [28.33, 57.82], PETRO: [number, number] = [30.33, 59.935];
const HANDOVER = curve([PSKOV, [28.9, 59.2], PETRO], 20);

// prettier-ignore
const KEYS: CK[] = [
  K(1606.42, 28.40, 57.83, 380, 36),   // where scene 77 ended
  K(1609.6, 28.6, 58.1, 600, 33),
  K(1610.6, 29.33, 59.25, 850, 31),    // Pskov and Petrograd
  K(1612.4, 29.6, 59.5, 760, 32),
  K(1614.67, 29.85, 59.68, 640, 33),
];

export const S78: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S78_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.15);
  const psk = projLL(c, ...PSKOV), pet = projLL(c, ...PETRO);
  const mapO = 1 - win(t, SHOT0, SHOT1, 0.3, 0.3);

  // the crown's road from Pskov to Michael
  const fRoad = inOut(clamp01((t - T.apne2 + 0.1) / (T.haq - T.apne2 + 0.2)));
  const lines: LineSpec[] = [
    { ring: HANDOVER, f: fRoad, col: COL.gold, w: 5, dash: '12 8', head: true, glow: true, o: win(t, T.apne2 - 0.2, NEVER, 0.2, 0.1) * (1 - 0.6 * clamp01((t - T.mana) / 0.4)) },
  ];
  const crownP = (() => { const a = projLL(c, ...PSKOV), b = projLL(c, ...PETRO), k = fRoad;
    return { x: a.x + (b.x - a.x) * k + Math.sin(k * Math.PI) * -60, y: a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 70 - 20 - 60 * k }; })();
  const refuse = clamp01((t - T.mana + 0.1) / 0.3), sink = clamp01((t - T.kar - 0.15) / 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} lines={lines} />
      <Shade c={c} />

      {/* the carriage: Nicholas signs */}
      <Shot t={t} t0={SHOT0} t1={SHOT1} enter="popup" exit="fold" ax={psk.x} ay={psk.y} tilt={c.tilt} push={0.07} truck={0.8} fx="none"
        grade="contrast(1.05) saturate(0.9)"
        layers={[
          { src: PLATE('84'), x: -60, y: 0, w: 2040, depth: 10 },
          { src: IMG('86'), x: 900, y: 360, w: 1120, depth: 60, filter: 'brightness(0.95)' },
        ]} />
      <AiTag o={win(t, SHOT0 + 0.3, SHOT1 - 0.2, 0.2, 0.2)} text="IMAGE" />
      {(() => { const o = win(t, T.apni - 0.2, SHOT1 - 0.1, 0.25, 0.3), k = clamp01((t - T.apni + 0.2) / 0.45); if (o <= 0) return null;
        const row = (at: number, hi: string, en: string) => { const kk = clamp01((t - at + 0.05) / 0.3); return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, opacity: clamp01((t - at + 0.15) / 0.25) }}>
            <div style={{ width: 40, height: 40, border: '3px solid #2a2118', borderRadius: 4, position: 'relative' }}>
              <svg width={40} height={40} style={{ position: 'absolute', left: 0, top: 0 }}><path d="M7 21 L16 30 L34 8" stroke={COL.russia} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={50} strokeDashoffset={50 * (1 - kk)} /></svg>
            </div>
            <div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, lineHeight: 1.1 }}>{hi}</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(42,33,24,0.7)' }}>{en}</div>
            </div>
          </div>); };
        const sig = clamp01((t - T.gaddi) / 0.9);
        return (
          <div style={{ position: 'absolute', left: 150, top: 240, width: 620, transform: `rotate(-2deg) translateY(${(1 - back(k)) * 80}px)`, opacity: o }}>
            <div style={{ padding: '20px 28px 22px', background: '#EDE3CC', borderRadius: 4, boxShadow: '0 18px 40px rgba(0,0,0,0.6)', color: '#2a2118', borderTop: `10px solid ${COL.russia}` }}>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>ABDICATION · PSKOV · 15 MARCH 1917</div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, lineHeight: 1.15, marginTop: 4 }}>गद्दी का त्याग</div>
              {row(T.apni, 'अपनी तरफ़ से', 'FOR HIMSELF')}
              {row(T.bete, 'बेटे अलेक्सेई की तरफ़ से', 'FOR HIS SON ALEXEI, 12')}
              <svg width={300} height={70} style={{ marginTop: 10, display: 'block' }}>
                <path d="M8 46 C 30 10, 44 60, 64 30 S 96 8, 104 44 C 112 64, 130 20, 150 34 S 190 52, 206 28 C 220 10, 236 50, 262 36 L 290 30" stroke="#1b2a52" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - sig)} />
                <line x1={0} y1={60} x2={300} y2={60} stroke="rgba(42,33,24,0.4)" strokeWidth={2} />
              </svg>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>NICHOLAS</div>
            </div>
          </div>);
      })()}
      <Words t={t} words={[['अपनी', T.apni], ['और', T.aur], ['अपने', T.apne], ['बेटे', T.bete], ['की', 1608.11], ['तरफ़', T.taraf], ['से', 1608.49]]} y={70} size={104} hl={[0, 3]} hlCol={COL.gold} out={T.gaddi - 0.06} en="FOR HIMSELF AND FOR HIS SON..." enAt={T.bete} />
      <Words t={t} words={[['गद्दी', T.gaddi], ['छोड़', T.chhod], ['देता', T.deta], ['है,', 1609.71]]} y={70} size={130} hl={[0, 1]} hlCol={COL.russia} out={T.apne2 - 0.06} en="...HE GIVES UP THE THRONE" enAt={T.chhod} />

      {/* the crown goes to Michael */}
      <Pin c={c} lon={PSKOV[0]} lat={PSKOV[1]} o={mapO * win(t, SHOT1 - 0.1, T.agle + 0.3, 0.3, 0.4)} hi="प्स्कोव" en="PSKOV" size={28} side="l" />
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={mapO * win(t, SHOT1, NEVER, 0.3, 0.1)} hi="पेत्रोग्राद" en="PETROGRAD" size={30} side="l" col={COL.gold} />
      <MapCard src={IMG('87')} asp={ASP('87')} t={t} t0={T.michael - 0.15} x={pet.x + 300} bottom={pet.y + 330} h={300} hi="माइकल" en="GRAND DUKE MICHAEL · HIS BROTHER" bar={COL.gold} crop={1.7} />
      {(() => { const o = win(t, T.apne2 - 0.1, NEVER, 0.25, 0.1); if (o <= 0) return null; return (
        <div style={{ position: 'absolute', left: crownP.x, top: crownP.y, opacity: o }}>
          <Tok src={IMG('96')} asp={ASP('96')} x={0} y={0} h={110} o={1} pop={clamp01((t - T.apne2 + 0.1) / 0.4)} glow={0.8 * (1 - refuse)} sink={sink} />
          {refuse > 0 && (
            <div style={{ position: 'absolute', left: 0, top: -60, transform: `translate(-50%, -50%) rotate(-12deg) scale(${1.6 - 0.6 * back(refuse)})`, opacity: refuse, padding: '4px 18px 2px', border: `5px solid ${COL.russia}`, borderRadius: 8, background: 'rgba(237,227,204,0.92)', whiteSpace: 'nowrap' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 54, lineHeight: 1.1, color: COL.russia }}>मना</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: COL.russia, textAlign: 'center' }}>REFUSED</div>
            </div>)}
        </div>); })()}
      <Words t={t} words={[['अपने', T.apne2], ['भाई', T.bhai], ['माइकल', T.michael], ['के', 1611.11], ['हक़', T.haq], ['में', 1611.4]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.agle - 0.06} en="IN FAVOUR OF HIS BROTHER MICHAEL" enAt={T.michael} />

      {/* the next day: Michael says no */}
      {(() => { const o = win(t, T.agle - 0.1, NEVER, 0.25, 0.1), k = clamp01((t - T.agle + 0.1) / 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1560, top: 300, transform: `translate(-50%, 0) scale(${0.7 + 0.3 * back(k)})`, opacity: o, padding: '10px 30px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.russia}`, textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 76, lineHeight: 1, color: '#fff', whiteSpace: 'nowrap' }}>16 <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 62, color: COL.russia }}>मार्च</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>THE NEXT DAY · 1917</div>
        </div>) : null; })()}
      <Words t={t} words={[['अगले', T.agle], ['दिन', T.din], ['माइकल', T.michael2], ['ताज', T.taaj], ['लेने', T.lene], ['से', 1613.64], ['मना', T.mana], ['कर', T.kar], ['देता', 1614.26], ['है', 1614.44]]} y={70} size={96} hl={[2, 3, 6]} hlCol={COL.russia} en="THE NEXT DAY, MICHAEL REFUSES THE CROWN" enAt={T.mana} />

      <YearTag v={1917} o={win(t, S78_T0 + 0.3, NEVER, 0.3, 0.1) * mapO} />
      <PrevEnd src="russia/fx/s77_end.jpg" t={t} t0={S78_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · carriage, Nicholas II, Michael, crown: AI illustration · dates in the new calendar`} />
    </AbsoluteFill>
  );
};
