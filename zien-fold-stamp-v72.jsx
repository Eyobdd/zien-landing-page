import { useState, useEffect, useRef, useCallback } from "react";

const T = {
  bg: "#111111", surface: "#1a1a1a", surfaceRaised: "#222222",
  cream: "#e8d8d5", creamDim: "rgba(232,216,213,0.5)", creamFaint: "rgba(232,216,213,0.15)",
  sage: "#7d9181", sageFaint: "rgba(125,145,129,0.15)",
  textSecondary: "#8a807d", textMuted: "#5a5654", border: "#2a2a2a", frameStroke: "#3a3a3a",
};

const RATINGS = {
  "-2": { color: "#252525", label: "-2 difficult", arrow: "down" },
  "-1": { color: "#353535", label: "-1 tough", arrow: "downRight" },
  "0":  { color: "#454545", label: "0 neutral", arrow: "right" },
  "1":  { color: "#4a5c4e", label: "+1 good", arrow: "upRight" },
  "2":  { color: "#3d4a40", label: "+2 great", arrow: "up" },
};

const arrowFns = {
  up: (sz, c, o) => (<svg width={sz} height={sz} viewBox="0 0 48 48" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{opacity:o}}><path d="M24 38 C23.5 34,24.5 28,24 20 C23.8 16,24.2 12,24 10"/><path d="M17 18 C19 15,22 12,24 10 C26 12,29 15,31 18"/></svg>),
  upRight: (sz, c, o) => (<svg width={sz} height={sz} viewBox="0 0 48 48" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{opacity:o}}><path d="M14 34 C20 29,26 23,34 15"/><path d="M25 14 L34 15 L33 24"/></svg>),
  right: (sz, c, o) => (<svg width={sz} height={sz} viewBox="0 0 48 48" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" style={{opacity:o}}><path d="M10 24 C16 23.5,22 24.5,28 24 C34 23.5,38 24.2,38 24"/></svg>),
  downRight: (sz, c, o) => (<svg width={sz} height={sz} viewBox="0 0 48 48" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{opacity:o}}><path d="M14 14 C20 19,26 25,34 33"/><path d="M25 34 L34 33 L33 24"/></svg>),
  down: (sz, c, o) => (<svg width={sz} height={sz} viewBox="0 0 48 48" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{opacity:o}}><path d="M24 10 C24.5 14,23.5 20,24 28 C24.2 32,23.8 36,24 38"/><path d="M17 30 C19 33,22 36,24 38 C26 36,29 33,31 30"/></svg>),
};
const DrawArrow = ({ type, size, color = T.cream, opacity = 1 }) => (arrowFns[type]||arrowFns.right)(size, color, opacity);

const ZienLogo = ({ size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none" style={{color:T.cream}}>
    <rect x="14" y="17" width="42" height="50" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
    <rect x="22" y="12" width="42" height="50" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
    <circle cx="43" cy="37" r="8" stroke="currentColor" strokeWidth="2" fill="none"/>
    <circle cx="46" cy="37" r="2.5" fill="currentColor"/>
  </svg>
);

function useAnimation(dur) {
  const [phase, setPhase] = useState("idle");
  const [elapsed, setElapsed] = useState(0);
  const raf = useRef(null); const st = useRef(null);
  const play = useCallback(() => {
    setPhase("playing"); setElapsed(0); st.current = performance.now();
    const tick = (now) => { const e = now - st.current; setElapsed(Math.min(e, dur)); if (e < dur) raf.current = requestAnimationFrame(tick); else setPhase("done"); };
    raf.current = requestAnimationFrame(tick);
  }, [dur]);
  const reset = useCallback(() => { if (raf.current) cancelAnimationFrame(raf.current); setPhase("idle"); setElapsed(0); }, []);
  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);
  return { phase, elapsed, play, reset };
}

const lerp = (a,b,t) => a+(b-a)*Math.min(1,Math.max(0,t));
const ease = (t) => t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const clamp01 = (t) => Math.min(1,Math.max(0,t));
const rangeT = (el,s,e) => clamp01((el-s)/(e-s));
const springBounce = (t) => { if(t>=1)return 1; return 1-Math.cos(t*Math.PI*3)*Math.pow(1-t,1.5)*0.35; };


