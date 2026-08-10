import React, { useState, useEffect, useRef } from 'react';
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
        return <ClipboardList className="w-5 h-5 text-blue-500 flex-shrink-0" />;
      case 'dolor':
        return <HeartPulse className="w-5 h-5 text-rose-500 flex-shrink-0" />;
      case 'hito':
        return <Trophy className="w-5 h-5 text-yellow-500 flex-shrink-0" />;
      case 'preconsulta':
        return <Stethoscope className="w-5 h-5 text-teal-500 flex-shrink-0" />;
      case 'revista':
        return <BookOpen className="w-5 h-5 text-indigo-500 flex-shrink-0" />;
      default:
        return <Bell className="w-5 h-5 text-cyan-500 flex-shrink-0" />;
    }
  };

  const handleNotificationClick = async (notif: Notificacion) => {
    if (!notif.leida) {
      await marcarComoLeida(notif.id);
    }
    setIsOpen(false);

    if (notif.link) {
      if (notif.link === '/dashboard' && onSelectTab) {
        onSelectTab('rutina');
      } else {
        navigate(notif.link);
      }
    }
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
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Botón de la Campana */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700/60 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 shadow-md group"
        title="Centro de Notificaciones"
      >
        <Bell className="w-5 h-5 text-slate-300 group-hover:text-cyan-400 transition-colors" />

        {/* Badge contador de no leídas */}
        {noLeidas.length > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-[10px] font-bold text-white shadow-lg animate-pulse ring-2 ring-slate-900">
            {noLeidas.length > 9 ? '9+' : noLeidas.length}
          </span>
        )}
      </button>

      {/* Desplegable de Notificaciones */}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-slate-800 shadow-2xl shadow-cyan-950/40 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Header del Menú */}
          <div className="px-4 py-3.5 bg-slate-800/60 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-cyan-400" />
              <h3 className="font-semibold text-sm text-slate-100">Notificaciones</h3>
              {noLeidas.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {noLeidas.length} nuevas
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {noLeidas.length > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-slate-700/50 transition-colors"
                  title="Marcar todas como leídas"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Leídas</span>
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-700/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Lista de Notificaciones */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-800/50 custom-scrollbar">
            {notificaciones.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-10 h-10 text-slate-600 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-medium text-slate-400">Sin notificaciones por ahora</p>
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
                      ? 'bg-slate-800/40 hover:bg-slate-800/70 border-l-4 border-l-cyan-500' 
                      : 'hover:bg-slate-800/30 opacity-80'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/50 mt-0.5">
                    {getNotificationIcon(notif.tipo)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <h4 className={`text-xs font-semibold truncate ${!notif.leida ? 'text-slate-100' : 'text-slate-300'}`}>
                        {notif.titulo}
                      </h4>
                      <span className="text-[10px] text-slate-500 flex-shrink-0">
                        {formatFecha(notif.fecha_creacion)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {notif.mensaje}
                    </p>

                    {notif.link && (
                      <div className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-cyan-400 hover:text-cyan-300">
                        <span>Ver detalles</span>
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    )}
                  </div>

                  {!notif.leida && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 mt-2 flex-shrink-0 shadow-sm shadow-cyan-400/50" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notificaciones.length > 0 && (
            <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800/80 text-center">
              <span className="text-[11px] text-slate-500">
                MoveCore Fisio • Sistema de Notificaciones Clínicas
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
