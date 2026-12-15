"use client";

import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, ChevronRight, CircleHelp, Clock3, Compass, Flame, GraduationCap, LayoutDashboard, Layers3, Moon, MoveRight, Sparkles, Sun, Target, Trophy, UserRound, Zap } from "lucide-react";
import { certifications, lesson } from "../lib/content";
import { supabase } from "../lib/supabase";
import Practice, { Tutor } from "./practice";

type View = "inicio" | "catalogo" | "lecciones" | "practica" | "perfil";
const nav = [
  { id: "inicio", label: "Inicio", icon: LayoutDashboard },
  { id: "catalogo", label: "Certificaciones", mobile: "Rutas", icon: GraduationCap },
  { id: "lecciones", label: "Lecciones", mobile: "Aprender", icon: BookOpen },
  { id: "practica", label: "Práctica", mobile: "Practicar", icon: CircleHelp },
  { id: "perfil", label: "Mi perfil", mobile: "Perfil", icon: UserRound },
] as const;

export default function Home() {
  const [view, setView] = useState<View>("inicio");
  const [dark, setDark] = useState(true);
  const [selected, setSelected] = useState("AZ-900");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user?.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const cert = certifications.find((item) => item.code === selected) ?? certifications[0];
  async function auth(signup: boolean) {
    if (!supabase) { setMessage("Configura Supabase para activar el acceso."); return; }
    const result = signup ? await supabase.auth.signUp({ email, password }) : await supabase.auth.signInWithPassword({ email, password });
    setMessage(result.error?.message ?? (signup ? "Revisa tu correo para confirmar la cuenta." : "Sesión iniciada."));
  }

  return <div className={dark ? "app" : "app light"}>
    <a className="skip-link" href="#main-content">Saltar al contenido</a>
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Layers3 size={21} strokeWidth={2.3} /></span><span>certify<span className="brand-accent">hub</span><small>APRENDE. CRECE. CERTIFÍCATE.</small></span></div>
      <div className="nav-label">TU ESPACIO <span>01 / 05</span></div>
      <nav aria-label="Navegación principal" className="desktop-nav">{nav.map(({ id, label, icon: Icon }) => <button key={id} aria-current={view === id ? "page" : undefined} className={view === id ? "nav active" : "nav"} onClick={() => setView(id)}><Icon size={19} /><span>{label}</span>{view === id && <span className="active-mark" />}</button>)}</nav>
      <div className="side-bottom"><div className="side-card"><span className="side-card-icon"><Sparkles size={17} /></span><strong>Un paso cada día.</strong><p>Los grandes objetivos se construyen con pequeños avances.</p><span className="side-card-decoration" aria-hidden="true">✳</span></div><button className="theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}<span>Modo {dark ? "claro" : "oscuro"}</span><span className="theme-switch" aria-hidden="true" /></button></div>
    </aside>
    <main id="main-content" tabIndex={-1}>
      <header className="topbar"><div className="breadcrumb"><span>MI ESPACIO</span><ChevronRight size={14} /><strong>{nav.find((item) => item.id === view)?.label}</strong></div><div className="topbar-actions"><span className="demo"><span className="status-dot" />{user ? "CUENTA CONECTADA" : "VISTA DE DEMOSTRACIÓN"}</span><button className="mobile-theme" aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"} onClick={() => setDark(!dark)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button><button className="profile-button" aria-label="Abrir perfil" onClick={() => setView("perfil")}><UserRound size={18} /></button></div></header>
      <div className="content">
        {view === "inicio" && <>
          <div className="heading dashboard-heading"><div><span className="eyebrow purple"><span className="tiny-star">✦</span> TU ESPACIO DE APRENDIZAJE</span><h1>Hola{user ? `, ${user.split("@")[0]}` : " de nuevo"}<span className="greeting-dot">.</span></h1><p>Tu próxima certificación empieza con lo que aprendes hoy.</p></div><div className="heading-note"><span className="heading-note-icon"><Sparkles size={16} /></span><span>UN DÍA MÁS CERCA<br /><strong>de tu próximo logro</strong></span></div></div>
          <section className="hero" aria-labelledby="hero-title"><div className="hero-grid" aria-hidden="true" /><div className="hero-copy"><span className="hero-kicker"><span /> TU RUTA DE APRENDIZAJE</span><h2 id="hero-title">Tu futuro en la nube<br /><em>empieza aquí.</em></h2><p>Aprende los conceptos, conecta las ideas y avanza con confianza hacia tu certificación.</p><div className="hero-actions"><button className="primary hero-primary" onClick={() => setView("practica")}>Practicar AZ-900 <ArrowRight size={18} /></button><span>LECCIÓN INICIAL · AZ-900</span></div></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-outer" /><div className="orbit orbit-inner" /><div className="hero-star star-a">✦</div><div className="hero-star star-b">✳</div><div className="hero-star star-c">✦</div><div className="orb"><div className="orb-inner"><Layers3 size={53} strokeWidth={1.5} /></div></div><div className="floating-label"><span className="floating-label-icon"><GraduationCap size={19} /></span><span>MICROSOFT<br /><strong>{cert.code}</strong></span></div></div><div className="hero-bottom"><div className="hero-target"><span className="target-icon"><Target size={18} /></span><div><span>OBJETIVO ACTUAL</span><strong>{cert.code} <i>·</i> {cert.name}</strong></div></div><button onClick={() => setView("catalogo")}>Cambiar ruta <ArrowRight size={15} /></button></div></section>
          <div className="overview-heading"><div><span className="eyebrow">TU ACTIVIDAD</span><h2>Tu aprendizaje, de un vistazo</h2></div><span>Los datos aparecerán cuando estén disponibles</span></div>
          <div className="metrics">{[{ label: "PROGRESO", note: "Sin datos todavía", icon: Target, tone: "violet" }, { label: "RACHA DE ESTUDIO", note: "Sin datos todavía", icon: Flame, tone: "peach" }, { label: "EXPERIENCIA", note: "Sin datos todavía", icon: Zap, tone: "blue" }, { label: "TIEMPO DE ESTUDIO", note: "Sin datos todavía", icon: Clock3, tone: "mint" }].map(({ label, note, icon: Icon, tone }) => <article className="metric" key={label}><span className={`metric-icon ${tone}`}><Icon size={19} /></span><div><small>{label}</small><strong>—</strong><p>{note}</p></div><ArrowUpRight className="metric-arrow" size={15} aria-hidden="true" /></article>)}</div>
          <div className="section-title"><div><span className="eyebrow purple">SIGUE AVANZANDO</span><h2>Un buen lugar para empezar<span className="greeting-dot">.</span></h2><p>El aprendizaje se construye paso a paso.</p></div><span className="section-index">TU SIGUIENTE PASO <ArrowDownRight size={17} /></span></div>
          <div className="bottom-grid"><article className="panel recommendation"><div className="recommend-art"><BookOpen size={27} /><span>01</span></div><div className="recommend-copy"><span className="tag">LECCIÓN RECOMENDADA · AZ-900</span><h3>Empieza por los fundamentos</h3><p>Descubre qué es la nube y relaciona sus conceptos con situaciones reales.</p><button className="text-button" onClick={() => setView("lecciones")}>Explorar la lección <ArrowRight size={16} /></button></div><span className="recommend-decoration" aria-hidden="true">✳</span></article><article className="panel quick-panel"><span className="eyebrow">ACCESO RÁPIDO</span><button className="quick" onClick={() => setView("practica")}><span className="quick-icon"><CircleHelp size={18} /></span><span><strong>Practicar conceptos</strong><small>Comprueba lo aprendido</small></span><ChevronRight size={17} /></button><button className="quick" onClick={() => setView("catalogo")}><span className="quick-icon blue"><Compass size={18} /></span><span><strong>Explorar certificaciones</strong><small>Encuentra tu camino</small></span><ChevronRight size={17} /></button></article></div>
        </>}
        {view === "catalogo" && <><PageTitle kicker="ENCUENTRA TU CAMINO" title="Certificaciones" text="Elige tu objetivo y consulta los recursos oficiales de Microsoft." /><div className="cards">{certifications.map((item, index) => <article className="panel cert-card" key={item.code}><div className="cert-top"><span className="cert-icon"><GraduationCap size={24} /></span><span className="level-tag">{item.level}</span></div><span className="eyebrow purple">MICROSOFT CERTIFIED <span className="card-number">0{index + 1}</span></span><h2>{item.code}</h2><h3>{item.name}</h3><p>{item.description}</p><div className="cert-meta"><Clock3 size={15} /> {item.hours} horas estimadas</div><div className="actions"><button className="primary" onClick={() => { setSelected(item.code); setView("inicio"); }}>{selected === item.code ? "Seleccionada" : "Elegir ruta"} <ArrowRight size={16} /></button><a href={item.url} target="_blank" rel="noreferrer">Guía oficial <ArrowUpRight size={15} /></a></div></article>)}</div><p className="notice">Las duraciones son orientativas. Consulta Microsoft Learn para el temario vigente. La selección solo dura esta sesión.</p></>}
        {view === "lecciones" && <><PageTitle kicker="APRENDE CON INTENCIÓN · AZ-900" title={lesson.title} text={lesson.domain} /><article className="panel lesson"><div className="lesson-heading"><span className="lesson-icon"><BookOpen size={23} /></span><div><span className="tag">LECCIÓN INTRODUCTORIA</span><h2>Primero, la idea esencial</h2></div></div><p className="lesson-intro">{lesson.text}</p><div className="example"><span className="example-icon"><Sparkles size={18} /></span><div><strong>En el mundo real</strong><p>{lesson.example}</p></div></div><h3>Conceptos fundamentales</h3><div className="concept-grid"><div><span>01</span><strong>Escalabilidad</strong><p>Ajustar la capacidad para responder a cambios en la demanda.</p></div><div><span>02</span><strong>Alta disponibilidad</strong><p>Diseñar servicios para que sigan accesibles ante fallos.</p></div></div><a className="source-link" href={lesson.url} target="_blank" rel="noreferrer">Profundiza en Microsoft Learn <ArrowUpRight size={15} /></a><div className="actions"><button className="primary" onClick={() => setView("practica")}><CheckCircle2 size={18} /> Comprueba lo aprendido <ArrowRight size={16} /></button></div></article></>}
        {view === "practica" && <><PageTitle kicker="AZ-900 · AZURE FUNDAMENTALS" title="Entrenamiento" text="Practica con preguntas originales y aprende con cada corrección." /><Practice /></>}
        {view === "perfil" && <><PageTitle kicker="TU ESPACIO PERSONAL" title="Mi perfil" text="Gestiona el acceso a tu espacio de aprendizaje." /><article className="panel lesson profile-panel"><div className="lesson-heading"><span className="lesson-icon"><UserRound size={23} /></span><div><span className="eyebrow purple">TU CUENTA</span><h2>{user ?? "Bienvenido a CertifyHub"}</h2></div></div><p>{user ? "Sesión iniciada" : "Inicia sesión para conectar tu cuenta."}</p>{user ? <button className="primary" onClick={async () => { await supabase?.auth.signOut(); setMessage("Sesión cerrada."); }}>Cerrar sesión</button> : <form onSubmit={(event) => { event.preventDefault(); void auth(false); }}><label>Correo electrónico<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@email.com" /></label><label>Contraseña<input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mínimo 6 caracteres" /></label><div className="actions"><button className="primary" type="submit">Iniciar sesión</button><button type="button" className="text-button" onClick={() => void auth(true)}>Crear cuenta <ArrowRight size={16} /></button></div></form>}{message && <p role="status" className="notice">{message}</p>}<div className="example"><span className="example-icon"><Target size={18} /></span><div><strong>Objetivo actual en esta sesión</strong><p>{cert.code} · {cert.name}</p></div></div></article></>}
        {view !== "practica" && <details className="az-home-tutor"><summary>Preguntar al profesor AZ-900</summary><Tutor /></details>}
        <footer><span>Diseñado para quienes nunca dejan de aprender <span className="purple">✦</span></span><span>CertifyHub no está afiliado a Microsoft.</span></footer>
      </div>
    </main>
    <nav className="mobile-nav" aria-label="Navegación móvil">{nav.map((item) => { const Icon = item.icon; return <button key={item.id} aria-current={view === item.id ? "page" : undefined} className={view === item.id ? "selected" : ""} onClick={() => setView(item.id)}><span className="mobile-nav-icon"><Icon size={19} /></span><span>{"mobile" in item ? item.mobile : item.label}</span></button>; })}</nav>
  </div>;
}

function PageTitle({ kicker, title, text }: { kicker: string; title: string; text: string }) {
  return <div className="heading page-heading"><span className="eyebrow purple"><span className="tiny-star">✦</span> {kicker}</span><h1>{title}<span className="greeting-dot">.</span></h1><p>{text}</p><div className="page-heading-art" aria-hidden="true"><Trophy size={34} /><MoveRight size={22} /></div></div>;
}
