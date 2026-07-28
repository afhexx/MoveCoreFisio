import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import DailyTip from '../components/DailyTip';
import AnatomyAtlas from '../components/atlas/AnatomyAtlas';

const LandingPage: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);

  // ─── Scroll reveal con IntersectionObserver ──────────────────────
  useEffect(() => {
    const revealEls = document.querySelectorAll('.reveal-up');

    // Activar elementos above-the-fold inmediatamente
    setTimeout(() => {
      revealEls.forEach((el, i) => {
        if (i < 4) el.classList.add('active');
      });
    }, 80);

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('active');
        });
      },
      { threshold: 0.1 }
    );

    revealEls.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="overflow-x-hidden bg-[#f4fbf8] text-slate-800 selection:bg-teal-200 selection:text-slate-900">

      {/* ═══════════════════════════════════════════════════════════
          HERO — Video fondo + figura humana anatómica
          ═══════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-[110vh] sm:min-h-[130vh] w-full flex flex-col items-center justify-start overflow-hidden"
      >
        {/* Video de fondo (figura humana / escáner anatómico) */}
        <div className="absolute top-[12vh] sm:top-[18vh] left-0 w-full h-[90vh] sm:h-[115vh] z-0 pointer-events-none">
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="w-full h-full object-cover opacity-75"
            src="/hero-bg.mp4"
          />
          {/* Máscara superior: funde el vídeo con el fondo */}
          <div className="absolute top-0 left-0 w-full h-36 sm:h-48 bg-gradient-to-b from-[#f4fbf8] to-transparent" />
          {/* Máscara inferior */}
          <div className="absolute bottom-0 left-0 w-full h-48 sm:h-72 bg-gradient-to-t from-[#f4fbf8] to-transparent" />
          {/* Overlay lateral izquierdo para legibilidad */}
          <div className="absolute inset-0 hero-gradient" />
        </div>

        {/* Anchores de borde arquitectónicos */}
        <div className="absolute bottom-8 left-6 md:left-12 text-slate-400/60 text-[10px] font-medium tracking-widest uppercase reveal-up delay-700 z-10">
          © 2025 MoveCoreFisio
        </div>
        <div className="absolute bottom-8 right-6 md:right-12 text-slate-400/60 text-[10px] font-medium tracking-widest uppercase reveal-up delay-700 z-10">
          plataforma de salud digital
        </div>



        {/* Contenido principal del Hero */}
        <div className="relative z-10 w-full max-w-[1440px] px-6 md:px-16 lg:px-24 mx-auto flex flex-col items-center text-center pt-24 md:pt-32 gap-6">

          {/* Pill badge */}
          <div className="reveal-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-teal-500/25 bg-teal-50/80 backdrop-blur-sm text-teal-600 text-[11px] font-semibold tracking-widest uppercase">
            <span
              className="material-symbols-outlined text-[14px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              vital_signs
            </span>
            Plataforma de Rehabilitación Física · Beta
          </div>

          {/* Headline */}
          <h1 className="reveal-up delay-100 font-display font-bold text-[42px] md:text-[72px] lg:text-[84px] leading-[1.08] text-slate-800 max-w-5xl tracking-tight">
            Tu recuperación,{' '}
            <br className="hidden md:block" />
            guiada por{' '}
            <span className="inline-flex items-center align-middle mx-2 bg-teal-50 border border-teal-200/60 rounded-full px-3 py-1 backdrop-blur-sm shadow-inner">
              {/* Eye pill element */}
              <span className="w-5 h-5 md:w-9 md:h-9 rounded-full border-2 border-teal-600 inline-flex items-center justify-center">
                <span className="w-2 h-2 rounded-full bg-teal-500 inline-block" />
              </span>
              <span className="text-teal-600 italic font-bold ml-2 text-[0.85em] md:text-[1em]">expertos.</span>
            </span>
          </h1>

          {/* Sub-descripción */}
          <p className="reveal-up delay-200 text-slate-500 text-base md:text-lg max-w-xl leading-relaxed font-normal">
            MoveCoreFisio conecta fisioterapeutas y pacientes en tiempo real.<br />
            Monitorea tu progreso y rehabilítate con ciencia.
          </p>

          {/* DailyTip interactivo */}
          <div className="reveal-up delay-300 w-full max-w-lg">
            <DailyTip />
          </div>

          {/* CTA buttons */}
          <div className="reveal-up delay-400 flex flex-col sm:flex-row items-center gap-3 pt-2">
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold tracking-wide transition-all shadow-lg hover:shadow-slate-900/25 hover:scale-[1.02] active:scale-95"
            >
              Iniciar mi recuperación
              <span
                className="material-symbols-outlined text-[18px]"
                style={{ fontVariationSettings: "'wght' 500" }}
              >
                arrow_forward
              </span>
            </Link>
            <Link
              to="/revista"
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl border border-slate-200 bg-white/80 hover:bg-white text-slate-600 text-sm font-semibold tracking-wide transition-all hover:shadow-md"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                menu_book
              </span>
              Revista científica
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          FEATURES — 3 cards glassmórficas
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-20 px-6 md:px-12 max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Card 1 — Atlas Corporal */}
          <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden group hover:-translate-y-2 transition-all duration-500 stagger-item hover:shadow-[0_20px_40px_rgba(0,107,95,0.10)]">
            <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <span
                className="material-symbols-outlined text-teal-600 text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                body_system
              </span>
            </div>
            <h3 className="font-display font-semibold text-xl text-slate-800">Atlas Corporal 3D</h3>
            <p className="text-slate-500 text-sm leading-relaxed flex-grow">
              Identifica con precisión el origen de tu dolor mediante nuestra herramienta interactiva de anatomía humana, desarrollada por especialistas.
            </p>
            <Link
              to="#atlas"
              onClick={e => {
                e.preventDefault();
                document.getElementById('atlas')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-1 text-teal-600 text-xs font-semibold hover:gap-2 transition-all group/link"
            >
              Explorar el atlas
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </Link>
            <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-teal-100/40 rounded-full blur-2xl group-hover:bg-teal-200/50 transition-colors" />
          </div>

          {/* Card 2 — Rutinas */}
          <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden group hover:-translate-y-2 transition-all duration-500 delay-75 stagger-item hover:shadow-[0_20px_40px_rgba(0,107,95,0.10)]">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <span
                className="material-symbols-outlined text-emerald-600 text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                accessibility_new
              </span>
            </div>
            <h3 className="font-display font-semibold text-xl text-slate-800">Rutinas Personalizadas</h3>
            <p className="text-slate-500 text-sm leading-relaxed flex-grow">
              Ejercicios adaptados a tu patología específica, nivel de dolor y progreso diario, garantizando una recuperación segura y efectiva.
            </p>
            <Link
              to="/login"
              className="flex items-center gap-1 text-emerald-600 text-xs font-semibold hover:gap-2 transition-all"
            >
              Ver mi rutina
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </Link>
            <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-emerald-100/40 rounded-full blur-2xl group-hover:bg-emerald-200/50 transition-colors" />
          </div>

          {/* Card 3 — Seguimiento */}
          <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 relative overflow-hidden group hover:-translate-y-2 transition-all duration-500 delay-150 stagger-item hover:shadow-[0_20px_40px_rgba(0,107,95,0.10)]">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <span
                className="material-symbols-outlined text-blue-600 text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                monitoring
              </span>
            </div>
            <h3 className="font-display font-semibold text-xl text-slate-800">Seguimiento de Recuperación</h3>
            <p className="text-slate-500 text-sm leading-relaxed flex-grow">
              Visualiza tu evolución semanal con métricas claras de movilidad, reducción de dolor y adherencia al tratamiento prescrito.
            </p>
            <Link
              to="/login"
              className="flex items-center gap-1 text-blue-600 text-xs font-semibold hover:gap-2 transition-all"
            >
              Ver mi progreso
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </Link>
            <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-blue-100/40 rounded-full blur-2xl group-hover:bg-blue-200/50 transition-colors" />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          ATLAS ANATÓMICO INTERACTIVO
          ═══════════════════════════════════════════════════════════ */}
      <section id="atlas" className="py-8 md:py-12 px-6 md:px-12 max-w-[1440px] mx-auto border-t border-slate-200/50">
        <div className="text-center mb-5 space-y-2 reveal-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-teal-500/20 bg-teal-50 text-teal-600 text-[10px] font-semibold tracking-widest uppercase">
            <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              biotech
            </span>
            Atlas Anatómico Interactivo
          </div>
          <h2 className="font-display font-bold text-2xl md:text-3xl tracking-tight text-slate-800">
            Explora el cuerpo humano capa por capa
          </h2>
          <p className="text-slate-500 text-xs md:text-sm max-w-xl mx-auto leading-relaxed">
            Haz clic en una zona del cuerpo para descubrir músculos, vasos, nervios y huesos.
          </p>
        </div>
        <AnatomyAtlas />
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CTA FINAL — Banner gradiente
          ═══════════════════════════════════════════════════════════ */}
      <section className="py-16 px-6 md:px-12 max-w-[1440px] mx-auto mb-12">
        <div className="rounded-3xl overflow-hidden relative shadow-2xl reveal-up">
          {/* Gradiente de fondo */}
          <div className="absolute inset-0 bg-gradient-to-br from-teal-600 to-emerald-500 opacity-95" />
          {/* Orbes decorativos */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/15 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-black/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

          <div className="relative z-10 p-12 md:p-20 text-center flex flex-col items-center justify-center gap-6">
            <h2 className="font-display font-bold text-[36px] md:text-[52px] text-white leading-tight max-w-2xl">
              Comienza tu viaje hacia una vida sin dolor hoy mismo.
            </h2>
            <p className="text-white/80 text-base max-w-md">
              Únete a pacientes que ya aceleran su recuperación con tecnología kinesiológica de precisión.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mt-2">
              <Link
                to="/login"
                className="flex items-center gap-2 px-10 py-4 rounded-xl bg-white text-teal-700 text-sm font-bold hover:shadow-xl hover:scale-[1.03] active:scale-95 transition-all duration-300"
              >
                Agendar Evaluación
                <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  calendar_month
                </span>
              </Link>
              <Link
                to="/ejercicios"
                className="flex items-center gap-2 px-10 py-4 rounded-xl border-2 border-white/40 text-white text-sm font-bold hover:bg-white/10 transition-all duration-300"
              >
                Explorar ejercicios
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          BANNER para profesionales (mantenido del original)
          ═══════════════════════════════════════════════════════════ */}
      <section className="border-t border-slate-200/60 py-10 px-6">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 reveal-up">
          <div className="text-left space-y-1">
            <h4 className="text-base font-bold text-teal-600">¿Eres fisioterapeuta o docente?</h4>
            <p className="text-slate-500 text-sm">Regístrate para gestionar pacientes, subir videos de rehabilitación y redactar artículos.</p>
          </div>
          <Link
            to="/login?role=fisioterapeuta"
            className="shrink-0 px-8 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-700 text-white text-sm font-semibold transition-all shadow-md"
          >
            Registrarme como profesional
          </Link>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
