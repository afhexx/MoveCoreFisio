import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminSidebar: React.FC = () => {
  const { userProfile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    {
      path: '/fisioterapeuta/dashboard',
      name: 'Panel General',
      icon: 'dashboard'
    },
    {
      path: '/fisioterapeuta/rutinas',
      name: 'Expediente y Rutinas',
      icon: 'clinical_notes'
    },
    {
      path: '/fisioterapeuta/ejercicios',
      name: 'Gestor de Ejercicios',
      icon: 'fitness_center'
    },
    {
      path: '/fisioterapeuta/revista',
      name: 'Editor de Revista',
      icon: 'auto_stories'
    },
    {
      path: '/fisioterapeuta/atlas',
      name: 'Gestor de Atlas & Lesiones',
      icon: 'menu_book'
    }
  ];

  return (
    <div className="flex min-h-screen bg-[#f4fbf8] text-slate-800">
      {/* Sidebar Fijo Izquierdo */}
      <aside className="w-64 glass-card border-r border-slate-200/80 flex flex-col justify-between p-5 shrink-0 bg-white/90 backdrop-blur-md min-h-screen shadow-sm sticky top-0 h-screen z-40">
        <div>
          {/* Logo Brand */}
          <Link to="/" className="flex items-center gap-2.5 mb-8 px-2 group">
            <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center shadow-md shadow-teal-500/25 group-hover:scale-105 transition-all">
              <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                clinical_notes
              </span>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-800">
              MoveCore<span className="text-teal-600">Fisio</span>
            </span>
          </Link>

          {/* Información del Profesional */}
          <div className="mb-8 p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/60 flex items-center gap-3 shadow-inner">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              {userProfile?.nombre ? userProfile.nombre.charAt(0).toUpperCase() : 'P'}
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-sm text-slate-800 truncate">{userProfile?.nombre || 'Profesional'}</h4>
              <span className="inline-block px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 font-extrabold text-[10px] uppercase tracking-wider border border-teal-200/50">
                {userProfile?.rol || 'Fisioterapeuta'}
              </span>
            </div>
          </div>

          {/* Enlaces de Navegación */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold tracking-wide rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25 font-bold' 
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/80'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[22px] transition-transform group-hover:scale-110 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-teal-600'
                    }`}
                    style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Cierre de Sesión y Home */}
        <div className="space-y-1 pt-4 border-t border-slate-200/60">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 rounded-xl transition-all"
          >
            <span className="material-symbols-outlined text-[20px] text-slate-400">
              home
            </span>
            Volver a la Web
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all text-left"
          >
            <span className="material-symbols-outlined text-[20px]">
              logout
            </span>
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Área de Trabajo Dinámica */}
      <main className="flex-grow p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminSidebar;

