import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';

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
    { name: 'Pacientes Activos', value: '18', icon: 'group', color: 'text-teal-600', bg: 'bg-teal-50 border border-teal-100' },
    { name: 'Alertas de Dolor', value: '3', icon: 'warning', color: 'text-rose-600', bg: 'bg-rose-50 border border-rose-100' },
    { name: 'Sesiones de Hoy', value: '12', icon: 'ecg_heart', color: 'text-sky-600', bg: 'bg-sky-50 border border-sky-100' },
    { name: 'Ejercicios Completados', value: '87%', valueSub: 'Semana actual', icon: 'fact_check', color: 'text-teal-700', bg: 'bg-emerald-50 border border-emerald-100' },
  ];

  // Suscripción en tiempo real a las pre-consultas pendientes del fisio
  useEffect(() => {
    if (!userProfile?.id || !userProfile?.rol) return;
    
    let q;
    if (userProfile.rol === 'admin') {
      q = query(
        collection(db, 'preconsultas'),
        where('estado', '==', 'pendiente')
      );
    } else {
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
    if (nivel <= 3) return { badge: 'bg-teal-50 text-teal-700 border-teal-200', bar: 'bg-teal-500' };
    if (nivel <= 6) return { badge: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-500' };
    return { badge: 'bg-rose-50 text-rose-700 border-rose-200', bar: 'bg-rose-500' };
  };

  return (
    <div className="space-y-8 text-left min-h-[85vh]">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/60 text-teal-700 text-[11px] font-bold tracking-wider uppercase mb-2">
            <span className="material-symbols-outlined text-[14px]">local_hospital</span>
            Panel de Control Clínico
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800">
            Resumen General de Pacientes
          </h1>
          <p className="text-slate-500 text-xs md:text-sm mt-0.5">
            Monitorea el estado físico general de tus pacientes y las alertas activas en tiempo real.
          </p>
        </div>
      </div>

      {/* Grid de Estadísticas */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card p-5 rounded-2xl border border-slate-200/80 bg-white/90 flex items-center justify-between shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div>
              <p className="text-slate-400 text-[11px] font-extrabold uppercase tracking-wider mb-1.5">{stat.name}</p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-800">{stat.value}</h3>
              {stat.valueSub && <p className="text-[10px] text-teal-600 mt-1 font-bold uppercase tracking-wider">{stat.valueSub}</p>}
            </div>
            <div className={`${stat.bg} ${stat.color} p-3.5 rounded-2xl flex items-center justify-center shrink-0`}>
              <span className="material-symbols-outlined text-[28px]">
                {stat.icon}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ─── PRE-CONSULTAS PENDIENTES ─── */}
      <div className="glass-card rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm overflow-hidden">
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shadow-sm">
              <span className="material-symbols-outlined text-[22px]">inbox</span>
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-800">Pre-consultas Pendientes</h3>
              <p className="text-[11px] text-slate-400 font-medium">Pacientes que se registraron y describieron sus síntomas</p>
            </div>
          </div>
          {preconsultas.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-extrabold shadow-md shadow-amber-500/25">
              {preconsultas.length} nueva{preconsultas.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div className="p-6">
          {loadingPreconsultas ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-2 border-amber-300 border-t-amber-500 rounded-full animate-spin" />
            </div>
          ) : preconsultas.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <span className="material-symbols-outlined text-[48px] text-slate-300 mb-2">
                check_circle
              </span>
              <p className="font-bold text-sm text-slate-600">Sin pre-consultas pendientes</p>
              <p className="text-xs mt-1 text-slate-400">Cuando un nuevo paciente se registre y llene el formulario, aparecerá aquí.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {preconsultas.map(pc => {
                const dolor = getDolorColor(pc.nivel_dolor);
                return (
                  <div key={pc.id} className="p-4.5 rounded-2xl border border-slate-200/70 bg-slate-50/60 hover:bg-white hover:border-amber-300/80 transition-all hover:shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0">
                            {pc.paciente_nombre.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-800 text-sm">{pc.paciente_nombre}</p>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500">
                              <span className="material-symbols-outlined text-[14px] text-teal-600">location_on</span>
                              <span className="font-semibold text-slate-600">{pc.zona_dolor_nombre}</span>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-3 bg-white/80 p-2.5 rounded-xl border border-slate-100">
                          "{pc.descripcion_sintomas}"
                        </p>

                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-md border ${dolor.badge}`}>
                            EVA {pc.nivel_dolor}/10
                          </span>
                          <div className="flex items-center gap-1 flex-1 max-w-[120px]">
                            <div className="flex-1 h-2 bg-slate-200/80 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${dolor.bar}`} style={{ width: `${pc.nivel_dolor * 10}%` }} />
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium ml-auto">
                            <span className="material-symbols-outlined text-[13px]">schedule</span>
                            {pc.fecha_creacion?.toDate ? new Date(pc.fecha_creacion.toDate()).toLocaleDateString('es-EC', { day: '2-digit', month: 'short' }) : 'Reciente'}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => marcarRevisada(pc.id)}
                        className="self-end sm:self-center shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold hover:bg-teal-500 hover:text-white hover:border-teal-500 transition-all shadow-sm active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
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
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-800 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-rose-500 text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              warning
            </span>
            Alertas de Dolor / Dificultad
          </h3>
          <div className="space-y-3">
            <div className="p-3.5 bg-rose-50/60 border border-rose-200/60 rounded-2xl text-xs flex justify-between items-center hover:bg-rose-50 transition-colors">
              <div>
                <h4 className="font-extrabold text-slate-800">Elena Mendoza</h4>
                <p className="text-slate-500 mt-0.5 font-medium">Dolor agudo en extensión lateral</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-extrabold text-[10px] uppercase tracking-wider border border-rose-200">
                Rodilla
              </span>
            </div>
            <div className="p-3.5 bg-amber-50/60 border border-amber-200/60 rounded-2xl text-xs flex justify-between items-center hover:bg-amber-50 transition-colors">
              <div>
                <h4 className="font-extrabold text-slate-800">Carlos Pérez</h4>
                <p className="text-slate-500 mt-0.5 font-medium">Fatiga extrema al terminar serie</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700 font-extrabold text-[10px] uppercase tracking-wider border border-amber-200">
                Lumbar
              </span>
            </div>
          </div>
        </div>

        {/* Tarjeta Actividad */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm">
          <h3 className="text-base font-extrabold text-slate-800 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-teal-600 text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              pulse
            </span>
            Sesiones Recientes
          </h3>
          <div className="space-y-3">
            <div className="p-3.5 bg-slate-50/80 border border-slate-200/60 rounded-2xl text-xs flex justify-between items-center hover:bg-white transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 font-bold text-xs flex items-center justify-center">
                  SC
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-800">Sofía Castro</h4>
                  <p className="text-slate-500 mt-0.5 font-medium">Flexión de Rodilla en Camilla</p>
                </div>
              </div>
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Hace 10m</span>
            </div>
            <div className="p-3.5 bg-slate-50/80 border border-slate-200/60 rounded-2xl text-xs flex justify-between items-center hover:bg-white transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-bold text-xs flex items-center justify-center">
                  RG
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-800">Roberto Gómez</h4>
                  <p className="text-slate-500 mt-0.5 font-medium">Estiramiento Lumbar Activo</p>
                </div>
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

