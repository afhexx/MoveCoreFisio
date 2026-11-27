import React, { useState, useEffect, useMemo } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { generatePdfReport } from '../utils/generatePdfReport';

interface RegistroDolorDiario {
  id: string;
  usuario_id: string;
  paciente_nombre?: string;
  zona: string;
  nivel: number;
  revisado?: boolean;
  fecha: any;
  fecha_str: string;
}

const AdminDashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();

  const [allRegistros, setAllRegistros] = useState<RegistroDolorDiario[]>([]);
  const [loadingRegistros, setLoadingRegistros] = useState(true);
  const [errorRegistros, setErrorRegistros] = useState<string | null>(null);
  const [pacientesCount, setPacientesCount] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'pendientes' | 'revisadas'>('pendientes');
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Estado para Calculadora Rápida de IMC
  const [pesoKg, setPesoKg] = useState<string>('');
  const [tallaCm, setTallaCm] = useState<string>('');
  
  // Estado para Generador de PDF
  const [generandoPdf, setGenerandoPdf] = useState(false);

  const [pacientesList, setPacientesList] = useState<any[]>([]);
  const [selectedPdfPatientId, setSelectedPdfPatientId] = useState<string>('');

  // Suscripción en tiempo real a la colección de usuarios pacientes
  useEffect(() => {
    const qPacientes = query(collection(db, 'usuarios'), where('rol', '==', 'paciente'));
    const unsubPacientes = onSnapshot(qPacientes, snapshot => {
      const list = snapshot.docs
        .map(d => ({ id: d.id, ...d.data() } as any))
        .filter(u => u.rol === 'paciente');
      
      setPacientesCount(list.length);
      setPacientesList(list);
      if (list.length > 0) {
        setSelectedPdfPatientId(prev => prev || list[0].id);
      }
    }, err => {
      console.error('Error cargando pacientes:', err);
    });
    return () => unsubPacientes();
  }, []);

  // Suscripción en tiempo real a los registros de dolor diario
  useEffect(() => {
    if (!userProfile?.id || !userProfile?.rol) return;
    
    const qAll = query(collection(db, 'registros_dolor_diario'));

    const unsubRegistros = onSnapshot(qAll, snapshot => {
      const data = snapshot.docs.map(d => {
        const raw = d.data();
        return {
          ...raw,
          id: d.id, // Garantizar que el ID real de Firestore nunca sea sobrescrito por raw.id
        } as RegistroDolorDiario;
      });
      // Ordenar por fecha descendente
      data.sort((a, b) => {
        const timeA = a.fecha?.seconds || 0;
        const timeB = b.fecha?.seconds || 0;
        return timeB - timeA;
      });
      setAllRegistros(data);
      setLoadingRegistros(false);
      setErrorRegistros(null);
    }, err => {
      console.error('Error cargando registros de dolor:', err);
      setErrorRegistros(err.message);
      setLoadingRegistros(false);
    });

    return () => unsubRegistros();
  }, [userProfile]);

  // Combinar nombres de pacientes y normalizar campos de compatibilidad
  const registrosConNombres = useMemo(() => {
    return allRegistros.map(reg => {
      const uId = typeof reg.usuario_id === 'string' ? reg.usuario_id : (reg.usuario_id as any)?.id;
      const paciente = pacientesList.find(p => p.id === uId || p.id === reg.usuario_id);
      const zonaFormateada = reg.zona || (reg as any).zona_dolor || 'General';
      const nivelFormateado = typeof reg.nivel === 'number' ? reg.nivel : ((reg as any).nivel_dolor ?? 0);
      const isRevisado = reg.revisado === true || (reg as any).revisado === 'true' || (reg as any).estado === 'revisada' || (reg as any).estado === 'revisado';

      return {
        ...reg,
        id: reg.id,
        usuario_id: uId || reg.usuario_id,
        zona: zonaFormateada,
        nivel: nivelFormateado,
        revisado: Boolean(isRevisado),
        paciente_nombre: paciente?.nombre || 'Paciente'
      };
    });
  }, [allRegistros, pacientesList]);

  // Registros filtrados por pestaña
  const registrosFiltrados = useMemo(() => {
    return registrosConNombres.filter(reg => {
      if (activeTab === 'pendientes') return !reg.revisado;
      return reg.revisado;
    });
  }, [registrosConNombres, activeTab]);

  // Alertas de dolor agudo (EVA >= 7 pendientes)
  const alertasDolorCount = useMemo(() => {
    return registrosConNombres.filter(reg => reg.nivel >= 7 && !reg.revisado).length;
  }, [registrosConNombres]);

  // Reportes recibidos hoy
  const reportesHoyCount = useMemo(() => {
    const hoyStr = new Date().toISOString().split('T')[0];
    return registrosConNombres.filter(reg => reg.fecha_str === hoyStr).length;
  }, [registrosConNombres]);

  // Tasa de resolución (%)
  const tasaAtencion = useMemo(() => {
    if (registrosConNombres.length === 0) return '100%';
    const revisados = registrosConNombres.filter(reg => reg.revisado).length;
    const pct = Math.round((revisados / registrosConNombres.length) * 100);
    return `${pct}%`;
  }, [registrosConNombres]);

  // Análisis de Prevalencia Lesional (Distribución por Zona de Dolor)
  const distribucionZonas = useMemo(() => {
    if (registrosConNombres.length === 0) {
      return [
        { zona: 'Sin datos', porcentaje: 0, casos: 0, color: 'bg-slate-300' },
      ];
    }

    const conteos: Record<string, number> = {};
    registrosConNombres.forEach(reg => {
      const nombre = reg.zona || 'General';
      conteos[nombre] = (conteos[nombre] || 0) + 1;
    });

    const total = registrosConNombres.length;
    const colores = ['bg-teal-500', 'bg-sky-500', 'bg-amber-500', 'bg-rose-500', 'bg-indigo-500', 'bg-purple-500'];

    return Object.entries(conteos)
      .map(([zona, casos], idx) => ({
        zona,
        casos,
        porcentaje: Math.round((casos / total) * 100),
        color: colores[idx % colores.length],
      }))
      .sort((a, b) => b.casos - a.casos);
  }, [registrosConNombres]);

  // Cálculo de IMC
  const imcResultado = useMemo(() => {
    const p = parseFloat(pesoKg);
    const t = parseFloat(tallaCm) / 100;
    if (!p || !t || t <= 0) return null;
    const imc = p / (t * t);
    let clasificacion = 'Normal';
    let colorClass = 'text-teal-600 bg-teal-50 border-teal-200';

    if (imc < 18.5) {
      clasificacion = 'Bajo Peso';
      colorClass = 'text-sky-600 bg-sky-50 border-sky-200';
    } else if (imc >= 25 && imc < 30) {
      clasificacion = 'Sobrepeso';
      colorClass = 'text-amber-600 bg-amber-50 border-amber-200';
    } else if (imc >= 30) {
      clasificacion = 'Obesidad';
      colorClass = 'text-rose-600 bg-rose-50 border-rose-200';
    }

    return { valor: imc.toFixed(1), clasificacion, colorClass };
  }, [pesoKg, tallaCm]);

  const marcarEstado = async (id: string, nuevoEstado: boolean) => {
    if (!id || typeof id !== 'string') {
      console.error('ID de registro inválido:', id);
      setFeedbackMsg({ type: 'error', text: 'Error: El ID del reporte no es válido.' });
      return;
    }
    setUpdatingReportId(id);
    setFeedbackMsg(null);
    try {
      await updateDoc(doc(db, 'registros_dolor_diario', id), { 
        revisado: nuevoEstado,
        estado: nuevoEstado ? 'revisada' : 'pendiente',
        id: id // Reparar el campo id en el documento si existía vacío
      });
      setFeedbackMsg({
        type: 'success',
        text: nuevoEstado
          ? 'Reporte marcado como revisado exitosamente.'
          : 'Reporte reabierto y devuelto a pendientes.'
      });
      setTimeout(() => setFeedbackMsg(null), 3500);
    } catch (e: any) {
      console.error('Error actualizando estado:', e);
      setFeedbackMsg({ type: 'error', text: `No se pudo actualizar el reporte: ${e?.message || 'Error de conexión con Firebase'}` });
    } finally {
      setUpdatingReportId(null);
    }
  };

  const handleDescargarReportePdfPorPacienteId = async (targetId: string) => {
    if (!targetId) return;
    setGenerandoPdf(true);
    try {
      let patRef = doc(db, 'usuarios', targetId);
      const userSnap = await getDoc(patRef);
      if (!userSnap.exists()) {
        setGenerandoPdf(false);
        return;
      }
      const uData = userSnap.data() as any;

      const pacienteInfo = {
        nombre: uData.nombre || 'Paciente',
        cedula: uData.cedula,
        edad: uData.edad,
        sexo: uData.sexo,
        peso: uData.peso,
        estatura: uData.estatura,
        diagnostico: uData.diagnostico || 'Evaluación kinesiomédica general',
        historial_clinico: uData.historial_clinico || 'Paciente activo en programa de rehabilitación física.',
        discapacidad: uData.discapacidad,
      };

      let qProg = query(
        collection(db, 'progreso_pacientes'),
        where('usuario_id', '==', patRef)
      );
      let progSnap = await getDocs(qProg);
      if (progSnap.empty) {
        const qStr = query(
          collection(db, 'progreso_pacientes'),
          where('usuario_id', '==', targetId as any)
        );
        progSnap = await getDocs(qStr);
      }

      let totalAsignados = progSnap.size;
      let totalCompletados = 0;
      let ejercicios: any[] = [];

      for (const d of progSnap.docs) {
        const data = d.data();
        if (data.completado) totalCompletados++;

        let tituloEx = 'Ejercicio de Rehabilitación';
        let zonaEx = 'General';

        if (data.ejercicio_id) {
          try {
            let exRef: any = data.ejercicio_id;
            if (typeof exRef === 'string') exRef = doc(db, 'ejercicios', exRef);
            const exDoc = await getDoc(exRef);
            if (exDoc.exists()) {
              const exData = exDoc.data() as any;
              tituloEx = exData.titulo || tituloEx;
              zonaEx = exData.zona_anatomica || zonaEx;
            }
          } catch (error) {
            console.warn('Error fetching exercise for PDF', error);
          }
        }

        ejercicios.push({
          titulo: tituloEx,
          zona: zonaEx,
          series: data.series || 3,
          repeticiones: data.repeticiones || 12,
          descanso_segundos: data.descanso_segundos || 45,
          indicaciones: data.indicaciones || '',
          completado: !!data.completado,
        });
      }

      let dolorHistorial: any[] = [];
      try {
        const qDolor = query(
          collection(db, 'registros_dolor_diario'),
          where('usuario_id', '==', targetId)
        );
        const snapDolor = await getDocs(qDolor);
        snapDolor.forEach(d => {
          const dd = d.data();
          dolorHistorial.push({
            fecha: dd.fecha_str || 'Reciente',
            zona: dd.zona || 'General',
            nivel: dd.nivel || 0
          });
        });
      } catch (error) {
        console.warn('Error fetching pain history for PDF', error);
      }

      const adherencia = totalAsignados > 0 ? Math.round((totalCompletados / totalAsignados) * 100) : 0;

      await generatePdfReport({
        paciente: pacienteInfo,
        estadisticas: {
          totalAsignados,
          totalCompletados,
          adherencia,
          rachaActual: uData.racha_ejercicios || 0,
        },
        ejerciciosPrescritos: ejercicios,
        dolorHistorial,
        fisioterapeuta: userProfile?.nombre || 'Lcdo. Fisioterapeuta',
      });
    } catch (e) {
      console.error('Error generando PDF:', e);
    } finally {
      setGenerandoPdf(false);
    }
  };

  const getDolorColor = (nivel: number) => {
    if (nivel <= 3) return { badge: 'bg-teal-50 text-teal-700 border-teal-200', bar: 'bg-teal-500' };
    if (nivel <= 6) return { badge: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-500' };
    return { badge: 'bg-rose-50 text-rose-700 border-rose-200', bar: 'bg-rose-500' };
  };

  const stats = [
    { name: 'Pacientes Activos', value: pacientesCount.toString(), icon: 'group', color: 'text-teal-600', bg: 'bg-teal-50 border border-teal-100' },
    { name: 'Alertas de Dolor', value: alertasDolorCount.toString(), icon: 'warning', color: 'text-rose-600', bg: 'bg-rose-50 border border-rose-100' },
    { name: 'Reportes Hoy', value: reportesHoyCount.toString(), icon: 'ecg_heart', color: 'text-sky-600', bg: 'bg-sky-50 border border-sky-100' },
    { name: 'Tasa de Revisión', value: tasaAtencion, valueSub: 'Reportes revisados', icon: 'fact_check', color: 'text-teal-700', bg: 'bg-emerald-50 border border-emerald-100' },
  ];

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
            Monitorea el estado físico de tus pacientes, analiza síntomas y gestiona reportes en tiempo real.
          </p>
        </div>
      </div>

      {/* Grid de Estadísticas Dinámicas */}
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

      {/* ─── BANDEJA DE REPORTES DIARIOS DE DOLOR ─── */}
      <div className="glass-card rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-600 shadow-sm">
              <span className="material-symbols-outlined text-[22px]">vital_signs</span>
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-800">Reportes de Dolor Diario</h3>
              <p className="text-[11px] text-slate-400 font-medium">Actualizaciones clínicas enviadas por pacientes</p>
            </div>
          </div>

          {/* Toggle de Pestañas */}
          <div className="flex items-center p-1 bg-slate-200/70 rounded-xl">
            <button
              onClick={() => setActiveTab('pendientes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'pendientes'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Pendientes</span>
              {registrosConNombres.filter(p => !p.revisado).length > 0 && (
                <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-black">
                  {registrosConNombres.filter(p => !p.revisado).length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('revisadas')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'revisadas'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>Revisados</span>
              <span className="text-[10px] text-slate-400 font-semibold">
                ({registrosConNombres.filter(p => p.revisado).length})
              </span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {feedbackMsg && (
            <div className={`p-3.5 mb-4 text-xs font-bold rounded-xl flex items-center justify-between gap-2 shadow-sm transition-all ${
              feedbackMsg.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">
                  {feedbackMsg.type === 'success' ? 'check_circle' : 'error'}
                </span>
                <span>{feedbackMsg.text}</span>
              </div>
              <button 
                type="button"
                onClick={() => setFeedbackMsg(null)}
                className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {errorRegistros && (
            <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50">
              Error cargando registros: {errorRegistros}
            </div>
          )}
          {loadingRegistros ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-2 border-amber-300 border-t-amber-500 rounded-full animate-spin" />
            </div>
          ) : registrosFiltrados.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <span className="material-symbols-outlined text-[48px] text-slate-300 mb-2">
                {activeTab === 'pendientes' ? 'check_circle' : 'assignment'}
              </span>
              <p className="font-bold text-sm text-slate-600">
                {activeTab === 'pendientes' ? 'Sin reportes de dolor pendientes' : 'No hay reportes revisados en el historial'}
              </p>
              <p className="text-xs mt-1 text-slate-400">
                {activeTab === 'pendientes'
                  ? 'Cuando un paciente registre su dolor diario en el dashboard, aparecerá aquí.'
                  : 'Los reportes diarios que marques como revisados se conservarán aquí.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {registrosFiltrados.map(reg => {
                const dolor = getDolorColor(reg.nivel);
                const isUpdating = updatingReportId === reg.id;
                const fechaTexto = (() => {
                  if (reg.fecha?.toDate) {
                    return new Date(reg.fecha.toDate()).toLocaleDateString('es-EC', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    });
                  }
                  return reg.fecha_str || 'Reciente';
                })();

                return (
                  <div key={reg.id} className="p-4.5 rounded-2xl border border-slate-200/70 bg-slate-50/60 hover:bg-white hover:border-amber-300/80 transition-all hover:shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0">
                            {reg.paciente_nombre ? reg.paciente_nombre.charAt(0).toUpperCase() : 'P'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-extrabold text-slate-800 text-sm">{reg.paciente_nombre || 'Paciente'}</p>
                              <span className={`text-[10px] font-extrabold px-2 py-0.2 rounded-full border ${
                                reg.revisado 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}>
                                {reg.revisado ? '✓ Revisado' : '⏱ Pendiente'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500">
                              <span className="material-symbols-outlined text-[14px] text-teal-600">location_on</span>
                              <span className="font-semibold text-slate-600">{reg.zona}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-md border ${dolor.badge}`}>
                            EVA {reg.nivel}/10
                          </span>
                          <div className="flex items-center gap-1 flex-1 max-w-[120px]">
                            <div className="flex-1 h-2 bg-slate-200/80 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${dolor.bar}`} style={{ width: `${reg.nivel * 10}%` }} />
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium ml-auto">
                            <span className="material-symbols-outlined text-[13px]">schedule</span>
                            {fechaTexto}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        {!reg.revisado ? (
                          <button
                            disabled={isUpdating}
                            onClick={() => marcarEstado(reg.id, true)}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold transition-all shadow-sm active:scale-95 ${
                              isUpdating
                                ? 'opacity-60 cursor-not-allowed'
                                : 'hover:bg-teal-500 hover:text-white hover:border-teal-500'
                            }`}
                          >
                            {isUpdating ? (
                              <>
                                <div className="w-3.5 h-3.5 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                                <span>Actualizando...</span>
                              </>
                            ) : (
                              <>
                                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                                <span>Marcar Revisada</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <button
                            disabled={isUpdating}
                            onClick={() => marcarEstado(reg.id, false)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold transition-all ${
                              isUpdating
                                ? 'opacity-60 cursor-not-allowed'
                                : 'hover:bg-slate-200 hover:text-slate-800'
                            }`}
                          >
                            {isUpdating ? (
                              <>
                                <div className="w-3.5 h-3.5 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                                <span>Actualizando...</span>
                              </>
                            ) : (
                              <>
                                <span className="material-symbols-outlined text-[15px]">undo</span>
                                <span>Volver a Pendientes</span>
                              </>
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => handleDescargarReportePdfPorPacienteId(reg.usuario_id)}
                          title="Descargar Reporte Clínico PDF"
                          className="p-2 rounded-xl bg-slate-100 hover:bg-teal-50 text-slate-600 hover:text-teal-700 border border-slate-200/80 transition-all"
                        >
                          <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ─── SECCIÓN INFERIOR: HERRAMIENTAS CLÍNICAS Y ANÁLISIS DE ZONAS ─── */}
      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* WIDGET 1: Distribución por Zonas de Dolor */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <span className="material-symbols-outlined text-teal-600 text-[22px]">
                  analytics
                </span>
                Prevalencia por Zonas de Dolor
              </h3>
              <span className="text-[11px] font-extrabold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                Análisis en Vivo
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Distribución porcentual de los reportes diarios recibidos según el área anatómica reportada por los pacientes.
            </p>

            <div className="space-y-4">
              {distribucionZonas.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700 flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                      {item.zona}
                    </span>
                    <span className="text-slate-500 font-extrabold">
                      {item.porcentaje}% {item.casos > 0 && <span className="text-[10px] text-slate-400">({item.casos} casos)</span>}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color} transition-all duration-500`} style={{ width: `${item.porcentaje}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px] text-teal-600">info</span>
              Basado en {allRegistros.length} registro{allRegistros.length !== 1 ? 's' : ''} diarios
            </span>
            <button 
              onClick={() => navigate('/fisioterapeuta/rutinas')}
              className="text-teal-700 font-bold hover:underline flex items-center gap-1"
            >
              Ver expedientes
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* WIDGET 2: Caja de Herramientas del Fisioterapeuta (Calculadora IMC + Reportes) */}
        <div className="glass-card p-6 rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500 text-[22px]">
                  handyman
                </span>
                Herramientas de Consulta Rápida
              </h3>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                Utilidad Clínica
              </span>
            </div>

            {/* Sub-card: Calculadora de IMC */}
            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 mb-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-teal-600 text-[18px]">calculate</span>
                  Calculadora Rápida de IMC
                </p>
                {imcResultado && (
                  <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${imcResultado.colorClass}`}>
                    IMC {imcResultado.valor} • {imcResultado.clasificacion}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Peso (kg)</label>
                  <input
                    type="number"
                    value={pesoKg}
                    onChange={e => setPesoKg(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 text-slate-800"
                    placeholder="Ej. 70"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Talla (cm)</label>
                  <input
                    type="number"
                    value={tallaCm}
                    onChange={e => setTallaCm(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 text-slate-800"
                    placeholder="Ej. 170"
                  />
                </div>
              </div>
            </div>

            {/* Sub-card: Accesos Rápida y Generador de PDF */}
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 space-y-3">
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-teal-600 text-[18px]">picture_as_pdf</span>
                    Generar Ficha Clínica PDF
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Selecciona el paciente del que deseas exportar el expediente</p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full overflow-hidden">
                  <select
                    value={selectedPdfPatientId}
                    onChange={(e) => setSelectedPdfPatientId(e.target.value)}
                    className="w-full sm:w-0 flex-1 min-w-0 px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-500 text-slate-800 shadow-sm truncate"
                  >
                    {pacientesList.length === 0 ? (
                      <option value="">No hay pacientes registrados</option>
                    ) : (
                      pacientesList.map((p) => {
                        let nombreCorto = 'Paciente';
                        if (p.nombre && !p.nombre.includes('@')) {
                          const partes = p.nombre.trim().split(/\s+/);
                          nombreCorto = partes.length >= 2 ? `${partes[0]} ${partes[1]}` : partes[0];
                        } else if (p.nombre) {
                          nombreCorto = p.nombre.split('@')[0];
                        }
                        return (
                          <option key={p.id} value={p.id}>
                            {nombreCorto}
                          </option>
                        );
                      })
                    )}
                  </select>
                  <button
                    onClick={() => handleDescargarReportePdfPorPacienteId(selectedPdfPatientId)}
                    disabled={generandoPdf || !selectedPdfPatientId}
                    className="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 transition-all shadow-sm flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50 shrink-0 whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px]">file_download</span>
                    {generandoPdf ? 'Generando...' : 'Descargar PDF'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => navigate('/fisioterapeuta/rutinas')}
                  className="p-3 rounded-2xl border border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/30 transition-all text-left group"
                >
                  <span className="material-symbols-outlined text-teal-600 text-[20px] mb-1 group-hover:scale-110 transition-transform">folder_shared</span>
                  <p className="text-xs font-extrabold text-slate-800">Expedientes</p>
                  <p className="text-[10px] text-slate-400 font-medium">Gestión de rutinas</p>
                </button>
                <button
                  onClick={() => navigate('/fisioterapeuta/ejercicios')}
                  className="p-3 rounded-2xl border border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/30 transition-all text-left group"
                >
                  <span className="material-symbols-outlined text-sky-600 text-[20px] mb-1 group-hover:scale-110 transition-transform">fitness_center</span>
                  <p className="text-xs font-extrabold text-slate-800">Catálogo</p>
                  <p className="text-[10px] text-slate-400 font-medium">Gestor de ejercicios</p>
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