// ═══════════════════════════════════════════════════════
// TRANSCRIPT-STYLE PAGE CONTENT
// Mimics the real /zien transcript card layout:
// [mono label] → [serif italic prompt] → [body lines] → gap → repeat
// ═══════════════════════════════════════════════════════
const TranscriptContent = ({ w, h, isMobile, fadeIn = 1 }) => {
  const pad = isMobile ? 12 : 18;
  const innerW = w - pad * 2;

  // Layout definition: type determines styling
  const items = [
    // Prompt 1
    { type: "label", y: 14, w: 0.28, h: 1.5 },
    { type: "prompt", y: 24, w: 0.75, h: 3.5 },
    { type: "body", y: 38, w: 0.94, h: 2 },
    { type: "body", y: 47, w: 0.88, h: 2 },
    { type: "body", y: 56, w: 0.72, h: 2 },
    { type: "body", y: 65, w: 0.45, h: 2 },
    // Prompt 2
    { type: "label", y: 82, w: 0.28, h: 1.5 },
    { type: "prompt", y: 92, w: 0.65, h: 3.5 },
    { type: "body", y: 106, w: 0.92, h: 2 },
    { type: "body", y: 115, w: 0.85, h: 2 },
    { type: "body", y: 124, w: 0.78, h: 2 },
    { type: "body", y: 133, w: 0.6, h: 2 },
    { type: "body", y: 142, w: 0.35, h: 2 },
  ];

  const getStyle = (type) => {
    switch (type) {
      case "label": return { bg: T.sage, opacity: 0.4, radius: 1 };
      case "prompt": return { bg: T.cream, opacity: 0.55, radius: 1 };
      case "body": return { bg: T.creamDim, opacity: 0.25, radius: 1 };
      default: return { bg: T.creamDim, opacity: 0.25, radius: 1 };
    }
  };

  return (
    <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
      {/* Thin divider between prompt groups */}
      <div style={{ position: "absolute", top: 77 + pad, left: pad, right: pad, height: 1, background: T.creamFaint, opacity: 0.15 * fadeIn }} />

      {items.map((item, i) => {
        const s = getStyle(item.type);
        // Stagger fade-in: each line arrives slightly after the previous
        const stagger = clamp01((fadeIn - i * 0.04) / 0.3);
        const itemOpacity = s.opacity * ease(stagger);
        const drift = lerp(4, 0, ease(stagger));

        return (
          <div key={i} style={{
            position: "absolute",
            top: item.y + pad + drift,
            left: pad,
            width: item.w * innerW,
            height: item.h,
            background: s.bg,
            borderRadius: s.radius,
            opacity: itemOpacity,
          }} />
        );
      })}
    </div>
  );
};


const PaperTex = () => null;

const ChronicleCell = ({ filled, rating, size, highlight, pulse }) => {
  const s = size==="mobile"?{w:38,h:58}:{w:52,h:80}; const r = RATINGS[String(rating)];
  // Pulse: single breathe — sin curve peaks at 0.3, fades to 0 by 1.0
  const glowAmt = pulse ? Math.sin(pulse * Math.PI) * 0.7 : 0;
  return (<div style={{ width:s.w,height:s.h,borderRadius:2, border:filled?`2px solid ${highlight||glowAmt>0.1?T.cream:T.creamDim}`:`2px dashed ${T.frameStroke}`, background:filled?(r?.color||"#454545"):"transparent", display:"flex",alignItems:"center",justifyContent:"center", boxShadow:highlight?`0 0 16px ${T.creamDim}, 0 0 4px ${T.cream}`:glowAmt>0.05?`0 0 ${6+glowAmt*14}px rgba(232,216,213,${glowAmt * 0.5})`:"none", transition:"box-shadow 0.1s ease, border-color 0.3s ease" }}>
    <DrawArrow type={filled?(r?.arrow||"right"):"right"} size={size==="mobile"?18:26} opacity={filled?1:0.1}/>
  </div>);
};

