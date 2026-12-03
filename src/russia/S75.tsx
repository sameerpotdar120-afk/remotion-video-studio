import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapCard, Pin, PrevEnd, Shade, Tok, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 75 (25:29.24–25:51.36): "Duma ke sadasya Tsar ke paas jaate hain, kehte hain: aji, sarkar banaiye jis par janta
 * bharosa kare. Tsar mana kar deta hai. Darbar ki izzat girti jaati hai. Aur December 1916 mein shahi parivar ke sabse
 * kareebi Rasputin ki hatya ho jaati hai. Ab sirf ek chingari ki zaroorat thi. 8 March 1917..."
 * Petrograd: from the Duma (Tauride Palace) a dotted road to the Tsar at Tsarskoye Selo, a demand on paper → REFUSED,
 * the paper tears → the court's standing drains under the crown → December 1916: Rasputin rises at the Moika (Yusupov)
 * Palace and is struck out → night over Petrograd, one spark → 8 March 1917. */
export const S75_T0 = 1529.24, S75_T1 = 1551.36;
export const S75_DUR = S75_T1 - S75_T0;
const T = {
  duma: 1528.91, sadasya: 1529.42, zaar: 1529.92, jaate: 1530.64, kehte: 1531.36, sarkar: 1532.54, janta: 1533.88,
  bharosa: 1534.34, zaar2: 1535.5, mana: 1535.9, darbar: 1537.16, izzat: 1537.78, girti: 1538.22, aur: 1539.68,
  december: 1539.88, y1916: 1540.36, shahi: 1541.78, kareebi: 1543.16, rasputin: 1543.6, hatya: 1544.68, ab: 1545.88,
  chingari: 1547.5, zaroorat: 1548.2, d8: 1548.76, march: 1549.68, y1917: 1550.1,
};
const NEVER = 99999;
const TAURIDE: [number, number] = [30.3755, 59.948], TSARSKOYE: [number, number] = [30.393, 59.721];
const MOIKA: [number, number] = [30.2989, 59.9295], CENTRE: [number, number] = [30.33, 59.935];
const ROAD = curve([[30.3755, 59.948], [30.36, 59.9], [30.33, 59.85], [30.37, 59.78], [30.393, 59.721]], 20);

// prettier-ignore
const KEYS: CK[] = [
  K(1529.24, 37.5, 54.8, 1750, 31),    // where scene 74 ended
  K(1530.6, 30.42, 59.83, 95, 34),     // Petrograd and Tsarskoye Selo
  K(1537.0, 30.44, 59.83, 100, 34),
  K(1540.6, 30.31, 59.93, 14, 38),     // the Moika
  K(1545.6, 30.305, 59.931, 15, 38),
  K(1548.6, 30.33, 59.935, 30, 36),    // the city at night
  K(1551.36, 30.34, 59.935, 24, 38),
];

