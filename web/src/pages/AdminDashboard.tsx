import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { Users, AlertTriangle, Activity, CheckSquare, MapPin, Clock, CheckCircle2, Inbox } from 'lucide-react';

interface Preconsulta {
  id: string;
  paciente_nombre: string;
  zona_dolor_nombre: string;
  descripcion_sintomas: string;
  nivel_dolor: number;
  estado: 'pendiente' | 'revisada' | 'cerrada';
  fecha_creacion: any;
}

const AdminDashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const [preconsultas, setPreconsultas] = useState<Preconsulta[]>([]);
  const [loadingPreconsultas, setLoadingPreconsultas] = useState(true);

  const stats = [
    { name: 'Pacientes Activos', value: '18', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50 border border-emerald-100' },
    { name: 'Alertas de Dolor', value: '3', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50 border border-red-100' },
    { name: 'Sesiones de Hoy', value: '12', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50 border border-blue-100' },
    { name: 'Ejercicios Completados', value: '87%', valueSub: 'Semana actual', icon: CheckSquare, color: 'text-indigo-600', bg: 'bg-indigo-50 border border-indigo-100' },
  ];

  // Suscripción en tiempo real a las pre-consultas pendientes del fisio
  // Cargar Pre-consultas (si es fisio, solo las suyas; si es admin, todas)
  useEffect(() => {
    if (!userProfile?.id || !userProfile?.rol) return;
    
    let q;
    if (userProfile.rol === 'admin') {
      // Admin ve todas las pendientes
      q = query(
        collection(db, 'preconsultas'),
        where('estado', '==', 'pendiente')
      );
    } else {
      // Fisio ve solo las suyas pendientes
      q = query(
        collection(db, 'preconsultas'),
        where('fisioterapeuta_id', '==', userProfile.id),
        where('estado', '==', 'pendiente')
      );
    }

    const unsub = onSnapshot(q, snapshot => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Preconsulta));
      setPreconsultas(data);
      setLoadingPreconsultas(false);
    });
    return () => unsub();
  }, [userProfile]);

  const marcarRevisada = async (id: string) => {
    await updateDoc(doc(db, 'preconsultas', id), { estado: 'revisada' });
  };

  const getDolorColor = (nivel: number) => {
    if (nivel <= 3) return { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-400' };
    if (nivel <= 6) return { badge: 'bg-yellow-50 text-yellow-700 border-yellow-200', bar: 'bg-yellow-400' };
    return { badge: 'bg-red-50 text-red-700 border-red-200', bar: 'bg-red-400' };
  };

  return (
    <div className="space-y-8 text-left bg-slate-50 min-h-[85vh]">
      {/* Cabecera */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-wide text-slate-800">Panel de Control Clínico</h1>
        <p className="text-slate-500 text-xs mt-1">Monitorea el estado físico general de tus pacientes y las alertas activas.</p>
      </div>

      {/* Grid de Estadísticas */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white flex items-center justify-between shadow-sm">
              <div>
                <p className="text-slate-500 text-xs font-extrabold uppercase tracking-wider mb-2">{stat.name}</p>
                <h3 className="text-3xl font-extrabold tracking-tight text-slate-800">{stat.value}</h3>
                {stat.valueSub && <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-wider">{stat.valueSub}</p>}
              </div>
              <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── PRE-CONSULTAS PENDIENTES (sección principal nueva) ─── */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
              <Inbox className="w-4.5 h-4.5 text-orange-500" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-800">Pre-consultas Pendientes</h3>
              <p className="text-[11px] text-slate-400 font-medium">Pacientes que se registraron y describieron sus síntomas</p>
            </div>
          </div>
          {preconsultas.length > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-orange-500 text-white text-xs font-extrabold shadow-md shadow-orange-400/30">
              {preconsultas.length} nueva{preconsultas.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className="p-6">
          {loadingPreconsultas ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-2 border-orange-300 border-t-orange-500 rounded-full animate-spin" />
            </div>
          ) : preconsultas.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-slate-200" />
              <p className="font-bold text-sm">Sin pre-consultas pendientes</p>
              <p className="text-xs mt-1">Cuando un nuevo paciente se registre y llene el formulario, aparecerá aquí.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {preconsultas.map(pc => {
                const dolor = getDolorColor(pc.nivel_dolor);
                return (
                  <div key={pc.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:border-orange-200 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0">
                            {pc.paciente_nombre.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-800 text-sm">{pc.paciente_nombre}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              <span className="text-[11px] text-slate-500 font-medium">{pc.zona_dolor_nombre}</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3">
                          "{pc.descripcion_sintomas}"
                        </p>

                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${dolor.badge}`}>
                            Dolor {pc.nivel_dolor}/10
                          </span>
                          <div className="flex items-center gap-1 flex-1 max-w-[100px]">
                            <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${dolor.bar}`} style={{ width: `${pc.nivel_dolor * 10}%` }} />
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                            <Clock className="w-3 h-3" />
                            {pc.fecha_creacion?.toDate ? new Date(pc.fecha_creacion.toDate()).toLocaleDateString('es-EC', { day: '2-digit', month: 'short' }) : 'Reciente'}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => marcarRevisada(pc.id)}
                        className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold hover:bg-emerald-100 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Revisada
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sección inferior: Alertas y Sesiones */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Tarjeta Alertas */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" /> Alertas de Dolor / Dificultad
          </h3>
          <div className="space-y-3">
            <div className="p-3 bg-red-50 border border-red-100 rounded-2xl text-xs flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-slate-800">Elena Mendoza</h4>
                <p className="text-slate-500 mt-0.5 font-medium">Dolor agudo en extensión lateral</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-red-100 text-red-700 font-extrabold text-[9px] uppercase tracking-wider">Rodilla</span>
            </div>
            <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-2xl text-xs flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-slate-800">Carlos Pérez</h4>
                <p className="text-slate-500 mt-0.5 font-medium">Fatiga extrema al terminar serie</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-yellow-100 text-yellow-700 font-extrabold text-[9px] uppercase tracking-wider">Lumbar</span>
            </div>
          </div>
        </div>

        {/* Tarjeta Actividad */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-200 bg-white shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-600" /> Sesiones Recientes
          </h3>
          <div className="space-y-3">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-slate-800">Sofía Castro</h4>
                <p className="text-slate-500 mt-0.5 font-medium">Completó: Flexión de Rodilla en Camilla</p>
              </div>
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Hace 10m</span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs flex justify-between items-center">
              <div>
                <h4 className="font-extrabold text-slate-800">Roberto Gómez</h4>
                <p className="text-slate-500 mt-0.5 font-medium">Completó: Estiramiento Lumbar Activo</p>
              </div>
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Hace 1h</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