const CalGrid = ({ size, todayFilled, todayRating, todayHighlight, todayPulse, opacity=1 }) => {
  const gap = size==="mobile"?3:6;
  const weeks = [[null,null,null,null,null,null,"today"],[{r:-1},{r:-1},null,null,{r:0},null,null],[null,null,null,null,null,null,null]];
  return (
    <div style={{opacity}}>
      <div style={{display:"flex",justifyContent:"center",gap:10,marginBottom:8}}>
        <span style={{color:T.textMuted,fontSize:14,cursor:"pointer"}}>‹</span>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,letterSpacing:"0.08em",color:T.textSecondary}}>MARCH 2026</span>
        <span style={{color:T.textMuted,fontSize:14,cursor:"pointer"}}>›</span>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap,justifyItems:"center"}}>
        {["M","T","W","T","F","S","S"].map((d,i) => (<span key={i} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:7,color:T.textMuted,marginBottom:2}}>{d}</span>))}
        {weeks.flat().map((cell,i) => {
          if(cell==="today") { if(!todayFilled) return <div key={i} style={{width:size==="mobile"?38:52,height:size==="mobile"?58:80,borderRadius:2,border:`2px dashed ${todayHighlight?T.sage:T.frameStroke}`}}/>; return <ChronicleCell key={i} filled rating={todayRating} size={size} highlight={todayHighlight} pulse={todayPulse}/>; }
          if(cell) return <ChronicleCell key={i} filled rating={cell.r} size={size}/>;
          return <ChronicleCell key={i} filled={false} size={size}/>;
        })}
      </div>
    </div>
  );
};


/*
  v7.3 — Original v7.1 timing + transcript layout, no paper texture, clean cell landing with pulse
*/