export const S75: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S75_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.2);
  const tsar = projLL(c, ...TSARSKOYE), moika = projLL(c, ...MOIKA), centre = projLL(c, ...CENTRE);
  const night = win(t, T.ab - 0.3, NEVER, 0.8, 0.1);
  const refuse = clamp01((t - T.mana + 0.05) / 0.3);

  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: COL.russia, o: 0.28 * (1 - clamp01((t - S75_T0) / 1.0)), line: 0 }];
  const lines: LineSpec[] = [
    { ring: ROAD, f: inOut(clamp01((t - T.sadasya) / 1.4)), col: COL.gold, w: 6, dash: '3 12', head: true, glow: true, o: win(t, T.sadasya - 0.1, T.darbar + 0.4, 0.2, 0.5) },
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={0.55 * night} />
      <Shade c={c} />

      {/* the Duma goes to the Tsar */}
      <Pin c={c} lon={TAURIDE[0]} lat={TAURIDE[1]} o={win(t, S75_T0 + 0.6, T.darbar + 0.4, 0.3, 0.4)} hi="ड्यूमा" en="TAURIDE PALACE · PETROGRAD" size={34} side="r" col={COL.gold} />
      <MapCard src={IMG('03')} asp={ASP('03')} t={t} t0={T.zaar - 0.1} t1={T.aur + 0.2} x={tsar.x + 250} bottom={tsar.y + 160} h={330} hi="ज़ार निकोलस" en="TSARSKOYE SELO" />
      {(() => { const o = win(t, T.kehte - 0.15, T.darbar + 0.2, 0.25, 0.4), k = clamp01((t - T.kehte + 0.15) / 0.45), rip = clamp01((t - T.mana - 0.3) / 0.5); return o > 0 ? (
        <div style={{ position: 'absolute', left: 300, top: 330, width: 560, transform: `rotate(-3deg) translateY(${(1 - back(k)) * 80}px)`, opacity: o }}>
          {[0, 1].map((half) => (
            <div key={half} style={{ position: half ? 'absolute' : 'relative', left: 0, top: 0, width: '100%', clipPath: half ? 'polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 50% 60%, 47% 35%)' : 'polygon(0 0, 52% 0, 47% 35%, 50% 60%, 46% 100%, 0 100%)',
              transform: `translate(${(half ? 1 : -1) * 40 * rip}px, ${20 * rip}px) rotate(${(half ? 1 : -1) * 6 * rip}deg)` }}>
              <div style={{ padding: '24px 30px 28px', background: '#EDE3CC', borderRadius: 6, boxShadow: '0 18px 40px rgba(0,0,0,0.6)', color: '#2a2118' }}>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>THE DUMA → THE TSAR · 1916</div>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, lineHeight: 1.15, marginTop: 6 }}>माँग: ऐसी सरकार</div>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, lineHeight: 1.15, color: '#8a6a14', opacity: clamp01((t - T.janta + 0.1) / 0.3) }}>जिस पर जनता भरोसा करे</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.russia, marginTop: 6 }}>A GOVERNMENT THE PEOPLE CAN TRUST</div>
              </div>
            </div>))}
          {refuse > 0 ? (
            <div style={{ position: 'absolute', left: 280, top: 70, transform: `translate(-50%, -50%) rotate(-12deg) scale(${1.6 - 0.6 * back(refuse)})`, opacity: refuse * (1 - clamp01((t - T.mana - 0.3) / 0.4) * 0.3), padding: '4px 26px 2px', border: `7px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(237,227,204,0.15)' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, lineHeight: 1.1, color: COL.russia }}>मना</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.russia, textAlign: 'center' }}>REFUSED</div>
            </div>) : null}
        </div>) : null; })()}
      <Words t={t} words={[['दूमा', T.duma], ['के', 1529.28], ['सदस्य', T.sadasya], ['ज़ार', T.zaar], ['के', 1530.3], ['पास', 1530.44], ['जाते', T.jaate], ['हैं', 1530.94]]} y={70} size={104} hl={[0, 3]} hlCol={COL.gold} out={T.kehte - 0.06} en="MEMBERS OF THE DUMA GO TO THE TSAR" enAt={T.zaar} />
      <Words t={t} words={[['कहते', T.kehte], ['हैं,', 1531.72], ['अजी', 1532.22], ['सरकार', T.sarkar], ['बनाइए', 1532.92], ['जिस', 1533.3], ['पर', 1533.72], ['जनता', T.janta], ['भरोसा', T.bharosa], ['करे', 1534.8]]} y={70} size={96} hl={[3, 7, 8]} hlCol={COL.gold} out={T.zaar2 - 0.06} en="'FORM A GOVERNMENT THE PEOPLE TRUST'" enAt={T.sarkar} />
      <Words t={t} words={[['ज़ार', T.zaar2], ['मना', T.mana], ['कर', 1536.24], ['देता', 1536.4], ['है', 1536.68]]} y={70} size={120} hl={[1]} hlCol={COL.russia} out={T.darbar - 0.06} en="THE TSAR SAYS NO" enAt={T.mana} />

      {/* the court's standing falls */}
      {(() => { const o = win(t, T.darbar - 0.1, T.december + 0.3, 0.25, 0.4); if (o <= 0) return null; const k = inOut(clamp01((t - T.girti + 0.1) / 1.3));
        return (
          <div style={{ position: 'absolute', left: 300, top: 300, width: 560, opacity: o, padding: '20px 26px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: '1.5px solid rgba(255,255,255,0.18)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ position: 'relative', width: 150, height: 150, transform: `rotate(${-14 * k}deg) translateY(${18 * k}px)`, filter: `saturate(${1 - 0.7 * k}) brightness(${1 - 0.35 * k})` }}>
                <Tok src={IMG('96')} asp={ASP('96')} x={75} y={140} h={130} o={1} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>दरबार की इज़्ज़त</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>THE COURT'S STANDING</div>
                <div style={{ height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.12)', marginTop: 14, overflow: 'hidden' }}>
                  <div style={{ width: `${(1 - 0.85 * k) * 100}%`, height: '100%', borderRadius: 9, background: k > 0.5 ? COL.russia : COL.gold }} />
                </div>
              </div>
            </div>
          </div>);
      })()}
      <Words t={t} words={[['दरबार', T.darbar], ['की', 1537.64], ['इज़्ज़त', T.izzat], ['गिरती', T.girti], ['जाती', 1538.68], ['है', 1539.0]]} y={70} size={110} hl={[0, 2, 3]} hlCol={COL.russia} out={T.aur - 0.06} en="THE COURT LOSES ITS STANDING" enAt={T.girti} />

      {/* Rasputin */}
      <Pin c={c} lon={MOIKA[0]} lat={MOIKA[1]} o={win(t, T.december, T.ab + 0.4, 0.3, 0.4)} hi="मोइका पैलेस" en="YUSUPOV PALACE ON THE MOIKA" size={32} side="l" col={COL.gold} />
      <MapCard src={IMG('81')} asp={ASP('81')} t={t} t0={T.rasputin - 0.15} t1={T.ab + 0.4} x={moika.x + 260} bottom={moika.y + 170} h={360} hi="रासपुतिन" en="RASPUTIN · KILLED DECEMBER 1916" bar={t > T.hatya ? COL.russia : COL.gold} imgFilter={`contrast(1.06) saturate(${0.92 - 0.8 * clamp01((t - T.hatya) / 0.5)})`} />
      {(() => { const k = clamp01((t - T.hatya) / 0.35), o = win(t, T.hatya, T.ab + 0.4, 0.05, 0.4); return o > 0 ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }}>
          <line x1={moika.x + 150} y1={moika.y - 140} x2={moika.x + 150 + 220 * k} y2={moika.y - 140 + 220 * k} stroke={COL.russia} strokeWidth={12} strokeLinecap="round" />
          <line x1={moika.x + 370} y1={moika.y - 140} x2={moika.x + 370 - 220 * clamp01(k * 1.4 - 0.4)} y2={moika.y - 140 + 220 * clamp01(k * 1.4 - 0.4)} stroke={COL.russia} strokeWidth={12} strokeLinecap="round" />
        </svg>) : null; })()}
      <AiTag o={win(t, T.rasputin + 0.2, T.ab + 0.2, 0.2, 0.2)} text="IMAGE" />
      <Words t={t} words={[['और', T.aur], ['दिसंबर', T.december], ['1916', T.y1916], ['में', 1541.14]]} y={70} size={120} hl={[1, 2]} hlCol={COL.gold} out={T.shahi - 0.06} en="AND IN DECEMBER 1916..." enAt={T.y1916} />
      <Words t={t} words={[['शाही', T.shahi], ['परिवार', 1542.16], ['के', 1542.54], ['सबसे', 1542.74], ['क़रीबी', T.kareebi], ['रासपुतिन', T.rasputin], ['की', 1544.46], ['हत्या', T.hatya], ['हो', 1545.12], ['जाती', 1545.22], ['है', 1545.5]]} y={70} size={92} hl={[4, 5, 7]} hlCol={COL.russia} out={T.ab - 0.06} en="RASPUTIN, CLOSEST TO THE ROYAL FAMILY, IS MURDERED" enAt={T.rasputin} />

      {/* one spark */}
      {(() => { const o = win(t, T.chingari - 0.2, NEVER, 0.2, 0.1); if (o <= 0) return null; const k = t - T.chingari;
        return (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }}>
            <defs><radialGradient id="spk"><stop offset="0" stopColor="#fff6d0" /><stop offset="0.35" stopColor="#ffb238" /><stop offset="1" stopColor="rgba(255,120,30,0)" /></radialGradient></defs>
            <circle cx={centre.x} cy={centre.y} r={70 + 22 * Math.sin(k * 11) + 50 * clamp01(k / 2)} fill="url(#spk)" />
            {Array.from({ length: 22 }).map((_, i) => { const a = i * 2.39996, ph = ((k * 1.3 + i * 0.137) % 1 + 1) % 1, d = 30 + 230 * ph;
              return <circle key={i} cx={centre.x + Math.cos(a) * d} cy={centre.y + Math.sin(a) * d * 0.7 - 40 * ph} r={5 * (1 - ph) + 0.8} fill="#ffcf6b" opacity={1 - ph} />; })}
          </svg>);
      })()}
      <Words t={t} words={[['अब', T.ab], ['सिर्फ़', 1546.7], ['एक', 1547.24], ['चिंगारी', T.chingari], ['की', 1548.04], ['ज़रूरत', T.zaroorat], ['थी', 1548.6]]} y={70} size={110} hl={[3]} hlCol={COL.gold} out={T.d8 - 0.06} en="NOW IT NEEDED JUST ONE SPARK" enAt={T.chingari} />

      {/* 8 March 1917 */}
      {(() => { const o = win(t, T.d8 - 0.05, NEVER, 0.15, 0.1), k = clamp01((t - T.d8 + 0.05) / 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 640, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * back(k)})`, opacity: o, padding: '14px 40px 12px', borderRadius: 16, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.russia}`, textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 120, lineHeight: 1, color: '#fff' }}>8 <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 96, color: COL.russia, opacity: clamp01((t - T.march + 0.1) / 0.25) }}>मार्च</span> <span style={{ opacity: clamp01((t - T.y1917 + 0.1) / 0.25) }}>1917</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 3, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>8 MARCH 1917 · 23 FEBRUARY IN RUSSIA'S OLD CALENDAR</div>
        </div>) : null; })()}
      <Words t={t} words={[['8', T.d8], ['मार्च', T.march], ['1917', T.y1917]]} y={70} size={130} hl={[1]} hlCol={COL.russia} en="8 MARCH 1917" enAt={T.march} />

      <YearTag v={yearAt([[S75_T0, 1916], [T.y1917, 1917]], t)} o={win(t, T.december, T.d8, 0.3, 0.2)} />
      <PrevEnd src="russia/fx/s74_end.jpg" t={t} t0={S75_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · Nicholas II, Rasputin: AI illustration`} />
    </AbsoluteFill>
  );
};
