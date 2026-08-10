import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import NotificationCenter from '../components/NotificationCenter';

const PublicLayout: React.FC = () => {
  const { user, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isInsidePanel = location.pathname.includes('/paciente') || location.pathname.includes('/fisioterapeuta') || location.pathname.includes('/dashboard');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const navLinks = [
    { to: '/', label: 'Inicio' },
    { to: '/ejercicios', label: 'Ejercicios' },
    { to: '/revista', label: 'Revista de Salud' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#f4fbf8] text-slate-800">

      {/* ── Navbar ───────────────────────────────────────── */}
      <header
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200/60'
            : 'bg-white/60 backdrop-blur-sm border-b border-white/20'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-4 md:py-5 grid grid-cols-3 items-center">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center shadow-md shadow-teal-500/30 group-hover:scale-105 transition-transform">
              <span
                className="material-symbols-outlined text-white text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1, 'wght' 600" }}
              >
                accessibility_new
              </span>
            </div>
            <span className="font-display text-lg font-bold tracking-tight">
              MoveCore<span className="text-teal-500">Fisio</span>
            </span>
          </Link>

          {/* Desktop Nav Links — centered */}
          <nav className="hidden md:flex items-center justify-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm tracking-wide transition-colors duration-200 font-medium ${
                  location.pathname === link.to
                    ? 'text-teal-600 border-b-2 border-teal-500 pb-0.5'
                    : 'text-slate-600 hover:text-teal-600'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center justify-end gap-3">
            {user ? (
              <>
                <span className="text-xs text-slate-500">
                  Hola, <span className="font-semibold text-teal-600">{userProfile?.nombre}</span>
                </span>
                <Link
                  to={userProfile?.rol === 'paciente' ? '/paciente/dashboard' : '/fisioterapeuta/dashboard'}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white text-xs font-semibold tracking-wide transition-all shadow-md shadow-teal-500/20"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Mi Panel
                </Link>
                <button
                  onClick={() => logout().then(() => navigate('/'))}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all text-slate-400"
                  title="Cerrar Sesión"
                >
                  <LogOut className="h-4 w-4" />
                </button>

                {/* Campana al final a la derecha del todo - Únicamente al ingresar al panel */}
                {isInsidePanel && userProfile?.rol === 'paciente' && (
                  <div className="ml-1 shrink-0">
                    <NotificationCenter />
                  </div>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold tracking-wide transition-all shadow-md"
                >
                  Iniciar sesión →
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-xl border border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-50 transition-all"
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Menú"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-out ${
            mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="glass-card border-t border-white/30 px-6 py-5 flex flex-col gap-4">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm lowercase tracking-wide text-slate-600 hover:text-teal-600 transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-3">
              {user ? (
                <>
                  <Link
                    to={userProfile?.rol === 'paciente' ? '/paciente/dashboard' : '/fisioterapeuta/dashboard'}
                    className="w-full text-center px-5 py-3 rounded-xl bg-teal-500 text-white text-sm font-semibold transition-all"
                  >
                    Mi Panel
                  </Link>
                  <button
                    onClick={() => logout().then(() => navigate('/'))}
                    className="w-full text-center px-5 py-3 rounded-xl border border-slate-200 text-sm text-slate-500 hover:text-red-500 transition-all"
                  >
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="w-full text-center px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold transition-all"
                >
                  Iniciar sesión →
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Área dinámica ────────────────────────────────── */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="border-t border-slate-200/60 bg-white/60 py-8 px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-teal-600">
            <span
              className="material-symbols-outlined text-[16px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              accessibility_new
            </span>
            MoveCoreFisio
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/politica-privacidad" className="hover:text-teal-600 transition-colors">Consentimiento Informado</Link>
            <span className="text-slate-300">|</span>
            <p>© {new Date().getFullYear()} MoveCoreFisio Healthcare. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