const Animation = ({ isMobile, speed = 1, rating = 1 }) => {
  const dur = Math.round(6000 / speed);
  const { phase, elapsed, play, reset } = useAnimation(dur);
  const ms = (v) => Math.round(v / speed);
  const rd = RATINGS[String(rating)];

  const fullW = isMobile ? 180 : 220;
  const fullH = isMobile ? 278 : 340;
  const halfH = fullH / 2;
  const halfW = fullW / 2;

  // Text fade-in during hold
  const tTextIn  = ease(rangeT(elapsed, ms(0), ms(400)));

  const tFL1     = ease(rangeT(elapsed, ms(600), ms(850)));
  const tFold1   = ease(rangeT(elapsed, ms(900), ms(1700)));
  const tFL2     = ease(rangeT(elapsed, ms(1700), ms(1950)));
  const tFold2   = ease(rangeT(elapsed, ms(2000), ms(2800)));
  const tFlip    = ease(rangeT(elapsed, ms(3100), ms(3900)));
  const tStampR  = rangeT(elapsed, ms(4200), ms(4800));
  const tStamp   = tStampR > 0 ? springBounce(tStampR) : 0;
  const tFlash   = rangeT(elapsed, ms(4600), ms(4900));
  const tSlide   = ease(rangeT(elapsed, ms(4800), ms(5100)));
  const tHome    = ease(rangeT(elapsed, ms(5100), ms(5500)));
  const tCellDr  = ease(rangeT(elapsed, ms(5200), ms(5700)));
  const tSettle  = rangeT(elapsed, ms(5300), ms(6000));

  const preFold1  = elapsed < ms(900);
  const fold1Act  = elapsed >= ms(900) && elapsed < ms(1700);
  const fold1Done = elapsed >= ms(1700);
  const preFold2  = fold1Done && elapsed < ms(2000);
  const fold2Act  = elapsed >= ms(2000) && elapsed < ms(2800);
  const fold2Done = elapsed >= ms(2800);
  const flipAct   = elapsed >= ms(3100) && elapsed < ms(3900);
  const flipDone  = elapsed >= ms(3900);

  const showZien = elapsed < ms(5100);
  const showHome = elapsed >= ms(5100);

  const fold1Angle = tFold1 * 180;
  const fold2Angle = tFold2 * 180;
  const flipAngle  = tFlip * 180;
  const stampDrop  = tStamp * 50;
  const slideOff   = tSlide * 600;

  const contW = fold2Done ? halfW : fullW;
  const contH = fold1Done ? halfH : fullH;

  // Recenter
  const tR1 = ease(rangeT(elapsed, ms(1700), ms(2000)));
  const centerOffsetY = (fold1Done && elapsed < ms(2000)) ? lerp(halfH/2, 0, tR1) : 0;
  const tR2 = ease(rangeT(elapsed, ms(2800), ms(3100)));
  const centerOffsetX = (fold2Done && elapsed < ms(3100)) ? lerp(-halfW/2, 0, tR2) : 0;

  const cardBorder = `2px solid ${T.creamDim}`;
  const shadow = tStampR > 0
    ? `0 ${lerp(20,2,tStamp)}px ${lerp(40,4,tStamp)}px rgba(0,0,0,0.6)`
    : `0 4px 24px rgba(0,0,0,0.3)`;

  return (
    <div style={{position:"relative",width:"100%",height:"100%",overflow:"hidden",background:T.bg}}>
      {showZien && (
        <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{position:"relative",transform:`translate(${centerOffsetX}px,${stampDrop+slideOff+centerOffsetY}px)`,perspective:1200,transition:"none"}}>

            <div style={{
              position:"relative",width:contW,height:contH,
              transformStyle:"preserve-3d",
              transform:(flipAct||flipDone)?`rotateY(${flipAngle}deg)`:"none",
              transformOrigin:"center center",
            }}>
              {/* ══════ FRONT FACE ══════ */}
              <div style={{position:"absolute",inset:0,width:contW,height:contH,backfaceVisibility:"hidden"}}>

                {/* PRE-FOLD: transcript page with long hold */}
                {preFold1 && (
                  <div style={{
                    width:fullW,height:fullH,borderRadius:4,
                    border:cardBorder,background:T.surface,
                    overflow:"hidden",position:"relative",boxShadow:shadow,
                  }}>
                    <TranscriptContent w={fullW} h={fullH} isMobile={isMobile} fadeIn={tTextIn} />
                    {tFL1 > 0 && (
                      <>
                        <svg style={{position:"absolute",left:0,top:"50%",width:"100%",height:2,transform:"translateY(-1px)",opacity:tFL1,zIndex:6}}>
                          <line x1="10" y1="0" x2={fullW-10} y2="0" stroke={T.cream} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.6"/>
                        </svg>
                        <div style={{position:"absolute",left:"50%",top:"25%",transform:"translate(-50%,-50%)",opacity:tFL1,zIndex:6}}>
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke={T.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
                            <path d="M10 4 L10 14"/><path d="M6 11 L10 15 L14 11"/>
                          </svg>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* FOLD 1 */}
                {fold1Act && (
                  <div style={{width:fullW,height:fullH,position:"relative"}}>
                    <div style={{
                      position:"absolute",bottom:0,left:0,width:fullW,height:halfH,
                      borderRadius:"0 0 4px 4px",border:cardBorder,borderTop:"none",
                      background:T.surface,overflow:"hidden",boxShadow:shadow,
                    }}>
                      <div style={{position:"relative",top:-halfH}}>
                        <TranscriptContent w={fullW} h={fullH} isMobile={isMobile} fadeIn={1} />
                      </div>
                    </div>
                    <div style={{
                      position:"absolute",top:0,left:0,width:fullW,height:halfH,
                      transformOrigin:"bottom center",transform:`rotateX(${fold1Angle}deg)`,
                      transformStyle:"preserve-3d",zIndex:3,
                    }}>
                      <div style={{position:"absolute",inset:0,borderRadius:"4px 4px 0 0",border:cardBorder,borderBottom:"none",background:T.surface,overflow:"hidden",backfaceVisibility:"hidden"}}>
                        <TranscriptContent w={fullW} h={fullH} isMobile={isMobile} fadeIn={1} />
                      </div>
                      <div style={{position:"absolute",inset:0,borderRadius:"0 0 4px 4px",border:cardBorder,borderTop:"none",background:T.surface,backfaceVisibility:"hidden",transform:"rotateX(180deg)"}}>
                        <PaperTex/>
                      </div>
                    </div>
                  </div>
                )}

                {/* BETWEEN FOLDS */}
                {preFold2 && (
                  <div style={{width:fullW,height:halfH,borderRadius:4,border:cardBorder,background:T.surface,overflow:"hidden",position:"relative",boxShadow:shadow}}>
                    <PaperTex/>
                    <div style={{position:"absolute",left:3,right:3,bottom:0,height:1,background:T.creamFaint,opacity:0.2}}/>
                    {tFL2 > 0 && (
                      <>
                        <svg style={{position:"absolute",left:"50%",top:0,width:2,height:"100%",transform:"translateX(-1px)",opacity:tFL2,zIndex:6}}>
                          <line x1="0" y1="8" x2="0" y2={halfH-8} stroke={T.cream} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.6"/>
                        </svg>
                        <div style={{position:"absolute",left:"73%",top:"50%",transform:"translate(-50%,-50%)",opacity:tFL2,zIndex:6}}>
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke={T.cream} strokeWidth="1.5" strokeLinecap="round" opacity="0.5">
                            <path d="M15 10 L5 10"/><path d="M8 6 L4 10 L8 14"/>
                          </svg>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* FOLD 2 */}
                {fold2Act && (
                  <div style={{width:fullW,height:halfH,position:"relative"}}>
                    <div style={{position:"absolute",top:0,left:0,width:halfW,height:halfH,borderRadius:"4px 0 0 4px",border:cardBorder,borderRight:"none",background:T.surface,overflow:"hidden",boxShadow:shadow}}>
                      <PaperTex/>
                      <div style={{position:"absolute",left:3,right:0,bottom:0,height:1,background:T.creamFaint,opacity:0.2}}/>
                    </div>
                    <div style={{
                      position:"absolute",top:0,left:halfW,width:halfW,height:halfH,
                      transformOrigin:"left center",transform:`rotateY(${-fold2Angle}deg)`,
                      transformStyle:"preserve-3d",zIndex:3,
                    }}>
                      <div style={{position:"absolute",inset:0,borderRadius:"0 4px 4px 0",border:cardBorder,borderLeft:"none",background:T.surface,backfaceVisibility:"hidden"}}>
                        <PaperTex/>
                        <div style={{position:"absolute",left:0,right:3,bottom:0,height:1,background:T.creamFaint,opacity:0.2}}/>
                      </div>
                      <div style={{
                        position:"absolute",inset:0,borderRadius:"4px 0 0 4px",border:cardBorder,borderRight:"none",
                        background:T.surface,backfaceVisibility:"hidden",transform:"rotateY(180deg)",
                        display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:3,
                      }}>
                        <PaperTex/>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:isMobile?10:12,color:T.cream,letterSpacing:"0.05em",zIndex:1}}>MAR 6</span>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:isMobile?8:9,color:T.creamDim,zIndex:1}}>2026</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* AFTER FOLD 2: date visible, long hold */}
                {fold2Done && (
                  <div style={{
                    width:halfW,height:halfH,borderRadius:2,border:cardBorder,background:T.surface,
                    overflow:"hidden",position:"relative",boxShadow:shadow,
                    display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:3,
                  }}>
                    <PaperTex/>
                    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:isMobile?10:12,color:T.cream,letterSpacing:"0.05em",zIndex:1}}>MAR 6</span>
                    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:isMobile?8:9,color:T.creamDim,zIndex:1}}>2026</span>
                    <div style={{position:"absolute",left:3,right:3,bottom:0,height:1,background:T.creamFaint,opacity:0.2}}/>
                    <div style={{position:"absolute",top:3,bottom:3,right:0,width:1,background:T.creamFaint,opacity:0.2}}/>
                  </div>
                )}
              </div>

              {/* ══════ BACK FACE — arrow only ══════ */}
              <div style={{
                position:"absolute",inset:0,width:contW,height:contH,
                borderRadius:2,border:`2px solid ${T.cream}`,background:rd.color,
                backfaceVisibility:"hidden",transform:"rotateY(180deg)",
                display:"flex",alignItems:"center",justifyContent:"center",
                overflow:"hidden",boxShadow:shadow,
              }}>
                <DrawArrow type={rd.arrow} size={Math.min(42,halfW*0.4)}/>
                <div style={{position:"absolute",left:0,top:4,bottom:4,width:2,background:T.creamFaint,borderRadius:1,opacity:0.4}}/>
                <div style={{position:"absolute",left:3,right:3,bottom:0,height:1,background:T.creamFaint,opacity:0.15}}/>
              </div>
            </div>

            {tStampR>0 && tSlide===0 && (
              <div style={{position:"absolute",bottom:lerp(-35,-10,tStamp),left:"50%",transform:"translateX(-50%)",width:contW*0.6,height:5,borderRadius:99,background:`radial-gradient(ellipse,rgba(0,0,0,${lerp(0,0.4,tStamp)}) 0%,transparent 70%)`}}/>
            )}
          </div>

          {tFlash>0 && tFlash<1 && (
            <div style={{position:"absolute",left:"50%",top:"50%",transform:`translate(-50%,calc(-50% + ${stampDrop}px)) scale(${1+tFlash*1.8})`,width:halfW+20,height:halfH+20,borderRadius:4,border:`1px solid ${T.cream}`,opacity:0.25*(1-tFlash),pointerEvents:"none"}}/>
          )}
        </div>
      )}

      {/* /HOME */}
      {showHome && (
        <div style={{position:"absolute",inset:0,padding:isMobile?12:24,opacity:tHome,display:"flex",flexDirection:isMobile?"column":"row",gap:isMobile?10:20,overflow:"auto"}}>
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:2}}>
              <ZienLogo size={isMobile?18:22}/>
              <div>
                <div style={{fontWeight:600,fontSize:isMobile?12:14,color:T.cream}}>zien</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:7,color:T.textMuted}}>Eyob's chronicle</div>
              </div>
            </div>
            <div style={{position:"relative"}}>
              <CalGrid size={isMobile?"mobile":"desktop"} todayFilled={tCellDr>=0.5} todayRating={rating} todayHighlight={tCellDr>=0.4&&tCellDr<0.6} todayPulse={tCellDr>=0.5?tSettle:0}/>
            </div>
          </div>
          <div style={{width:isMobile?"100%":190,display:"flex",flexDirection:"column",gap:8,opacity:clamp01(tSettle*2.5),transform:`translateY(${lerp(10,0,clamp01(tSettle*2))}px)`}}>
            <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:6,padding:12}}>
              <p style={{fontWeight:600,fontSize:12,color:T.cream,marginBottom:6}}>Today's to-do</p>
              {["Finish the financial model","Send model to James","Run before 8am"].map((item,i) => (
                <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                  <div style={{width:16,height:16,borderRadius:99,border:`1.5px solid ${T.frameStroke}`,flexShrink:0}}/>
                  <span style={{fontSize:11,color:T.textSecondary}}>{item}</span>
                </div>
              ))}
            </div>
            <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:6,padding:12}}>
              <p style={{fontWeight:600,fontSize:12,color:T.cream,marginBottom:3}}>This Week</p>
              <p style={{fontFamily:"'JetBrains Mono',monospace",fontSize:8,color:T.textMuted,marginBottom:6}}>3 of 5 chronicled</p>
              <div style={{height:3,background:T.surfaceRaised,borderRadius:99,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${lerp(40,60,clamp01(tSettle))}%`,background:T.sage,borderRadius:99}}/>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{position:"absolute",bottom:8,left:0,right:0,display:"flex",justifyContent:"center",zIndex:20}}>
        <button onClick={phase==="idle"||phase==="done"?play:reset} style={{
          fontFamily:"'JetBrains Mono',monospace",fontSize:10,padding:"7px 18px",
          background:phase==="idle"||phase==="done"?T.sage:T.surfaceRaised,
          color:phase==="idle"||phase==="done"?"#111":T.cream,
          border:`1px solid ${phase==="idle"||phase==="done"?T.sage:T.border}`,
          borderRadius:3,cursor:"pointer",
        }}>{phase==="idle"||phase==="done"?"▶ PLAY":"↺ RESET"}</button>
      </div>
      {phase==="playing" && (
        <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:T.surfaceRaised,zIndex:20}}>
          <div style={{height:"100%",width:`${(elapsed/dur)*100}%`,background:T.sage}}/>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [vp, setVp] = useState("desktop");
  const [speed, setSpeed] = useState(1);
  const [rating, setRating] = useState(1);

  return (
    <div style={{minHeight:"100vh",background:"#0a0a0a",fontFamily:"'Inter',-apple-system,sans-serif",color:T.cream,padding:24}}>
      <div style={{maxWidth:920,margin:"0 auto",marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:6}}>
          <ZienLogo size={24}/>
          <span style={{fontWeight:600,fontSize:17,letterSpacing:"-0.02em"}}>Fold + Stamp</span>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:T.sage,background:T.sageFaint,padding:"3px 8px",borderRadius:3}}>V7.3</span>
        </div>
        <p style={{fontSize:12,color:T.textSecondary,maxWidth:640,lineHeight:1.55}}>
          Original v7.1 pacing with transcript-style text layout (mono labels, thicker prompts, lighter body lines, dividers). Cell appears cleanly in-grid with a smooth pulse glow on landing.
        </p>
      </div>
      <div style={{maxWidth:920,margin:"0 auto",marginBottom:14,display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}>
        <div style={{display:"inline-flex",background:T.surface,borderRadius:6,padding:2}}>
          {["desktop","mobile"].map(v => (<button key={v} onClick={()=>setVp(v)} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,padding:"6px 16px",background:vp===v?T.bg:"transparent",color:vp===v?T.cream:T.textMuted,border:"none",borderRadius:4,cursor:"pointer"}}>{v==="desktop"?"🖥 DESKTOP":"📱 MOBILE"}</button>))}
        </div>
        <div style={{display:"inline-flex",background:T.surface,borderRadius:6,padding:2}}>
          {[{l:"0.5×",v:2},{l:"1×",v:1},{l:"1.5×",v:0.66}].map(sp => (<button key={sp.l} onClick={()=>setSpeed(sp.v)} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,padding:"6px 12px",background:speed===sp.v?T.bg:"transparent",color:speed===sp.v?T.cream:T.textMuted,border:"none",borderRadius:4,cursor:"pointer"}}>{sp.l}</button>))}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:T.textMuted}}>RATING:</span>
          <div style={{display:"inline-flex",background:T.surface,borderRadius:6,padding:2,gap:1}}>
            {Object.entries(RATINGS).map(([k,v]) => (<button key={k} onClick={()=>setRating(Number(k))} style={{width:36,height:30,display:"flex",alignItems:"center",justifyContent:"center",background:rating===Number(k)?v.color:"transparent",border:rating===Number(k)?`1px solid ${T.cream}`:"1px solid transparent",borderRadius:3,cursor:"pointer"}}><DrawArrow type={v.arrow} size={16} color={rating===Number(k)?T.cream:T.textMuted} opacity={rating===Number(k)?1:0.5}/></button>))}
          </div>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:T.textSecondary}}>{RATINGS[String(rating)].label}</span>
        </div>
      </div>
      <div style={{maxWidth:920,margin:"0 auto",display:"flex",justifyContent:"center"}}>
        <div style={{
          width:vp==="mobile"?375:860,height:vp==="mobile"?680:540,
          background:T.bg,border:`1px solid ${T.border}`,
          borderRadius:vp==="mobile"?28:8,overflow:"hidden",position:"relative",
          transition:"width 0.5s cubic-bezier(0.22,1,0.36,1),height 0.5s cubic-bezier(0.22,1,0.36,1),border-radius 0.4s ease",
          boxShadow:"0 12px 60px rgba(0,0,0,0.6)",
        }}>
          {vp==="mobile" && (<div style={{position:"absolute",top:0,left:"50%",transform:"translateX(-50%)",width:130,height:26,background:"#0a0a0a",borderRadius:"0 0 16px 16px",zIndex:25}}><div style={{width:50,height:4,background:T.border,borderRadius:99,margin:"14px auto 0"}}/></div>)}
          <div style={{position:"absolute",inset:0,paddingTop:vp==="mobile"?30:0}}>
            <Animation key={`${vp}-${speed}-${rating}`} isMobile={vp==="mobile"} speed={speed} rating={rating}/>
          </div>
        </div>
      </div>
      <div style={{maxWidth:920,margin:"14px auto 0"}}>
        <div style={{background:T.surface,borderRadius:6,padding:14}}>
          <p style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,color:T.textMuted,letterSpacing:"0.1em",marginBottom:10}}>TIMELINE</p>
          <div style={{display:"flex",gap:3,fontSize:9,color:T.textSecondary,flexWrap:"wrap"}}>
            {[
              {t:"0–600",l:"Page with text"},
              {t:"600–900",l:"Fold line ──"},
              {t:"900–1700",l:"FOLD 1: split + rotate",h:true},
              {t:"1700–2000",l:"Recenter + line"},
              {t:"2000–2800",l:"FOLD 2: date on back",h:true},
              {t:"2800–3100",l:"Recenter + hold date"},
              {t:"3100–3900",l:"FLIP → arrow",h:true},
              {t:"3900–4200",l:"Hold"},
              {t:"4200–4800",l:"STAMP ↓",h:true},
              {t:"4800–5100",l:"Slide ↓"},
              {t:"5100–5500",l:"Home + cell",h:true},
              {t:"5500–6000",l:"Settle"},
            ].map((s,i) => (
              <span key={i} style={{background:s.h?T.sageFaint:T.surfaceRaised,color:s.h?T.sage:T.textSecondary,padding:"3px 7px",borderRadius:2,whiteSpace:"nowrap"}}>{s.t}: {s.l}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
