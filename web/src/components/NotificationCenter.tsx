import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  CheckCheck, 
  Flame, 
  ClipboardList, 
  HeartPulse, 
  Trophy, 
  Stethoscope, 
  BookOpen, 
  X,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Notificacion } from '../firebase/types';
import { 
  suscribirNotificaciones, 
  marcarComoLeida, 
  marcarTodasComoLeidas 
} from '../services/notificationService';

interface NotificationCenterProps {
  onSelectTab?: (tab: 'inicio' | 'rutina' | 'progreso') => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ onSelectTab }) => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [selectedNotif, setSelectedNotif] = useState<Notificacion | null>(null);

  useEffect(() => {
    if (!userProfile?.id) return;

    const unsubscribe = suscribirNotificaciones(userProfile.id, (notifs) => {
      setNotificaciones(notifs);
    });

    return () => unsubscribe();
  }, [userProfile?.id]);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const noLeidas = notificaciones.filter(n => !n.leida);

  const getNotificationIcon = (tipo: Notificacion['tipo']) => {
    switch (tipo) {
      case 'racha':
        return <Flame className="w-5 h-5 text-amber-500 flex-shrink-0" />;
      case 'rutina':
        return <ClipboardList className="w-5 h-5 text-teal-600 flex-shrink-0" />;
      case 'dolor':
        return <HeartPulse className="w-5 h-5 text-rose-500 flex-shrink-0" />;
      case 'hito':
        return <Trophy className="w-5 h-5 text-yellow-500 flex-shrink-0" />;
      case 'preconsulta':
        return <Stethoscope className="w-5 h-5 text-teal-600 flex-shrink-0" />;
      case 'revista':
        return <BookOpen className="w-5 h-5 text-indigo-500 flex-shrink-0" />;
      default:
        return <Bell className="w-5 h-5 text-teal-600 flex-shrink-0" />;
    }
  };

  const handleNotificationClick = async (notif: Notificacion) => {
    if (!notif.leida) {
      await marcarComoLeida(notif.id);
    }
    setIsOpen(false);
    setSelectedNotif(notif);
  };

  const handleExecuteAction = (notif: Notificacion) => {
    setSelectedNotif(null);
    let targetTab: 'inicio' | 'rutina' | 'progreso' = 'rutina';

    if (notif.tipo === 'dolor' || notif.tipo === 'racha') {
      targetTab = 'progreso';
    } else if (notif.tipo === 'rutina' || notif.tipo === 'preconsulta') {
      targetTab = 'rutina';
    }

    if (notif.tipo === 'revista') {
      navigate('/revista');
      return;
    }

    if (onSelectTab) {
      onSelectTab(targetTab);
    }
    navigate(`/paciente/dashboard?tab=${targetTab}`);
  };

  const handleMarkAllRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (userProfile?.id) {
      await marcarTodasComoLeidas(userProfile.id);
    }
  };

  const formatFecha = (timestamp: any) => {
    if (!timestamp) return 'Hace un momento';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Hace un momento';
    if (diffMins < 60) return `Hace ${diffMins} m`;
    if (diffHours < 24) return `Hace ${diffHours} h`;
    return `Hace ${diffDays} d`;
  };

  return (
    <>
      <div className="relative inline-block text-left" ref={dropdownRef}>
        {/* Botón de la Campana - Estilo Turquesa & Blanco */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="relative p-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200/80 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50 shadow-sm group"
          title="Centro de Notificaciones"
        >
          <Bell className="w-5 h-5 text-teal-700 group-hover:scale-110 transition-transform" />

          {/* Badge contador de no leídas */}
          {noLeidas.length > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white shadow-md animate-pulse ring-2 ring-white">
              {noLeidas.length > 9 ? '9+' : noLeidas.length}
            </span>
          )}
        </button>

        {/* Desplegable de Notificaciones — Blanco & Turquesa */}
        {isOpen && (
          <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200/90 shadow-2xl shadow-slate-300/60 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Header del Menú */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 text-white flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-teal-100" />
                <h3 className="font-bold text-sm text-white">Notificaciones</h3>
                {noLeidas.length > 0 && (
                  <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-white/20 text-white border border-white/30">
                    {noLeidas.length} nuevas
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {noLeidas.length > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs text-teal-100 hover:text-white flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors font-medium"
                    title="Marcar todas como leídas"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Leídas</span>
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-teal-100 hover:text-white rounded-lg hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Lista de Notificaciones */}
            <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 custom-scrollbar bg-white">
              {notificaciones.length === 0 ? (
                <div className="p-8 text-center">
                  <Bell className="w-10 h-10 text-teal-300 mx-auto mb-2 opacity-60" />
                  <p className="text-sm font-bold text-slate-700">Sin notificaciones por ahora</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Aquí verás avisos de racha, rutinas asignadas y recordatorios médicos.
                  </p>
                </div>
              ) : (
                notificaciones.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-3.5 flex gap-3 items-start cursor-pointer transition-colors ${
                      !notif.leida 
                        ? 'bg-teal-50/60 hover:bg-teal-50 border-l-4 border-l-teal-600' 
                        : 'hover:bg-slate-50 opacity-90'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-white border border-slate-200/80 shadow-xs mt-0.5">
                      {getNotificationIcon(notif.tipo)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h4 className={`text-xs font-bold truncate ${!notif.leida ? 'text-slate-800' : 'text-slate-600'}`}>
                          {notif.titulo}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-medium flex-shrink-0">
                          {formatFecha(notif.fecha_creacion)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {notif.mensaje}
                      </p>

                      <div className="mt-1.5 flex items-center gap-1 text-[11px] font-bold text-teal-600 hover:text-teal-700">
                        <span>Ver detalles completos</span>
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    </div>

                    {!notif.leida && (
                      <span className="w-2 h-2 rounded-full bg-teal-500 mt-2 flex-shrink-0 shadow-sm" />
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {notificaciones.length > 0 && (
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <span className="text-[11px] text-slate-400 font-medium">
                  MoveCore Fisio • Sistema de Notificaciones Clínicas
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Modal de Detalle Completo de Notificación (Renderizado en document.body mediante Portal) ── */}
      {selectedNotif && createPortal(
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 text-left">
            <div className="px-6 py-4 bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-white/20">
                  {getNotificationIcon(selectedNotif.tipo)}
                </div>
                <h3 className="font-bold text-white text-sm">Detalle de Notificación</h3>
              </div>
              <button onClick={() => setSelectedNotif(null)} className="p-1 text-teal-100 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200/80">
                    {selectedNotif.tipo === 'rutina' ? 'Rutina Prescrita' : selectedNotif.tipo === 'racha' ? 'Alerta de Racha' : selectedNotif.tipo === 'dolor' ? 'Seguimiento de Dolor' : 'Aviso Médico'}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {formatFecha(selectedNotif.fecha_creacion)}
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-slate-800 leading-snug">
                  {selectedNotif.titulo}
                </h2>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-medium">
                {selectedNotif.mensaje}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setSelectedNotif(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => handleExecuteAction(selectedNotif)}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-600/20 transition-all"
                >
                  <span>
                    {selectedNotif.tipo === 'rutina' ? 'Ir a Mi Rutina 🩺' : selectedNotif.tipo === 'dolor' || selectedNotif.tipo === 'racha' ? 'Ir a Mi Progreso 📊' : 'Ver Sección 🚀'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default NotificationCenter;
