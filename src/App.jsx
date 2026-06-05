import { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  bg:"var(--bg)", accent:"#8B00FF", accentB:"#6600CC", accentG:"rgba(139,0,255,0.5)",
  accentS:"rgba(139,0,255,0.12)", accentL:"#B44DFF", accentXL:"#D699FF",
  white:"var(--ink)", g1:"var(--ink-2)", g2:"var(--ink-3)", g3:"var(--ink-4)", g4:"var(--w06)",
  border:"var(--border)", borderL:"var(--border-strong)",
  green:"#00E676", greenS:"rgba(0,230,118,0.12)",
  red:"#FF3D57",   redS:"rgba(255,61,87,0.12)",
  yellow:"#FFB800",yellowS:"rgba(255,184,0,0.12)",
  blue:"#2196F3",
};

// ─── ICONS ───────────────────────────────────────────────────────────────────
const S = ({ children, size=20, color="#fff", sw=1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
const Ic = {
  Home:    (p) => <S {...p}><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/><polyline points="9 21 9 12 15 12 15 21"/></S>,
  Swap:    (p) => <S {...p}><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></S>,
  Wallet:  (p) => <S {...p}><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><circle cx="16" cy="14" r="1" fill="#fff" stroke="none"/></S>,
  User2:   (p) => <S {...p}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></S>,
  Plus:    (p) => <S {...p} sw={2.5}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></S>,
  Back:    (p) => <S {...p}><polyline points="15 18 9 12 15 6"/></S>,
  ChevR:   (p) => <S {...p}><polyline points="9 18 15 12 9 6"/></S>,
  Bell:    (p) => <S {...p}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></S>,
  Search:  (p) => <S {...p}><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></S>,
  TrendUp: (p) => <S {...p}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></S>,
  TrendDn: (p) => <S {...p}><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></S>,
  ArrowUp: (p) => <S {...p}><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></S>,
  ArrowDn: (p) => <S {...p}><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></S>,
  Eye:     (p) => <S {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></S>,
  EyeOff:  (p) => <S {...p}><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></S>,
  Refresh: (p) => <S {...p}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></S>,
  Zap:     (p) => <S {...p}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></S>,
  Food:    (p) => <S {...p}><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></S>,
  Car:     (p) => <S {...p}><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></S>,
  Shop:    (p) => <S {...p}><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></S>,
  Bitcoin: (p) => <S {...p}><path d="M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042l-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893L4.5 9.15m7.328 1.033L11.48 3.2M7.327 18.165L5.86 18.047m1.468.118l-.694 3.935M10.48 3.2L9.786 7.135M4.5 9.15l-1.694-.3"/></S>,
  Dollar:  (p) => <S {...p}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></S>,
  X:       (p) => <S {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></S>,
  Check:   (p) => <S {...p} sw={2.5}><polyline points="20 6 9 17 4 12"/></S>,
  Piggy:   (p) => <S {...p}><path d="M19 9a7 7 0 1 0-14 0v4a7 7 0 0 0 14 0V9z"/><path d="M19 9h2a2 2 0 0 1 0 4h-2"/><path d="M9 17v2"/><path d="M15 17v2"/></S>,
  BarChart:(p) => <S {...p}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></S>,
  Calendar:(p) => <S {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></S>,
  Debt:    (p) => <S {...p}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></S>,
  Grid:    (p) => <S {...p}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></S>,
  Edit:    (p) => <S {...p}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></S>,
  Sun:     (p) => <S {...p}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></S>,
  Moon:    (p) => <S {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></S>,
};

// ─── THEME TOGGLE (claro/oscuro vía data-theme en <html>) ─────────────────────
const ThemeToggle = ({ size=40 }) => {
  const [theme, setTheme] = useState(()=>{
    try { return localStorage.getItem("finapp_theme") || "dark"; } catch { return "dark"; }
  });
  const flip = () => {
    const next = theme==="dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("finapp_theme", next);
      document.documentElement.setAttribute("data-theme", next);
    } catch {}
  };
  return (
    <button className="tap" onClick={flip} aria-label="Cambiar tema" style={{ width:size, height:size, borderRadius:13, background:"var(--w05)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
      {theme==="dark" ? <Ic.Sun size={17} color={C.g2}/> : <Ic.Moon size={17} color={C.g2}/>}
    </button>
  );
};

// ─── ICON RESOLVER (survives localStorage serialization) ─────────────────────
const IC_MAP = {
  Home:Ic.Home, Swap:Ic.Swap, Wallet:Ic.Wallet, User2:Ic.User2, Plus:Ic.Plus,
  Back:Ic.Back, ChevR:Ic.ChevR, Bell:Ic.Bell, Search:Ic.Search, TrendUp:Ic.TrendUp,
  TrendDn:Ic.TrendDn, ArrowUp:Ic.ArrowUp, ArrowDn:Ic.ArrowDn, Eye:Ic.Eye, EyeOff:Ic.EyeOff,
  Refresh:Ic.Refresh, Zap:Ic.Zap, Food:Ic.Food, Car:Ic.Car, Shop:Ic.Shop,
  Bitcoin:Ic.Bitcoin, Dollar:Ic.Dollar, X:Ic.X, Check:Ic.Check, Piggy:Ic.Piggy,
  BarChart:Ic.BarChart, Calendar:Ic.Calendar, Debt:Ic.Debt, Grid:Ic.Grid, Edit:Ic.Edit,
};
const resolveIcon = (iconOrKey) => {
  if(typeof iconOrKey === "function") return iconOrKey;
  if(typeof iconOrKey === "string" && IC_MAP[iconOrKey]) return IC_MAP[iconOrKey];
  return Ic.Wallet;
};
const CAT_MAP = {
  alimentacion:{ icon:"Food",    color:"#FF6B35" },
  transporte:  { icon:"Car",     color:"#2196F3" },
  servicios:   { icon:"Zap",     color:"#FFB800" },
  compras:     { icon:"Shop",    color:"#FF3D57" },
  ingresos:    { icon:"Wallet",  color:"#00E676" },
  crypto:      { icon:"Bitcoin", color:"#FFB800" },
  salud:       { icon:"Zap",     color:"#00B4D8" },
  ocio:        { icon:"Dollar",  color:"#B44DFF" },
};

// ─── GLOBAL APP STATE ─────────────────────────────────────────────────────────
const INITIAL_STATE = {
  user:     { nombre:"Demo", email:"", moneda:"ARS" },
  balances: { ARS:0, USD:0, USDT:0, BTC:0 },
  cuentas:  [],
  txs:      [],
  presupuestos: [],
};

// ─── UTILS ───────────────────────────────────────────────────────────────────
const fmtARS  = (n) => `$ ${Math.abs(n).toLocaleString("es-AR")}`;
const fmtUSD  = (n) => `USD ${Math.abs(n).toFixed(2)}`;
const fmtBTC  = (n) => `₿ ${Math.abs(n).toFixed(5)}`;
const fmtBal  = (n,c) => c==="ARS"?fmtARS(n):c==="USD"?fmtUSD(n):c==="USDT"?`${Math.abs(n).toFixed(2)} USDT`:fmtBTC(n);

// ─── GLASS ───────────────────────────────────────────────────────────────────
const Glass = ({ children, style={}, onClick }) => (
  <div onClick={onClick} style={{
    background:"var(--w04)",
    backdropFilter:"blur(24px) saturate(180%)",
    WebkitBackdropFilter:"blur(24px) saturate(180%)",
    border:"1px solid var(--w09)",
    borderRadius:22, ...style,
  }}>{children}</div>
);

// ─── PAGE TRANSITION ─────────────────────────────────────────────────────────
const PageTransition = ({ children, id, direction="forward" }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  return (
    <div style={{
      position:"relative",
      transform: visible ? "translateX(0)" : direction==="forward" ? "translateX(100%)" : "translateX(-30%)",
      opacity: visible ? 1 : 0,
      transition:"transform 0.35s cubic-bezier(0.32,0.72,0,1), opacity 0.25s ease",
      willChange:"transform, opacity",
    }}>
      {children}
    </div>
  );
};

// ─── BOTTOM NAV ──────────────────────────────────────────────────────────────
const BottomNav = ({ active, navigate, onFab }) => {
  const items = [
    { key:"home",         Icon:Ic.Home,   label:"Inicio"      },
    { key:"txs",          Icon:Ic.Swap,   label:"Movimientos" },
    { key:"fab",          Icon:null,      label:""            },
    { key:"herramientas", Icon:Ic.Grid,   label:"Tools"       },
    { key:"cuentas",      Icon:Ic.Wallet, label:"Cuentas"     },
  ];

  return (
    <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:390, zIndex:200 }}>
      <div style={{ background:"var(--nav-bg)", backdropFilter:"blur(40px) saturate(180%)", WebkitBackdropFilter:"blur(40px) saturate(180%)", borderTop:"1px solid var(--w06)", display:"flex", alignItems:"center", padding:"10px 4px 26px" }}>
        {items.map((item,i)=>{
          if(item.key==="fab") return (
            <div key="fab" style={{ flex:1, display:"flex", justifyContent:"center" }}>
              <button onClick={onFab} className="tap" style={{ width:54, height:54, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:`0 4px 24px rgba(139,0,255,0.6)`, marginTop:-18 }}>
                <Ic.Plus size={24} color="#fff" sw={2.5}/>
              </button>
            </div>
          );
          const isActive = active===item.key;
          return (
            <button key={item.key} onClick={()=>navigate(item.key)} className="tap"
              style={{ flex:1, background:"none", border:"none", display:"flex", flexDirection:"column", alignItems:"center", gap:5, cursor:"pointer", padding:"4px 2px", position:"relative" }}
            >
              {/* Dot activo detrás del ícono */}
              {isActive && <div style={{ position:"absolute", top:2, width:36, height:36, borderRadius:"50%", background:`rgba(139,0,255,0.12)`, transition:"opacity 0.2s" }}/>}
              <div style={{ position:"relative", transition:"transform 0.25s cubic-bezier(0.34,1.56,0.64,1)", transform:isActive?"scale(1.12) translateY(-1px)":"scale(1)" }}>
                <item.Icon size={22} color={isActive?C.accentXL:"var(--w30)"} sw={isActive?2.2:1.5}/>
              </div>
              <span style={{ fontSize:10, fontWeight:isActive?700:500, color:isActive?C.accentXL:"var(--w30)", letterSpacing:"0.01em", transition:"color 0.2s" }}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ─── STATUS BAR ──────────────────────────────────────────────────────────────
const StatusBar = () => {
  const [time, setTime] = useState(() => {
    const n = new Date();
    return `${n.getHours()}:${String(n.getMinutes()).padStart(2,"0")}`;
  });
  useEffect(()=>{
    const t = setInterval(()=>{
      const n = new Date();
      setTime(`${n.getHours()}:${String(n.getMinutes()).padStart(2,"0")}`);
    }, 10000);
    return ()=>clearInterval(t);
  },[]);
  return (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"16px 24px 0", flexShrink:0 }}>
    <span style={{ fontSize:15, fontWeight:700, color:C.white, fontFamily:"'Montserrat',sans-serif", letterSpacing:"0.04em" }}>{time}</span>
    <div style={{ width:20, height:10, border:`1.5px solid ${C.g2}`, borderRadius:3, position:"relative" }}>
      <div style={{ position:"absolute", inset:"1.5px 2px", width:"60%", background:C.green, borderRadius:1.5 }}/>
    </div>
  </div>
  );
};
const SectionHdr = ({ title, action, onAction }) => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
    <span style={{ fontSize:11, fontFamily:"'Montserrat',sans-serif", color:C.g1, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase" }}>{title}</span>
    {action && <button onClick={onAction} style={{ background:"none", border:"none", color:C.accentL, fontSize:12, fontFamily:"'Montserrat',sans-serif", fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:3 }}>{action} <Ic.ChevR size={12} color={C.accentL}/></button>}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// ── SCREENS ──────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

// ── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = ({ state, navigate, setAppState }) => {
  const [cur,      setCur]      = useState(state.user?.moneda||"ARS");
  const [hidden,   setHidden]   = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [showNotif, setShowNotif] = useState(false);

  // Build notification items from real data
  const buildNotifs = () => {
    const notifs = [];
    // Budget alerts
    (state.presupuestos||[]).forEach(p=>{
      const cat = CATS_PRESUP.find(c=>c.key===p.cat);
      const pct = p.limite>0 ? (p.gastado/p.limite)*100 : 0;
      if(pct>=90) notifs.push({ id:"b-"+p.cat, text:`${cat?.label||p.cat} al ${Math.round(pct)}% del límite`, type:"warning", icon:"⚠️" });
      if(p.gastado>p.limite) notifs.push({ id:"bx-"+p.cat, text:`Excediste el presupuesto de ${cat?.label||p.cat}`, type:"error", icon:"🚨" });
    });
    // Recent txs
    (state.txs||[]).slice(0,3).forEach(tx=>{
      notifs.push({ id:"t-"+tx.id, text:`${tx.positive?"Ingreso":"Gasto"}: ${tx.name} · ${fmtBal(Math.abs(tx.amount),tx.cur)}`, type:"info", icon:tx.positive?"💰":"💸" });
    });
    if(notifs.length===0) notifs.push({ id:"empty", text:"No hay notificaciones nuevas", type:"info", icon:"✨" });
    return notifs;
  };
  const [showTxLocal, setShowTxLocal] = useState(false);
  const [prevCur,  setPrevCur]  = useState("ARS");

  // Simular carga inicial
  useEffect(()=>{ const t=setTimeout(()=>setLoading(false),1200); return()=>clearTimeout(t); },[]);

  // Balance calculado desde cuentas reales
  const calcBal = (moneda) => {
    const total = (state.cuentas||[]).filter(c=>c.moneda===moneda).reduce((a,c)=>a+(c.saldo||0),0);
    // Cashflow del mes: suma de txs del mes en esa moneda
    const cf = (state.txs||[]).filter(t=>t.cur===moneda && t.time?.includes("Hoy")).reduce((a,t)=>a+(t.amount||0),0);
    return { total, cf };
  };
  const bal = {
    ARS:  calcBal("ARS"),
    USD:  calcBal("USD"),
    USDT: calcBal("USDT"),
    BTC:  calcBal("BTC"),
  };
  const b = bal[cur];

  const handleCurrencyChange = (c) => { setPrevCur(cur); setCur(c); };

  const handleRefresh = () => new Promise(res=>setTimeout(res,1000));

  return (
    <>
    <PullToRefresh onRefresh={handleRefresh}>
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:110, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-100, left:"50%", transform:"translateX(-50%)", width:380, height:380, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,0,255,0.38) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        {/* TOP BAR */}
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 24px 20px", animation:"fadeUp 0.4s ease 0.05s both" }}>
          <button className="tap" onClick={()=>navigate("perfil")} style={{ width:42, height:42, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:14, color:"#fff", flexShrink:0, boxShadow:`0 0 20px ${C.accentG}`, border:"none", cursor:"pointer" }}>
            {state.user.nombre[0]}
          </button>
          <div style={{ flex:1 }}>
            <p style={{ margin:0, fontSize:12, color:C.g2, fontWeight:400 }}>Buen día,</p>
            <p style={{ margin:0, fontSize:16, fontWeight:700, color:C.white, letterSpacing:"-0.01em" }}>{state.user.nombre} 👋</p>
          </div>
          <button className="tap" onClick={()=>setHidden(h=>!h)} style={{ width:40, height:40, borderRadius:13, background:"var(--w05)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            {hidden?<Ic.EyeOff size={17} color={C.g2}/>:<Ic.Eye size={17} color={C.g2}/>}
          </button>
          <ThemeToggle/>
          <button className="tap" onClick={()=>setShowNotif(s=>!s)} style={{ width:40, height:40, borderRadius:13, background:"var(--w05)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", position:"relative" }}>
            <Ic.Bell size={17} color={C.g2}/>
            <div style={{ position:"absolute", top:8, right:8, width:6, height:6, borderRadius:"50%", background:C.accent, border:`1.5px solid ${C.bg}` }}/>
          </button>
        </div>
        {/* BALANCE */}
        <div style={{ padding:"0 24px 24px", animation:"fadeUp 0.4s ease 0.1s both" }}>
          {loading ? (
            <div>
              <div className="skeleton" style={{ height:13, width:110, borderRadius:6, marginBottom:14 }}/>
              <div className="skeleton" style={{ height:56, width:"75%", borderRadius:8, marginBottom:16 }}/>
              <div className="skeleton" style={{ height:30, width:130, borderRadius:100 }}/>
            </div>
          ) : (
            <>
              <p style={{ margin:"0 0 10px", fontSize:13, color:C.g2, fontWeight:500 }}>Total billetera</p>
              {hidden ? (
                <p style={{ margin:"0 0 16px", fontSize:44, fontWeight:700, color:C.white, letterSpacing:"-0.02em", lineHeight:1 }}>••••••</p>
              ) : (
                <div style={{ display:"flex", alignItems:"baseline", gap:0, marginBottom:16 }}>
                  <span style={{ fontSize:20, fontWeight:600, color:"var(--w40)", marginRight:4, alignSelf:"flex-start", paddingTop:7 }}>
                    {cur==="ARS"?"$":cur==="USD"?"USD":cur==="USDT"?"₮":"₿"}
                  </span>
                  <span key={`${cur}-int`} className="num-change" style={{ fontSize:cur==="ARS"?44:48, fontWeight:800, color:C.white, letterSpacing:"-0.03em", lineHeight:1 }}>
                    {cur==="BTC" ? b.total.toFixed(5).split(".")[0] : Math.floor(b.total).toLocaleString("es-AR")}
                  </span>
                  <span style={{ fontSize:cur==="ARS"?26:28, fontWeight:700, color:"var(--w25)", letterSpacing:"-0.03em", lineHeight:1 }}>
                    {cur==="BTC" ? `.${b.total.toFixed(5).split(".")[1]}` : `,${String(Math.round((b.total%1)*100)).padStart(2,"0")}`}
                  </span>
                  <span style={{ fontSize:11, fontWeight:600, color:"var(--w30)", marginLeft:10, letterSpacing:"0.08em", alignSelf:"flex-end", paddingBottom:5 }}>{cur}</span>
                </div>
              )}
              {!hidden && b.cf!==0 && (
                <div style={{ display:"inline-flex", alignItems:"center", gap:6, background:b.cf>0?"rgba(0,230,118,0.1)":"rgba(255,61,87,0.1)", border:`1px solid ${b.cf>0?"rgba(0,230,118,0.18)":"rgba(255,61,87,0.18)"}`, borderRadius:100, padding:"6px 14px" }}>
                  {b.cf>0?<Ic.TrendUp size={13} color={C.green}/>:<Ic.TrendDn size={13} color={C.red}/>}
                  <span style={{ fontSize:13, color:b.cf>0?C.green:C.red, fontWeight:600 }}>{b.cf>0?"+":""}{fmtBal(b.cf,cur)}</span>
                  <span style={{ fontSize:12, color:b.cf>0?"rgba(0,230,118,0.55)":"rgba(255,61,87,0.55)", fontWeight:400 }}>hoy</span>
                </div>
              )}
            </>
          )}
        </div>
        {/* CURRENCY PILLS */}
        <div style={{ display:"flex", gap:8, padding:"0 24px 28px", animation:"fadeUp 0.4s ease 0.15s both" }}>
          {["ARS","USD","USDT","BTC"].map(c=>(
            <button key={c} className="tap" onClick={()=>handleCurrencyChange(c)} style={{ padding:"7px 18px", borderRadius:100, cursor:"pointer", fontSize:12, fontWeight:700, border:c===cur?`1.5px solid ${C.accentL}`:`1px solid var(--w09)`, background:c===cur?C.accentS:"transparent", color:c===cur?C.accentXL:"var(--w35)", boxShadow:c===cur?`0 0 16px ${C.accentG}`:"none", transition:"all 0.25s cubic-bezier(0.34,1.56,0.64,1)", letterSpacing:"0.04em" }}>{c}</button>
          ))}
        </div>
        {/* ACCIONES */}
        <div style={{ padding:"0 24px 32px", animation:"fadeUp 0.4s ease 0.2s both" }}>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            {[
              {label:"Ingresar", Icon:Ic.ArrowDn, color:C.green,   action:()=>setShowTxLocal("ingreso")},
              {label:"Pagar",    Icon:Ic.ArrowUp,  color:C.red,    action:()=>setShowTxLocal("gasto")},
              {label:"Cambio",   Icon:Ic.Swap,     color:C.accentL, action:()=>navigate("cambio")},
              {label:"Cuentas",  Icon:Ic.Wallet,   color:C.blue,    action:()=>navigate("cuentas")},
            ].map(a=>(
              <button key={a.label} className="tap" onClick={a.action} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10, background:"none", border:"none", cursor:"pointer", padding:"0 4px" }}>
                <div style={{ width:52, height:52, borderRadius:18, background:`${a.color}10`, border:`1px solid ${a.color}20`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <a.Icon size={20} color={a.color}/>
                </div>
                <span style={{ fontSize:11, color:"var(--w40)", fontWeight:500 }}>{a.label}</span>
              </button>
            ))}
          </div>
        </div>
        {/* MOVIMIENTOS RECIENTES */}
        <div style={{ padding:"0 24px 32px", animation:"fadeUp 0.4s ease 0.25s both" }}>
          <SectionHdr title="RECIENTES" action="Ver todo" onAction={()=>navigate("txs")}/>
          {loading ? (
            <div>{[0,1,2,3].map(i=><SkeletonRow key={i}/>)}</div>
          ) : (
            <div style={{ position:"relative" }}>
              {state.txs.slice(0,4).map((tx,i)=>(
                <div key={tx.id} className="tap" style={{ display:"flex", alignItems:"center", gap:16, padding:"14px 0", borderBottom:i<3?"1px solid var(--w05)":"none", cursor:"pointer", opacity:i===3?0.18:i===2?0.48:i===1?0.75:1, animation:`fadeUp 0.35s ease ${i*0.07}s both` }}>
                  <div style={{ width:46, height:46, borderRadius:15, background:`${tx.color}13`, border:`1px solid ${tx.color}20`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {(()=>{ const TxIcon=resolveIcon(tx.icon||tx.Icon); return <TxIcon size={19} color={tx.color}/>; })()}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ margin:0, fontSize:15, fontWeight:600, color:C.white, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{tx.name}</p>
                    <p style={{ margin:"3px 0 0", fontSize:12, color:"var(--w32)", fontWeight:400 }}>{tx.cat} · {tx.time}</p>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <p style={{ margin:0, fontSize:15, fontWeight:700, color:tx.positive?C.green:C.white }}>{tx.positive?"+":"-"}{fmtBal(tx.amount,tx.cur)}</p>
                    <p style={{ margin:"3px 0 0", fontSize:10, color:"var(--w22)", textTransform:"uppercase", letterSpacing:"0.08em" }}>{tx.cur}</p>
                  </div>
                </div>
              ))}
              <div style={{ position:"absolute", bottom:0, left:0, right:0, height:90, background:`linear-gradient(to top, ${C.bg} 10%, transparent 100%)`, pointerEvents:"none" }}/>
            </div>
          )}
        </div>
        {/* PRESUPUESTOS */}
        <div style={{ padding:"0 24px 32px", animation:"fadeUp 0.4s ease 0.3s both" }}>
          <SectionHdr title="PRESUPUESTOS" action="Ver todo" onAction={()=>navigate("presupuestos")}/>
          {loading ? (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[0,1,2,3].map(i=><SkeletonCard key={i} height={92}/>)}
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {state.presupuestos.map((p,idx)=>{
                const catInfo = CATS_PRESUP.find(c=>c.key===p.cat) || { label:p.cat, color:C.accentL, Icon:Ic.Wallet };
                const pct  = Math.min((p.gastado/p.limite)*100,100);
                const over = p.gastado>p.limite;
                const near = !over && pct>=75;
                return (
                  <div key={p.id||idx} className="tap" onClick={()=>navigate("presupuestos")} style={{ background:"var(--w04)", border:`1px solid ${over?"rgba(255,61,87,0.25)":near?"rgba(255,184,0,0.2)":"var(--w07)"}`, borderRadius:20, padding:"16px", cursor:"pointer", animation:`fadeUp 0.4s ease ${0.08+idx*0.07}s both`, position:"relative", overflow:"hidden" }}>
                    {over && <div style={{ position:"absolute", left:0, top:0, bottom:0, width:3, borderRadius:"20px 0 0 20px", background:C.red }}/>}
                    {near&&!over && <div style={{ position:"absolute", left:0, top:0, bottom:0, width:3, borderRadius:"20px 0 0 20px", background:C.yellow }}/>}
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
                      <div style={{ width:32, height:32, borderRadius:11, background:`${catInfo.color}16`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                        {(()=>{ const PIc=catInfo.Icon||Ic.Wallet; return <PIc size={15} color={catInfo.color}/>; })()}
                      </div>
                      <span style={{ fontSize:11, fontWeight:800, color:over?C.red:near?C.yellow:C.g2 }}>{Math.round(pct)}%{over?" 🚨":near?" ⚡":""}</span>
                    </div>
                    <p style={{ margin:"0 0 10px", fontSize:12, fontWeight:700, color:C.white, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{catInfo.label}</p>
                    <div style={{ height:3, borderRadius:100, background:"var(--w07)", overflow:"hidden", marginBottom:8 }}>
                      <div style={{ height:"100%", width:`${pct}%`, borderRadius:100, background:over?C.red:near?C.yellow:catInfo.color, transition:"width 0.9s cubic-bezier(0.34,1.56,0.64,1)" }}/>
                    </div>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline" }}>
                      <span style={{ fontSize:11, fontWeight:700, color:over?C.red:"var(--w65)" }}>$ {p.gastado.toLocaleString("es-AR")}</span>
                      <span style={{ fontSize:10, color:"var(--w22)" }}>$ {p.limite.toLocaleString("es-AR")}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {/* HERRAMIENTAS */}
        <div style={{ padding:"0 24px 32px", animation:"fadeUp 0.4s ease 0.35s both" }}>
          <SectionHdr title="HERRAMIENTAS" action="Ver todo" onAction={()=>navigate("herramientas")}/>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[
              {label:"Análisis",      Icon:Ic.BarChart, color:C.accentL, screen:"analisis"},
              {label:"Deudas",        Icon:Ic.Debt,     color:C.red,     screen:"deudas"},
              {label:"Suscripciones", Icon:Ic.Calendar, color:C.yellow,  screen:"suscripciones"},
              {label:"Cambio",        Icon:Ic.Swap,     color:C.green,   screen:"cambio"},
            ].map((tool,idx)=>(
              <div key={tool.label} className="tap" onClick={()=>navigate(tool.screen)} style={{ background:"var(--w04)", border:"1px solid var(--w07)", borderRadius:20, padding:"18px 16px", cursor:"pointer", animation:`fadeUp 0.35s ease ${0.05+idx*0.06}s both` }}>
                <div style={{ width:38, height:38, borderRadius:13, background:`${tool.color}13`, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12 }}>
                  <tool.Icon size={19} color={tool.color}/>
                </div>
                <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.white }}>{tool.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </PullToRefresh>
    {/* Notification Panel */}
    {showNotif && (
      <>
        <div onClick={()=>setShowNotif(false)} style={{ position:"fixed", inset:0, zIndex:400, background:"rgba(0,0,0,0.5)" }}/>
        <div style={{ position:"fixed", top:100, right:"calc(50% - 170px)", width:320, maxWidth:"90vw", zIndex:401, background:"var(--panel)", border:`1px solid ${C.border}`, borderRadius:20, padding:"16px 18px", boxShadow:"0 20px 60px rgba(0,0,0,0.8)", animation:"fadeUp 0.3s ease", fontFamily:"'Montserrat',sans-serif" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <p style={{ margin:0, fontSize:15, fontWeight:700, color:C.white }}>Notificaciones</p>
            <button className="tap" onClick={()=>setShowNotif(false)} style={{ background:"none", border:"none", cursor:"pointer" }}><Ic.X size={16} color={C.g2}/></button>
          </div>
          {buildNotifs().map(n=>(
            <div key={n.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:`1px solid ${C.border}` }}>
              <span style={{ fontSize:18 }}>{n.icon}</span>
              <p style={{ margin:0, fontSize:12, color:n.type==="error"?C.red:n.type==="warning"?C.yellow:C.g1, fontWeight:500, lineHeight:1.4 }}>{n.text}</p>
            </div>
          ))}
        </div>
      </>
    )}
    {/* Modal tx local desde acciones rápidas */}
    {showTxLocal && (
      <AgregarTx
        state={state}
        tipoInicial={typeof showTxLocal==="string" ? showTxLocal : "ingreso"}
        onClose={()=>setShowTxLocal(false)}
        onSave={(tx)=>{
          const catInfo = CAT_MAP[tx.cat]||{icon:"Wallet",color:C.accentL};
          const cuenta  = state.cuentas.find(c=>c.id===tx.cuenta);
          const moneda  = cuenta?.moneda||"ARS";
          const newTx   = { id:Date.now(), name:tx.etiqueta||tx.cat||"Transacción", cat:tx.cat, amount:tx.tipo==="gasto"?-tx.monto:tx.monto, cur:moneda, time:"Ahora", positive:tx.tipo==="ingreso", icon:catInfo.icon, color:catInfo.color };
          setAppState(s=>({ ...s, txs:[newTx,...s.txs], cuentas:s.cuentas.map(c=>c.id!==tx.cuenta?c:{...c,saldo:c.saldo+(tx.tipo==="gasto"?-tx.monto:tx.monto)}), presupuestos:tx.tipo==="gasto"&&moneda==="ARS"?s.presupuestos.map(p=>p.cat===tx.cat?{...p,gastado:p.gastado+tx.monto}:p):s.presupuestos }));
          setShowTxLocal(false);
        }}
      />
    )}
    </>
  );
};

// ── MOVIMIENTOS ───────────────────────────────────────────────────────────────
const Movimientos = ({ state, navigate }) => {
  const [tipo, setTipo] = useState("todos");
  const filtered = state.txs.filter(tx=>
    tipo==="todos" || (tipo==="ingresos"&&tx.positive) || (tipo==="gastos"&&!tx.positive)
  );

  // Totales por moneda separados
  const ingresosPorMoneda = {};
  const gastosPorMoneda   = {};
  state.txs.forEach(tx=>{
    const m = tx.cur||"ARS";
    if(tx.positive){ ingresosPorMoneda[m]=(ingresosPorMoneda[m]||0)+Math.abs(tx.amount); }
    else           { gastosPorMoneda[m]  =(gastosPorMoneda[m]||0)  +Math.abs(tx.amount); }
  });
  const monedas = [...new Set(Object.keys(ingresosPorMoneda).concat(Object.keys(gastosPorMoneda)))];

  const fmtMon = (v,m)=>m==="ARS"?`$ ${v.toLocaleString("es-AR")}`:m==="USD"?`USD ${v.toLocaleString("es-AR")}`:m==="USDT"?`${v.toFixed(2)} USDT`:m==="BTC"?`₿ ${v.toFixed(5)}`:`${v} ${m}`;

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,0,255,0.25) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>

        {/* Título */}
        <div style={{ padding:"16px 24px 8px" }}>
          <h1 style={{ margin:0, fontSize:26, fontWeight:800, color:C.white, letterSpacing:"-0.01em" }}>Movimientos</h1>
        </div>

        {/* ── Resumen suelto por moneda ── */}
        <div style={{ padding:"8px 24px 0" }}>
          {monedas.map(m=>{
            const ing  = ingresosPorMoneda[m]||0;
            const gas  = gastosPorMoneda[m]  ||0;
            const bal  = ing - gas;
            return (
              <div key={m} style={{ marginBottom:20 }}>
                {/* Badge moneda */}
                <span style={{ fontSize:10, fontWeight:700, color:C.g2, textTransform:"uppercase", letterSpacing:"0.12em" }}>{m}</span>
                {/* Ingresos */}
                {ing>0 && (
                  <div style={{ marginTop:6 }}>
                    <span style={{ fontSize:11, color:"rgba(0,230,118,0.6)", fontWeight:500, letterSpacing:"0.06em", textTransform:"uppercase" }}>Ingresos</span>
                    <p style={{ margin:"1px 0 0", fontSize:28, fontWeight:700, color:C.green, letterSpacing:"-0.02em", lineHeight:1 }}>
                      {fmtMon(ing,m)}
                    </p>
                  </div>
                )}
                {/* Gastos */}
                {gas>0 && (
                  <div style={{ marginTop:ing>0?10:6 }}>
                    <span style={{ fontSize:11, color:"rgba(255,61,87,0.6)", fontWeight:500, letterSpacing:"0.06em", textTransform:"uppercase" }}>Gastos</span>
                    <p style={{ margin:"1px 0 0", fontSize:28, fontWeight:700, color:C.red, letterSpacing:"-0.02em", lineHeight:1 }}>
                      {fmtMon(gas,m)}
                    </p>
                  </div>
                )}
                {/* Balance neto */}
                {ing>0 && gas>0 && (
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:8 }}>
                    <span style={{ fontSize:12, color:C.g2, fontWeight:500 }}>Balance</span>
                    <span style={{ fontSize:14, fontWeight:700, color:bal>=0?C.green:C.red }}>
                      {bal>=0?"+":""}{fmtMon(Math.abs(bal),m)}
                    </span>
                  </div>
                )}
                {/* Separador */}
                {monedas.indexOf(m)<monedas.length-1 && <div style={{ height:1, background:"var(--w06)", marginTop:16 }}/>}
              </div>
            );
          })}
        </div>

        {/* ── Filtros ── */}
        <div style={{ padding:"4px 24px 16px", display:"flex", gap:8 }}>
          {[
            { key:"todos",    label:"Todos"    },
            { key:"ingresos", label:"Ingresos", color:C.green },
            { key:"gastos",   label:"Gastos",   color:C.red   },
          ].map(t=>{
            const active = t.key===tipo;
            const bg = active
              ? t.color ? `${t.color}18` : `linear-gradient(135deg,${C.accent},${C.accentB})`
              : "var(--w04)";
            const border = active
              ? t.color ? `1.5px solid ${t.color}50` : "none"
              : `1px solid ${C.border}`;
            return (
              <button key={t.key} onClick={()=>setTipo(t.key)} style={{ padding:"7px 18px", borderRadius:100, cursor:"pointer", fontFamily:"'Montserrat',sans-serif", fontSize:12, fontWeight:700, border, background:bg, color:active?(t.color||"#fff"):C.g2, boxShadow:active&&!t.color?`0 0 16px ${C.accentG}`:"none", transition:"all 0.2s" }}>
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ── Lista sueltas ── */}
        <div style={{ padding:"0 24px" }}>
          {filtered.length===0 && (
            <div style={{ textAlign:"center", padding:"60px 0 40px" }}>
              <p style={{ fontSize:40, marginBottom:12 }}>💸</p>
              <p style={{ margin:0, fontSize:16, fontWeight:700, color:C.g2 }}>Sin movimientos</p>
              <p style={{ margin:"8px 0 0", fontSize:13, color:C.g3 }}>
                {tipo==="todos" ? "Tocá + para registrar tu primer movimiento" : `No hay ${tipo} registrados`}
              </p>
            </div>
          )}
          {filtered.map((tx,i)=>(
            <div key={tx.id} className="tap" style={{ display:"flex", alignItems:"center", gap:14, padding:"13px 0", borderBottom:i<filtered.length-1?"1px solid var(--w05)":"none", cursor:"pointer", animation:`fadeUp 0.3s ease ${i*0.04}s both` }}>
              <div style={{ width:44, height:44, borderRadius:14, background:`${tx.color}18`, border:`1px solid ${tx.color}25`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                {(()=>{ const TxIcon=resolveIcon(tx.icon||tx.Icon); return <TxIcon size={18} color={tx.color}/>; })()}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ margin:0, fontSize:14, fontWeight:600, color:C.white, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{tx.name}</p>
                <p style={{ margin:"3px 0 0", fontSize:12, color:C.g2 }}>{tx.cat} · {tx.time}</p>
              </div>
              <div style={{ textAlign:"right", flexShrink:0 }}>
                <p style={{ margin:0, fontSize:15, fontWeight:700, color:tx.positive?C.green:C.red }}>
                  {tx.positive?"+":"-"}{fmtBal(tx.amount,tx.cur)}
                </p>
                <p style={{ margin:"2px 0 0", fontSize:10, color:C.g3, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:500 }}>{tx.cur}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

// ── CUENTAS SCREEN ────────────────────────────────────────────────────────────
const CuentasScreen = ({ state, setAppState, navigate, goBack }) => {
  const cuentas    = state.cuentas || [];
  const setCuentas = (fn) => setAppState(s=>({ ...s, cuentas: typeof fn==="function" ? fn(s.cuentas) : fn }));
  const [showAdd, setShowAdd] = useState(false);
  const [nueva, setNueva]     = useState({ nombre:"", moneda: state.user?.moneda||"ARS", color:"#B44DFF" });
  const COLORES = ["#B44DFF","#00E676","#FFB800","#FF3D57","#2196F3","#26A17B","#FF6B35","#F0B90B"];
  const MONEDAS = ["ARS","USD","USDT","BTC","EUR","BRL"];
  const totalARS = cuentas.filter(c=>c.moneda==="ARS").reduce((a,c)=>a+c.saldo,0);

  const [errorNueva, setErrorNueva] = useState("");
  const addCuenta = () => {
    if(!nueva.nombre.trim()) { setErrorNueva("Poné un nombre para la cuenta"); return; }
    setErrorNueva("");
    setCuentas(cs=>[...cs,{ id:nueva.nombre.toLowerCase().replace(/\s/g,"-")+Date.now(), nombre:nueva.nombre.trim(), moneda:nueva.moneda, saldo:0, color:nueva.color, icon:"Wallet" }]);
    setNueva({nombre:"", moneda:state.user?.moneda||"ARS", color:"#B44DFF"});
    setShowAdd(false);
  };

  return (
    <div style={{ background:"var(--bg)", minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,0,255,0.3) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <h1 style={{ flex:1, margin:0, fontSize:24, fontWeight:700, color:"var(--ink)" }}>Cuentas</h1>
          <button className="tap" onClick={()=>navigate("transferencia")} style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 14px", borderRadius:100, background:"var(--w06)", border:"1px solid var(--w08)", cursor:"pointer" }}>
            <Ic.Swap size={14} color="#888888"/>
            <span style={{ fontSize:12, color:"#888888", fontWeight:600 }}>Transferir</span>
          </button>
          <button className="tap" onClick={()=>setShowAdd(s=>!s)} style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,#8B00FF,#6600CC)", border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:"0 0 16px rgba(139,0,255,0.5)" }}>
            <Ic.Plus size={18} color="#fff" sw={2.5}/>
          </button>
        </div>
        <div style={{ padding:"12px 24px 0" }}>
          {(() => {
            const mon = state.user?.moneda||"ARS";
            const total = cuentas.filter(c=>c.moneda===mon).reduce((a,c)=>a+(c.saldo||0),0);
            const sym = mon==="ARS"?"$":mon==="USD"?"USD":mon==="USDT"?"₮":"₿";
            const label = mon==="ARS"?"pesos":mon==="USD"?"dólares":mon==="USDT"?"USDT":"Bitcoin";
            return <>
              <p style={{ margin:"0 0 4px", fontSize:13, color:"#888888", fontWeight:500 }}>Total en {label}</p>
              <p style={{ margin:0, fontSize:34, fontWeight:700, color:"var(--ink)", letterSpacing:"-0.02em", lineHeight:1 }}>{sym} {mon==="BTC"?total.toFixed(5):total.toLocaleString("es-AR")}</p>
            </>;
          })()}
        </div>
        {showAdd && (
          <div style={{ padding:"16px 24px 0", animation:"fadeUp 0.3s ease" }}>
            <div style={{ background:"var(--w04)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid var(--w09)", borderRadius:22, padding:"20px 18px" }}>
              <p style={{ margin:"0 0 16px", fontSize:15, fontWeight:700, color:"var(--ink)" }}>Nueva cuenta</p>
              <p style={{ margin:"0 0 8px", fontSize:11, color:"#888888", textTransform:"uppercase", letterSpacing:"0.08em" }}>Nombre</p>
              <input placeholder="Ej: Efectivo, Mercado Pago..." value={nueva.nombre} onChange={e=>setNueva(n=>({...n,nombre:e.target.value}))} style={{ width:"100%", background:"var(--w05)", border:"1px solid var(--w08)", borderRadius:12, padding:"12px 14px", color:"var(--ink)", fontFamily:"Montserrat,sans-serif", fontSize:14, outline:"none", marginBottom:16 }}/>
              <p style={{ margin:"0 0 8px", fontSize:11, color:"#888888", textTransform:"uppercase", letterSpacing:"0.08em" }}>Moneda</p>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
                {MONEDAS.map(m=>(
                  <button key={m} className="tap" onClick={()=>setNueva(n=>({...n,moneda:m}))} style={{ padding:"6px 16px", borderRadius:100, cursor:"pointer", fontFamily:"Montserrat,sans-serif", fontSize:12, fontWeight:600, border:m===nueva.moneda?"1.5px solid #B44DFF":"1px solid var(--w08)", background:m===nueva.moneda?"rgba(139,0,255,0.12)":"var(--w04)", color:m===nueva.moneda?"#D699FF":"#888888", transition:"all 0.2s" }}>{m}</button>
                ))}
              </div>
              <p style={{ margin:"0 0 10px", fontSize:11, color:"#888888", textTransform:"uppercase", letterSpacing:"0.08em" }}>Color</p>
              <div style={{ display:"flex", gap:10, marginBottom:16 }}>
                {COLORES.map(col=>(
                  <div key={col} className="tap" onClick={()=>setNueva(n=>({...n,color:col}))} style={{ width:32, height:32, borderRadius:"50%", background:col, cursor:"pointer", border:col===nueva.color?"3px solid #fff":"2px solid transparent", boxShadow:col===nueva.color?`0 0 12px ${col}88`:"none", transition:"all 0.2s", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {col===nueva.color && <Ic.Check size={14} color="#fff" sw={3}/>}
                  </div>
                ))}
              </div>
              {nueva.nombre && (
                <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:`${nueva.color}10`, border:`1px solid ${nueva.color}30`, borderRadius:14, marginBottom:16 }}>
                  <div style={{ width:38, height:38, borderRadius:12, background:`${nueva.color}20`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <Ic.Wallet size={18} color={nueva.color}/>
                  </div>
                  <div>
                    <p style={{ margin:0, fontSize:14, fontWeight:600, color:"var(--ink)" }}>{nueva.nombre}</p>
                    <p style={{ margin:0, fontSize:12, color:"#888888" }}>{nueva.moneda} · $ 0</p>
                  </div>
                </div>
              )}
              {errorNueva && <p style={{ margin:"0 0 10px", fontSize:12, color:C.red, fontWeight:600 }}>⚠️ {errorNueva}</p>}
              <div style={{ display:"flex", gap:8 }}>
                <button className="tap" onClick={addCuenta} style={{ flex:1, padding:"13px", borderRadius:14, background:"linear-gradient(135deg,#8B00FF,#6600CC)", border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", boxShadow:"0 0 16px rgba(139,0,255,0.5)" }}>Crear cuenta</button>
                <button className="tap" onClick={()=>{setShowAdd(false);setErrorNueva("");}} style={{ flex:1, padding:"13px", borderRadius:14, background:"var(--w06)", border:"1px solid var(--w08)", color:"#CCCCCC", fontSize:13, fontWeight:600, cursor:"pointer" }}>Cancelar</button>
              </div>
            </div>
          </div>
        )}
        <div style={{ padding:"20px 24px 0", display:"flex", flexDirection:"column", gap:10 }}>
          {cuentas.length===0 && !showAdd && (
            <div style={{ textAlign:"center", padding:"50px 20px 40px" }}>
              <div style={{ width:64, height:64, borderRadius:22, background:"rgba(139,0,255,0.1)", border:`1px solid rgba(139,0,255,0.2)`, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}>
                <Ic.Wallet size={28} color={C.accentL}/>
              </div>
              <p style={{ margin:"0 0 6px", fontSize:18, fontWeight:700, color:C.white }}>Sin cuentas todavía</p>
              <p style={{ margin:"0 0 20px", fontSize:13, color:C.g2, lineHeight:1.5 }}>Creá tu primera cuenta para empezar a registrar movimientos.</p>
              <button className="tap" onClick={()=>setShowAdd(true)} style={{ padding:"12px 28px", borderRadius:100, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", boxShadow:`0 0 16px ${C.accentG}` }}>
                + Crear cuenta
              </button>
            </div>
          )}
          {cuentas.map((c,i)=>(
            <div key={c.id} className="tap" style={{ background:"var(--w04)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid var(--w09)", borderRadius:22, padding:"18px 20px", cursor:"pointer", animation:`fadeUp 0.35s ease ${i*0.05}s both` }}>
              <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                <div style={{ width:48, height:48, borderRadius:16, background:`${c.color}18`, border:`1.5px solid ${c.color}40`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  {(()=>{ const CIcon=resolveIcon(c.icon||c.Icon); return <CIcon size={22} color={c.color}/>; })()}
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ margin:"0 0 4px", fontSize:15, fontWeight:600, color:"var(--ink)" }}>{c.nombre}</p>
                  <span style={{ fontSize:10, color:"#888888", background:"var(--w05)", border:"1px solid var(--w08)", borderRadius:100, padding:"1px 7px" }}>{c.moneda}</span>
                </div>
                <p style={{ margin:0, fontSize:16, fontWeight:700, color:"var(--ink)" }}>
                  {c.moneda==="ARS"?`$ ${c.saldo.toLocaleString("es-AR")}`:c.moneda==="USD"?`USD ${c.saldo}`:c.moneda==="USDT"?`${c.saldo} USDT`:`₿ ${c.saldo}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


// ── PERFIL SCREEN ─────────────────────────────────────────────────────────────
const PerfilScreen = ({ state, navigate, goBack }) => {
  const menuItems = [
    { label:"Mis datos",         sub:`${state.user.nombre}${state.user.email?" · "+state.user.email:""}`, Icon:Ic.User2,    color:C.accentL, screen:"mis-datos"     },
    { label:"Moneda principal",  sub:state.user.moneda,                            Icon:Ic.Dollar,   color:C.green,   screen:"mis-datos"     },
    { label:"Suscripciones",     sub:"4 activas",                                  Icon:Ic.Calendar, color:C.yellow,  screen:"suscripciones" },
    { label:"Deudas y pagos",    sub:"2 pendientes",                               Icon:Ic.Debt,     color:C.red,     screen:"deudas"        },
    { label:"Análisis",          sub:"Gráficos y estadísticas",                    Icon:Ic.BarChart,  color:C.accentL, screen:"analisis"      },
    { label:"Cambio de divisas", sub:"ARS · USD · USDT · BTC",                    Icon:Ic.Swap,     color:C.green,   screen:"cambio"        },
  ];

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,0,255,0.3) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>

        {/* Back + título */}
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700, color:C.white, fontFamily:"'Montserrat',sans-serif" }}>Perfil</h1>
        </div>

        {/* Header usuario */}
        <div style={{ padding:"16px 24px 0", display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ width:64, height:64, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, fontFamily:"'Montserrat',sans-serif", color:"#fff", boxShadow:`0 0 24px ${C.accentG}`, flexShrink:0 }}>
            {state.user.nombre[0]}
          </div>
          <div style={{ flex:1 }}>
            <h1 style={{ margin:0, fontSize:24, fontFamily:"'Montserrat',sans-serif", color:C.white, letterSpacing:"0.04em" }}>{state.user.nombre.toUpperCase()}</h1>
            <p style={{ margin:"3px 0 0", fontSize:13, color:C.g2 }}>{state.user.email||"Sin email"}</p>
            <div style={{ marginTop:6, display:"inline-flex", alignItems:"center", gap:5, background:C.accentS, border:`1px solid ${C.accentL}40`, borderRadius:100, padding:"2px 10px" }}>
              <span style={{ fontSize:10, color:C.accentL, fontWeight:700, letterSpacing:"0.06em" }}>PRO · JEX Studio</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ padding:"16px 24px 0" }}>
          <Glass style={{ padding:"16px 20px" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr" }}>
              {[{label:"Moneda",val:state.user.moneda||"ARS",color:C.accentL},{label:"Transacc.",val:String(state.txs?.length||0),color:C.white},{label:"Miembro",val:"Hoy",color:C.white}].map((s,i)=>(
                <div key={s.label} style={{ borderLeft:i>0?`1px solid ${C.g4}`:"none", paddingLeft:i>0?14:0 }}>
                  <p style={{ margin:"0 0 3px", fontSize:10, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>{s.label}</p>
                  <p style={{ margin:0, fontSize:14, fontFamily:"'Montserrat',sans-serif", color:s.color }}>{s.val}</p>
                </div>
              ))}
            </div>
          </Glass>
        </div>

        {/* Menu */}
        <div style={{ padding:"20px 24px 0" }}>
          <Glass style={{ padding:"4px 18px" }}>
            {menuItems.map((item,i)=>(
              <div key={item.label}>
                <div onClick={()=>navigate(item.screen)} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 0", cursor:"pointer" }}>
                  <div style={{ width:38, height:38, borderRadius:12, background:`${item.color}14`, border:`1px solid ${item.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <item.Icon size={17} color={item.color}/>
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:14, fontWeight:600, color:C.white }}>{item.label}</p>
                    <p style={{ margin:"2px 0 0", fontSize:12, color:C.g2 }}>{item.sub}</p>
                  </div>
                  <Ic.ChevR size={14} color={C.g3}/>
                </div>
                {i<menuItems.length-1 && <div style={{ height:1, background:C.g4 }}/>}
              </div>
            ))}
          </Glass>
        </div>

        <p style={{ textAlign:"center", fontSize:11, color:C.g3, padding:"24px 0", fontFamily:"'Montserrat',sans-serif" }}>FinApp v1.0.0 · JEX Studio 💜</p>
      </div>
    </div>
  );
};

// ── AGREGAR TRANSACCIÓN ───────────────────────────────────────────────────────
// ─── ETIQUETAS ALMACENADAS (estado global compartido) ────────────────────────
const etiquetasGuardadas = { current: [] };

const AgregarTx = ({ state, onClose, onSave, tipoInicial="ingreso" }) => {
  const [tipo,      setTipo]      = useState(tipoInicial);   // ingreso primero
  const [monto,     setMonto]     = useState("");
  const [cuentaId,  setCuentaId]  = useState(state.cuentas?.[0]?.id || null);
  const [cat,       setCat]       = useState(null);
  const [chips,     setChips]     = useState([]);          // etiquetas tipo chips
  const [inputEtiq, setInputEtiq] = useState("");
  const [step,      setStep]      = useState("cuenta");    // cuenta → amount → details
  const [done,      setDone]      = useState(false);
  const [visible,   setVisible]   = useState(false);
  const inputRef = useRef(null);

  // Animación slide-up al montar
  useEffect(()=>{ const t = requestAnimationFrame(()=>setVisible(true)); return()=>cancelAnimationFrame(t); },[]);

  const TIPOS = [
    { key:"ingreso", label:"INGRESO", color:C.green, bg:"rgba(0,230,118,0.12)"  },
    { key:"gasto",   label:"GASTO",   color:C.red,   bg:"rgba(255,61,87,0.12)"  },
  ];

  const CATS = [
    { key:"alimentacion", label:"Alimentación", Icon:Ic.Food,    color:"#FF6B35" },
    { key:"transporte",   label:"Transporte",   Icon:Ic.Car,     color:C.blue    },
    { key:"servicios",    label:"Servicios",    Icon:Ic.Zap,     color:C.yellow  },
    { key:"compras",      label:"Compras",      Icon:Ic.Shop,    color:C.red     },
    { key:"ingresos",     label:"Ingresos",     Icon:Ic.Wallet,  color:C.green   },
    { key:"crypto",       label:"Crypto",       Icon:Ic.Bitcoin, color:C.yellow  },
    { key:"salud",        label:"Salud",        Icon:Ic.Zap,     color:"#00B4D8" },
    { key:"ocio",         label:"Ocio",         Icon:Ic.Dollar,  color:C.accentL },
  ];
  const KEYS = ["1","2","3","4","5","6","7","8","9",".","0","DEL"];

  const tipoA   = TIPOS.find(t=>t.key===tipo);
  const cuenta  = state.cuentas?.find(c=>c.id===cuentaId);
  const montoNum = parseFloat(monto)||0;

  // Formato monto según moneda de la cuenta
  const cur = cuenta?.moneda || "ARS";
  const fmtDisplay = () => {
    if(!monto) return `${cur==="ARS"?"$ ":cur==="USD"?"USD ":cur==="USDT"?"₮ ":"₿ "}0`;
    const parts = monto.split(".");
    const int = parseInt(parts[0]||"0",10).toLocaleString("es-AR");
    const prefix = cur==="ARS"?"$ ":cur==="USD"?"USD ":cur==="USDT"?"₮ ":"₿ ";
    return prefix + int + (parts.length>1?","+parts[1]:"");
  };

  const handleKey = (k) => {
    if(k==="DEL"){setMonto(m=>m.length<=1?"":m.slice(0,-1));return;}
    if(k==="."&&monto.includes("."))return;
    if(monto==="0"&&k!=="."){setMonto(k);return;}
    if(monto.replace(".","").length>=10)return;
    setMonto(m=>m+k);
  };

  // Agregar chip por coma o Enter
  const addChip = (raw) => {
    const nuevas = raw.split(",").map(s=>s.trim()).filter(s=>s.length>0);
    if(!nuevas.length) return;
    setChips(prev=>{
      const merged = [...new Set([...prev,...nuevas])];
      // Persistir globalmente
      etiquetasGuardadas.current = [...new Set([...etiquetasGuardadas.current,...merged])];
      return merged;
    });
    setInputEtiq("");
  };

  const handleEtiqKeyDown = (e) => {
    if(e.key==="Enter"||e.key===",") { e.preventDefault(); addChip(inputEtiq); }
    if(e.key==="Backspace"&&inputEtiq===""&&chips.length>0) setChips(c=>c.slice(0,-1));
  };

  const removeChip = (i) => setChips(c=>c.filter((_,idx)=>idx!==i));

  const canContinue = montoNum>0 && cuentaId;
  const canSave     = cat && chips.length>0;

  // Sugerencias de etiquetas previas
  const sugerencias = etiquetasGuardadas.current.filter(e=>!chips.includes(e)&&e.toLowerCase().includes(inputEtiq.toLowerCase())).slice(0,4);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  if(done) return (
    <div style={{ position:"fixed", inset:0, zIndex:600, background:"rgba(0,0,0,0.96)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:20, padding:32, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ width:72, height:72, borderRadius:"50%", background:"rgba(0,230,118,0.12)", border:`2px solid ${C.green}`, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 30px rgba(0,230,118,0.3)` }}>
        <Ic.Check size={32} color={C.green}/>
      </div>
      <div style={{ textAlign:"center" }}>
        <p style={{ margin:"0 0 6px", fontSize:28, fontWeight:800, color:C.white }}>¡Guardado!</p>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", marginBottom:8 }}>
          {chips.map(ch=><span key={ch} style={{ background:C.accentS, border:`1px solid ${C.accentL}40`, borderRadius:100, padding:"3px 10px", fontSize:12, color:C.accentL, fontWeight:600 }}>{ch}</span>)}
        </div>
        <p style={{ margin:0, fontSize:13, color:C.g2 }}>{tipoA.label} · {fmtDisplay()} · {cuenta?.nombre}</p>
      </div>
      <button className="tap" onClick={()=>{ onSave({tipo,monto:montoNum,moneda:cur,cat,etiqueta:chips.join(", "),cuenta:cuentaId}); setTimeout(onClose, 50); }} style={{ padding:"14px 40px", borderRadius:100, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", boxShadow:`0 0 24px ${C.accentG}` }}>
        Volver al inicio
      </button>
    </div>
  );

  return (
    <>
      {/* Overlay oscuro */}
      <div onClick={handleClose} style={{ position:"fixed", inset:0, zIndex:490, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)", transition:"opacity 0.3s", opacity:visible?1:0 }}/>

      {/* Sheet — slide up desde abajo */}
      <div style={{
        position:"fixed", bottom:0, left:"50%", transform:`translateX(-50%) translateY(${visible?0:"100%"})`,
        width:"100%", maxWidth:390, zIndex:500,
        background:"var(--panel)", borderRadius:"28px 28px 0 0",
        border:"1px solid var(--w09)", borderBottom:"none",
        boxShadow:"0 -20px 60px rgba(0,0,0,0.8)",
        transition:"transform 0.38s cubic-bezier(0.32,0.72,0,1)",
        maxHeight:"92vh", display:"flex", flexDirection:"column",
        fontFamily:"'Montserrat',sans-serif",
      }}>
        {/* Handle + Header */}
        <div style={{ padding:"14px 24px 0", flexShrink:0 }}>
          <div style={{ width:40, height:4, borderRadius:100, background:"var(--w15)", margin:"0 auto 16px" }}/>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
            <h2 style={{ margin:0, fontSize:20, fontWeight:800, color:C.white, letterSpacing:"-0.01em" }}>
              { step==="cuenta"?"Elegí una cuenta": step==="amount"?"¿Cuánto?":"Detalles" }
            </h2>
            <button className="tap" onClick={handleClose} style={{ width:32, height:32, borderRadius:"50%", background:"var(--w07)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <Ic.X size={14} color={C.g2}/>
            </button>
          </div>

          {/* Tipo pills — Ingreso primero */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {TIPOS.map(t=>(
              <button key={t.key} className="tap" onClick={()=>setTipo(t.key)} style={{ padding:"10px 0", borderRadius:13, cursor:"pointer", border:"none", background:tipo===t.key?t.bg:"var(--w04)", outline:tipo===t.key?`1.5px solid ${t.color}50`:"1px solid var(--w08)", transition:"all 0.2s" }}>
                <span style={{ fontSize:12, fontWeight:700, letterSpacing:"0.08em", color:tipo===t.key?t.color:C.g3 }}>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── STEP: ELEGIR CUENTA ── */}
        {step==="cuenta" && (
          <div style={{ flex:1, overflow:"auto", padding:"20px 24px 100px" }}>
            <p style={{ margin:"0 0 14px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>Cuenta</p>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {state.cuentas?.map(c=>(
                <div key={c.id} className="tap" onClick={()=>setCuentaId(c.id)} style={{ display:"flex", alignItems:"center", gap:14, padding:"16px 18px", borderRadius:18, cursor:"pointer", transition:"all 0.2s",
                  background:cuentaId===c.id?`${c.color}12`:"var(--w04)",
                  border:cuentaId===c.id?`1.5px solid ${c.color}50`:"1px solid var(--w07)",
                  boxShadow:cuentaId===c.id?`0 0 20px ${c.color}20`:"none",
                }}>
                  <div style={{ width:44, height:44, borderRadius:14, background:`${c.color}18`, border:`1.5px solid ${c.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {(()=>{ const CIcon=resolveIcon(c.icon||c.Icon); return <CIcon size={20} color={c.color}/>; })()}
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:15, fontWeight:600, color:cuentaId===c.id?C.white:C.g1 }}>{c.nombre}</p>
                    <p style={{ margin:"2px 0 0", fontSize:12, color:C.g2 }}>{c.moneda} · {c.moneda==="ARS"?`$ ${c.saldo.toLocaleString("es-AR")}`:c.moneda==="USD"?`USD ${c.saldo}`:`${c.saldo} ${c.moneda}`}</p>
                  </div>
                  {cuentaId===c.id && (
                    <div style={{ width:22, height:22, borderRadius:"50%", background:c.color, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 10px ${c.color}66` }}>
                      <Ic.Check size={12} color="#fff" sw={3}/>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <button className="tap" onClick={()=>cuentaId&&setStep("amount")} style={{ width:"100%", marginTop:20, padding:"15px", borderRadius:18, border:"none", cursor:cuentaId?"pointer":"default", background:cuentaId?`linear-gradient(135deg,${C.accent},${C.accentB})`:"var(--w06)", color:cuentaId?"#fff":C.g3, fontSize:14, fontWeight:700, boxShadow:cuentaId?`0 0 24px ${C.accentG}`:"none", transition:"all 0.3s" }}>
              Continuar →
            </button>
          </div>
        )}

        {/* ── STEP: MONTO ── */}
        {step==="amount" && (
          <>
            {/* Cuenta seleccionada — pill */}
            <div style={{ padding:"12px 24px 0", flexShrink:0 }}>
              <div className="tap" onClick={()=>setStep("cuenta")} style={{ display:"inline-flex", alignItems:"center", gap:8, background:`${cuenta?.color||C.accentL}14`, border:`1px solid ${cuenta?.color||C.accentL}30`, borderRadius:100, padding:"6px 14px", cursor:"pointer" }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:cuenta?.color||C.accentL }}/>
                <span style={{ fontSize:12, fontWeight:600, color:cuenta?.color||C.accentL }}>{cuenta?.nombre}</span>
                <span style={{ fontSize:11, color:C.g2 }}>· {cur}</span>
              </div>
            </div>

            {/* Monto display */}
            <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"10px 24px 0" }}>
              <p style={{ margin:0, fontSize:monto.length>7?34:50, fontFamily:"'Montserrat',sans-serif", fontWeight:700, color:monto?tipoA.color:C.g3, letterSpacing:"-0.02em", lineHeight:1, textShadow:monto?`0 0 30px ${tipoA.color}66`:"none", transition:"all 0.2s" }}>
                {fmtDisplay()}
              </p>
            </div>

            {/* Teclado */}
            <div style={{ padding:"0 20px 24px", flexShrink:0 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:12 }}>
                {KEYS.map(k=>(
                  <button key={k} className="tap" onClick={()=>handleKey(k)} style={{ height:58, borderRadius:15, cursor:"pointer", background:k==="DEL"?"rgba(255,61,87,0.08)":"var(--w05)", border:k==="DEL"?"1px solid rgba(255,61,87,0.15)":`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <span style={{ fontSize:22, fontWeight:600, color:k==="DEL"?C.red:C.white }}>{k==="DEL"?"⌫":k}</span>
                  </button>
                ))}
              </div>
              <button className="tap" onClick={()=>canContinue&&setStep("details")} style={{ width:"100%", padding:"15px", borderRadius:18, border:"none", cursor:canContinue?"pointer":"default", background:canContinue?`linear-gradient(135deg,${C.accent},${C.accentB})`:"var(--w06)", color:canContinue?"#fff":C.g3, fontSize:14, fontWeight:700, boxShadow:canContinue?`0 0 24px ${C.accentG}`:"none", transition:"all 0.3s" }}>
                Continuar →
              </button>
            </div>
          </>
        )}

        {/* ── STEP: DETALLES ── */}
        {step==="details" && (
          <div style={{ flex:1, overflow:"auto", padding:"16px 24px 32px" }}>
            {/* Resumen */}
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:16, padding:"12px 16px", marginBottom:20 }}>
              <div>
                <p style={{ margin:0, fontSize:10, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:2 }}>{tipoA.label} · {cuenta?.nombre}</p>
                <p style={{ margin:0, fontSize:22, fontWeight:700, color:tipoA.color }}>{fmtDisplay()}</p>
              </div>
              <button className="tap" onClick={()=>setStep("amount")} style={{ background:"var(--w06)", border:`1px solid ${C.border}`, borderRadius:10, padding:"5px 12px", cursor:"pointer" }}>
                <span style={{ fontSize:12, color:C.g2 }}>Editar</span>
              </button>
            </div>

            {/* Etiquetas tipo chips */}
            <p style={{ margin:"0 0 8px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>Etiquetas *</p>
            <div style={{ background:"var(--w04)", border:`1px solid ${chips.length>0?C.accentL+"40":C.border}`, borderRadius:16, padding:"10px 14px", marginBottom:sugerencias.length>0?8:18 }}>
              {/* Chips existentes */}
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:chips.length>0?8:0 }}>
                {chips.map((ch,i)=>(
                  <div key={ch} style={{ display:"flex", alignItems:"center", gap:5, background:C.accentS, border:`1px solid ${C.accentL}40`, borderRadius:100, padding:"4px 10px 4px 12px" }}>
                    <span style={{ fontSize:13, color:C.accentXL, fontWeight:600 }}>{ch}</span>
                    <button onClick={()=>removeChip(i)} style={{ background:"var(--w15)", border:"none", borderRadius:"50%", width:16, height:16, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 }}>
                      <Ic.X size={9} color={C.white}/>
                    </button>
                  </div>
                ))}
              </div>
              {/* Input */}
              <input
                ref={inputRef}
                autoFocus
                value={inputEtiq}
                onChange={e=>setInputEtiq(e.target.value)}
                onKeyDown={handleEtiqKeyDown}
                onBlur={()=>inputEtiq.trim()&&addChip(inputEtiq)}
                placeholder={chips.length===0?"Ej: supermercado, sueldo... (Enter o , para separar)":"Añadir otra..."}
                style={{ width:"100%", background:"none", border:"none", outline:"none", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:14, padding:"2px 0" }}
              />
            </div>

            {/* Sugerencias de etiquetas previas */}
            {sugerencias.length>0 && (
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:18 }}>
                {sugerencias.map(s=>(
                  <div key={s} className="tap" onClick={()=>setChips(c=>[...c,s])} style={{ background:"var(--w05)", border:`1px solid ${C.border}`, borderRadius:100, padding:"4px 12px", cursor:"pointer" }}>
                    <span style={{ fontSize:12, color:C.g2 }}>+ {s}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Categoría */}
            <p style={{ margin:"0 0 10px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>Categoría *</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:8, marginBottom:24 }}>
              {CATS.map(c=>(
                <button key={c.key} className="tap" onClick={()=>setCat(cat===c.key?null:c.key)} style={{ padding:"10px 6px", borderRadius:14, cursor:"pointer", border:"none", background:cat===c.key?`${c.color}18`:"var(--w04)", outline:cat===c.key?`1.5px solid ${c.color}60`:"1px solid var(--w07)", display:"flex", flexDirection:"column", alignItems:"center", gap:6, transition:"all 0.2s" }}>
                  <c.Icon size={18} color={cat===c.key?c.color:C.g3}/>
                  <span style={{ fontSize:9, color:cat===c.key?c.color:C.g3, fontWeight:600, textAlign:"center", lineHeight:1.2 }}>{c.label}</span>
                </button>
              ))}
            </div>

            {/* Guardar */}
            <button className="tap" onClick={()=>canSave&&setDone(true)} style={{ width:"100%", padding:"15px", borderRadius:18, border:"none", cursor:canSave?"pointer":"default", background:canSave?`linear-gradient(135deg,${C.accent},${C.accentB})`:"var(--w06)", color:canSave?"#fff":C.g3, fontSize:14, fontWeight:700, boxShadow:canSave?`0 0 24px ${C.accentG}`:"none", transition:"all 0.3s" }}>
              {chips.length===0?"Agregá una etiqueta":!cat?"Seleccioná una categoría":"Guardar transacción ✓"}
            </button>
            <p style={{ textAlign:"center", fontSize:11, color:C.g3, marginTop:10 }}>* Campos requeridos</p>
          </div>
        )}
      </div>
    </>
  );
};

// ─── ANÁLISIS SCREEN ──────────────────────────────────────────────────────────
const DATOS_ANALISIS = {
  semana: {
    ingresos:85000, gastos:42300, anterior_gastos:38000,
    balance_dias:[12000,9500,14200,8800,11500,16000,13000],
    labels_dias:["L","M","X","J","V","S","D"],
    barras:[ {mes:"Lun",ing:15000,gas:8000}, {mes:"Mar",ing:12000,gas:9500}, {mes:"Mie",ing:18000,gas:14200}, {mes:"Jue",ing:8000,gas:8800}, {mes:"Vie",ing:14000,gas:11500}, {mes:"Sab",ing:16000,gas:16000}, {mes:"Dom",ing:2000,gas:13000} ],
    cats:[ {cat:"Alimentación",color:"#FF6B35",pct:38,monto:16074}, {cat:"Compras",color:"#FF3D57",pct:27,monto:11421}, {cat:"Transporte",color:"#2196F3",pct:18,monto:7614}, {cat:"Servicios",color:"#FFB800",pct:12,monto:5076}, {cat:"Ocio",color:"#B44DFF",pct:5,monto:2115} ],
    top5:[ {name:"Mercado Libre",cat:"Compras",monto:8400,color:"#FF3D57",Icon:"Shop"}, {name:"Rappi",cat:"Alimentación",monto:6200,color:"#FF6B35",Icon:"Food"}, {name:"YPF",cat:"Transporte",monto:5800,color:"#2196F3",Icon:"Car"}, {name:"Netflix",cat:"Servicios",monto:2800,color:"#FFB800",Icon:"Zap"}, {name:"Cine",cat:"Ocio",monto:2100,color:"#B44DFF",Icon:"Dollar"} ],
    promedio_diario:6043,
  },
  mes: {
    ingresos:250000, gastos:114774, anterior_gastos:98500,
    balance_dias:[180000,195000,210000,198000,215000,228000,235000,240000,238000,245000,250000,252000],
    labels_dias:["1","5","8","10","12","15","18","20","22","25","28","30"],
    barras:[ {mes:"Oct",ing:180000,gas:95000}, {mes:"Nov",ing:210000,gas:102000}, {mes:"Dic",ing:195000,gas:118000}, {mes:"Ene",ing:220000,gas:108000}, {mes:"Feb",ing:235000,gas:98500}, {mes:"Mar",ing:250000,gas:114774} ],
    cats:[ {cat:"Alimentación",color:"#FF6B35",pct:34,monto:39023}, {cat:"Compras",color:"#FF3D57",pct:27,monto:30989}, {cat:"Transporte",color:"#2196F3",pct:15,monto:17216}, {cat:"Servicios",color:"#FFB800",pct:14,monto:16068}, {cat:"Ocio",color:"#B44DFF",pct:10,monto:11478} ],
    top5:[ {name:"Mercado Libre",cat:"Compras",monto:18500,color:"#FF3D57",Icon:"Shop"}, {name:"Rappi",cat:"Alimentación",monto:14200,color:"#FF6B35",Icon:"Food"}, {name:"YPF",cat:"Transporte",monto:8400,color:"#2196F3",Icon:"Car"}, {name:"Adobe",cat:"Servicios",monto:7800,color:"#FFB800",Icon:"Zap"}, {name:"Cines",cat:"Ocio",monto:5600,color:"#B44DFF",Icon:"Dollar"} ],
    promedio_diario:3825,
  },
  trimestre: {
    ingresos:720000, gastos:330000, anterior_gastos:298000,
    balance_dias:[390000,420000,450000,440000,460000,480000,390000],
    labels_dias:["Ene","Feb","Mar","Abr","May","Jun","Jul"],
    barras:[ {mes:"Ene",ing:220000,gas:108000}, {mes:"Feb",ing:235000,gas:98500}, {mes:"Mar",ing:265000,gas:123500} ],
    cats:[ {cat:"Alimentación",color:"#FF6B35",pct:33,monto:108900}, {cat:"Compras",color:"#FF3D57",pct:28,monto:92400}, {cat:"Servicios",color:"#FFB800",pct:20,monto:66000}, {cat:"Transporte",color:"#2196F3",pct:12,monto:39600}, {cat:"Ocio",color:"#B44DFF",pct:7,monto:23100} ],
    top5:[ {name:"Adobe",cat:"Servicios",monto:23400,color:"#FFB800",Icon:"Zap"}, {name:"Mercado Libre",cat:"Compras",monto:22000,color:"#FF3D57",Icon:"Shop"}, {name:"Rappi",cat:"Alimentación",monto:18200,color:"#FF6B35",Icon:"Food"}, {name:"YPF",cat:"Transporte",monto:16800,color:"#2196F3",Icon:"Car"}, {name:"Cines",cat:"Ocio",monto:9800,color:"#B44DFF",Icon:"Dollar"} ],
    promedio_diario:3667,
  },
  anio: {
    ingresos:2800000, gastos:1240000, anterior_gastos:1080000,
    balance_dias:[1400000,1450000,1500000,1480000,1520000,1560000,1540000,1580000,1600000,1580000,1590000,1560000],
    labels_dias:["E","F","M","A","M","J","J","A","S","O","N","D"],
    barras:[ {mes:"T1",ing:720000,gas:320000}, {mes:"T2",ing:680000,gas:290000}, {mes:"T3",ing:720000,gas:310000}, {mes:"T4",ing:680000,gas:320000} ],
    cats:[ {cat:"Alimentación",color:"#FF6B35",pct:32,monto:396800}, {cat:"Compras",color:"#FF3D57",pct:26,monto:322400}, {cat:"Servicios",color:"#FFB800",pct:22,monto:272800}, {cat:"Transporte",color:"#2196F3",pct:12,monto:148800}, {cat:"Ocio",color:"#B44DFF",pct:8,monto:99200} ],
    top5:[ {name:"Adobe",cat:"Servicios",monto:93600,color:"#FFB800",Icon:"Zap"}, {name:"Mercado Libre",cat:"Compras",monto:88000,color:"#FF3D57",Icon:"Shop"}, {name:"Rappi",cat:"Alimentación",monto:72800,color:"#FF6B35",Icon:"Food"}, {name:"YPF",cat:"Transporte",monto:67200,color:"#2196F3",Icon:"Car"}, {name:"Netflix",cat:"Ocio",monto:39600,color:"#B44DFF",Icon:"Dollar"} ],
    promedio_diario:3397,
  },
};

const AnalisisScreen = ({ state, navigate, goBack }) => {
  const [periodo, setPeriodo] = useState("mes");
  const [showInput, setShowInput] = useState(false);
  const [real, setReal] = useState({ ingresos:"", gastos:"" });

  // Datos derivados de transacciones reales (ARS). Sin data → 0/vacío.
  const diasPeriodo = periodo==="semana"?7:periodo==="mes"?30:periodo==="trimestre"?90:365;
  const txsARS      = (state.txs||[]).filter(t=>(t.cur||"ARS")==="ARS");
  const txGastosList= txsARS.filter(t=>!t.positive);
  const txIngresos  = txsARS.filter(t=>t.positive).reduce((a,t)=>a+Math.abs(t.amount||0),0);
  const txGastos    = txGastosList.reduce((a,t)=>a+Math.abs(t.amount||0),0);

  // Montos manuales tienen prioridad si se cargaron; sino los reales de txs
  const gastosVal   = real.gastos   ? parseFloat(real.gastos)   : txGastos;
  const ingresosVal = real.ingresos ? parseFloat(real.ingresos) : txIngresos;

  // Categorías de gasto agregadas desde txs
  const catAgg = {};
  txGastosList.forEach(t=>{ const k=t.cat||"otros"; catAgg[k]=(catAgg[k]||0)+Math.abs(t.amount||0); });
  const cats = Object.entries(catAgg)
    .map(([k,monto])=>({ cat:k.charAt(0).toUpperCase()+k.slice(1), color:CAT_MAP[k]?.color||C.accentL, monto, pct: txGastos>0?Math.round(monto/txGastos*100):0 }))
    .sort((a,b)=>b.monto-a.monto);

  // Top 5 gastos individuales reales
  const top5 = [...txGastosList]
    .sort((a,b)=>Math.abs(b.amount||0)-Math.abs(a.amount||0)).slice(0,5)
    .map(t=>({ name:t.name||t.cat||"Gasto", cat:t.cat?t.cat.charAt(0).toUpperCase()+t.cat.slice(1):"", monto:Math.abs(t.amount||0), color:t.color||CAT_MAP[t.cat]?.color||C.accentL, Icon:t.icon||CAT_MAP[t.cat]?.icon||"Dollar" }));

  const d = {
    ingresos: ingresosVal,
    gastos:   gastosVal,
    promedio_diario: gastosVal>0 ? Math.round(gastosVal / diasPeriodo) : 0,
    cats,
    top5,
    barras: [{ mes:"Período", ing:ingresosVal, gas:gastosVal }],
  };
  const W = 342; // ancho útil del gráfico

  // ── Gráfico dona SVG ──────────────────────────────────────────────────────
  const DonaChart = () => {
    const R=68, r=44, cx=80, cy=80;
    let ang = -Math.PI/2;
    const slices = d.cats.map(c => {
      const a = (c.pct/100)*2*Math.PI;
      const x1=cx+R*Math.cos(ang), y1=cy+R*Math.sin(ang);
      ang+=a;
      const x2=cx+R*Math.cos(ang), y2=cy+R*Math.sin(ang);
      const xi1=cx+r*Math.cos(ang-a), yi1=cy+r*Math.sin(ang-a);
      const xi2=cx+r*Math.cos(ang),   yi2=cy+r*Math.sin(ang);
      const large = a>Math.PI?1:0;
      return { ...c, d:`M${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} L${xi2},${yi2} A${r},${r} 0 ${large},0 ${xi1},${yi1} Z` };
    });
    return (
      <svg width={160} height={160} viewBox="0 0 160 160">
        {slices.map((s,i)=>(
          <path key={i} d={s.d} fill={s.color} opacity={0.9} stroke="var(--bg)" strokeWidth={2}/>
        ))}
        <circle cx={cx} cy={cy} r={r-2} fill="var(--bg)"/>
        <text x={cx} y={cy-6}  textAnchor="middle" fill="var(--ink)" fontSize={11} fontFamily="Montserrat,sans-serif" fontWeight={700}>GASTOS</text>
        <text x={cx} y={cy+10} textAnchor="middle" fill="var(--ink)" fontSize={13} fontFamily="Montserrat,sans-serif" fontWeight={800}>{Math.round(d.gastos/1000)}k</text>
        <text x={cx} y={cy+24} textAnchor="middle" fill="#888888" fontSize={9}  fontFamily="Montserrat,sans-serif">ARS</text>
      </svg>
    );
  };

  // ── Gráfico barras SVG ───────────────────────────────────────────────────
  const BarChart = () => {
    const bars=d.barras, h=120, bW=Math.min(28, (W-40)/bars.length/2-4);
    const maxV=Math.max(...bars.flatMap(b=>[b.ing,b.gas]));
    return (
      <svg width="100%" height={h+32} viewBox={`0 0 ${W} ${h+32}`}>
        {bars.map((b,i)=>{
          const x = 20 + i*(W-40)/bars.length + (W-40)/bars.length/2 - bW;
          const hIng=Math.round((b.ing/maxV)*h);
          const hGas=Math.round((b.gas/maxV)*h);
          return (
            <g key={i}>
              <rect x={x-bW/2-1} y={h-hIng} width={bW} height={hIng} rx={4} fill={C.accentL} opacity={0.85}/>
              <rect x={x+bW/2+1} y={h-hGas} width={bW} height={hGas} rx={4} fill={C.red}     opacity={0.75}/>
              <text x={x} y={h+16} textAnchor="middle" fill="#666" fontSize={9} fontFamily="Montserrat,sans-serif">{b.mes}</text>
            </g>
          );
        })}
        {/* Eje X */}
        <line x1={16} y1={h} x2={W-16} y2={h} stroke="var(--w07)" strokeWidth={1}/>
      </svg>
    );
  };

  // ── Gráfico línea SVG ─────────────────────────────────────────────────────
  const LineChart = () => {
    const pts=d.balance_dias, h=90;
    const minV=Math.min(...pts)*0.97, maxV=Math.max(...pts)*1.02;
    const coords=pts.map((v,i)=>({
      x: 16+(i/(pts.length-1))*(W-32),
      y: h-((v-minV)/(maxV-minV))*(h-10)+5,
    }));
    const path=coords.map((p,i)=>i===0?`M${p.x},${p.y}`:`L${p.x},${p.y}`).join(" ");
    const area=`${path} L${coords[coords.length-1].x},${h+10} L${coords[0].x},${h+10} Z`;
    return (
      <svg width="100%" height={h+24} viewBox={`0 0 ${W} ${h+24}`}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={C.accentL} stopOpacity={0.35}/>
            <stop offset="100%" stopColor={C.accentL} stopOpacity={0}/>
          </linearGradient>
        </defs>
        <path d={area} fill="url(#lineGrad)"/>
        <path d={path} fill="none" stroke={C.accentL} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"/>
        {/* Punto actual */}
        <circle cx={coords[coords.length-1].x} cy={coords[coords.length-1].y} r={5} fill={C.accentL} stroke="var(--bg)" strokeWidth={2}/>
        {/* Labels eje X */}
        {d.labels_dias.map((l,i)=>(
          <text key={i} x={16+(i/(pts.length-1))*(W-32)} y={h+20} textAnchor="middle" fill="#555" fontSize={9} fontFamily="Montserrat,sans-serif">{l}</text>
        ))}
      </svg>
    );
  };

  const fmtK = (n) => n>=1000000?`$${(n/1000000).toFixed(1)}M`:n>=1000?`$${Math.round(n/1000)}k`:`$${n}`;

  // Estado vacío: usuario nuevo sin movimientos ni montos cargados
  const hasData = (state.txs?.length > 0) || !!real.ingresos || !!real.gastos;
  if (!hasData) {
    return (
      <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
        <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:300, height:300, borderRadius:"50%", background:`radial-gradient(circle,rgba(139,0,255,0.28) 0%,transparent 70%)`, zIndex:0, pointerEvents:"none" }}/>
        <div style={{ position:"relative", zIndex:1 }}>
          <StatusBar/>
          <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
            <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <Ic.Back size={18} color={C.white}/>
            </button>
            <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:800, color:C.white }}>Análisis</h1>
          </div>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", textAlign:"center", padding:"80px 32px 0", gap:16 }}>
            <div style={{ width:72, height:72, borderRadius:24, background:"rgba(139,0,255,0.1)", border:`1px solid ${C.accentL}40`, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Ic.BarChart size={32} color={C.accentL}/>
            </div>
            <div>
              <p style={{ margin:"0 0 6px", fontSize:18, fontWeight:800, color:C.white }}>Sin datos todavía</p>
              <p style={{ margin:0, fontSize:13, color:C.g2, lineHeight:1.5, maxWidth:260 }}>Cargá tu primer movimiento o ingresá tus montos para ver tu análisis.</p>
            </div>
            <button className="tap" onClick={()=>{setShowInput(true);setReal(r=>({...r}));}} style={{ marginTop:8, padding:"12px 24px", borderRadius:14, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:8, boxShadow:`0 8px 24px ${C.accentG}` }}>
              <Ic.Edit size={15} color="#fff"/> Cargar montos
            </button>
            {showInput && (
              <div style={{ marginTop:10, width:"100%", maxWidth:360, background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:18, padding:"16px 18px", animation:"fadeUp 0.25s ease", textAlign:"left" }}>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  <div>
                    <p style={{ margin:"0 0 5px", fontSize:10, color:C.green, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:700 }}>Ingresos</p>
                    <input type="number" placeholder="0" value={real.ingresos} onChange={e=>setReal(r=>({...r,ingresos:e.target.value}))} style={{ width:"100%", background:"rgba(0,230,118,0.06)", border:`1px solid rgba(0,230,118,0.2)`, borderRadius:12, padding:"10px 12px", color:C.green, fontFamily:"'Montserrat',sans-serif", fontSize:15, fontWeight:700, outline:"none" }}/>
                  </div>
                  <div>
                    <p style={{ margin:"0 0 5px", fontSize:10, color:C.red, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:700 }}>Gastos</p>
                    <input type="number" placeholder="0" value={real.gastos} onChange={e=>setReal(r=>({...r,gastos:e.target.value}))} style={{ width:"100%", background:"rgba(255,61,87,0.06)", border:`1px solid rgba(255,61,87,0.2)`, borderRadius:12, padding:"10px 12px", color:C.red, fontFamily:"'Montserrat',sans-serif", fontSize:15, fontWeight:700, outline:"none" }}/>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:300, height:300, borderRadius:"50%", background:`radial-gradient(circle,rgba(139,0,255,0.28) 0%,transparent 70%)`, zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:800, color:C.white }}>Análisis</h1>
        </div>

        {/* Filtro período */}
        <div style={{ padding:"16px 24px 0" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:6, background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:16, padding:4 }}>
            {[{k:"semana",l:"7D"},{k:"mes",l:"1M"},{k:"trimestre",l:"3M"},{k:"anio",l:"1A"}].map(p=>(
              <button key={p.k} className="tap" onClick={()=>setPeriodo(p.k)} style={{ padding:"8px 0", borderRadius:12, cursor:"pointer", border:"none", background:periodo===p.k?`linear-gradient(135deg,${C.accent},${C.accentB})`:"transparent", color:periodo===p.k?"#fff":C.g2, fontSize:12, fontWeight:700, transition:"all 0.2s", boxShadow:periodo===p.k?`0 0 14px ${C.accentG}`:"none" }}>
                {p.l}
              </button>
            ))}
          </div>
        </div>

        {/* KPIs resumen */}
        <div style={{ padding:"16px 24px 0", display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
          {[
            { label:"Ingresos",       val:fmtK(d.ingresos),        color:C.green  },
            { label:"Gastos",         val:fmtK(d.gastos),          color:C.red    },
            { label:"Prom. diario",   val:fmtK(d.promedio_diario), color:C.accentL},
          ].map(k=>(
            <div key={k.label} style={{ background:"var(--w04)", border:`1px solid var(--w07)`, borderRadius:16, padding:"14px 12px" }}>
              <p style={{ margin:"0 0 5px", fontSize:10, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:600 }}>{k.label}</p>
              <p style={{ margin:0, fontSize:17, fontWeight:800, color:k.color, letterSpacing:"-0.01em" }}>{k.val}</p>
            </div>
          ))}
        </div>

        {/* ── Cargar montos reales ── */}
        <div style={{ padding:"12px 24px 0" }}>
          <button className="tap" onClick={()=>setShowInput(s=>!s)} style={{ display:"flex", alignItems:"center", gap:8, background:"var(--w04)", border:`1px solid ${showInput?C.accentL+"50":C.border}`, borderRadius:14, padding:"10px 16px", cursor:"pointer", transition:"all 0.2s" }}>
            <Ic.Edit size={14} color={showInput?C.accentL:C.g2}/>
            <span style={{ fontSize:12, fontWeight:600, color:showInput?C.accentL:C.g2 }}>
              {real.ingresos||real.gastos ? "Editar montos reales" : "Cargar mis montos reales"}
            </span>
            {(real.ingresos||real.gastos) && <div style={{ width:6, height:6, borderRadius:"50%", background:C.green, marginLeft:2 }}/>}
          </button>
          {showInput && (
            <div style={{ marginTop:10, background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:18, padding:"16px 18px", animation:"fadeUp 0.25s ease" }}>
              <p style={{ margin:"0 0 12px", fontSize:12, color:C.g2 }}>Ingresá tus montos de {periodo === "semana"?"esta semana":periodo==="mes"?"este mes":periodo==="trimestre"?"este trimestre":"este año"} en ARS:</p>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
                <div>
                  <p style={{ margin:"0 0 5px", fontSize:10, color:C.green, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:700 }}>Ingresos</p>
                  <input
                    type="number"
                    placeholder="0"
                    value={real.ingresos}
                    onChange={e=>setReal(r=>({...r,ingresos:e.target.value}))}
                    style={{ width:"100%", background:"rgba(0,230,118,0.06)", border:`1px solid rgba(0,230,118,0.2)`, borderRadius:12, padding:"10px 12px", color:C.green, fontFamily:"'Montserrat',sans-serif", fontSize:15, fontWeight:700, outline:"none" }}
                  />
                </div>
                <div>
                  <p style={{ margin:"0 0 5px", fontSize:10, color:C.red, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:700 }}>Gastos</p>
                  <input
                    type="number"
                    placeholder="0"
                    value={real.gastos}
                    onChange={e=>setReal(r=>({...r,gastos:e.target.value}))}
                    style={{ width:"100%", background:"rgba(255,61,87,0.06)", border:`1px solid rgba(255,61,87,0.2)`, borderRadius:12, padding:"10px 12px", color:C.red, fontFamily:"'Montserrat',sans-serif", fontSize:15, fontWeight:700, outline:"none" }}
                  />
                </div>
              </div>
              {real.ingresos && real.gastos && (
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 14px", background:"var(--w03)", borderRadius:12 }}>
                  <span style={{ fontSize:12, color:C.g2 }}>Balance</span>
                  <span style={{ fontSize:15, fontWeight:800, color:(parseFloat(real.ingresos)-parseFloat(real.gastos))>=0?C.green:C.red }}>
                    {(parseFloat(real.ingresos)-parseFloat(real.gastos))>=0?"+":""}{fmtK(parseFloat(real.ingresos)-parseFloat(real.gastos))}
                  </span>
                </div>
              )}
              <button className="tap" onClick={()=>setShowInput(false)} style={{ width:"100%", marginTop:12, padding:"11px", borderRadius:14, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                Aplicar ✓
              </button>
              {(real.ingresos||real.gastos) && (
                <button className="tap" onClick={()=>{setReal({ingresos:"",gastos:""});setShowInput(false);}} style={{ width:"100%", marginTop:8, padding:"9px", borderRadius:14, background:"var(--w04)", border:`1px solid ${C.border}`, color:C.g2, fontSize:12, fontWeight:600, cursor:"pointer" }}>
                  Borrar montos manuales
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── INGRESOS VS GASTOS (barras) ── */}
        <div style={{ padding:"20px 24px 0" }}>
          <SectionHdr title="INGRESOS VS GASTOS"/>
          {/* Leyenda */}
          <div style={{ display:"flex", gap:16, marginBottom:10 }}>
            {[{color:C.accentL,label:"Ingresos"},{color:C.red,label:"Gastos"}].map(l=>(
              <div key={l.label} style={{ display:"flex", alignItems:"center", gap:6 }}>
                <div style={{ width:10, height:10, borderRadius:3, background:l.color }}/>
                <span style={{ fontSize:11, color:C.g2, fontWeight:500 }}>{l.label}</span>
              </div>
            ))}
          </div>
          <div style={{ background:"var(--w03)", border:`1px solid var(--w07)`, borderRadius:20, padding:"16px 14px 4px" }}>
            <BarChart/>
          </div>
        </div>

        {/* ── GASTOS POR CATEGORÍA (dona) ── */}
        <div style={{ padding:"20px 24px 0" }}>
          <SectionHdr title="GASTOS POR CATEGORÍA"/>
          {d.cats.length===0 ? (
          <div style={{ background:"var(--w03)", border:`1px solid var(--w07)`, borderRadius:20, padding:"28px 16px", textAlign:"center" }}>
            <p style={{ margin:0, fontSize:13, color:C.g2 }}>Sin gastos registrados todavía</p>
          </div>
          ) : (
          <div style={{ background:"var(--w03)", border:`1px solid var(--w07)`, borderRadius:20, padding:"16px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:16 }}>
              <DonaChart/>
              {/* Leyenda dona */}
              <div style={{ flex:1, display:"flex", flexDirection:"column", gap:8 }}>
                {d.cats.map(c=>(
                  <div key={c.cat} style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:10, height:10, borderRadius:3, background:c.color, flexShrink:0 }}/>
                    <span style={{ fontSize:11, color:C.g1, fontWeight:500, flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.cat}</span>
                    <span style={{ fontSize:11, fontWeight:700, color:c.color }}>{c.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Barras de categoría */}
            <div style={{ marginTop:14, display:"flex", flexDirection:"column", gap:6 }}>
              {d.cats.map(c=>(
                <div key={c.cat}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                    <span style={{ fontSize:11, color:C.g2 }}>{c.cat}</span>
                    <span style={{ fontSize:11, fontWeight:600, color:C.white }}>$ {c.monto.toLocaleString("es-AR")}</span>
                  </div>
                  <div style={{ height:5, borderRadius:100, background:"var(--w06)", overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${c.pct}%`, borderRadius:100, background:c.color, transition:"width 0.7s cubic-bezier(0.34,1.56,0.64,1)" }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
          )}
        </div>

        {/* ── TOP 5 GASTOS ── */}
        {d.top5.length>0 && (
        <div style={{ padding:"20px 24px 0" }}>
          <SectionHdr title="TOP 5 GASTOS"/>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {d.top5.map((t,i)=>(
              <div key={t.name} style={{ display:"flex", alignItems:"center", gap:14, padding:"13px 16px", background:"var(--w03)", border:`1px solid var(--w07)`, borderRadius:18 }}>
                {/* Ranking */}
                <div style={{ width:26, height:26, borderRadius:"50%", background:i===0?`${C.yellow}20`:i===1?`${C.g2}14`:i===2?`rgba(205,127,50,0.15)`:"var(--w05)", border:`1px solid ${i===0?C.yellow:i===1?C.g2:i===2?"rgba(205,127,50,0.4)":C.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <span style={{ fontSize:11, fontWeight:800, color:i===0?C.yellow:i===1?C.g2:i===2?"#CD7F32":C.g3 }}>#{i+1}</span>
                </div>
                <div style={{ width:36, height:36, borderRadius:12, background:`${t.color}18`, border:`1px solid ${t.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  {t.Icon==="Shop"?<Ic.Shop size={16} color={t.color}/>:t.Icon==="Food"?<Ic.Food size={16} color={t.color}/>:t.Icon==="Car"?<Ic.Car size={16} color={t.color}/>:t.Icon==="Zap"?<Ic.Zap size={16} color={t.color}/>:<Ic.Dollar size={16} color={t.color}/>}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:600, color:C.white, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{t.name}</p>
                  <p style={{ margin:"2px 0 0", fontSize:11, color:C.g2 }}>{t.cat}</p>
                </div>
                <p style={{ margin:0, fontSize:14, fontWeight:700, color:C.white }}>$ {t.monto.toLocaleString("es-AR")}</p>
              </div>
            ))}
          </div>
        </div>
        )}

        <div style={{ height:20 }}/>
      </div>
    </div>
  );
};

// ─── SUSCRIPCIONES SCREEN ────────────────────────────────────────────────────
const SUSCS_CATS = [
  { key:"streaming",  label:"Streaming",  emoji:"🎬", color:"#E50914" },
  { key:"software",   label:"Software",   emoji:"💻", color:C.blue    },
  { key:"musica",     label:"Música",     emoji:"🎵", color:"#1DB954" },
  { key:"gym",        label:"Gym/Salud",  emoji:"💪", color:"#FF6B35" },
  { key:"educacion",  label:"Educación",  emoji:"📚", color:C.accentL },
  { key:"juegos",     label:"Juegos",     emoji:"🎮", color:"#7B2FBE" },
  { key:"noticias",   label:"Noticias",   emoji:"📰", color:C.g2      },
  { key:"otro",       label:"Otro",       emoji:"📦", color:C.g2      },
];
const CICLOS = [
  { key:"mensual",   label:"Mensual",   factor:1     },
  { key:"anual",     label:"Anual",     factor:1/12  },
  { key:"semanal",   label:"Semanal",   factor:4.33  },
  { key:"trimestral",label:"Trimestral",factor:1/3   },
];
const MESES_CORTO = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

const SUSCS_INIT = [];

const SuscripcionesScreen = ({ state, navigate, goBack }) => {
  const [suscs,    setSuscs]    = useState(SUSCS_INIT);
  const [showForm, setShowForm] = useState(false);
  const [editId,   setEditId]   = useState(null);
  const [confirm,  setConfirm]  = useState(null);
  const [vistaTab, setVistaTab] = useState("lista"); // lista | calendario
  const [form, setForm] = useState({ nombre:"", cat:"streaming", monto:"", moneda:"ARS", ciclo:"mensual", dia:"1", activa:true });

  const hoy      = new Date();
  const diaHoy   = hoy.getDate();
  const mesHoy   = hoy.getMonth();
  const anioHoy  = hoy.getFullYear();
  const diasMes  = new Date(anioHoy, mesHoy+1, 0).getDate();
  const USD_ARS  = 1260; // tipo de cambio aproximado

  // Convertir a ARS mensual
  const toARSMensual = (s) => {
    const ciclo = CICLOS.find(c=>c.key===s.ciclo);
    const base  = s.moneda==="USD" ? s.monto * USD_ARS : s.moneda==="USDT" ? s.monto * USD_ARS : s.monto;
    return base * (ciclo?.factor||1);
  };

  const activas   = suscs.filter(s=>s.activa);
  const totalMes  = activas.reduce((a,s)=>a+toARSMensual(s), 0);

  // Próximas a vencer (≤ 3 días)
  const proximas  = activas.filter(s=>{
    const diff = s.dia - diaHoy;
    return diff>=0 && diff<=3;
  }).sort((a,b)=>a.dia-b.dia);

  const fmtMonto = (s) => {
    const sym = s.moneda==="ARS"?"$ ":s.moneda==="USD"?"USD ":"₮ ";
    return `${sym}${s.monto.toLocaleString("es-AR")}`;
  };

  const diasHastaVenc = (dia) => {
    const diff = dia - diaHoy;
    if(diff<0)  return `Venció el ${dia}`;
    if(diff===0) return "Vence hoy";
    if(diff===1) return "Vence mañana";
    return `En ${diff} días`;
  };

  const getCat = (key) => SUSCS_CATS.find(c=>c.key===key) || SUSCS_CATS[7];

  const abrirNuevo = () => {
    setEditId(null);
    setForm({ nombre:"", cat:"streaming", monto:"", moneda:"ARS", ciclo:"mensual", dia:"1", activa:true });
    setShowForm(true);
  };

  const abrirEditar = (s) => {
    setEditId(s.id);
    setForm({ nombre:s.nombre, cat:s.cat, monto:String(s.monto), moneda:s.moneda, ciclo:s.ciclo, dia:String(s.dia), activa:s.activa });
    setShowForm(true);
  };

  const guardar = () => {
    if(!form.nombre||!form.monto) return;
    const cat = getCat(form.cat);
    if(editId) {
      setSuscs(ss=>ss.map(s=>s.id===editId ? {...s,...form, monto:parseFloat(form.monto), dia:parseInt(form.dia), color:cat.color} : s));
    } else {
      setSuscs(ss=>[...ss,{ id:Date.now(), ...form, monto:parseFloat(form.monto), dia:parseInt(form.dia), color:cat.color }]);
    }
    setShowForm(false); setEditId(null);
  };

  const toggleActiva = (id) => setSuscs(ss=>ss.map(s=>s.id===id?{...s,activa:!s.activa}:s));
  const eliminar     = (id) => { setSuscs(ss=>ss.filter(s=>s.id!==id)); setConfirm(null); };

  // ── Calendario ──────────────────────────────────────────────────────────────
  const CalendarioMes = () => {
    const primerDia = new Date(anioHoy, mesHoy, 1).getDay();
    const offset    = primerDia===0 ? 6 : primerDia-1; // lunes=0
    const celdas    = offset + diasMes;
    const filas     = Math.ceil(celdas/7);

    return (
      <div>
        {/* Encabezado días */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2, marginBottom:6 }}>
          {["L","M","X","J","V","S","D"].map(d=>(
            <div key={d} style={{ textAlign:"center", fontSize:10, color:C.g2, fontWeight:700, padding:"4px 0" }}>{d}</div>
          ))}
        </div>
        {/* Grid */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:3 }}>
          {Array.from({length:filas*7}).map((_,i)=>{
            const dia = i - offset + 1;
            if(dia<1||dia>diasMes) return <div key={i}/>;
            const suscsHoy = activas.filter(s=>s.dia===dia);
            const esHoy    = dia===diaHoy;
            const proxima  = suscsHoy.some(s=>{ const d=s.dia-diaHoy; return d>=0&&d<=3; });
            return (
              <div key={i} style={{ aspectRatio:"1", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"flex-start", padding:"4px 2px", borderRadius:10, background:esHoy?C.accentS:suscsHoy.length>0?"var(--w04)":"transparent", border:esHoy?`1px solid ${C.accentL}50`:suscsHoy.length>0?`1px solid var(--w08)`:"none", position:"relative" }}>
                <span style={{ fontSize:11, fontWeight:esHoy?800:400, color:esHoy?C.accentL:C.white, lineHeight:1.2 }}>{dia}</span>
                {/* Puntos de suscripciones */}
                {suscsHoy.length>0 && (
                  <div style={{ display:"flex", gap:2, flexWrap:"wrap", justifyContent:"center", marginTop:2 }}>
                    {suscsHoy.slice(0,3).map(s=>(
                      <div key={s.id} style={{ width:5, height:5, borderRadius:"50%", background:s.color, boxShadow:`0 0 4px ${s.color}` }}/>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {/* Leyenda */}
        {activas.length>0 && (
          <div style={{ marginTop:14, display:"flex", flexDirection:"column", gap:6 }}>
            {activas.sort((a,b)=>a.dia-b.dia).map(s=>(
              <div key={s.id} style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:s.color, flexShrink:0 }}/>
                <span style={{ fontSize:12, color:C.g1, flex:1 }}>{s.nombre}</span>
                <span style={{ fontSize:12, color:C.g2 }}>día {s.dia}</span>
                <span style={{ fontSize:12, fontWeight:600, color:C.white }}>{fmtMonto(s)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:110, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:300, height:300, borderRadius:"50%", background:`radial-gradient(circle,rgba(255,184,0,0.2) 0%,transparent 70%)`, zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:800, color:C.white }}>Suscripciones</h1>
          <button className="tap" onClick={abrirNuevo} style={{ width:40, height:40, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:`0 0 16px ${C.accentG}` }}>
            <Ic.Plus size={18} color="#fff" sw={2.5}/>
          </button>
        </div>

        {/* Total mensual */}
        <div style={{ padding:"16px 24px 0" }}>
          <div style={{ background:"var(--w04)", border:`1px solid var(--w08)`, borderRadius:22, padding:"18px 20px" }}>
            <p style={{ margin:"0 0 4px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:600 }}>Total mensual estimado</p>
            <p style={{ margin:"0 0 12px", fontSize:32, fontWeight:800, color:C.white, letterSpacing:"-0.02em", lineHeight:1 }}>
              $ {Math.round(totalMes).toLocaleString("es-AR")}
              <span style={{ fontSize:14, fontWeight:500, color:C.g2, marginLeft:6 }}>ARS</span>
            </p>
            {/* Mini breakdown */}
            <div style={{ display:"flex", gap:12 }}>
              {[
                { label:"Activas",   val:activas.length,          color:C.green  },
                { label:"Pausadas",  val:suscs.length-activas.length, color:C.g2 },
                { label:"Anual",     val:`$ ${Math.round(totalMes*12).toLocaleString("es-AR")}`, color:C.accentL },
              ].map(k=>(
                <div key={k.label} style={{ flex:1 }}>
                  <p style={{ margin:"0 0 2px", fontSize:10, color:C.g3, textTransform:"uppercase", letterSpacing:"0.06em" }}>{k.label}</p>
                  <p style={{ margin:0, fontSize:14, fontWeight:700, color:k.color }}>{k.val}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Alertas de vencimiento próximo */}
        {proximas.length>0 && (
          <div style={{ padding:"12px 24px 0" }}>
            {proximas.map(s=>{
              const diff = s.dia - diaHoy;
              return (
                <div key={s.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", background:`${diff===0?"rgba(255,61,87,0.1)":"rgba(255,184,0,0.08)"}`, border:`1px solid ${diff===0?"rgba(255,61,87,0.25)":"rgba(255,184,0,0.2)"}`, borderRadius:16, marginBottom:8 }}>
                  <span style={{ fontSize:20 }}>{diff===0?"🚨":"⚡"}</span>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:13, fontWeight:700, color:C.white }}>{s.nombre}</p>
                    <p style={{ margin:"2px 0 0", fontSize:12, color:diff===0?C.red:C.yellow }}>{diasHastaVenc(s.dia)}</p>
                  </div>
                  <p style={{ margin:0, fontSize:14, fontWeight:700, color:C.white }}>{fmtMonto(s)}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Tabs lista / calendario */}
        <div style={{ padding:"14px 24px 0" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6, background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:16, padding:4 }}>
            {[{k:"lista",l:"Lista"},{k:"calendario",l:"Calendario"}].map(t=>(
              <button key={t.k} className="tap" onClick={()=>setVistaTab(t.k)} style={{ padding:"9px 0", borderRadius:12, cursor:"pointer", border:"none", background:vistaTab===t.k?`linear-gradient(135deg,${C.accent},${C.accentB})`:"transparent", color:vistaTab===t.k?"#fff":C.g2, fontSize:12, fontWeight:700, transition:"all 0.2s", boxShadow:vistaTab===t.k?`0 0 14px ${C.accentG}`:"none" }}>
                {t.l}
              </button>
            ))}
          </div>
        </div>

        {/* Formulario */}
        {showForm && (
          <div style={{ padding:"14px 24px 0", animation:"fadeUp 0.3s ease" }}>
            <div style={{ background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:22, padding:"20px 18px" }}>
              <p style={{ margin:"0 0 14px", fontSize:15, fontWeight:700, color:C.white }}>{editId?"Editar":"Nueva suscripción"}</p>

              {/* Nombre */}
              <p style={{ margin:"0 0 6px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Nombre</p>
              <input placeholder="Ej: Netflix, Adobe, Gym..." value={form.nombre} onChange={e=>setForm(f=>({...f,nombre:e.target.value}))}
                style={{ width:"100%", background:"var(--w05)", border:`1px solid ${C.border}`, borderRadius:12, padding:"11px 13px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:14, outline:"none", marginBottom:14 }}/>

              {/* Categoría */}
              <p style={{ margin:"0 0 8px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Categoría</p>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:6, marginBottom:14 }}>
                {SUSCS_CATS.map(c=>(
                  <button key={c.key} className="tap" onClick={()=>setForm(f=>({...f,cat:c.key}))} style={{ padding:"8px 4px", borderRadius:12, cursor:"pointer", border:"none", background:form.cat===c.key?`${c.color}20`:"var(--w04)", outline:form.cat===c.key?`1.5px solid ${c.color}60`:"1px solid var(--w07)", display:"flex", flexDirection:"column", alignItems:"center", gap:4, transition:"all 0.2s" }}>
                    <span style={{ fontSize:18 }}>{c.emoji}</span>
                    <span style={{ fontSize:9, color:form.cat===c.key?c.color:C.g3, fontWeight:600, textAlign:"center", lineHeight:1.2 }}>{c.label}</span>
                  </button>
                ))}
              </div>

              {/* Monto + Moneda */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                <div>
                  <p style={{ margin:"0 0 6px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Monto</p>
                  <input type="number" placeholder="0" value={form.monto} onChange={e=>setForm(f=>({...f,monto:e.target.value}))}
                    style={{ width:"100%", background:"var(--w05)", border:`1px solid ${C.border}`, borderRadius:12, padding:"11px 13px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:14, fontWeight:700, outline:"none" }}/>
                </div>
                <div>
                  <p style={{ margin:"0 0 6px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Moneda</p>
                  <div style={{ display:"flex", gap:6 }}>
                    {["ARS","USD","USDT"].map(m=>(
                      <button key={m} className="tap" onClick={()=>setForm(f=>({...f,moneda:m}))} style={{ flex:1, padding:"10px 0", borderRadius:12, cursor:"pointer", fontFamily:"'Montserrat',sans-serif", fontSize:11, fontWeight:700, border:form.moneda===m?`1.5px solid ${C.accentL}`:`1px solid ${C.border}`, background:form.moneda===m?C.accentS:"var(--w04)", color:form.moneda===m?C.accentXL:C.g2, transition:"all 0.2s" }}>{m}</button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Ciclo + Día */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                <div>
                  <p style={{ margin:"0 0 6px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Ciclo</p>
                  <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                    {CICLOS.map(c=>(
                      <button key={c.key} className="tap" onClick={()=>setForm(f=>({...f,ciclo:c.key}))} style={{ padding:"8px 12px", borderRadius:10, cursor:"pointer", fontFamily:"'Montserrat',sans-serif", fontSize:12, fontWeight:600, border:form.ciclo===c.key?`1.5px solid ${C.accentL}`:`1px solid ${C.border}`, background:form.ciclo===c.key?C.accentS:"var(--w04)", color:form.ciclo===c.key?C.accentXL:C.g2, textAlign:"left", transition:"all 0.2s" }}>{c.label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p style={{ margin:"0 0 6px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Día de cobro</p>
                  <input type="number" min="1" max="31" placeholder="1-31" value={form.dia} onChange={e=>setForm(f=>({...f,dia:e.target.value}))}
                    style={{ width:"100%", background:"var(--w05)", border:`1px solid ${C.border}`, borderRadius:12, padding:"11px 13px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:16, fontWeight:700, outline:"none", marginBottom:10 }}/>
                  {/* Toggle activa */}
                  <div onClick={()=>setForm(f=>({...f,activa:!f.activa}))} style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
                    <div style={{ width:44, height:26, borderRadius:100, background:form.activa?C.accentL:"var(--w10)", transition:"background 0.25s", position:"relative" }}>
                      <div style={{ position:"absolute", top:2, left:form.activa?20:2, width:22, height:22, borderRadius:"50%", background:"#fff", transition:"left 0.25s cubic-bezier(0.34,1.56,0.64,1)" }}/>
                    </div>
                    <span style={{ fontSize:12, color:form.activa?C.accentL:C.g2, fontWeight:600 }}>{form.activa?"Activa":"Pausada"}</span>
                  </div>
                </div>
              </div>

              <div style={{ display:"flex", gap:8 }}>
                <button className="tap" onClick={guardar} style={{ flex:1, padding:"13px", borderRadius:14, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", boxShadow:`0 0 16px ${C.accentG}` }}>
                  {editId?"Guardar":"Agregar"}
                </button>
                <button className="tap" onClick={()=>setShowForm(false)} style={{ flex:1, padding:"13px", borderRadius:14, background:"var(--w05)", border:`1px solid ${C.border}`, color:C.g1, fontSize:13, fontWeight:600, cursor:"pointer" }}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal eliminar */}
        {confirm && (
          <div style={{ position:"fixed", inset:0, zIndex:600, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(6px)", display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
            <div style={{ width:"100%", maxWidth:390, background:"var(--panel)", border:`1px solid ${C.border}`, borderRadius:"24px 24px 0 0", padding:"24px 24px 44px", fontFamily:"'Montserrat',sans-serif" }}>
              <p style={{ margin:"0 0 6px", fontSize:17, fontWeight:800, color:C.white }}>¿Eliminar suscripción?</p>
              <p style={{ margin:"0 0 20px", fontSize:14, color:C.g2 }}>"{suscs.find(s=>s.id===confirm)?.nombre}" se eliminará permanentemente.</p>
              <div style={{ display:"flex", gap:10 }}>
                <button className="tap" onClick={()=>eliminar(confirm)} style={{ flex:1, padding:"13px", borderRadius:14, background:C.redS, border:`1px solid rgba(255,61,87,0.3)`, color:C.red, fontSize:14, fontWeight:700, cursor:"pointer" }}>Eliminar</button>
                <button className="tap" onClick={()=>setConfirm(null)} style={{ flex:1, padding:"13px", borderRadius:14, background:"var(--w05)", border:`1px solid ${C.border}`, color:C.g1, fontSize:14, fontWeight:600, cursor:"pointer" }}>Cancelar</button>
              </div>
            </div>
          </div>
        )}

        {/* ── VISTA LISTA ── */}
        {vistaTab==="lista" && (
          <div style={{ padding:"14px 24px 0", display:"flex", flexDirection:"column", gap:10 }}>
            {suscs.length===0 && (
              <div style={{ textAlign:"center", padding:"48px 0" }}>
                <p style={{ fontSize:36, marginBottom:10 }}>📋</p>
                <p style={{ margin:0, fontSize:15, fontWeight:600, color:C.g2 }}>Sin suscripciones</p>
                <p style={{ margin:"6px 0 0", fontSize:13, color:C.g3 }}>Tocá + para agregar la primera</p>
              </div>
            )}
            {/* Agrupado: activas primero */}
            {["activa","pausada"].map(grupo=>{
              const lista = suscs.filter(s=>grupo==="activa"?s.activa:!s.activa);
              if(!lista.length) return null;
              return (
                <div key={grupo}>
                  <p style={{ margin:"0 0 10px", fontSize:10, fontWeight:700, color:C.g2, textTransform:"uppercase", letterSpacing:"0.12em" }}>
                    {grupo==="activa"?"Activas":"Pausadas"}
                  </p>
                  {lista.sort((a,b)=>a.dia-b.dia).map(s=>{
                    const cat  = getCat(s.cat);
                    const diff = s.dia - diaHoy;
                    const near = diff>=0 && diff<=3;
                    return (
                      <div key={s.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 16px", background:near&&s.activa?"rgba(255,184,0,0.06)":"var(--w03)", border:`1px solid ${near&&s.activa?"rgba(255,184,0,0.2)":"var(--w07)"}`, borderRadius:18, marginBottom:8, opacity:s.activa?1:0.55 }}>
                        {/* Emoji categoría */}
                        <div style={{ width:46, height:46, borderRadius:15, background:`${s.color}18`, border:`1.5px solid ${s.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:20 }}>
                          {cat.emoji}
                        </div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
                            <p style={{ margin:0, fontSize:14, fontWeight:700, color:C.white, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{s.nombre}</p>
                            {near && s.activa && <span style={{ fontSize:12 }}>{diff===0?"🚨":"⚡"}</span>}
                          </div>
                          <p style={{ margin:0, fontSize:12, color:C.g2 }}>
                            {CICLOS.find(c=>c.key===s.ciclo)?.label} · día {s.dia}
                            {near && s.activa && <span style={{ color:diff===0?C.red:C.yellow, fontWeight:600 }}> · {diasHastaVenc(s.dia)}</span>}
                          </p>
                        </div>
                        <div style={{ textAlign:"right", flexShrink:0 }}>
                          <p style={{ margin:"0 0 3px", fontSize:15, fontWeight:800, color:s.activa?C.white:C.g2 }}>{fmtMonto(s)}</p>
                          <p style={{ margin:0, fontSize:10, color:C.g3, letterSpacing:"0.04em" }}>{s.moneda}/{CICLOS.find(c=>c.key===s.ciclo)?.label.toLowerCase()||"mes"}</p>
                        </div>
                        {/* Acciones */}
                        <div style={{ display:"flex", flexDirection:"column", gap:5, marginLeft:6 }}>
                          <button className="tap" onClick={()=>toggleActiva(s.id)} style={{ width:28, height:28, borderRadius:8, background:s.activa?"rgba(0,230,118,0.1)":"var(--w06)", border:`1px solid ${s.activa?"rgba(0,230,118,0.25)":C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                            <span style={{ fontSize:12 }}>{s.activa?"⏸":"▶"}</span>
                          </button>
                          <button className="tap" onClick={()=>abrirEditar(s)} style={{ width:28, height:28, borderRadius:8, background:"var(--w06)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                            <Ic.Edit size={12} color={C.g2}/>
                          </button>
                          <button className="tap" onClick={()=>setConfirm(s.id)} style={{ width:28, height:28, borderRadius:8, background:"rgba(255,61,87,0.08)", border:"1px solid rgba(255,61,87,0.2)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                            <Ic.X size={12} color={C.red}/>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* ── VISTA CALENDARIO ── */}
        {vistaTab==="calendario" && (
          <div style={{ padding:"16px 24px 0" }}>
            <div style={{ background:"var(--w03)", border:`1px solid var(--w07)`, borderRadius:22, padding:"18px 16px" }}>
              <p style={{ margin:"0 0 14px", fontSize:13, fontWeight:700, color:C.white }}>
                {MESES_CORTO[mesHoy]} {anioHoy}
              </p>
              <CalendarioMes/>
            </div>
          </div>
        )}

        <div style={{ height:20 }}/>
      </div>
    </div>
  );
};

// ─── PRESUPUESTOS SCREEN ─────────────────────────────────────────────────────
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const CATS_PRESUP = [
  { key:"alimentacion", label:"Alimentación", Icon:Ic.Food,    color:"#FF6B35" },
  { key:"transporte",   label:"Transporte",   Icon:Ic.Car,     color:C.blue    },
  { key:"servicios",    label:"Servicios",    Icon:Ic.Zap,     color:C.yellow  },
  { key:"compras",      label:"Compras",      Icon:Ic.Shop,    color:C.red     },
  { key:"salud",        label:"Salud",        Icon:Ic.Zap,     color:"#00B4D8" },
  { key:"ocio",         label:"Ocio",         Icon:Ic.Dollar,  color:C.accentL },
  { key:"crypto",       label:"Crypto",       Icon:Ic.Bitcoin, color:C.yellow  },
  { key:"otro",         label:"Otro",         Icon:Ic.Wallet,  color:C.g2      },
];

const PresupuestosScreen = ({ state, setAppState, navigate, goBack }) => {
  const hoy     = new Date();
  const [mesIdx, setMesIdx] = useState(hoy.getMonth());
  const [anio,   setAnio]   = useState(hoy.getFullYear());

  // Leer y escribir presupuestos del estado global
  const presupuestos    = state.presupuestos || [];
  const setPresupuestos = (fn) => setAppState(s=>({ ...s, presupuestos: typeof fn==="function" ? fn(s.presupuestos) : fn }));

  // Presupuesto global
  const totalLimite  = presupuestos.reduce((a,p)=>a+p.limite,  0);
  const totalGastado = presupuestos.reduce((a,p)=>a+p.gastado, 0);
  const pctGlobal    = totalLimite>0 ? Math.min((totalGastado/totalLimite)*100, 100) : 0;
  const globalOver   = totalGastado > totalLimite;

  // Estado formulario nuevo/editar
  const [showForm, setShowForm]   = useState(false);
  const [editId,   setEditId]     = useState(null);
  const [formCat,  setFormCat]    = useState("alimentacion");
  const [formLim,  setFormLim]    = useState("");
  const [formGas,  setFormGas]    = useState("");
  const [confirm,  setConfirm]    = useState(null); // id a eliminar

  const mesActual = mesIdx === hoy.getMonth() && anio === hoy.getFullYear();

  const abrirNuevo = () => {
    setEditId(null); setFormCat("alimentacion"); setFormLim(""); setFormGas("");
    setShowForm(true);
  };

  const abrirEditar = (p) => {
    setEditId(p.id); setFormCat(p.cat); setFormLim(String(p.limite)); setFormGas(String(p.gastado));
    setShowForm(true);
  };

  const guardar = () => {
    if(!formLim) return;
    if(editId) {
      setPresupuestos(ps=>ps.map(p=>p.id===editId ? {...p, cat:formCat, limite:parseInt(formLim), gastado:parseInt(formGas)||p.gastado} : p));
    } else {
      const existe = presupuestos.find(p=>p.cat===formCat);
      if(existe) { abrirEditar(existe); return; }
      setPresupuestos(ps=>[...ps,{ id:Date.now(), cat:formCat, limite:parseInt(formLim), gastado:parseInt(formGas)||0, anterior:0 }]);
    }
    setShowForm(false); setEditId(null);
  };

  const eliminar = (id) => { setPresupuestos(ps=>ps.filter(p=>p.id!==id)); setConfirm(null); };

  const navMes = (dir) => {
    let ni = mesIdx+dir, na = anio;
    if(ni<0) { ni=11; na--; }
    if(ni>11){ ni=0;  na++; }
    setMesIdx(ni); setAnio(na);
  };

  // Estado de un presupuesto
  const estado = (p) => {
    const pct = (p.gastado/p.limite)*100;
    if(p.gastado > p.limite) return { label:"Excedido",  color:C.red,    bg:"rgba(255,61,87,0.12)",    icon:"🚨" };
    if(pct >= 90)             return { label:"Crítico",   color:C.red,    bg:"rgba(255,61,87,0.08)",    icon:"⚠️" };
    if(pct >= 75)             return { label:"Atención",  color:C.yellow, bg:"rgba(255,184,0,0.10)",    icon:"⚡" };
    return                          { label:"En control", color:C.green,  bg:"rgba(0,230,118,0.08)",    icon:"✓"  };
  };

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:110, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:300, height:300, borderRadius:"50%", background:`radial-gradient(circle,rgba(139,0,255,0.25) 0%,transparent 70%)`, zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:800, color:C.white }}>Presupuestos</h1>
          <button className="tap" onClick={abrirNuevo} style={{ width:40, height:40, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:`0 0 16px ${C.accentG}` }}>
            <Ic.Plus size={18} color="#fff" sw={2.5}/>
          </button>
        </div>

        {/* Navegación de mes */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:16, padding:"14px 24px 0" }}>
          <button className="tap" onClick={()=>navMes(-1)} style={{ width:36, height:36, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={16} color={C.g2}/>
          </button>
          <div style={{ textAlign:"center" }}>
            <p style={{ margin:0, fontSize:16, fontWeight:700, color:C.white }}>{MESES[mesIdx]}</p>
            <p style={{ margin:0, fontSize:12, color:C.g2 }}>{anio}{mesActual?" · Mes actual":""}</p>
          </div>
          <button className="tap" onClick={()=>navMes(1)} style={{ width:36, height:36, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.ChevR size={16} color={C.g2}/>
          </button>
        </div>

        {/* Presupuesto global */}
        <div style={{ padding:"16px 24px 0" }}>
          <div style={{ background:globalOver?"rgba(255,61,87,0.08)":"var(--w04)", border:`1px solid ${globalOver?"rgba(255,61,87,0.25)":"var(--w08)"}`, borderRadius:22, padding:"18px 20px" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
              <div>
                <p style={{ margin:"0 0 2px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:600 }}>Global del mes</p>
                <p style={{ margin:0, fontSize:26, fontWeight:800, color:globalOver?C.red:C.white, letterSpacing:"-0.02em", lineHeight:1 }}>
                  $ {totalGastado.toLocaleString("es-AR")}
                  <span style={{ fontSize:15, fontWeight:500, color:C.g2, marginLeft:6 }}>/ $ {totalLimite.toLocaleString("es-AR")}</span>
                </p>
              </div>
              <div style={{ textAlign:"right" }}>
                <p style={{ margin:"0 0 2px", fontSize:22, fontWeight:800, color:globalOver?C.red:pctGlobal>=75?C.yellow:C.green }}>{Math.round(pctGlobal)}%</p>
                <p style={{ margin:0, fontSize:11, color:C.g2 }}>
                  {globalOver ? `+$ ${(totalGastado-totalLimite).toLocaleString("es-AR")} excedido` : `$ ${(totalLimite-totalGastado).toLocaleString("es-AR")} disponible`}
                </p>
              </div>
            </div>
            {/* Barra global */}
            <div style={{ height:8, borderRadius:100, background:"var(--w08)", overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${pctGlobal}%`, borderRadius:100, background:globalOver?`linear-gradient(90deg,${C.red},#FF6B6B)`:pctGlobal>=75?`linear-gradient(90deg,${C.yellow},#FFD700)`:`linear-gradient(90deg,${C.accentL},${C.green})`, transition:"width 0.9s cubic-bezier(0.34,1.56,0.64,1)", boxShadow:globalOver?`0 0 10px rgba(255,61,87,0.5)`:pctGlobal>=75?`0 0 10px rgba(255,184,0,0.4)`:`0 0 10px rgba(139,0,255,0.4)` }}/>
            </div>
            {globalOver && (
              <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:10, padding:"6px 10px", background:"rgba(255,61,87,0.1)", border:"1px solid rgba(255,61,87,0.2)", borderRadius:10 }}>
                <span style={{ fontSize:13 }}>🚨</span>
                <span style={{ fontSize:12, color:C.red, fontWeight:600 }}>Superaste tu presupuesto global este mes</span>
              </div>
            )}
          </div>
        </div>

        {/* Formulario nuevo/editar */}
        {showForm && (
          <div style={{ padding:"14px 24px 0", animation:"fadeUp 0.3s ease" }}>
            <div style={{ background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:22, padding:"20px 18px" }}>
              <p style={{ margin:"0 0 14px", fontSize:15, fontWeight:700, color:C.white }}>{editId?"Editar presupuesto":"Nuevo presupuesto"}</p>

              {/* Categoría */}
              <p style={{ margin:"0 0 8px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Categoría</p>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:8, marginBottom:16 }}>
                {CATS_PRESUP.map(c=>(
                  <button key={c.key} className="tap" onClick={()=>setFormCat(c.key)} style={{ padding:"8px 4px", borderRadius:12, cursor:"pointer", border:"none", background:formCat===c.key?`${c.color}18`:"var(--w04)", outline:formCat===c.key?`1.5px solid ${c.color}60`:"1px solid var(--w07)", display:"flex", flexDirection:"column", alignItems:"center", gap:5, transition:"all 0.2s" }}>
                    <c.Icon size={16} color={formCat===c.key?c.color:C.g3}/>
                    <span style={{ fontSize:9, color:formCat===c.key?c.color:C.g3, fontWeight:600, textAlign:"center", lineHeight:1.2 }}>{c.label}</span>
                  </button>
                ))}
              </div>

              {/* Límite y gastado */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                <div>
                  <p style={{ margin:"0 0 6px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Límite ARS</p>
                  <input type="number" placeholder="Ej: 45000" value={formLim} onChange={e=>setFormLim(e.target.value)}
                    style={{ width:"100%", background:"var(--w05)", border:`1px solid ${C.border}`, borderRadius:12, padding:"11px 13px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:14, fontWeight:700, outline:"none" }}/>
                </div>
                <div>
                  <p style={{ margin:"0 0 6px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Gastado</p>
                  <input type="number" placeholder="0" value={formGas} onChange={e=>setFormGas(e.target.value)}
                    style={{ width:"100%", background:"var(--w05)", border:`1px solid ${C.border}`, borderRadius:12, padding:"11px 13px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:14, fontWeight:700, outline:"none" }}/>
                </div>
              </div>

              {/* Preview */}
              {formLim && (
                <div style={{ marginBottom:14 }}>
                  <div style={{ height:5, borderRadius:100, background:"var(--w06)", overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${Math.min(((parseInt(formGas)||0)/parseInt(formLim))*100,100)}%`, borderRadius:100, background:(parseInt(formGas)||0)>parseInt(formLim)?C.red:CATS_PRESUP.find(c=>c.key===formCat)?.color||C.accentL, transition:"width 0.4s ease" }}/>
                  </div>
                  <p style={{ margin:"5px 0 0", fontSize:11, color:C.g2 }}>
                    {(parseInt(formGas)||0)>parseInt(formLim)
                      ? `⚠️ Excedido en $ ${((parseInt(formGas)||0)-parseInt(formLim)).toLocaleString("es-AR")}`
                      : `✓ Disponible: $ ${(parseInt(formLim)-(parseInt(formGas)||0)).toLocaleString("es-AR")}`}
                  </p>
                </div>
              )}

              <div style={{ display:"flex", gap:8 }}>
                <button className="tap" onClick={guardar} style={{ flex:1, padding:"13px", borderRadius:14, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", boxShadow:`0 0 16px ${C.accentG}` }}>
                  {editId?"Guardar cambios":"Crear presupuesto"}
                </button>
                <button className="tap" onClick={()=>setShowForm(false)} style={{ flex:1, padding:"13px", borderRadius:14, background:"var(--w05)", border:`1px solid ${C.border}`, color:C.g1, fontSize:13, fontWeight:600, cursor:"pointer" }}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal confirmar eliminar */}
        {confirm && (
          <div style={{ position:"fixed", inset:0, zIndex:600, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(6px)", display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
            <div style={{ width:"100%", maxWidth:390, background:"var(--panel)", border:`1px solid ${C.border}`, borderRadius:"24px 24px 0 0", padding:"24px 24px 44px", fontFamily:"'Montserrat',sans-serif" }}>
              <p style={{ margin:"0 0 6px", fontSize:17, fontWeight:800, color:C.white }}>¿Eliminar presupuesto?</p>
              <p style={{ margin:"0 0 20px", fontSize:14, color:C.g2 }}>Esta acción no se puede deshacer.</p>
              <div style={{ display:"flex", gap:10 }}>
                <button className="tap" onClick={()=>eliminar(confirm)} style={{ flex:1, padding:"13px", borderRadius:14, background:C.redS, border:`1px solid rgba(255,61,87,0.3)`, color:C.red, fontSize:14, fontWeight:700, cursor:"pointer" }}>Eliminar</button>
                <button className="tap" onClick={()=>setConfirm(null)} style={{ flex:1, padding:"13px", borderRadius:14, background:"var(--w05)", border:`1px solid ${C.border}`, color:C.g1, fontSize:14, fontWeight:600, cursor:"pointer" }}>Cancelar</button>
              </div>
            </div>
          </div>
        )}

        {/* Lista de presupuestos */}
        <div style={{ padding:"16px 24px 0", display:"flex", flexDirection:"column", gap:12 }}>
          {presupuestos.length===0 && (
            <div style={{ textAlign:"center", padding:"40px 0" }}>
              <p style={{ fontSize:32, marginBottom:10 }}>📋</p>
              <p style={{ margin:0, fontSize:15, fontWeight:600, color:C.g2 }}>Sin presupuestos</p>
              <p style={{ margin:"6px 0 0", fontSize:13, color:C.g3 }}>Tocá + para crear el primero</p>
            </div>
          )}
          {presupuestos.map(p=>{
            const cat    = CATS_PRESUP.find(c=>c.key===p.cat)||CATS_PRESUP[0];
            const pct    = Math.min((p.gastado/p.limite)*100, 100);
            const over   = p.gastado > p.limite;
            const near   = !over && pct>=75;
            const est    = estado(p);
            const variacion = p.anterior ? ((p.gastado-p.anterior)/p.anterior*100).toFixed(0) : null;

            return (
              <div key={p.id} style={{ background:"var(--w03)", border:`1.5px solid ${over?"rgba(255,61,87,0.25)":near?"rgba(255,184,0,0.2)":"var(--w07)"}`, borderRadius:22, padding:"18px 18px", animation:"fadeUp 0.3s ease", position:"relative", overflow:"hidden" }}>
                {/* Alerta glow lateral */}
                {over && <div style={{ position:"absolute", left:0, top:0, bottom:0, width:3, borderRadius:"22px 0 0 22px", background:C.red, boxShadow:`0 0 12px ${C.red}` }}/>}
                {near && !over && <div style={{ position:"absolute", left:0, top:0, bottom:0, width:3, borderRadius:"22px 0 0 22px", background:C.yellow, boxShadow:`0 0 10px ${C.yellow}` }}/>}

                {/* Header */}
                <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
                  <div style={{ width:42, height:42, borderRadius:14, background:`${cat.color}18`, border:`1.5px solid ${cat.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <cat.Icon size={19} color={cat.color}/>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <p style={{ margin:0, fontSize:15, fontWeight:700, color:C.white }}>{cat.label}</p>
                      <span style={{ fontSize:12 }}>{est.icon}</span>
                      <span style={{ fontSize:10, fontWeight:700, color:est.color, background:est.bg, borderRadius:100, padding:"2px 8px" }}>{est.label}</span>
                    </div>
                    {variacion && (
                      <p style={{ margin:"2px 0 0", fontSize:11, color:parseInt(variacion)>0?C.red:C.green }}>
                        {parseInt(variacion)>0?`+${variacion}%`:`${variacion}%`} vs mes anterior
                      </p>
                    )}
                  </div>
                  {/* Acciones */}
                  <div style={{ display:"flex", gap:6 }}>
                    <button className="tap" onClick={()=>abrirEditar(p)} style={{ width:30, height:30, borderRadius:9, background:"var(--w06)", border:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                      <Ic.Edit size={13} color={C.g2}/>
                    </button>
                    <button className="tap" onClick={()=>setConfirm(p.id)} style={{ width:30, height:30, borderRadius:9, background:"rgba(255,61,87,0.08)", border:"1px solid rgba(255,61,87,0.2)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                      <Ic.X size={13} color={C.red}/>
                    </button>
                  </div>
                </div>

                {/* Montos */}
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:10 }}>
                  <div>
                    <span style={{ fontSize:22, fontWeight:800, color:over?C.red:C.white, letterSpacing:"-0.02em" }}>$ {p.gastado.toLocaleString("es-AR")}</span>
                    <span style={{ fontSize:13, color:C.g2, fontWeight:500, marginLeft:6 }}>/ $ {p.limite.toLocaleString("es-AR")}</span>
                  </div>
                  <span style={{ fontSize:16, fontWeight:800, color:over?C.red:near?C.yellow:C.g2 }}>{Math.round(pct)}%</span>
                </div>

                {/* Barra */}
                <div style={{ height:7, borderRadius:100, background:"var(--w07)", overflow:"hidden", marginBottom:8 }}>
                  <div style={{ height:"100%", width:`${pct}%`, borderRadius:100, background:over?`linear-gradient(90deg,${C.red},#FF6B6B)`:near?`linear-gradient(90deg,${C.yellow},#FFD700)`:`linear-gradient(90deg,${cat.color},${cat.color}cc)`, transition:"width 0.9s cubic-bezier(0.34,1.56,0.64,1)", boxShadow:over?`0 0 8px rgba(255,61,87,0.5)`:near?`0 0 8px rgba(255,184,0,0.4)`:`0 0 8px ${cat.color}55` }}/>
                </div>

                {/* Footer: disponible / excedido + comparativa anterior */}
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:12, color:over?C.red:C.g2, fontWeight:over?600:400 }}>
                    {over ? `🚨 Excedido en $ ${(p.gastado-p.limite).toLocaleString("es-AR")}` : `Disponible: $ ${(p.limite-p.gastado).toLocaleString("es-AR")}`}
                  </span>
                  {p.anterior>0 && (
                    <span style={{ fontSize:11, color:C.g3 }}>Ant: $ {p.anterior.toLocaleString("es-AR")}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

// ─── MIS DATOS SCREEN ────────────────────────────────────────────────────────
const EMOJIS_AVATAR = ["😎","🦁","🐯","🦊","🐺","🦅","🔮","💎","⚡","🎯","🏆","🚀","💜","🌙","🔥","❄️"];
const PAISES = ["Argentina","Uruguay","Chile","Colombia","México","España","Brasil","Perú","Venezuela","Ecuador"];
const ZONAS  = ["America/Argentina/Buenos_Aires","America/Montevideo","America/Santiago","America/Bogota","America/Mexico_City","Europe/Madrid"];

const MisDatosScreen = ({ state, setAppState, navigate, goBack }) => {
  const [user, setUser]         = useState({ ...state.user });
  const [editField, setEditField] = useState(null);  // qué campo está en edición
  const [tempVal,   setTempVal]   = useState("");
  const [saved,     setSaved]     = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const inputRef = useRef(null);

  // Notificaciones y tema como estado local
  const [notifs, setNotifs]   = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const MONEDAS_OPT = [
    { key:"ARS",  label:"Peso argentino",   flag:"🇦🇷", color:C.accentL },
    { key:"USD",  label:"Dólar",            flag:"🇺🇸", color:C.green   },
    { key:"USDT", label:"Tether",           flag:"₮",   color:"#26A17B" },
    { key:"BTC",  label:"Bitcoin",          flag:"₿",   color:C.yellow  },
  ];

  const startEdit = (field, val) => {
    setEditField(field);
    setTempVal(val);
    setTimeout(()=>inputRef.current?.focus(), 80);
  };

  const commitEdit = (field) => {
    if(!tempVal.trim()) { setEditField(null); return; }
    setUser(u=>({ ...u, [field]: tempVal.trim() }));
    setEditField(null);
  };

  const saveAll = () => {
    setAppState(s=>({ ...s, user: { ...s.user, ...user } }));
    setSaved(true);
    setTimeout(()=>setSaved(false), 2200);
  };

  // ── Sección helper ──
  const Section = ({ title, children }) => (
    <div style={{ marginBottom:24 }}>
      <p style={{ margin:"0 0 10px", fontSize:11, fontWeight:700, color:C.g2, textTransform:"uppercase", letterSpacing:"0.12em" }}>{title}</p>
      <div style={{ background:"var(--w04)", border:`1px solid var(--w08)`, borderRadius:20 }}>
        {children}
      </div>
    </div>
  );

  // ── Row editable ──
  const Row = ({ field, label, value, isLast=false, icon, multiline=false }) => {
    const isEditing = editField===field;
    return (
      <div style={{ borderBottom:isLast?"none":`1px solid var(--w06)` }}>
        <div onClick={()=>!isEditing&&startEdit(field, value)} style={{ display:"flex", alignItems:"center", gap:14, padding:"15px 18px", cursor:"pointer" }}>
          {icon && (
            <div style={{ width:36, height:36, borderRadius:11, background:`${C.accentL}14`, border:`1px solid ${C.accentL}25`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              {icon}
            </div>
          )}
          <div style={{ flex:1, minWidth:0 }}>
            <p style={{ margin:"0 0 2px", fontSize:11, color:C.g2, fontWeight:500, letterSpacing:"0.04em" }}>{label}</p>
            {isEditing ? (
              <input
                ref={inputRef}
                value={tempVal}
                onChange={e=>setTempVal(e.target.value)}
                onBlur={()=>commitEdit(field)}
                onKeyDown={e=>{ if(e.key==="Enter") commitEdit(field); if(e.key==="Escape") setEditField(null); }}
                style={{ width:"100%", background:"none", border:"none", outline:"none", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:15, fontWeight:600, padding:0, borderBottom:`1.5px solid ${C.accentL}` }}
              />
            ) : (
              <p style={{ margin:0, fontSize:15, fontWeight:600, color:C.white, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{value}</p>
            )}
          </div>
          {!isEditing && (
            <div style={{ width:32, height:32, borderRadius:10, background:"var(--w05)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <Ic.Edit size={14} color={C.g2}/>
            </div>
          )}
          {isEditing && (
            <button className="tap" onClick={e=>{e.stopPropagation();commitEdit(field);}} style={{ width:32, height:32, borderRadius:10, background:C.accentS, border:`1px solid ${C.accentL}40`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
              <Ic.Check size={14} color={C.accentL} sw={2.5}/>
            </button>
          )}
        </div>
      </div>
    );
  };

  // ── Toggle row ──
  const ToggleRow = ({ label, sub, value, onChange, color=C.accentL, isLast=false, icon }) => (
    <div onClick={()=>onChange(!value)} style={{ display:"flex", alignItems:"center", gap:14, padding:"15px 18px", cursor:"pointer", borderBottom:isLast?"none":`1px solid var(--w06)` }}>
      {icon && (
        <div style={{ width:36, height:36, borderRadius:11, background:`${color}14`, border:`1px solid ${color}25`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          {icon}
        </div>
      )}
      <div style={{ flex:1 }}>
        <p style={{ margin:0, fontSize:15, fontWeight:600, color:C.white }}>{label}</p>
        {sub && <p style={{ margin:"2px 0 0", fontSize:12, color:C.g2 }}>{sub}</p>}
      </div>
      {/* Toggle pill */}
      <div style={{ width:48, height:28, borderRadius:100, background:value?color:"var(--w10)", transition:"background 0.25s", position:"relative", flexShrink:0, boxShadow:value?`0 0 12px ${color}66`:"none" }}>
        <div style={{ position:"absolute", top:3, left:value?22:3, width:22, height:22, borderRadius:"50%", background:"#fff", transition:"left 0.25s cubic-bezier(0.34,1.56,0.64,1)", boxShadow:"0 2px 6px rgba(0,0,0,0.4)" }}/>
      </div>
    </div>
  );

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:120, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:`radial-gradient(circle,rgba(139,0,255,0.3) 0%,transparent 70%)`, zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>

        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:800, color:C.white }}>Mis datos</h1>
          {/* Guardado toast inline */}
          <div style={{ display:"flex", alignItems:"center", gap:6, padding:"6px 12px", borderRadius:100, background:saved?"rgba(0,230,118,0.12)":"var(--w06)", border:`1px solid ${saved?"rgba(0,230,118,0.3)":"var(--w08)"}`, transition:"all 0.3s", cursor:"pointer" }} onClick={saveAll}>
            {saved ? <Ic.Check size={14} color={C.green} sw={2.5}/> : <Ic.Edit size={14} color={C.g2}/>}
            <span style={{ fontSize:12, fontWeight:700, color:saved?C.green:C.g2 }}>{saved?"Guardado":"Guardar"}</span>
          </div>
        </div>

        <div style={{ padding:"24px 24px 0" }}>

          {/* ── AVATAR ── */}
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", marginBottom:28 }}>
            <div className="tap" onClick={()=>setShowEmojis(s=>!s)} style={{ width:88, height:88, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:40, cursor:"pointer", boxShadow:`0 0 28px ${C.accentG}`, marginBottom:10, position:"relative" }}>
              {user.avatar || user.nombre[0]}
              <div style={{ position:"absolute", bottom:2, right:2, width:26, height:26, borderRadius:"50%", background:"var(--panel)", border:`2px solid ${C.bg}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Ic.Edit size={12} color={C.accentL}/>
              </div>
            </div>
            <p style={{ margin:0, fontSize:14, fontWeight:600, color:C.white }}>{user.nombre}</p>
            <p style={{ margin:"2px 0 0", fontSize:12, color:C.g2 }}>{user.email}</p>

            {/* Picker de emojis */}
            {showEmojis && (
              <div style={{ marginTop:14, background:"rgba(20,20,20,0.98)", border:`1px solid ${C.border}`, borderRadius:20, padding:"14px 16px", width:"100%", animation:"fadeUp 0.25s ease" }}>
                <p style={{ margin:"0 0 10px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em" }}>Elegí tu avatar</p>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(8,1fr)", gap:6 }}>
                  {EMOJIS_AVATAR.map(e=>(
                    <button key={e} className="tap" onClick={()=>{ setUser(u=>({...u,avatar:e})); setShowEmojis(false); }} style={{ background:user.avatar===e?C.accentS:"var(--w05)", border:`1px solid ${user.avatar===e?C.accentL:C.border}`, borderRadius:12, padding:"8px 0", cursor:"pointer", fontSize:20, display:"flex", alignItems:"center", justifyContent:"center" }}>
                      {e}
                    </button>
                  ))}
                </div>
                {/* Inicial como opción */}
                <button className="tap" onClick={()=>{ setUser(u=>({...u,avatar:null})); setShowEmojis(false); }} style={{ width:"100%", marginTop:10, padding:"10px", borderRadius:12, background:"var(--w04)", border:`1px solid ${C.border}`, cursor:"pointer", color:C.g2, fontSize:13, fontWeight:600 }}>
                  Usar inicial ({user.nombre[0]})
                </button>
              </div>
            )}
          </div>

          {/* ── DATOS PERSONALES ── */}
          <Section title="Datos personales">
            <Row field="nombre" label="Nombre" value={user.nombre} icon={<Ic.User2 size={16} color={C.accentL}/>}/>
            <Row field="email"  label="Email"  value={user.email}  isLast icon={<Ic.Bell size={16} color={C.accentL}/>}/>
          </Section>

          {/* ── MONEDA PRINCIPAL ── */}
          <div style={{ marginBottom:24 }}>
            <p style={{ margin:"0 0 10px", fontSize:11, fontWeight:700, color:C.g2, textTransform:"uppercase", letterSpacing:"0.12em" }}>Moneda principal</p>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {MONEDAS_OPT.map(m=>(
                <div key={m.key} className="tap" onClick={()=>setUser(u=>({...u,moneda:m.key}))} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 18px", borderRadius:18, cursor:"pointer", transition:"all 0.2s",
                  background:user.moneda===m.key?`${m.color}12`:"var(--w04)",
                  border:user.moneda===m.key?`1.5px solid ${m.color}50`:`1px solid var(--w07)`,
                }}>
                  <span style={{ fontSize:22 }}>{m.flag}</span>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:14, fontWeight:600, color:user.moneda===m.key?C.white:C.g1 }}>{m.key}</p>
                    <p style={{ margin:0, fontSize:12, color:C.g2 }}>{m.label}</p>
                  </div>
                  {user.moneda===m.key && (
                    <div style={{ width:22, height:22, borderRadius:"50%", background:m.color, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 10px ${m.color}66` }}>
                      <Ic.Check size={12} color="#fff" sw={3}/>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── ZONA HORARIA / PAÍS ── */}
          <Section title="Región">
            <div style={{ padding:"15px 18px", borderBottom:`1px solid var(--w06)` }}>
              <p style={{ margin:"0 0 2px", fontSize:11, color:C.g2, fontWeight:500 }}>País</p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:8 }}>
                {PAISES.slice(0,6).map(p=>(
                  <button key={p} className="tap" onClick={()=>setUser(u=>({...u,pais:p}))} style={{ padding:"5px 14px", borderRadius:100, cursor:"pointer", fontFamily:"'Montserrat',sans-serif", fontSize:12, fontWeight:600, border:user.pais===p?`1.5px solid ${C.accentL}`:`1px solid ${C.border}`, background:user.pais===p?C.accentS:"var(--w04)", color:user.pais===p?C.accentXL:C.g2, transition:"all 0.2s" }}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ padding:"15px 18px" }}>
              <p style={{ margin:"0 0 8px", fontSize:11, color:C.g2, fontWeight:500 }}>Zona horaria</p>
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {ZONAS.slice(0,3).map(z=>{
                  const label = z.split("/").pop().replace(/_/g," ");
                  return (
                    <div key={z} className="tap" onClick={()=>setUser(u=>({...u,zona:z}))} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:14, cursor:"pointer", transition:"all 0.2s", background:user.zona===z?C.accentS:"var(--w03)", border:user.zona===z?`1px solid ${C.accentL}40`:`1px solid ${C.border}` }}>
                      <span style={{ fontSize:12, color:user.zona===z?C.accentXL:C.g1, fontWeight:user.zona===z?600:400, flex:1 }}>{label} — {z.split("/")[1]?.replace("_"," ")}</span>
                      {user.zona===z && <Ic.Check size={14} color={C.accentL} sw={2.5}/>}
                    </div>
                  );
                })}
              </div>
            </div>
          </Section>

          {/* ── PREFERENCIAS ── */}
          <Section title="Preferencias">
            <ToggleRow label="Notificaciones" sub="Alertas de presupuesto y vencimientos" value={notifs} onChange={setNotifs} color={C.accentL} icon={<Ic.Bell size={16} color={C.accentL}/>}/>
            <ToggleRow label="Modo oscuro" sub="Dark mode siempre activo" value={darkMode} onChange={setDarkMode} color={C.accentL} isLast icon={<Ic.Eye size={16} color={C.accentL}/>}/>
          </Section>

          {/* ── CUENTA ── */}
          <Section title="Cuenta">
            <div style={{ padding:"15px 18px", borderBottom:`1px solid var(--w06)` }}>
              <p style={{ margin:"0 0 2px", fontSize:11, color:C.g2, fontWeight:500 }}>Plan</p>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:4 }}>
                <p style={{ margin:0, fontSize:15, fontWeight:600, color:C.white }}>Pro · JEX Studio</p>
                <span style={{ fontSize:11, color:C.accentL, background:C.accentS, border:`1px solid ${C.accentL}40`, borderRadius:100, padding:"3px 10px", fontWeight:700 }}>ACTIVO</span>
              </div>
            </div>
            <div className="tap" style={{ display:"flex", alignItems:"center", gap:14, padding:"15px 18px", cursor:"pointer" }} onClick={goBack}>
              <div style={{ width:36, height:36, borderRadius:11, background:"rgba(255,61,87,0.08)", border:"1px solid rgba(255,61,87,0.15)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Ic.X size={16} color={C.red}/>
              </div>
              <p style={{ margin:0, fontSize:15, fontWeight:600, color:C.red }}>Cerrar sesión</p>
            </div>
          </Section>

          {/* Botón guardar sticky */}
          <button className="tap" onClick={saveAll} style={{ width:"100%", padding:"16px", borderRadius:20, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer", boxShadow:`0 8px 28px ${C.accentG}`, transition:"all 0.3s" }}>
            {saved ? "✓ Cambios guardados" : "Guardar cambios"}
          </button>

        </div>
      </div>
    </div>
  );
};


// ═══════════════════════════════════════════════════════════════════════════════
// ── CAMBIO DE DIVISAS SCREEN ─────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const CambioDivisasScreen = ({ state, navigate, goBack }) => {
  const [from, setFrom]       = useState("USD");
  const [to, setTo]           = useState("ARS");
  const [amount, setAmount]   = useState("");
  const [rates, setRates]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const MONEDAS = [
    { key:"ARS",  label:"Peso argentino", symbol:"$",   flag:"🇦🇷" },
    { key:"USD",  label:"Dólar blue",     symbol:"USD", flag:"🇺🇸" },
    { key:"USDT", label:"Tether",         symbol:"₮",   flag:"💎" },
    { key:"BTC",  label:"Bitcoin",        symbol:"₿",   flag:"🪙" },
    { key:"ETH",  label:"Ethereum",       symbol:"Ξ",   flag:"💠" },
    { key:"EUR",  label:"Euro",           symbol:"€",   flag:"🇪🇺" },
  ];

  const fetchRates = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dolarRes, cryptoRes, euroRes] = await Promise.allSettled([
        fetch("https://dolarapi.com/v1/dolares/blue").then(r=>r.json()),
        fetch("https://criptoya.com/api/binance/usdt/ars").then(r=>r.json()),
        fetch("https://dolarapi.com/v1/cotizaciones/eur").then(r=>r.json()),
      ]);
      const dolar  = dolarRes.status==="fulfilled"  ? dolarRes.value  : null;
      const crypto = cryptoRes.status==="fulfilled"  ? cryptoRes.value : null;
      const euro   = euroRes.status==="fulfilled"    ? euroRes.value   : null;

      const usdArs = dolar?.venta || 1320;
      const usdtArs = crypto?.totalAsk || crypto?.ask || usdArs;
      const eurArs = euro?.venta || 1400;

      // All rates relative to ARS
      const r = {
        ARS: 1,
        USD: usdArs,
        USDT: usdtArs,
        EUR: eurArs,
        BTC: usdArs * 67000,    // approx BTC in ARS
        ETH: usdArs * 3400,     // approx ETH in ARS
      };

      // Try to get BTC/ETH from CriptoYa
      try {
        const [btcRes, ethRes] = await Promise.allSettled([
          fetch("https://criptoya.com/api/binance/btc/ars").then(r2=>r2.json()),
          fetch("https://criptoya.com/api/binance/eth/ars").then(r2=>r2.json()),
        ]);
        if(btcRes.status==="fulfilled" && btcRes.value?.totalAsk) r.BTC = btcRes.value.totalAsk;
        if(ethRes.status==="fulfilled" && ethRes.value?.totalAsk) r.ETH = ethRes.value.totalAsk;
      } catch(e) {}

      setRates(r);
      setLastUpdate(new Date());
    } catch(e) {
      setError("No se pudieron obtener las cotizaciones");
      // Fallback rates
      setRates({ ARS:1, USD:1320, USDT:1315, EUR:1400, BTC:88440000, ETH:4488000 });
    }
    setLoading(false);
  };

  useEffect(() => { fetchRates(); }, []);

  const convert = () => {
    if(!rates || !amount) return 0;
    const amountNum = parseFloat(amount.replace(",",".")) || 0;
    const inArs = amountNum * rates[from];
    return inArs / rates[to];
  };

  const result = convert();
  const fmtResult = (v, cur) => {
    if(cur==="BTC") return v.toFixed(8);
    if(cur==="ETH") return v.toFixed(6);
    if(cur==="ARS") return Math.round(v).toLocaleString("es-AR");
    return v.toFixed(2);
  };

  const swapCurrencies = () => { setFrom(to); setTo(from); };

  const fromInfo = MONEDAS.find(m=>m.key===from);
  const toInfo   = MONEDAS.find(m=>m.key===to);

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(0,230,118,0.2) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:700, color:C.white }}>Cambio de Divisas</h1>
          <button className="tap" onClick={fetchRates} style={{ width:40, height:40, borderRadius:"50%", background:"rgba(0,230,118,0.12)", border:"1px solid rgba(0,230,118,0.25)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Refresh size={16} color={C.green} />
          </button>
        </div>

        {lastUpdate && (
          <p style={{ margin:0, padding:"8px 24px 0", fontSize:11, color:C.g3 }}>
            Actualizado {lastUpdate.toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"})}
          </p>
        )}

        {/* Conversor */}
        <div style={{ padding:"20px 24px 0" }}>
          {/* FROM */}
          <div style={{ background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:20, padding:"18px 18px 14px", marginBottom:12, animation:"fadeUp 0.35s ease 0.05s both" }}>
            <p style={{ margin:"0 0 10px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>Envías</p>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <input
                type="text" inputMode="decimal" placeholder="0"
                value={amount} onChange={e=>setAmount(e.target.value)}
                style={{ flex:1, background:"none", border:"none", outline:"none", color:C.white, fontSize:32, fontWeight:700, fontFamily:"'Montserrat',sans-serif", letterSpacing:"-0.02em", width:"100%" }}
              />
              <span style={{ fontSize:24 }}>{fromInfo?.flag}</span>
            </div>
            <div style={{ display:"flex", gap:6, marginTop:12, flexWrap:"wrap" }}>
              {MONEDAS.map(m=>(
                <button key={m.key} className="tap" onClick={()=>setFrom(m.key)}
                  style={{ padding:"5px 12px", borderRadius:100, fontSize:11, fontWeight:600, fontFamily:"'Montserrat',sans-serif", cursor:"pointer", border:m.key===from?`1.5px solid ${C.green}`:`1px solid ${C.border}`, background:m.key===from?"rgba(0,230,118,0.12)":"transparent", color:m.key===from?C.green:C.g2, transition:"all 0.2s" }}>
                  {m.key}
                </button>
              ))}
            </div>
          </div>

          {/* SWAP BUTTON */}
          <div style={{ display:"flex", justifyContent:"center", margin:"-6px 0" }}>
            <button className="tap" onClick={swapCurrencies}
              style={{ width:44, height:44, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:`0 4px 20px ${C.accentG}`, zIndex:2, transition:"transform 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}>
              <Ic.Swap size={18} color="#fff"/>
            </button>
          </div>

          {/* TO */}
          <div style={{ background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:20, padding:"18px 18px 14px", marginTop:12, animation:"fadeUp 0.35s ease 0.1s both" }}>
            <p style={{ margin:"0 0 10px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>Recibís</p>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <p style={{ flex:1, margin:0, fontSize:32, fontWeight:700, color:amount?C.white:C.g3, letterSpacing:"-0.02em", minHeight:40, lineHeight:"40px" }}>
                {loading ? "..." : amount ? fmtResult(result, to) : "0"}
              </p>
              <span style={{ fontSize:24 }}>{toInfo?.flag}</span>
            </div>
            <div style={{ display:"flex", gap:6, marginTop:12, flexWrap:"wrap" }}>
              {MONEDAS.map(m=>(
                <button key={m.key} className="tap" onClick={()=>setTo(m.key)}
                  style={{ padding:"5px 12px", borderRadius:100, fontSize:11, fontWeight:600, fontFamily:"'Montserrat',sans-serif", cursor:"pointer", border:m.key===to?`1.5px solid ${C.accentL}`:`1px solid ${C.border}`, background:m.key===to?C.accentS:"transparent", color:m.key===to?C.accentL:C.g2, transition:"all 0.2s" }}>
                  {m.key}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cotizaciones rápidas */}
        <div style={{ padding:"24px 24px 0" }}>
          <p style={{ margin:"0 0 14px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.12em", fontWeight:600 }}>Cotizaciones en pesos</p>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {rates && ["USD","USDT","EUR","BTC","ETH"].map((k,i)=>{
              const info = MONEDAS.find(m=>m.key===k);
              return (
                <div key={k} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", background:"var(--w03)", border:`1px solid ${C.border}`, borderRadius:16, animation:`fadeUp 0.3s ease ${0.15+i*0.05}s both` }}>
                  <span style={{ fontSize:20 }}>{info?.flag}</span>
                  <div style={{ flex:1 }}>
                    <p style={{ margin:0, fontSize:13, fontWeight:600, color:C.white }}>{info?.label}</p>
                    <p style={{ margin:"2px 0 0", fontSize:11, color:C.g3 }}>{k}</p>
                  </div>
                  <p style={{ margin:0, fontSize:15, fontWeight:700, color:C.white }}>
                    $ {k==="BTC"||k==="ETH" ? Math.round(rates[k]).toLocaleString("es-AR") : rates[k].toLocaleString("es-AR",{minimumFractionDigits:2,maximumFractionDigits:2})}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {error && <p style={{ padding:"16px 24px", fontSize:12, color:C.yellow, textAlign:"center" }}>⚠️ {error}</p>}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ── TRANSFERENCIA SCREEN ─────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const TransferenciaScreen = ({ state, setAppState, navigate, goBack }) => {
  const cuentas = state.cuentas || [];
  const [fromId, setFromId]   = useState(cuentas[0]?.id || "");
  const [toId, setToId]       = useState(cuentas[1]?.id || "");
  const [monto, setMonto]     = useState("");
  const [nota, setNota]       = useState("");
  const [done, setDone]       = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fromCuenta = cuentas.find(c=>c.id===fromId);
  const toCuenta   = cuentas.find(c=>c.id===toId);
  const montoNum   = parseFloat(monto.replace(",",".")) || 0;

  const canTransfer = fromId && toId && fromId!==toId && montoNum>0 && fromCuenta && (fromCuenta.saldo >= montoNum);

  const handleTransfer = () => {
    if(!fromId || !toId) { setErrorMsg("Seleccioná ambas cuentas"); return; }
    if(fromId === toId) { setErrorMsg("Las cuentas deben ser diferentes"); return; }
    if(montoNum <= 0) { setErrorMsg("Ingresá un monto válido"); return; }
    if(fromCuenta && fromCuenta.saldo < montoNum) { setErrorMsg("Saldo insuficiente"); return; }
    if(fromCuenta?.moneda !== toCuenta?.moneda) { setErrorMsg("Las cuentas deben tener la misma moneda"); return; }

    setErrorMsg("");
    setAppState(s => ({
      ...s,
      cuentas: s.cuentas.map(c => {
        if(c.id === fromId) return { ...c, saldo: c.saldo - montoNum };
        if(c.id === toId)   return { ...c, saldo: c.saldo + montoNum };
        return c;
      }),
      txs: [
        { id:Date.now(),   name:`→ ${toCuenta.nombre}`,   cat:"Transferencia", time:"Hoy", amount:montoNum, positive:false, cur:fromCuenta.moneda, color:"#26A17B", icon:"Swap", cuenta:fromId },
        { id:Date.now()+1, name:`← ${fromCuenta.nombre}`, cat:"Transferencia", time:"Hoy", amount:montoNum, positive:true,  cur:toCuenta.moneda,   color:"#26A17B", icon:"Swap", cuenta:toId },
        ...s.txs,
      ],
    }));
    setDone(true);
  };

  const swapAccounts = () => { setFromId(toId); setToId(fromId); };

  const fmtSaldo = (c) => {
    if(!c) return "";
    const s = c.saldo || 0;
    return c.moneda==="ARS"?`$ ${s.toLocaleString("es-AR")}`:c.moneda==="USD"?`USD ${s}`:c.moneda==="USDT"?`${s} USDT`:`₿ ${s}`;
  };

  if(cuentas.length < 2) return (
    <div style={{ background:C.bg, minHeight:"100vh", fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700, color:C.white }}>Transferencia</h1>
        </div>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"80px 32px", textAlign:"center" }}>
          <div style={{ width:72, height:72, borderRadius:24, background:"rgba(38,161,123,0.12)", border:"1px solid rgba(38,161,123,0.25)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:20 }}>
            <Ic.Swap size={32} color="#26A17B"/>
          </div>
          <p style={{ margin:"0 0 8px", fontSize:18, fontWeight:700, color:C.white }}>Necesitás al menos 2 cuentas</p>
          <p style={{ margin:"0 0 24px", fontSize:13, color:C.g2, lineHeight:1.6 }}>Creá otra cuenta en la sección Cuentas para poder hacer transferencias entre ellas.</p>
          <button className="tap" onClick={()=>navigate("cuentas")} style={{ padding:"12px 28px", borderRadius:100, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
            Ir a Cuentas
          </button>
        </div>
      </div>
    </div>
  );

  if(done) return (
    <div style={{ background:C.bg, minHeight:"100vh", fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(0,230,118,0.25) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"100vh", padding:"0 32px", textAlign:"center" }}>
        <div style={{ width:80, height:80, borderRadius:"50%", background:"rgba(0,230,118,0.15)", border:"2px solid rgba(0,230,118,0.4)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:24, animation:"fadeUp 0.4s ease" }}>
          <Ic.Check size={36} color={C.green}/>
        </div>
        <p style={{ margin:"0 0 8px", fontSize:24, fontWeight:700, color:C.white, animation:"fadeUp 0.4s ease 0.1s both" }}>Transferencia exitosa</p>
        <p style={{ margin:"0 0 6px", fontSize:15, color:C.g1, animation:"fadeUp 0.4s ease 0.15s both" }}>
          {fmtSaldo({saldo:montoNum,moneda:fromCuenta?.moneda})}
        </p>
        <p style={{ margin:"0 0 28px", fontSize:13, color:C.g2, animation:"fadeUp 0.4s ease 0.2s both" }}>
          {fromCuenta?.nombre} → {toCuenta?.nombre}
        </p>
        <button className="tap" onClick={goBack} style={{ padding:"14px 32px", borderRadius:100, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", animation:"fadeUp 0.4s ease 0.25s both" }}>
          Volver
        </button>
      </div>
    </div>
  );

  const AccountPicker = ({ label, selectedId, onSelect, exclude }) => (
    <div style={{ animation:"fadeUp 0.35s ease both" }}>
      <p style={{ margin:"0 0 10px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>{label}</p>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {cuentas.filter(c=>c.id!==exclude).map(c=>{
          const sel = c.id===selectedId;
          return (
            <button key={c.id} className="tap" onClick={()=>onSelect(c.id)}
              style={{ display:"flex", alignItems:"center", gap:12, padding:"14px 16px", background:sel?"rgba(139,0,255,0.08)":"var(--w03)", border:sel?`1.5px solid ${C.accentL}`:`1px solid ${C.border}`, borderRadius:16, cursor:"pointer", transition:"all 0.2s", textAlign:"left" }}>
              <div style={{ width:40, height:40, borderRadius:13, background:`${c.color}18`, border:`1px solid ${c.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <Ic.Wallet size={18} color={c.color}/>
              </div>
              <div style={{ flex:1 }}>
                <p style={{ margin:0, fontSize:14, fontWeight:600, color:C.white }}>{c.nombre}</p>
                <p style={{ margin:"2px 0 0", fontSize:12, color:C.g2 }}>{fmtSaldo(c)}</p>
              </div>
              {sel && <div style={{ width:20, height:20, borderRadius:"50%", background:C.accent, display:"flex", alignItems:"center", justifyContent:"center" }}><Ic.Check size={12} color="#fff" sw={3}/></div>}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(38,161,123,0.2) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700, color:C.white }}>Transferencia</h1>
        </div>

        <div style={{ padding:"24px 24px 0" }}>
          <AccountPicker label="Desde" selectedId={fromId} onSelect={setFromId} exclude={toId}/>
        </div>

        {/* Swap */}
        <div style={{ display:"flex", justifyContent:"center", padding:"12px 0" }}>
          <button className="tap" onClick={swapAccounts} style={{ width:44, height:44, borderRadius:"50%", background:`linear-gradient(135deg,#26A17B,#1a7a5c)`, border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:"0 4px 20px rgba(38,161,123,0.4)" }}>
            <Ic.Swap size={18} color="#fff"/>
          </button>
        </div>

        <div style={{ padding:"0 24px" }}>
          <AccountPicker label="Hacia" selectedId={toId} onSelect={setToId} exclude={fromId}/>
        </div>

        {/* Monto */}
        <div style={{ padding:"24px 24px 0" }}>
          <p style={{ margin:"0 0 10px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.1em", fontWeight:600 }}>Monto</p>
          <div style={{ background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:16, padding:"14px 16px", display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:14, color:C.g2, fontWeight:600 }}>{fromCuenta?.moneda==="ARS"?"$":fromCuenta?.moneda==="USD"?"USD":fromCuenta?.moneda==="USDT"?"₮":"₿"}</span>
            <input type="text" inputMode="decimal" placeholder="0" value={monto} onChange={e=>setMonto(e.target.value)}
              style={{ flex:1, background:"none", border:"none", outline:"none", color:C.white, fontSize:24, fontWeight:700, fontFamily:"'Montserrat',sans-serif" }}/>
          </div>
          {fromCuenta && <p style={{ margin:"8px 0 0", fontSize:11, color:C.g3 }}>Disponible: {fmtSaldo(fromCuenta)}</p>}
        </div>

        {/* Nota opcional */}
        <div style={{ padding:"16px 24px 0" }}>
          <input placeholder="Nota (opcional)" value={nota} onChange={e=>setNota(e.target.value)}
            style={{ width:"100%", background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:14, padding:"12px 16px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:13, outline:"none" }}/>
        </div>

        {errorMsg && <p style={{ padding:"12px 24px 0", fontSize:12, color:C.red, fontWeight:600 }}>⚠️ {errorMsg}</p>}

        {/* CTA */}
        <div style={{ padding:"24px 24px 0" }}>
          <button className="tap" onClick={handleTransfer}
            style={{ width:"100%", padding:"16px", borderRadius:16, background:canTransfer?`linear-gradient(135deg,#26A17B,#1a7a5c)`:"var(--w06)", border:canTransfer?"none":`1px solid ${C.border}`, color:canTransfer?"#fff":C.g3, fontSize:15, fontWeight:700, fontFamily:"'Montserrat',sans-serif", cursor:canTransfer?"pointer":"not-allowed", boxShadow:canTransfer?"0 4px 24px rgba(38,161,123,0.4)":"none", transition:"all 0.3s" }}>
            Transferir
          </button>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ── CATEGORIAS SCREEN ────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
const DEFAULT_CATS = [
  { key:"alimentacion", label:"Alimentación", Icon:Ic.Food,    color:"#FF6B35" },
  { key:"transporte",   label:"Transporte",   Icon:Ic.Car,     color:C.blue    },
  { key:"servicios",    label:"Servicios",    Icon:Ic.Zap,     color:C.yellow  },
  { key:"compras",      label:"Compras",      Icon:Ic.Shop,    color:C.red     },
  { key:"salud",        label:"Salud",        Icon:Ic.Zap,     color:"#00B4D8" },
  { key:"ocio",         label:"Ocio",         Icon:Ic.Dollar,  color:C.accentL },
  { key:"crypto",       label:"Crypto",       Icon:Ic.Bitcoin, color:C.yellow  },
  { key:"ingresos",     label:"Ingresos",     Icon:Ic.Wallet,  color:C.green   },
  { key:"otro",         label:"Otro",         Icon:Ic.Wallet,  color:C.g2      },
];

const ICON_OPTIONS = [
  { key:"Food",    Icon:Ic.Food    },
  { key:"Car",     Icon:Ic.Car     },
  { key:"Zap",     Icon:Ic.Zap     },
  { key:"Shop",    Icon:Ic.Shop    },
  { key:"Dollar",  Icon:Ic.Dollar  },
  { key:"Bitcoin", Icon:Ic.Bitcoin },
  { key:"Wallet",  Icon:Ic.Wallet  },
  { key:"Home",    Icon:Ic.Home    },
  { key:"User2",   Icon:Ic.User2   },
  { key:"Search",  Icon:Ic.Search  },
  { key:"Edit",    Icon:Ic.Edit    },
  { key:"Piggy",   Icon:Ic.Piggy   },
];

const CAT_COLORS = ["#FF6B35","#2196F3","#FFB800","#FF3D57","#00B4D8","#B44DFF","#00E676","#26A17B","#F0B90B","#888888"];

const CategoriasScreen = ({ state, setAppState, navigate, goBack }) => {
  const [cats, setCats]       = useState(DEFAULT_CATS);
  const [showAdd, setShowAdd] = useState(false);
  const [editIdx, setEditIdx] = useState(null);
  const [form, setForm]       = useState({ label:"", color:"#B44DFF", iconKey:"Wallet" });

  const resetForm = () => { setForm({ label:"", color:"#B44DFF", iconKey:"Wallet" }); setEditIdx(null); setShowAdd(false); };

  const handleSave = () => {
    if(!form.label.trim()) return;
    const iconObj = ICON_OPTIONS.find(i=>i.key===form.iconKey) || ICON_OPTIONS[6];
    if(editIdx !== null) {
      setCats(cs=>cs.map((c,i)=>i===editIdx ? { ...c, label:form.label.trim(), color:form.color, Icon:iconObj.Icon } : c));
    } else {
      const newKey = form.label.trim().toLowerCase().replace(/\s/g,"_").replace(/[^a-z0-9_]/g,"") + "_" + Date.now();
      setCats(cs=>[...cs, { key:newKey, label:form.label.trim(), Icon:iconObj.Icon, color:form.color }]);
    }
    resetForm();
  };

  const handleEdit = (i) => {
    const c = cats[i];
    const matchIcon = ICON_OPTIONS.find(io=>io.Icon===c.Icon);
    setForm({ label:c.label, color:c.color, iconKey:matchIcon?.key||"Wallet" });
    setEditIdx(i);
    setShowAdd(true);
  };

  const handleDelete = (i) => { setCats(cs=>cs.filter((_,idx)=>idx!==i)); resetForm(); };

  return (
    <div style={{ background:C.bg, minHeight:"100vh", paddingBottom:100, fontFamily:"'Montserrat',sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(33,150,243,0.2) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:`1px solid ${C.borderL}`, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color={C.white}/>
          </button>
          <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:700, color:C.white }}>Categorías</h1>
          <button className="tap" onClick={()=>{ resetForm(); setShowAdd(true); }} style={{ width:40, height:40, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:`0 0 16px ${C.accentG}` }}>
            <Ic.Plus size={18} color="#fff" sw={2.5}/>
          </button>
        </div>

        <p style={{ margin:0, padding:"8px 24px 0", fontSize:13, color:C.g2 }}>{cats.length} categorías</p>

        {/* Add/Edit form */}
        {showAdd && (
          <div style={{ padding:"16px 24px 0", animation:"fadeUp 0.3s ease" }}>
            <div style={{ background:"var(--w04)", border:`1px solid ${C.border}`, borderRadius:22, padding:"20px 18px" }}>
              <p style={{ margin:"0 0 16px", fontSize:15, fontWeight:700, color:C.white }}>{editIdx!==null?"Editar categoría":"Nueva categoría"}</p>

              <p style={{ margin:"0 0 8px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Nombre</p>
              <input placeholder="Ej: Mascotas, Gimnasio..." value={form.label} onChange={e=>setForm(f=>({...f,label:e.target.value}))}
                style={{ width:"100%", background:"var(--w05)", border:`1px solid ${C.border}`, borderRadius:12, padding:"12px 14px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:14, outline:"none", marginBottom:16 }}/>

              <p style={{ margin:"0 0 8px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Ícono</p>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
                {ICON_OPTIONS.map(io=>(
                  <button key={io.key} className="tap" onClick={()=>setForm(f=>({...f,iconKey:io.key}))}
                    style={{ width:40, height:40, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", border:form.iconKey===io.key?`1.5px solid ${form.color}`:`1px solid ${C.border}`, background:form.iconKey===io.key?`${form.color}15`:"transparent", transition:"all 0.2s" }}>
                    <io.Icon size={18} color={form.iconKey===io.key?form.color:C.g2}/>
                  </button>
                ))}
              </div>

              <p style={{ margin:"0 0 10px", fontSize:11, color:C.g2, textTransform:"uppercase", letterSpacing:"0.08em" }}>Color</p>
              <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20 }}>
                {CAT_COLORS.map(col=>(
                  <div key={col} className="tap" onClick={()=>setForm(f=>({...f,color:col}))}
                    style={{ width:30, height:30, borderRadius:"50%", background:col, cursor:"pointer", border:col===form.color?"3px solid #fff":"2px solid transparent", boxShadow:col===form.color?`0 0 12px ${col}88`:"none", transition:"all 0.2s", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {col===form.color && <Ic.Check size={12} color="#fff" sw={3}/>}
                  </div>
                ))}
              </div>

              {/* Preview */}
              {form.label && (
                <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:`${form.color}10`, border:`1px solid ${form.color}30`, borderRadius:14, marginBottom:16 }}>
                  <div style={{ width:38, height:38, borderRadius:12, background:`${form.color}20`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {(() => { const io = ICON_OPTIONS.find(i=>i.key===form.iconKey); return io ? <io.Icon size={18} color={form.color}/> : null; })()}
                  </div>
                  <p style={{ margin:0, fontSize:14, fontWeight:600, color:C.white }}>{form.label}</p>
                </div>
              )}

              <div style={{ display:"flex", gap:8 }}>
                <button className="tap" onClick={handleSave} style={{ flex:1, padding:"13px", borderRadius:14, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", boxShadow:`0 0 16px ${C.accentG}` }}>
                  {editIdx!==null?"Guardar":"Crear"}
                </button>
                <button className="tap" onClick={resetForm} style={{ flex:1, padding:"13px", borderRadius:14, background:"var(--w06)", border:`1px solid ${C.border}`, color:C.g1, fontSize:13, fontWeight:600, cursor:"pointer" }}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Categories list */}
        <div style={{ padding:"20px 24px 0", display:"flex", flexDirection:"column", gap:8 }}>
          {cats.map((c,i)=>(
            <div key={c.key} className="tap" onClick={()=>handleEdit(i)}
              style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 16px", background:"var(--w03)", border:`1px solid ${C.border}`, borderRadius:16, cursor:"pointer", animation:`fadeUp 0.3s ease ${i*0.03}s both` }}>
              <div style={{ width:42, height:42, borderRadius:14, background:`${c.color}18`, border:`1px solid ${c.color}25`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <c.Icon size={18} color={c.color}/>
              </div>
              <p style={{ flex:1, margin:0, fontSize:14, fontWeight:600, color:C.white }}>{c.label}</p>
              <Ic.Edit size={14} color={C.g3}/>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const PlaceholderScreen = ({ title, color="#B44DFF", navigate, goBack }) => (
  <div style={{ background:"var(--bg)", minHeight:"100vh", paddingBottom:100, fontFamily:"Montserrat,sans-serif" }}>
    <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:`radial-gradient(circle,${color}30 0%,transparent 70%)`, zIndex:0, pointerEvents:"none" }}/>
    <div style={{ position:"relative", zIndex:1 }}>
      <StatusBar/>
      <div style={{ padding:"16px 24px 0", display:"flex", alignItems:"center", gap:12 }}>
        <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:"1px solid var(--w14)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
          <Ic.Back size={18} color="var(--ink)"/>
        </button>
        <h1 style={{ margin:0, fontSize:22, fontWeight:700, color:"var(--ink)" }}>{title}</h1>
      </div>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"80px 32px", textAlign:"center" }}>
        <div style={{ width:72, height:72, borderRadius:24, background:`${color}18`, border:`1px solid ${color}30`, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:20 }}>
          <Ic.Zap size={32} color={color}/>
        </div>
        <p style={{ margin:"0 0 8px", fontSize:20, fontWeight:700, color:"var(--ink)" }}>{title}</p>
        <p style={{ margin:"0 0 24px", fontSize:14, color:"#888888", lineHeight:1.6 }}>Esta sección está en desarrollo y estará disponible muy pronto. 🚀</p>
        <button className="tap" onClick={goBack} style={{ padding:"12px 28px", borderRadius:100, background:"linear-gradient(135deg,#8B00FF,#6600CC)", border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
          ← Volver
        </button>
      </div>
    </div>
  </div>
);

const HerramientasScreen = ({ state, navigate, goBack }) => {
  const tools = [
    { key:"analisis",      label:"Análisis",         sub:"Gráficos y estadísticas",    Icon:Ic.BarChart, color:"#B44DFF" },
    { key:"presupuestos",  label:"Presupuestos",      sub:"Límites por categoría",      Icon:Ic.Wallet,   color:"#00E676" },
    { key:"deudas",        label:"Gestor de Deudas",  sub:"Lo que te deben y debés",    Icon:Ic.Debt,     color:"#FF3D57" },
    { key:"suscripciones", label:"Suscripciones",     sub:"Netflix, Spotify, Adobe...", Icon:Ic.Calendar, color:"#FFB800" },
    { key:"categorias",    label:"Categorías",        sub:"Administrá tus categorías",  Icon:Ic.Grid,     color:"#2196F3" },
    { key:"cambio",        label:"Cambio de Divisas", sub:"ARS · USD · USDT · BTC",    Icon:Ic.Swap,     color:"#00E676" },
    { key:"transferencia", label:"Transferencias",    sub:"Entre tus cuentas",          Icon:Ic.ArrowDn,  color:"#26A17B" },
  ];
  return (
    <div style={{ background:"var(--bg)", minHeight:"100vh", paddingBottom:100, fontFamily:"Montserrat,sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,0,255,0.3) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        <div style={{ padding:"16px 24px 20px" }}>
          <h1 style={{ margin:"0 0 4px", fontSize:24, fontWeight:700, color:"var(--ink)" }}>Herramientas</h1>
          <p style={{ margin:0, fontSize:13, color:"#888888" }}>Todo lo que necesitás en un lugar</p>
        </div>
        <div style={{ padding:"0 24px", display:"flex", flexDirection:"column", gap:10 }}>
          {tools.map((t,i)=>(
            <div key={t.key} className="tap" onClick={()=>navigate(t.key)} style={{ background:"var(--w04)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid var(--w09)", borderRadius:22, padding:"18px 20px", cursor:"pointer", animation:`fadeUp 0.35s ease ${i*0.05}s both` }}>
              <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                <div style={{ width:46, height:46, borderRadius:15, background:`${t.color}18`, border:`1px solid ${t.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <t.Icon size={22} color={t.color}/>
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ margin:0, fontSize:15, fontWeight:600, color:"var(--ink)" }}>{t.label}</p>
                  <p style={{ margin:"3px 0 0", fontSize:12, color:"#888888" }}>{t.sub}</p>
                </div>
                <Ic.ChevR size={16} color="#444444"/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const GestorDeudas = ({ state, navigate, goBack }) => {
  const [tab,setTab]         = useState("me_deben");
  const [showAdd,setShowAdd] = useState(false);
  const [deudas,setDeudas]   = useState([]);
  const [form,setForm] = useState({nombre:"",monto:"",vence:""});

  const lista       = deudas.filter(d=>d.tipo===tab);
  const pendientes  = lista.filter(d=>d.estado!=="saldado");
  const totalPend   = pendientes.reduce((a,d)=>a+(d.monto-d.pagado),0);
  const vencidas    = pendientes.filter(d=>d.estado==="vencido").length;
  const SC = { pendiente:"#888888", parcial:"#FFB800", saldado:"#00E676", vencido:"#FF3D57" };
  const SL = { vencido:"VENCIDAS", pendiente:"PENDIENTES", parcial:"PAGO PARCIAL", saldado:"SALDADAS" };

  const addDeuda = () => {
    if(!form.nombre||!form.monto) return;
    setDeudas(d=>[...d,{id:Date.now(),nombre:form.nombre,monto:parseInt(form.monto),pagado:0,vence:form.vence||"—",estado:"pendiente",tipo:tab,color:"#B44DFF"}]);
    setForm({nombre:"",monto:"",vence:""});
    setShowAdd(false);
  };

  return (
    <div style={{ background:"var(--bg)", minHeight:"100vh", paddingBottom:100, fontFamily:"Montserrat,sans-serif" }}>
      <div style={{ position:"fixed", top:-60, left:"50%", transform:"translateX(-50%)", width:280, height:280, borderRadius:"50%", background:"radial-gradient(circle,rgba(255,61,87,0.2) 0%,transparent 70%)", zIndex:0, pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1 }}>
        <StatusBar/>
        <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 24px 0" }}>
          <button className="tap" onClick={goBack} style={{ width:40, height:40, borderRadius:"50%", background:"var(--w06)", border:"1px solid var(--w14)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={18} color="var(--ink)"/>
          </button>
          <h1 style={{ flex:1, margin:0, fontSize:22, fontWeight:700, color:"var(--ink)" }}>Gestor de Deudas</h1>
          <button className="tap" onClick={()=>setShowAdd(s=>!s)} style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,#8B00FF,#6600CC)", border:"none", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", boxShadow:"0 0 16px rgba(139,0,255,0.5)" }}>
            <Ic.Plus size={18} color="#fff" sw={2.5}/>
          </button>
        </div>
        <div style={{ padding:"14px 24px 0" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, background:"var(--w04)", border:"1px solid var(--w08)", borderRadius:16, padding:5 }}>
            {[{key:"me_deben",label:"Me deben",color:"#00E676"},{key:"yo_debo",label:"Yo debo",color:"#FF3D57"}].map(t=>(
              <button key={t.key} className="tap" onClick={()=>setTab(t.key)} style={{ padding:"10px 0", borderRadius:12, cursor:"pointer", border:"none", background:tab===t.key?`${t.color}14`:"transparent", display:"flex", alignItems:"center", justifyContent:"center", gap:8, transition:"all 0.2s" }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:tab===t.key?t.color:"#444444", boxShadow:tab===t.key?`0 0 6px ${t.color}`:"none" }}/>
                <span style={{ fontSize:13, fontWeight:700, color:tab===t.key?t.color:"#888888" }}>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ padding:"12px 24px 0" }}>
          <div style={{ background:"var(--w04)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid var(--w09)", borderRadius:22, padding:"18px 20px" }}>
            <div style={{ display:"flex", gap:0 }}>
              {[{l:"Pendiente",v:`$ ${totalPend.toLocaleString("es-AR")}`,c:tab==="me_deben"?"#00E676":"#FF3D57"},{l:"Vencidas",v:String(vencidas),c:vencidas>0?"#FF3D57":"#888888"},{l:"Total",v:String(lista.length),c:"var(--ink)"}].map((s,i)=>(
                <div key={s.l} style={{ flex:1, borderLeft:i>0?"1px solid var(--w06)":"none", paddingLeft:i>0?14:0 }}>
                  <p style={{ margin:"0 0 3px", fontSize:10, color:"#888888", textTransform:"uppercase", letterSpacing:"0.08em" }}>{s.l}</p>
                  <p style={{ margin:0, fontSize:18, fontWeight:700, color:s.c }}>{s.v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {showAdd && (
          <div style={{ padding:"12px 24px 0", animation:"fadeUp 0.3s ease" }}>
            <div style={{ background:"var(--w04)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid var(--w09)", borderRadius:22, padding:"18px" }}>
              <p style={{ margin:"0 0 14px", fontSize:14, fontWeight:700, color:"var(--ink)" }}>Nueva deuda</p>
              {[{p:"Nombre (ej: Juan Pablo)",k:"nombre",t:"text"},{p:"Monto en ARS",k:"monto",t:"number"},{p:"Fecha vencimiento (ej: 30 Abr)",k:"vence",t:"text"}].map(f=>(
                <input key={f.k} type={f.t} placeholder={f.p} value={form[f.k]} onChange={e=>setForm(d=>({...d,[f.k]:e.target.value}))} style={{ width:"100%", background:"var(--w05)", border:"1px solid var(--w08)", borderRadius:12, padding:"12px 14px", color:"var(--ink)", fontFamily:"Montserrat,sans-serif", fontSize:13, outline:"none", marginBottom:10 }}/>
              ))}
              <div style={{ display:"flex", gap:8 }}>
                <button className="tap" onClick={addDeuda} style={{ flex:1, padding:"12px", borderRadius:14, background:"linear-gradient(135deg,#8B00FF,#6600CC)", border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>Agregar</button>
                <button className="tap" onClick={()=>setShowAdd(false)} style={{ flex:1, padding:"12px", borderRadius:14, background:"var(--w06)", border:"1px solid var(--w08)", color:"#CCCCCC", fontSize:13, fontWeight:600, cursor:"pointer" }}>Cancelar</button>
              </div>
            </div>
          </div>
        )}
        <div style={{ padding:"14px 24px 0", display:"flex", flexDirection:"column" }}>
          {["vencido","pendiente","parcial","saldado"].map(estado=>{
            const items = lista.filter(d=>d.estado===estado);
            if(!items.length) return null;
            return (
              <div key={estado} style={{ marginBottom:20 }}>
                <p style={{ margin:"0 0 10px", fontSize:10, fontWeight:700, color:SC[estado], letterSpacing:"0.12em" }}>{SL[estado]}</p>
                {items.map(d=>{
                  const pct = Math.min((d.pagado/d.monto)*100,100);
                  return (
                    <div key={d.id} style={{ background:"var(--w04)", backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)", border:"1px solid var(--w09)", borderRadius:22, padding:"16px 18px", marginBottom:10 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:d.estado!=="saldado"?10:0 }}>
                        <div style={{ width:42, height:42, borderRadius:14, background:`${d.color}18`, border:`1px solid ${d.color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                          <span style={{ fontSize:14, fontWeight:700, color:d.color }}>{d.nombre[0]}</span>
                        </div>
                        <div style={{ flex:1 }}>
                          <p style={{ margin:0, fontSize:14, fontWeight:600, color:"var(--ink)" }}>{d.nombre}</p>
                          <p style={{ margin:"2px 0 0", fontSize:12, color:"#888888" }}>Vence {d.vence}</p>
                        </div>
                        <div style={{ textAlign:"right" }}>
                          <p style={{ margin:"0 0 4px", fontSize:15, fontWeight:700, color:tab==="me_deben"?"#00E676":"var(--ink)" }}>$ {d.monto.toLocaleString("es-AR")}</p>
                          <span style={{ fontSize:10, color:SC[estado], background:`${SC[estado]}18`, border:`1px solid ${SC[estado]}30`, borderRadius:100, padding:"2px 8px", fontWeight:700 }}>{SL[estado]}</span>
                        </div>
                      </div>
                      {d.estado!=="saldado" && (
                        <>
                          <div style={{ height:4, borderRadius:100, background:"var(--w06)", overflow:"hidden", marginBottom:6 }}>
                            <div style={{ height:"100%", width:`${pct}%`, borderRadius:100, background:d.estado==="vencido"?"#FF3D57":"#8B00FF", transition:"width 0.6s ease" }}/>
                          </div>
                          <div style={{ display:"flex", justifyContent:"space-between" }}>
                            <span style={{ fontSize:11, color:"#888888" }}>Pagado: $ {d.pagado.toLocaleString("es-AR")}</span>
                            <span style={{ fontSize:11, color:d.estado==="vencido"?"#FF3D57":"#444444" }}>Resta: $ {(d.monto-d.pagado).toLocaleString("es-AR")}</span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─── ANIMATED NUMBER ─────────────────────────────────────────────────────────
const AnimatedNumber = ({ value, format, color=C.white, fontSize=36 }) => {
  const [displayed, setDisplayed] = useState(value);
  const [key, setKey]             = useState(0);
  const prevRef = useRef(value);

  useEffect(()=>{
    if(prevRef.current !== value) {
      prevRef.current = value;
      setKey(k=>k+1);
      // Animate count up
      const start = prevRef.current;
      const end   = value;
      const dur   = 600;
      const startTime = performance.now();
      const tick = (now) => {
        const p = Math.min((now-startTime)/dur, 1);
        const eased = 1 - Math.pow(1-p, 3);
        setDisplayed(start + (end-start)*eased);
        if(p<1) requestAnimationFrame(tick);
        else setDisplayed(end);
      };
      requestAnimationFrame(tick);
    }
  },[value]);

  return (
    <span key={key} className="num-change" style={{ fontSize, fontFamily:"'Montserrat',sans-serif", color, letterSpacing:"0.02em", lineHeight:1, display:"inline-block" }}>
      {format ? format(displayed) : displayed.toLocaleString("es-AR",{maximumFractionDigits:0})}
    </span>
  );
};

// ─── SKELETON LOADER ─────────────────────────────────────────────────────────
const SkeletonCard = ({ height=80, style={} }) => (
  <div className="skeleton" style={{ height, borderRadius:18, ...style }}/>
);
const SkeletonRow = ({ style={} }) => (
  <div style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 0", ...style }}>
    <div className="skeleton" style={{ width:42, height:42, borderRadius:13, flexShrink:0 }}/>
    <div style={{ flex:1, display:"flex", flexDirection:"column", gap:6 }}>
      <div className="skeleton" style={{ height:13, width:"60%" }}/>
      <div className="skeleton" style={{ height:10, width:"40%" }}/>
    </div>
    <div className="skeleton" style={{ width:70, height:13 }}/>
  </div>
);

// ─── PULL TO REFRESH ─────────────────────────────────────────────────────────
const PullToRefresh = ({ onRefresh, children }) => {
  const [pulling,    setPulling]    = useState(false);
  const [pullY,      setPullY]      = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);
  const THRESHOLD = 72;

  const onTouchStart = (e) => { startY.current = e.touches[0].clientY; };
  const onTouchMove  = (e) => {
    if(startY.current===null) return;
    const dy = e.touches[0].clientY - startY.current;
    if(dy>0 && window.scrollY===0) { setPulling(true); setPullY(Math.min(dy*0.45, THRESHOLD+10)); }
  };
  const onTouchEnd   = async () => {
    if(pullY >= THRESHOLD) {
      setRefreshing(true); setPullY(40);
      await onRefresh?.();
      setTimeout(()=>{ setRefreshing(false); setPulling(false); setPullY(0); }, 800);
    } else { setPulling(false); setPullY(0); }
    startY.current = null;
  };

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} style={{ position:"relative" }}>
      {/* Pull indicator */}
      {(pulling||refreshing) && (
        <div style={{ position:"absolute", top:0, left:"50%", transform:"translateX(-50%)", zIndex:10, transition:pulling?"none":"transform 0.3s", paddingTop:Math.max(pullY-36,0) }}>
          <div style={{ width:36, height:36, borderRadius:"50%", background:`linear-gradient(135deg,${C.accent},${C.accentB})`, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 20px ${C.accentG}`,
            animation:refreshing?"pullSpin 0.8s linear infinite":"none",
            transform:`rotate(${Math.min(pullY/THRESHOLD*180,180)}deg)`,
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"><polyline points="23 4 23 10 17 10"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
          </div>
        </div>
      )}
      <div style={{ transform:`translateY(${pulling||refreshing?pullY:0}px)`, transition:pulling?"none":"transform 0.35s cubic-bezier(0.32,0.72,0,1)" }}>
        {children}
      </div>
    </div>
  );
};

// ─── BOTTOM NAV ANIMADO ───────────────────────────────────────────────────────
const BottomNavAnimated = ({ active, navigate, fabOpen, onFab }) => {
  const items = [
    { key:"home",         Icon:Ic.Home,   label:"Inicio"       },
    { key:"txs",          Icon:Ic.Swap,   label:"Movimientos"  },
    { key:"fab",          Icon:null,      label:""             },
    { key:"herramientas", Icon:Ic.Grid,   label:"Herramientas" },
    { key:"cuentas",      Icon:Ic.Wallet, label:"Cuentas"      },
  ];

  return (
    <div className="app-nav" style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:390, zIndex:200 }}>
      <div style={{ background:"var(--nav-bg)", backdropFilter:"blur(30px) saturate(200%)", WebkitBackdropFilter:"blur(30px) saturate(200%)", borderTop:"1px solid var(--w07)", display:"flex", alignItems:"center", padding:"12px 8px 28px" }}>
        {items.map((item,i)=>{
          if(item.key==="fab") return (
            <div key="fab" style={{ flex:1, display:"flex", justifyContent:"center" }}>
              <button onClick={onFab} className="tap" style={{
                width:60, height:60, borderRadius:"50%",
                background:fabOpen?`linear-gradient(135deg,${C.red},#CC0022)`:`linear-gradient(135deg,${C.accent},${C.accentB})`,
                border:"none", display:"flex", alignItems:"center", justifyContent:"center",
                cursor:"pointer",
                boxShadow:fabOpen?`0 0 32px rgba(255,61,87,0.6)`:`0 0 32px ${C.accentG}`,
                marginTop:-24,
                transition:"background 0.3s, box-shadow 0.3s",
              }}>
                <div style={{ animation:fabOpen?"fabOpen 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards":"fabClose 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                </div>
              </button>
            </div>
          );
          const isActive = active===item.key;
          return (
            <button key={item.key} onClick={()=>navigate(item.key)} className="tap"
              style={{ flex:1, background:"none", border:"none", display:"flex", flexDirection:"column", alignItems:"center", gap:5, cursor:"pointer", padding:"4px 0", position:"relative" }}
            >
              <div style={{ transition:"transform 0.3s cubic-bezier(0.34,1.56,0.64,1)", transform:isActive?"scale(1.15) translateY(-1px)":"scale(1) translateY(0)" }}>
                <item.Icon size={24} color={isActive?C.accentXL:C.g3} sw={isActive?2.5:1.5}/>
              </div>
              <span style={{ fontSize:11, color:isActive?C.accentXL:C.g3, fontFamily:"'Montserrat',sans-serif", fontWeight:isActive?700:500, transition:"color 0.2s", letterSpacing:"0.01em" }}>
                {item.label}
              </span>
              <div style={{
                position:"absolute", bottom:-2,
                height:3, borderRadius:100,
                background:C.accentL,
                boxShadow:`0 0 10px ${C.accentG}`,
                transition:"width 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s",
                width:isActive?22:0,
                opacity:isActive?1:0,
              }}/>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ── APP ROOT ─────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
// ─── LOCALSTORAGE HELPERS ────────────────────────────────────────────────────
const LS_PROFILES_KEY = "finapp_profiles";
const LS_ACTIVE_KEY   = "finapp_active_profile";

const lsGetProfiles = () => {
  try { return JSON.parse(localStorage.getItem(LS_PROFILES_KEY)||"[]"); } catch{ return []; }
};
const lsSaveProfiles = (ps) => {
  try { localStorage.setItem(LS_PROFILES_KEY, JSON.stringify(ps)); } catch{}
};
const lsGetActive = () => {
  try { return localStorage.getItem(LS_ACTIVE_KEY)||null; } catch{ return null; }
};
const lsSetActive = (id) => {
  try { localStorage.setItem(LS_ACTIVE_KEY, id); } catch{}
};

// Estado vacío para usuario nuevo
const EMPTY_STATE = (user) => ({
  user,
  balances:     { ARS:0, USD:0, USDT:0, BTC:0 },
  cuentas:      [],
  txs:          [],
  presupuestos: [],
});

// ─── SELECTOR DE PERFIL ───────────────────────────────────────────────────────
const ProfileSelector = ({ onSelect, onNew }) => {
  const profiles = lsGetProfiles();

  return (
    <div style={{ background:"#000", minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"32px 24px", fontFamily:"'Montserrat',sans-serif", position:"relative" }}>
      <div style={{ position:"absolute", top:"15%", left:"50%", transform:"translateX(-50%)", width:400, height:400, borderRadius:"50%", background:"radial-gradient(circle,rgba(139,0,255,0.4) 0%,transparent 70%)", filter:"blur(40px)", pointerEvents:"none" }}/>
      <div style={{ position:"relative", zIndex:1, width:"100%", maxWidth:360 }}>
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ width:72, height:72, borderRadius:24, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", boxShadow:`0 0 40px ${C.accentG}`, fontSize:32 }}>💜</div>
          <h1 style={{ margin:"0 0 6px", fontSize:28, fontWeight:800, color:C.white, letterSpacing:"-0.02em" }}>FinApp</h1>
          <p style={{ margin:0, fontSize:14, color:C.g2 }}>¿Quién entra?</p>
        </div>

        {/* Perfiles existentes */}
        {profiles.length>0 && (
          <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:16 }}>
            {profiles.map(p=>(
              <div key={p.id} className="tap" onClick={()=>onSelect(p)} style={{ display:"flex", alignItems:"center", gap:14, padding:"16px 18px", background:"var(--w05)", border:`1px solid ${p.accentColor||C.accentL}30`, borderRadius:20, cursor:"pointer", transition:"all 0.2s" }}>
                <div style={{ width:50, height:50, borderRadius:"50%", background:`linear-gradient(135deg,${p.accentColor||C.accent},${p.accentColor||C.accentB}cc)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0, boxShadow:`0 0 20px ${p.accentColor||C.accentG}` }}>
                  {p.avatar || p.nombre[0]}
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ margin:0, fontSize:16, fontWeight:700, color:C.white }}>{p.nombre}</p>
                  <p style={{ margin:"2px 0 0", fontSize:12, color:C.g2 }}>{p.moneda} · {p.pais||"Argentina"}</p>
                </div>
                <Ic.ChevR size={16} color={C.g3}/>
              </div>
            ))}
          </div>
        )}

        {/* Crear nuevo */}
        <button className="tap" onClick={onNew} style={{ width:"100%", padding:"16px", borderRadius:20, background:profiles.length>0?"var(--w06)":`linear-gradient(135deg,${C.accent},${C.accentB})`, border:profiles.length>0?`1px solid ${C.border}`:"none", color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:10, boxShadow:profiles.length>0?"none":`0 8px 32px ${C.accentG}` }}>
          <Ic.Plus size={18} color="#fff" sw={2.5}/>
          {profiles.length>0?"Nuevo perfil":"Crear mi perfil"}
        </button>
      </div>
    </div>
  );
};

// ─── REGISTRO ─────────────────────────────────────────────────────────────────
const ACCENT_COLORS = [
  { name:"Violeta",  main:"#8B00FF", b:"#6600CC" },
  { name:"Azul",     main:"#2196F3", b:"#1565C0" },
  { name:"Verde",    main:"#00C853", b:"#00882C" },
  { name:"Rosa",     main:"#E91E8C", b:"#B0116A" },
  { name:"Naranja",  main:"#FF6B35", b:"#CC4400" },
  { name:"Dorado",   main:"#FFB800", b:"#CC8800" },
];
const EMOJIS_REG = ["😎","🦁","🐯","🦊","🔮","💎","⚡","🎯","🚀","💜","🌙","🔥","❄️","🎸","🌊","🦋"];
const PAISES_REG = ["Argentina","Uruguay","Chile","Colombia","México","España","Brasil","Perú","Venezuela","Ecuador"];
const MONEDAS_REG = [
  { key:"ARS", label:"Peso argentino", flag:"🇦🇷" },
  { key:"USD", label:"Dólar",          flag:"🇺🇸" },
  { key:"USDT",label:"USDT",           flag:"₮"   },
  { key:"BTC", label:"Bitcoin",        flag:"₿"   },
];

const RegistroScreen = ({ onComplete }) => {
  const [step,    setStep]    = useState(0); // 0=nombre 1=avatar 2=moneda 3=pais 4=color
  const [nombre,  setNombre]  = useState("");
  const [avatar,  setAvatar]  = useState("💜");
  const [moneda,  setMoneda]  = useState("ARS");
  const [pais,    setPais]    = useState("Argentina");
  const [accent,  setAccent]  = useState(ACCENT_COLORS[0]);

  const canContinue = [nombre.trim().length>0, true, true, true, true][step];

  const finish = () => {
    const id = `user_${Date.now()}`;
    const profile = { id, nombre:nombre.trim(), avatar, moneda, pais, accentColor:accent.main, accentB:accent.b };
    const profiles = lsGetProfiles();
    lsSaveProfiles([...profiles, profile]);
    lsSetActive(id);
    onComplete(profile);
  };

  const STEPS_REG = [
    { title:"¿Cómo te llamás?",      sub:"Tu nombre para personalizar la app"     },
    { title:"Elegí tu avatar",       sub:"Te va a representar en la app"           },
    { title:"Tu moneda principal",   sub:"La usaremos para mostrar tus balances"   },
    { title:"¿De dónde sos?",        sub:"Para cotizaciones y formatos locales"    },
    { title:"Tu color de acento",    sub:"Personalizá la interfaz a tu gusto"      },
  ];
  const s = STEPS_REG[step];
  const totalSteps = STEPS_REG.length;

  return (
    <div style={{ background:"#000", minHeight:"100vh", display:"flex", flexDirection:"column", fontFamily:"'Montserrat',sans-serif", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:"-10%", left:"50%", transform:"translateX(-50%)", width:450, height:450, borderRadius:"50%", background:`radial-gradient(circle,${accent.main}44 0%,transparent 65%)`, filter:"blur(40px)", pointerEvents:"none", transition:"background 0.6s ease" }}/>

      {/* Header con progreso */}
      <div style={{ position:"relative", zIndex:1, padding:"20px 28px 0", display:"flex", alignItems:"center", gap:14 }}>
        {step>0 && (
          <button className="tap" onClick={()=>setStep(s=>s-1)} style={{ width:36, height:36, borderRadius:"50%", background:"var(--w07)", border:"1px solid var(--w12)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Ic.Back size={16} color={C.g2}/>
          </button>
        )}
        <div style={{ flex:1, height:3, background:"var(--w10)", borderRadius:100, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${((step+1)/totalSteps)*100}%`, background:`linear-gradient(90deg,${accent.main},${accent.b})`, borderRadius:100, transition:"width 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}/>
        </div>
        <span style={{ fontSize:12, color:C.g2, fontWeight:600, whiteSpace:"nowrap" }}>{step+1}/{totalSteps}</span>
      </div>

      {/* Contenido */}
      <div style={{ position:"relative", zIndex:1, flex:1, display:"flex", flexDirection:"column", padding:"32px 28px 0" }}>
        <div key={step} style={{ animation:"fadeUp 0.4s cubic-bezier(0.34,1.56,0.64,1)", marginBottom:32 }}>
          <h2 style={{ margin:"0 0 6px", fontSize:26, fontWeight:800, color:C.white, letterSpacing:"-0.02em" }}>{s.title}</h2>
          <p style={{ margin:0, fontSize:14, color:C.g2 }}>{s.sub}</p>
        </div>

        {/* Step 0 — Nombre */}
        {step===0 && (
          <div>
            <input autoFocus value={nombre} onChange={e=>setNombre(e.target.value)} onKeyDown={e=>e.key==="Enter"&&nombre.trim()&&setStep(1)}
              placeholder="Tu nombre..."
              style={{ width:"100%", background:"var(--w07)", border:`2px solid ${nombre?accent.main+"80":"var(--w12)"}`, borderRadius:18, padding:"18px 20px", color:C.white, fontFamily:"'Montserrat',sans-serif", fontSize:22, fontWeight:700, outline:"none", transition:"border-color 0.2s" }}/>
            {nombre && (
              <p style={{ margin:"14px 0 0", fontSize:14, color:C.g2, animation:"fadeUp 0.3s ease" }}>
                Hola, <span style={{ color:C.white, fontWeight:700 }}>{nombre}</span> 👋
              </p>
            )}
          </div>
        )}

        {/* Step 1 — Avatar */}
        {step===1 && (
          <div>
            <div style={{ width:80, height:80, borderRadius:26, background:`linear-gradient(135deg,${accent.main},${accent.b})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:38, margin:"0 auto 24px", boxShadow:`0 0 32px ${accent.main}66` }}>
              {avatar}
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
              {EMOJIS_REG.map(e=>(
                <button key={e} className="tap" onClick={()=>setAvatar(e)} style={{ aspectRatio:"1", background:avatar===e?`${accent.main}20`:"var(--w05)", border:`1.5px solid ${avatar===e?accent.main:"var(--w08)"}`, borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, cursor:"pointer", transition:"all 0.2s", boxShadow:avatar===e?`0 0 16px ${accent.main}44`:"none" }}>
                  {e}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 — Moneda */}
        {step===2 && (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {MONEDAS_REG.map(m=>(
              <div key={m.key} className="tap" onClick={()=>setMoneda(m.key)} style={{ display:"flex", alignItems:"center", gap:14, padding:"16px 18px", borderRadius:18, cursor:"pointer", background:moneda===m.key?`${accent.main}14`:"var(--w04)", border:`1.5px solid ${moneda===m.key?accent.main+"60":"var(--w08)"}`, transition:"all 0.2s" }}>
                <span style={{ fontSize:26 }}>{m.flag}</span>
                <div style={{ flex:1 }}>
                  <p style={{ margin:0, fontSize:16, fontWeight:700, color:moneda===m.key?C.white:C.g1 }}>{m.key}</p>
                  <p style={{ margin:0, fontSize:12, color:C.g2 }}>{m.label}</p>
                </div>
                {moneda===m.key && <div style={{ width:22, height:22, borderRadius:"50%", background:accent.main, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 10px ${accent.main}88` }}><Ic.Check size={12} color="#fff" sw={3}/></div>}
              </div>
            ))}
          </div>
        )}

        {/* Step 3 — País */}
        {step===3 && (
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {PAISES_REG.map(p=>(
              <button key={p} className="tap" onClick={()=>setPais(p)} style={{ padding:"10px 18px", borderRadius:100, cursor:"pointer", fontFamily:"'Montserrat',sans-serif", fontSize:13, fontWeight:600, border:`1.5px solid ${pais===p?accent.main+"60":"var(--w10)"}`, background:pais===p?`${accent.main}18`:"var(--w04)", color:pais===p?C.white:C.g2, transition:"all 0.2s", boxShadow:pais===p?`0 0 12px ${accent.main}44`:"none" }}>
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Step 4 — Color de acento */}
        {step===4 && (
          <div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
              {ACCENT_COLORS.map(a=>(
                <div key={a.name} className="tap" onClick={()=>setAccent(a)} style={{ padding:"16px", borderRadius:18, cursor:"pointer", background:accent.name===a.name?`${a.main}18`:"var(--w04)", border:`1.5px solid ${accent.name===a.name?a.main+"60":"var(--w08)"}`, display:"flex", alignItems:"center", gap:12, transition:"all 0.2s" }}>
                  <div style={{ width:38, height:38, borderRadius:12, background:`linear-gradient(135deg,${a.main},${a.b})`, boxShadow:accent.name===a.name?`0 0 18px ${a.main}66`:"none", flexShrink:0 }}/>
                  <div>
                    <p style={{ margin:0, fontSize:14, fontWeight:700, color:accent.name===a.name?C.white:C.g1 }}>{a.name}</p>
                    {accent.name===a.name && <p style={{ margin:0, fontSize:11, color:a.main, fontWeight:600 }}>Seleccionado ✓</p>}
                  </div>
                </div>
              ))}
            </div>
            {/* Preview */}
            <div style={{ padding:"14px 18px", background:`${accent.main}10`, border:`1px solid ${accent.main}30`, borderRadius:18 }}>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ width:42, height:42, borderRadius:"50%", background:`linear-gradient(135deg,${accent.main},${accent.b})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{avatar}</div>
                <div>
                  <p style={{ margin:0, fontSize:14, fontWeight:700, color:C.white }}>{nombre}</p>
                  <p style={{ margin:0, fontSize:12, color:accent.main, fontWeight:600 }}>{accent.name} · {moneda} · {pais}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ position:"relative", zIndex:1, padding:"20px 28px 48px" }}>
        <button className="tap" onClick={()=> step<totalSteps-1 ? setStep(s=>s+1) : finish()} disabled={!canContinue} style={{ width:"100%", padding:"17px", borderRadius:20, background:canContinue?`linear-gradient(135deg,${accent.main},${accent.b})`:"var(--w06)", border:"none", color:canContinue?"#fff":C.g3, fontSize:16, fontWeight:700, cursor:canContinue?"pointer":"default", boxShadow:canContinue?`0 8px 32px ${accent.main}55`:"none", transition:"all 0.3s" }}>
          {step<totalSteps-1 ? "Continuar →" : "¡Empezar! 🚀"}
        </button>
      </div>
    </div>
  );
};

// ─── TOUR ANIMADO ─────────────────────────────────────────────────────────────
const TourScreen = ({ profile, onDone }) => {
  const [step, setStep] = useState(0);
  const accent = profile.accentColor || C.accent;

  const TOUR = [
    {
      screen:"home", emoji:"🏠", title:"Tu dashboard",
      sub:"Acá ves tu balance total, movimientos recientes y presupuestos de un vistazo.",
      highlight:{ top:"18%", left:"5%", width:"90%", height:"18%", label:"Balance total", arrow:"down" },
    },
    {
      screen:"fab", emoji:"➕", title:"Agregar movimientos",
      sub:"El botón del centro es tu acceso rápido para registrar ingresos y gastos al instante.",
      highlight:{ bottom:"9%", left:"50%", transform:"translateX(-50%)", width:70, height:70, borderRadius:"50%", label:"Tus transacciones", arrow:"up" },
    },
    {
      screen:"herramientas", emoji:"🛠", title:"Tus herramientas",
      sub:"Presupuestos, análisis, suscripciones, deudas y más — todo organizado acá.",
      highlight:{ bottom:"8%", right:"10%", width:"20%", height:"9%", label:"Herramientas", arrow:"up" },
    },
    {
      screen:"perfil", emoji:"👤", title:"Tu perfil",
      sub:"Tocá tu avatar en el dashboard para acceder a tus datos y configuración.",
      highlight:{ top:"13%", left:"5%", width:"20%", height:"7%", borderRadius:"50%", label:"Tu avatar", arrow:"down" },
    },
  ];

  const t = TOUR[step];
  const isLast = step===TOUR.length-1;

  return (
    <div style={{ position:"fixed", inset:0, zIndex:900, fontFamily:"'Montserrat',sans-serif" }}>
      {/* Overlay oscuro con hole */}
      <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.82)", backdropFilter:"blur(2px)" }}/>

      {/* Card de explicación */}
      <div style={{ position:"absolute", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:390, zIndex:10, animation:"slideUp 0.4s cubic-bezier(0.32,0.72,0,1)" }}>
        <div style={{ background:"var(--panel)", borderRadius:"28px 28px 0 0", border:`1px solid ${accent}30`, borderBottom:"none", padding:"24px 28px 48px", boxShadow:`0 -20px 60px rgba(0,0,0,0.8)` }}>
          {/* Progreso */}
          <div style={{ display:"flex", gap:6, marginBottom:20, justifyContent:"center" }}>
            {TOUR.map((_,i)=>(
              <div key={i} onClick={()=>setStep(i)} style={{ height:4, borderRadius:100, width:i===step?32:8, background:i===step?accent:"var(--w15)", transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)", cursor:"pointer" }}/>
            ))}
          </div>

          {/* Contenido */}
          <div key={step} style={{ animation:"fadeUp 0.4s cubic-bezier(0.34,1.56,0.64,1)" }}>
            <div style={{ width:60, height:60, borderRadius:20, background:`${accent}18`, border:`1px solid ${accent}30`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, marginBottom:14, boxShadow:`0 0 24px ${accent}30` }}>
              {t.emoji}
            </div>
            <h2 style={{ margin:"0 0 8px", fontSize:22, fontWeight:800, color:C.white, letterSpacing:"-0.02em" }}>{t.title}</h2>
            <p style={{ margin:"0 0 24px", fontSize:15, color:C.g2, lineHeight:1.65 }}>{t.sub}</p>
          </div>

          {/* Botones */}
          <div style={{ display:"flex", gap:10 }}>
            <button className="tap" onClick={onDone} style={{ flex:1, padding:"13px", borderRadius:16, background:"var(--w06)", border:`1px solid ${C.border}`, color:C.g2, fontSize:13, fontWeight:600, cursor:"pointer" }}>
              Saltar tour
            </button>
            <button className="tap" onClick={()=>isLast?onDone():setStep(s=>s+1)} style={{ flex:2, padding:"13px", borderRadius:16, background:`linear-gradient(135deg,${accent},${profile.accentB||C.accentB})`, border:"none", color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer", boxShadow:`0 0 20px ${accent}55` }}>
              {isLast?"¡Listo, empezar! 🚀":"Siguiente →"}
            </button>
          </div>
        </div>
      </div>

      {/* Flecha animada apuntando al highlight */}
      <div style={{ position:"absolute", top:"30%", left:"50%", transform:"translateX(-50%)", zIndex:11, animation:"fadeUp 0.5s ease 0.3s both", pointerEvents:"none" }}>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
          <div style={{ width:44, height:44, borderRadius:"50%", background:`${accent}20`, border:`2px solid ${accent}`, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`0 0 24px ${accent}55` }}>
            <span style={{ fontSize:20 }}>{t.emoji}</span>
          </div>
          {/* Flecha */}
          <div style={{ width:2, height:40, background:`linear-gradient(to bottom,${accent},transparent)`, borderRadius:100 }}/>
          <svg width="20" height="12" viewBox="0 0 20 12" fill="none">
            <path d="M0 0L10 12L20 0" fill={accent} opacity={0.8}/>
          </svg>
        </div>
      </div>
    </div>
  );
};

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function FinApp() {
  // ── Fase de la app: selector | registro | tour | app ──
  const [fase,       setFase]       = useState("loading");
  const [perfil,     setPerfil]     = useState(null);
  const [screen,     setScreen]     = useState("home");
  const [prevScreen, setPrevScreen] = useState(null);
  const [showTx,     setShowTx]     = useState(false);
  const [appState,   setAppState]   = useState(INITIAL_STATE);
  const [direction,  setDirection]  = useState("forward");

  // Aplicar tema guardado (claro/oscuro) al montar
  useEffect(()=>{
    try {
      const t = localStorage.getItem("finapp_theme") || "dark";
      document.documentElement.setAttribute("data-theme", t);
    } catch {}
  },[]);

  // Persistir appState en localStorage cuando cambia
  useEffect(()=>{
    if(perfil && fase==="app") {
      try {
        const profiles = lsGetProfiles();
        const updated  = profiles.map(p=>p.id===perfil.id ? {...p, appState} : p);
        lsSaveProfiles(updated);
      } catch{}
    }
  },[appState, perfil, fase]);

  // Cargar al iniciar
  useEffect(()=>{
    const activeId = lsGetActive();
    const profiles = lsGetProfiles();
    if(activeId && profiles.length>0) {
      const p = profiles.find(pr=>pr.id===activeId);
      if(p) {
        setPerfil(p);
        // Restaurar appState guardado o crear vacío
        const saved = p.appState;
        setAppState(saved ? { ...EMPTY_STATE(p), ...saved } : EMPTY_STATE(p));
        setFase("app");
        return;
      }
    }
    // Sin perfil activo
    setFase(profiles.length>0 ? "selector" : "registro");
  },[]);

  const handleSelectProfile = (p) => {
    lsSetActive(p.id);
    setPerfil(p);
    const saved = p.appState;
    setAppState(saved ? { ...EMPTY_STATE(p), ...saved } : EMPTY_STATE(p));
    setFase("app");
  };

  const handleRegistro = (p) => {
    setPerfil(p);
    setAppState(EMPTY_STATE(p));
    setFase("tour");
  };

  const handleTourDone = () => { setFase("app"); };

  const handleLogout = () => {
    lsSetActive(null);
    const profiles = lsGetProfiles();
    setFase(profiles.length>0 ? "selector" : "registro");
    setPerfil(null);
  };

  const NAV_SCREENS = ["home","txs","cuentas","herramientas"];
  const [history, setHistory] = useState(["home"]);

  const navigate = useCallback((to) => {
    const fromIdx = NAV_SCREENS.indexOf(screen);
    const toIdx   = NAV_SCREENS.indexOf(to);
    setDirection(toIdx >= fromIdx ? "forward" : "back");
    setPrevScreen(screen);
    setHistory(h=>[...h, to]);
    setScreen(to);
  }, [screen]);

  const goBack = useCallback(() => {
    if(history.length > 1) {
      const newHistory = history.slice(0,-1);
      const prev = newHistory[newHistory.length-1];
      setHistory(newHistory);
      setDirection("back");
      setScreen(prev);
    } else {
      navigate("home");
    }
  }, [history]);

  const handleSaveTx = (tx) => {
    const catInfo = CAT_MAP[tx.cat] || { icon:"Wallet", color:C.accentL };
    const cuenta  = appState.cuentas.find(c=>c.id===tx.cuenta);
    const moneda  = cuenta?.moneda || tx.moneda || "ARS";

    const newTx = {
      id:       Date.now(),
      name:     tx.etiqueta || tx.cat || "Nueva transacción",
      cat:      tx.cat,
      amount:   tx.tipo==="gasto" ? -tx.monto : tx.monto,
      cur:      moneda,
      time:     "Ahora",
      positive: tx.tipo==="ingreso",
      icon:     catInfo.icon,
      color:    catInfo.color,
    };

    setAppState(s=>{
      const newTxs      = [newTx, ...s.txs];
      const newCuentas  = s.cuentas.map(c=>{ if(c.id!==tx.cuenta) return c; const delta = tx.tipo==="gasto"?-tx.monto:tx.monto; return {...c, saldo:c.saldo+delta}; });
      let newPresupuestos = s.presupuestos;
      if(tx.tipo==="gasto" && moneda==="ARS" && tx.cat) {
        newPresupuestos = s.presupuestos.map(p=> p.cat===tx.cat ? {...p, gastado:p.gastado+tx.monto} : p);
      }
      return {...s, txs:newTxs, cuentas:newCuentas, presupuestos:newPresupuestos};
    });
  };

  const bottomActive = NAV_SCREENS.includes(screen) ? screen : null;

  const renderScreen = () => {
    const props = { state:appState, navigate, goBack, setAppState };
    switch(screen) {
      case "home":          return <Dashboard {...props}/>;
      case "txs":           return <Movimientos {...props}/>;
      case "cuentas":       return <CuentasScreen {...props}/>;
      case "herramientas":  return <HerramientasScreen {...props}/>;
      case "perfil":        return <PerfilScreen {...props} onLogout={handleLogout}/>;
      case "mis-datos":     return <MisDatosScreen state={appState} setAppState={setAppState} navigate={navigate} goBack={goBack}/>;
      case "analisis":      return <AnalisisScreen state={appState} navigate={navigate} goBack={goBack}/>;
      case "presupuestos":  return <PresupuestosScreen state={appState} setAppState={setAppState} navigate={navigate} goBack={goBack}/>;
      case "deudas":        return <GestorDeudas {...props}/>;
      case "suscripciones": return <SuscripcionesScreen state={appState} setAppState={setAppState} navigate={navigate} goBack={goBack}/>;
      case "categorias":    return <CategoriasScreen state={appState} setAppState={setAppState} navigate={navigate} goBack={goBack}/>;
      case "cambio":        return <CambioDivisasScreen state={appState} navigate={navigate} goBack={goBack}/>;
      case "transferencia": return <TransferenciaScreen state={appState} setAppState={setAppState} navigate={navigate} goBack={goBack}/>;
      default:              return <Dashboard {...props}/>;
    }
  };

  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((msg, type="success") => {
    const id = Date.now();
    setToasts(t=>[...t, {id, msg, type}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)), 3500);
  },[]);

  const handleSaveTxWithToast = (tx) => {
    handleSaveTx(tx);
    showToast(`${tx.tipo==="ingreso"?"Ingreso":"Gasto"} guardado — ${tx.etiqueta||"Transacción"}`, "success");
    if(tx.tipo==="gasto" && (appState.cuentas.find(c=>c.id===tx.cuenta)?.moneda||"ARS")==="ARS" && tx.cat) {
      const presup = appState.presupuestos.find(p=>p.cat===tx.cat);
      if(presup) {
        const nuevoGastado = presup.gastado + tx.monto;
        const pct = (nuevoGastado/presup.limite)*100;
        const catLabel = CATS_PRESUP.find(c=>c.key===tx.cat)?.label||tx.cat;
        setTimeout(()=>{
          if(nuevoGastado>presup.limite)   showToast(`🚨 Excediste el presupuesto de ${catLabel}`, "error");
          else if(pct>=90)                  showToast(`⚠️ Casi al límite en ${catLabel} (${Math.round(pct)}%)`, "warning");
          else if(pct>=75)                  showToast(`⚡ Atención: ${catLabel} al ${Math.round(pct)}% del límite`, "warning");
        }, 1200);
      }
    }
  };

  // ── Loading ──
  if(fase==="loading") return (
    <div style={{ background:"#000", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ width:60, height:60, borderRadius:20, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, animation:"glowPulse 1.5s ease infinite" }}>💜</div>
    </div>
  );

  if(fase==="selector") return <ProfileSelector onSelect={handleSelectProfile} onNew={()=>setFase("registro")}/>;
  if(fase==="registro") return <RegistroScreen onComplete={handleRegistro}/>;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap');
        :root{
          --bg:#050505;
          --ink:#FFFFFF; --ink-2:#CCCCCC; --ink-3:#888888; --ink-4:#444444;
          --border:rgba(255, 255, 255, 0.08); --border-strong:rgba(255, 255, 255, 0.14);
          --w03:rgba(255, 255, 255, 0.03); --w04:rgba(255, 255, 255, 0.04); --w05:rgba(255, 255, 255, 0.05);
          --w06:rgba(255, 255, 255, 0.06); --w07:rgba(255, 255, 255, 0.07); --w08:rgba(255, 255, 255, 0.08);
          --w09:rgba(255, 255, 255, 0.09); --w10:rgba(255, 255, 255, 0.10); --w12:rgba(255, 255, 255, 0.12);
          --w14:rgba(255, 255, 255, 0.14); --w15:rgba(255, 255, 255, 0.15); --w22:rgba(255, 255, 255, 0.22);
          --w25:rgba(255, 255, 255, 0.25); --w30:rgba(255, 255, 255, 0.30); --w32:rgba(255, 255, 255, 0.32);
          --w35:rgba(255, 255, 255, 0.35); --w40:rgba(255, 255, 255, 0.40); --w65:rgba(255, 255, 255, 0.65);
          --app-bg:linear-gradient(180deg,#0D0020 0%,#060010 25%,#000000 50%);
          --nav-bg:rgba(5, 5, 5, 0.92);
          --panel:#111111;
          --shadow-strong:0 40px 120px -20px rgba(0,0,0,0.85), 0 0 90px -10px rgba(139,0,255,0.20);
        }
        [data-theme="light"]{
          --bg:#F1EEF8;
          --ink:#17131F; --ink-2:#3A3346; --ink-3:#5E5670; --ink-4:#A39CB2;
          --border:rgba(23,19,31,0.12); --border-strong:rgba(23,19,31,0.20);
          --w03:rgba(255,255,255,0.55); --w04:rgba(255,255,255,0.7); --w05:rgba(255,255,255,0.8);
          --w06:rgba(255,255,255,0.85); --w07:rgba(23,19,31,0.09); --w08:rgba(23,19,31,0.11);
          --w09:rgba(23,19,31,0.10); --w10:rgba(23,19,31,0.12); --w12:rgba(23,19,31,0.10);
          --w14:rgba(23,19,31,0.13); --w15:rgba(23,19,31,0.14); --w22:rgba(23,19,31,0.32);
          --w25:rgba(23,19,31,0.34); --w30:rgba(23,19,31,0.42); --w32:rgba(23,19,31,0.46);
          --w35:rgba(23,19,31,0.50); --w40:rgba(23,19,31,0.56); --w65:rgba(23,19,31,0.76);
          --app-bg:linear-gradient(180deg,#ECE6F6 0%,#F5F3FA 40%,#FBFAFD 100%);
          --nav-bg:rgba(250,249,253,0.92);
          --panel:#FFFFFF;
          --shadow-strong:0 30px 90px -24px rgba(80,40,140,0.28), 0 0 70px -14px rgba(139,0,255,0.12);
        }
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:var(--bg);overscroll-behavior:none;transition:background 0.3s ease;}
        ::-webkit-scrollbar{display:none;}
        @keyframes navDot    { from{transform:scaleX(0)} to{transform:scaleX(1)} }
        @keyframes fadeUp    { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn    { from{opacity:0} to{opacity:1} }
        @keyframes slideUp   { from{opacity:0;transform:translateY(100%)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn   { from{opacity:0;transform:translateY(20px) scale(0.95)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes skeletonShimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 20px rgba(139,0,255,0.3)} 50%{box-shadow:0 0 50px rgba(139,0,255,0.7)} }
        @keyframes fabOpen   { from{transform:rotate(0deg) scale(1)} to{transform:rotate(45deg) scale(1.1)} }
        @keyframes fabClose  { from{transform:rotate(45deg) scale(1.1)} to{transform:rotate(0deg) scale(1)} }
        @keyframes countUp   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pullSpin  { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes springIn  { 0%{transform:scaleY(0);opacity:0} 70%{transform:scaleY(1.04)} 100%{transform:scaleY(1);opacity:1} }
        .tap{-webkit-tap-highlight-color:transparent;user-select:none;}
        .tap:active{transform:scale(0.95)!important;opacity:0.8!important;transition:transform 0.1s,opacity 0.1s!important;}
        .skeleton{background:linear-gradient(90deg,var(--w04) 25%,var(--w10) 50%,var(--w04) 75%);background-size:400px 100%;animation:skeletonShimmer 1.4s ease infinite;border-radius:8px;}
        .glow-pulse{animation:glowPulse 3s ease-in-out infinite;}
        .num-change{animation:countUp 0.35s cubic-bezier(0.34,1.56,0.64,1);}
        /* ── Desktop: presentar la columna como app enmarcada ── */
        @media (min-width:768px){
          .app-shell{
            border-left:1px solid var(--border);
            border-right:1px solid var(--border);
            box-shadow:var(--shadow-strong);
          }
          .app-nav{
            border-left:1px solid var(--border);
            border-right:1px solid var(--border);
          }
          .app-wordmark{ display:flex !important; }
        }
      `}</style>

      <div style={{ position:"fixed", inset:0, zIndex:0, background:[
        "radial-gradient(620px 620px at 16% 28%, rgba(139,0,255,0.12), transparent 60%)",
        "radial-gradient(620px 620px at 84% 72%, rgba(139,0,255,0.09), transparent 60%)",
        "var(--app-bg)",
      ].join(",") }}/>

      {/* Marca ambiental en costados (solo desktop) */}
      {[{side:"left"},{side:"right"}].map(({side})=>(
        <div key={side} className="app-wordmark" style={{ display:"none", position:"fixed", [side]:0, top:0, bottom:0, width:"calc(50% - 195px)", alignItems:"center", justifyContent:"center", zIndex:0, pointerEvents:"none" }}>
          <div style={{ textAlign:"center", opacity:0.4 }}>
            <div style={{ width:64, height:64, borderRadius:22, background:`linear-gradient(135deg,${C.accent},${C.accentB})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:30, margin:"0 auto 16px", boxShadow:`0 0 50px ${C.accentG}` }}>💜</div>
            <p style={{ margin:0, fontSize:22, fontWeight:800, color:C.white, letterSpacing:"-0.02em" }}>FinApp</p>
            <p style={{ margin:"6px 0 0", fontSize:12, color:C.g2, fontWeight:500 }}>Tus finanzas, claras</p>
          </div>
        </div>
      ))}

      <div className="app-shell" style={{ position:"relative", maxWidth:390, margin:"0 auto", minHeight:"100vh", overflowX:"hidden" }}>
        <PageTransition key={screen} direction={direction}>
          {renderScreen()}
        </PageTransition>
      </div>

      {/* Tour superpuesto */}
      {fase==="tour" && <TourScreen profile={perfil} onDone={handleTourDone}/>}

      {/* Bottom Nav */}
      {bottomActive && fase==="app" && (
        <BottomNavAnimated active={bottomActive} navigate={navigate} fabOpen={showTx} onFab={()=>setShowTx(s=>!s)}/>
      )}

      {/* Agregar transacción */}
      {showTx && (
        <AgregarTx state={appState} onClose={()=>setShowTx(false)} onSave={handleSaveTxWithToast}/>
      )}

      {/* Toasts */}
      <div style={{ position:"fixed", top:60, left:"50%", transform:"translateX(-50%)", width:"calc(100% - 48px)", maxWidth:342, zIndex:1000, display:"flex", flexDirection:"column", gap:8, pointerEvents:"none" }}>
        {toasts.map(toast=>(
          <div key={toast.id} style={{
            background:toast.type==="success"?"rgba(0,230,118,0.12)":toast.type==="error"?"rgba(255,61,87,0.12)":toast.type==="warning"?"rgba(255,184,0,0.12)":"rgba(139,0,255,0.12)",
            border:`1px solid ${toast.type==="success"?"rgba(0,230,118,0.3)":toast.type==="error"?"rgba(255,61,87,0.3)":toast.type==="warning"?"rgba(255,184,0,0.3)":"rgba(139,0,255,0.3)"}`,
            backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)",
            borderRadius:16, padding:"12px 16px",
            display:"flex", alignItems:"center", gap:10,
            animation:"toastIn 0.35s cubic-bezier(0.34,1.56,0.64,1)",
            boxShadow:toast.type==="warning"?"0 4px 20px rgba(255,184,0,0.15)":"0 4px 20px rgba(139,0,255,0.15)",
          }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:toast.type==="success"?C.green:toast.type==="error"?C.red:toast.type==="warning"?C.yellow:C.accentL, flexShrink:0, boxShadow:`0 0 8px ${toast.type==="success"?C.green:toast.type==="error"?C.red:toast.type==="warning"?C.yellow:C.accentL}` }}/>
            <span style={{ fontSize:13, color:C.white, fontFamily:"'Montserrat',sans-serif", fontWeight:600 }}>{toast.msg}</span>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── ONBOARDING (mantenido por compatibilidad) ────────────────────────────────
const OnboardingScreen = ({ onDone }) => { return null; };
