import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { 
  collection, 
  query, 
  where, 
  getDocs,
  doc, 
  updateDoc, 
  addDoc,
  Timestamp 
} from 'firebase/firestore';
import { ProgresoPaciente, RegistroDolorDiario } from '../firebase/types';
import { 
  Trophy, 
  Clock, 
  Activity, 
  FolderHeart, 
  User, 
  Video,
  AlertCircle,
  HeartPulse,
  BookOpen,
  Check,
  Send
} from 'lucide-react';
import { ATLAS_REGIONS } from '../data/atlasRegions';
import InteractiveEduCards from '../components/InteractiveEduCards';
import { generateBobbyRecommendation } from '../services/aiContentService';
import { getCachedPatientRoutine } from '../services/dataCache';
import { verificarAlertasAutomaticasPaciente } from '../services/notificationService';

// ─── Zonas del maniquí con colores por defecto ─────────────────────
const BODY_ZONES_MAP = ATLAS_REGIONS.map(r => ({
  id: r.id,
  name: r.name,
  clickArea: r.clickAreas[0],
}));

interface EjercicioAsignadoLocal extends ProgresoPaciente {
  tituloEjercicio: string;
  zonaEjercicio: string;
  descripcionEjercicio: string;
  multimediaUrl?: string;
}

const getFechaDate = (fecha: any): Date => {
  if (!fecha) return new Date();
  if (typeof fecha.toDate === 'function') return fecha.toDate();
  if (fecha instanceof Date) return fecha;
  if (fecha.seconds !== undefined) return new Date(fecha.seconds * 1000);
  return new Date(fecha);
};

// ─── Saludo dinámico según la hora del día ─────────────────────────
const getSaludo = (): string => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return 'Buenos días';
  } else if (hour >= 12 && hour < 19) {
    return 'Buenas tardes';
  } else {
    return 'Buenas noches';
  }
};

const PatientDashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [rutina, setRutina] = useState<EjercicioAsignadoLocal[]>([]);
  const [loading, setLoading] = useState(true);
  const [eduZona, setEduZona] = useState<string | null>('hombro');

  // Estadísticas del día
  const [completadosHoy, setCompletadosHoy] = useState(0);
  const [totalHoy, setTotalHoy] = useState(0);

  // Registro e historial de dolor diario
  const [dolorNivel, setDolorNivel] = useState(5);
  const [dolorZona, setDolorZona] = useState('');
  const [registrosDolorHoy, setRegistrosDolorHoy] = useState<RegistroDolorDiario[]>([]);
  const [historialDolor, setHistorialDolor] = useState<RegistroDolorDiario[]>([]);
  const [submittingDolor, setSubmittingDolor] = useState(false);
  const [dolorRegistradoExito, setDolorRegistradoExito] = useState(false);

  // Racha
  const [rachaActual, setRachaActual] = useState(0);

  // Bobby Recommendation
  const [bobbyRecommendation, setBobbyRecommendation] = useState<string | null>(null);
  const [loadingBobby, setLoadingBobby] = useState(true);

  // Sección activa para ScrollSpy: 'inicio' | 'rutina' | 'diccionario' | 'progreso'
  const [searchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState<'inicio' | 'rutina' | 'diccionario' | 'progreso'>('inicio');
  const [rutinaFilter, setRutinaFilter] = useState<'todos' | 'pendientes' | 'completados'>('todos');
  const [showAllExercises, setShowAllExercises] = useState(false);

  // Días de la semana actual (Lunes a Domingo)
  const currentWeekDays = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(now);
    monday.setDate(now.getDate() - daysFromMonday);
    monday.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }, []);

  // Función para scroll suave hacia una sección
  const scrollToSection = (sectionId: 'inicio' | 'rutina' | 'diccionario' | 'progreso') => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const navOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // ScrollSpy listener para sincronizar el botón activo mientras el usuario scrollea
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['inicio', 'rutina', 'diccionario', 'progreso'];
      const scrollPosition = window.scrollY + 160;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = document.getElementById(sections[i]);
        if (section) {
          const top = section.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(sections[i] as any);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['inicio', 'rutina', 'diccionario', 'progreso'].includes(tabParam)) {
      setTimeout(() => {
        scrollToSection(tabParam as any);
      }, 250);
    }
  }, [searchParams]);

  // ─── Fetch rutina del paciente ─────────────────────────────────────
  const fetchPatientRoutine = async (forceRefresh = false) => {
    if (!userProfile) {
      setLoading(false);
      return;
    }
    setLoading(true);

    try {
      const list = await getCachedPatientRoutine(userProfile.id, forceRefresh);

      setRutina(list);

      // Calcular ejercicios de hoy
      const hoyStr = new Date().toDateString();
      const deHoy = list.filter(item => {
        const itemFecha = getFechaDate(item.fecha);
        return itemFecha.toDateString() === hoyStr;
      });

      setTotalHoy(deHoy.length);
      setCompletadosHoy(deHoy.filter(item => item.completado).length);

      // Racha
      setRachaActual(userProfile.racha_ejercicios || 0);

    } catch (error) {
      console.error("Error cargando rutina del paciente:", error);
      alert("Error de conexión al cargar tu rutina. Verifica tu internet y vuelve a intentar.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Fetch registros de dolor del día y del historial ──────────────
  const fetchDolorHoy = async () => {
    if (!userProfile) return;
    try {
      const d = new Date();
      const hoyStr = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
      const q = query(
        collection(db, 'registros_dolor_diario'),
        where('usuario_id', '==', userProfile.id),
        where('fecha_str', '==', hoyStr)
      );
      const snapshot = await getDocs(q);
      const registros: RegistroDolorDiario[] = [];
      snapshot.forEach(d => {
        const data = d.data();
        const finalZona = data.zona || data.zona_dolor || '';
        const finalNivel = data.nivel !== undefined ? data.nivel : (data.nivel_dolor !== undefined ? data.nivel_dolor : 0);
        if (finalZona || finalNivel !== undefined) {
          registros.push({
            id: d.id,
            ...data,
            zona: finalZona,
            nivel: Number(finalNivel)
          } as RegistroDolorDiario);
        }
      });
      setRegistrosDolorHoy(registros);
    } catch (error) {
      console.error("Error cargando registros de dolor de hoy:", error);
    }
  };

  const fetchHistorialDolor = async () => {
    if (!userProfile) return;
    try {
      const q = query(
        collection(db, 'registros_dolor_diario'),
        where('usuario_id', '==', userProfile.id)
      );
      const snapshot = await getDocs(q);
      const list: RegistroDolorDiario[] = [];
      snapshot.forEach(d => {
        const data = d.data();
        const finalZona = data.zona || data.zona_dolor || '';
        const finalNivel = data.nivel !== undefined ? data.nivel : (data.nivel_dolor !== undefined ? data.nivel_dolor : 0);
        if (finalZona || finalNivel !== undefined) {
          list.push({
            id: d.id,
            ...data,
            zona: finalZona,
            nivel: Number(finalNivel)
          } as RegistroDolorDiario);
        }
      });
      list.sort((a, b) => {
        const timeA = a.fecha?.seconds || (a.fecha?.toDate ? a.fecha.toDate().getTime() : 0);
        const timeB = b.fecha?.seconds || (b.fecha?.toDate ? b.fecha.toDate().getTime() : 0);
        return timeB - timeA;
      });
      setHistorialDolor(list);
    } catch (error) {
      console.error("Error cargando historial de dolor:", error);
    }
  };

  useEffect(() => {
    const initPatientDashboard = async () => {
      await fetchPatientRoutine();
      await fetchDolorHoy();
      await fetchHistorialDolor();
    };
    initPatientDashboard();
  }, [userProfile]);

  // Ejecutar verificador de notificaciones inteligentes una vez obtenidos datos de ejercicios y dolor
  useEffect(() => {
    if (userProfile && totalHoy >= 0) {
      verificarAlertasAutomaticasPaciente(
        userProfile,
        totalHoy,
        completadosHoy,
        registrosDolorHoy.length
      ).catch(err => console.warn('Error en auto-check de notificaciones:', err));
    }
  }, [userProfile, totalHoy, completadosHoy, registrosDolorHoy.length]);

  // Fetch Bobby Recommendation
  useEffect(() => {
    const fetchBobby = async () => {
      if (!userProfile) return;
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const cacheKey = `bobbyRecommendation_${userProfile.id}_${todayStr}`;
        const cachedRec = localStorage.getItem(cacheKey);

        if (cachedRec) {
          setBobbyRecommendation(cachedRec);
          setLoadingBobby(false);
          return;
        }

        const context = `Paciente ${userProfile.nombre}, edad ${userProfile.edad || 'desconocida'}, diagnóstico principal: ${userProfile.diagnostico || 'rehabilitación general'}.`;
        const newRec = await generateBobbyRecommendation(context);
        localStorage.setItem(cacheKey, newRec);
        setBobbyRecommendation(newRec);
      } catch (error) {
        console.error("Error fetching Bobby recommendation:", error);
        setBobbyRecommendation("Recuerda que la constancia es tu mejor aliada en la rehabilitación. ¡Sigue adelante!");
      } finally {
        setLoadingBobby(false);
      }
    };
    fetchBobby();
  }, [userProfile]);

  // ─── Completar Ejercicio ───────────────────────────────────────────
  const handleCompleteExercise = async (itemId: string) => {
    if (!userProfile) return;
    try {
      const docRef = doc(db, 'progreso_pacientes', itemId);
      await updateDoc(docRef, {
        completado: true,
        fecha: Timestamp.now()
      });

      // Comprobar si acabamos de completar todos los ejercicios del día
      const newCompletados = completadosHoy + 1;
      if (newCompletados >= totalHoy && totalHoy > 0) {
        // Actualizar racha
        const userRef = doc(db, 'usuarios', userProfile.id);
        const ahora = new Date();
        const ultimaRacha = userProfile.ultima_racha_fecha?.toDate();
        let nuevaRacha = 1;

        if (ultimaRacha) {
          const ayer = new Date(ahora);
          ayer.setDate(ayer.getDate() - 1);
          const mismaFecha = ultimaRacha.toDateString() === ahora.toDateString();
          const esAyer = ultimaRacha.toDateString() === ayer.toDateString();

          if (mismaFecha) {
            nuevaRacha = rachaActual; // Ya completó hoy
          } else if (esAyer) {
            nuevaRacha = rachaActual + 1; // Día consecutivo
          }
        }

        await updateDoc(userRef, {
          racha_ejercicios: nuevaRacha,
          ultima_racha_fecha: Timestamp.now()
        });
        setRachaActual(nuevaRacha);
      }

      fetchPatientRoutine(true);
    } catch (error) {
      console.error("Error al completar ejercicio:", error);
    }
  };

  // ─── Registrar Dolor ───────────────────────────────────────────────
  const handleRegistrarDolor = async () => {
    if (!userProfile || !dolorZona) return;
    setSubmittingDolor(true);
    try {
      const d = new Date();
      const hoyStr = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
      await addDoc(collection(db, 'registros_dolor_diario'), {
        usuario_id: userProfile.id,
        fecha: Timestamp.now(),
        fecha_str: hoyStr,
        zona: dolorZona,
        zona_dolor: dolorZona,
        nivel: dolorNivel,
        nivel_dolor: dolorNivel,
        revisado: false,
      });
      setDolorRegistradoExito(true);
      setTimeout(() => setDolorRegistradoExito(false), 3000);
      await fetchDolorHoy();
      await fetchHistorialDolor();
      setDolorZona('');
      setDolorNivel(5);
    } catch (error) {
      console.error("Error registrando dolor:", error);
    } finally {
      setSubmittingDolor(false);
    }
  };

  // ─── Utilidades ────────────────────────────────────────────────────
  const calcularIMC = () => {
    if (!userProfile?.peso || !userProfile?.estatura) return '0.0';
    const alturaMetros = userProfile.estatura / 100;
    return (userProfile.peso / (alturaMetros * alturaMetros)).toFixed(1);
  };

  const getIMCColor = (imc: number) => {
    if (imc === 0) return 'text-slate-500';
    if (imc < 18.5) return 'text-amber-500';
    if (imc >= 18.5 && imc < 25) return 'text-emerald-600';
    if (imc >= 25 && imc < 30) return 'text-amber-500';
    return 'text-red-500';
  };

  // ─── Calcular colores del maniquí ──────────────────────────────────
  const zonaColorMap = useMemo(() => {
    const map: Record<string, { color: string; glow: string; label: string }> = {};
    
    // Primero, marcar zonas con dolor registrado hoy
    registrosDolorHoy.forEach(reg => {
      const nivel = reg.nivel;
      if (nivel <= 3) {
        map[reg.zona] = { color: 'rgba(251, 191, 36, 0.4)', glow: '0 0 12px rgba(251, 191, 36, 0.3)', label: `Dolor leve (${nivel}/10)` };
      } else if (nivel <= 6) {
        map[reg.zona] = { color: 'rgba(249, 115, 22, 0.5)', glow: '0 0 15px rgba(249, 115, 22, 0.4)', label: `Dolor moderado (${nivel}/10)` };
      } else {
        map[reg.zona] = { color: 'rgba(239, 68, 68, 0.5)', glow: '0 0 18px rgba(239, 68, 68, 0.5)', label: `Dolor intenso (${nivel}/10)` };
      }
    });

    // Ahora, si la zona tiene ejercicios completados hoy → verde
    const hoyStr = new Date().toDateString();
    const zonasCompletadas = new Set<string>();
    const zonasAsignadas = new Set<string>();

    rutina.forEach(item => {
      const itemFecha = getFechaDate(item.fecha);
      if (itemFecha.toDateString() === hoyStr) {
        zonasAsignadas.add(item.zonaEjercicio);
        if (item.completado) {
          zonasCompletadas.add(item.zonaEjercicio);
        }
      }
    });

    zonasCompletadas.forEach(zona => {
      // Solo marcar verde si TODOS los ejercicios de esa zona están completados
      const todosDeZona = rutina.filter(r => r.zonaEjercicio === zona && getFechaDate(r.fecha).toDateString() === hoyStr);
      const todosCompletados = todosDeZona.every(r => r.completado);
      if (todosCompletados) {
        map[zona] = { color: 'rgba(16, 185, 129, 0.45)', glow: '0 0 20px rgba(16, 185, 129, 0.4)', label: '¡Rehabilitado hoy! ✓' };
      }
    });

    return map;
  }, [registrosDolorHoy, rutina]);

  const percentProgress = totalHoy > 0 ? Math.round((completadosHoy / totalHoy) * 100) : 0;


  const getDolorLabel = (nivel: number) => {
    if (nivel === 0) return 'Sin dolor';
    if (nivel <= 3) return 'Leve';
    if (nivel <= 6) return 'Moderado';
    if (nivel <= 8) return 'Intenso';
    return 'Severo';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-full border-4 border-teal-100 border-t-teal-500 animate-spin" />
        <p className="text-slate-400 text-xs font-semibold tracking-widest uppercase">Cargando tu panel...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] bg-[#f4fbf8] text-slate-800 pt-16">

      {/* ── Layout principal: Sidebar + contenido ───────────── */}
      <div className="flex">

        {/* Sidebar glassmórfico — desktop */}
        <aside className="hidden md:flex flex-col w-64 shrink-0 fixed left-0 top-16 h-[calc(100vh-4rem)] z-20 bg-white/80 backdrop-blur-md border-r border-slate-200/80 shadow-sm p-5 gap-5">
          {/* Avatar + racha */}
          <div className="flex items-center gap-3 p-3 bg-slate-50/80 rounded-2xl border border-slate-200/60 shadow-inner">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white font-extrabold text-base shadow-sm shrink-0">
              {userProfile?.nombre?.charAt(0).toUpperCase() || 'P'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-800 truncate">{userProfile?.nombre || 'Paciente'}</p>
              <p className="text-[11px] text-amber-500 font-extrabold flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
                {rachaActual} días de racha 🔥
              </p>
            </div>
          </div>

          {/* Nav links con ScrollSpy */}
          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => scrollToSection('inicio')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
                activeSection === 'inicio'
                  ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 font-semibold'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: activeSection === 'inicio' ? "'FILL' 1" : "'FILL' 0" }}>home</span>
              Inicio
            </button>

            <button
              onClick={() => scrollToSection('rutina')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
                activeSection === 'rutina'
                  ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 font-semibold'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: activeSection === 'rutina' ? "'FILL' 1" : "'FILL' 0" }}>fitness_center</span>
              Mi Rutina
            </button>

            <button
              onClick={() => scrollToSection('diccionario')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
                activeSection === 'diccionario'
                  ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 font-semibold'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: activeSection === 'diccionario' ? "'FILL' 1" : "'FILL' 0" }}>menu_book</span>
              Diccionario
            </button>

            <button
              onClick={() => scrollToSection('progreso')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all text-left ${
                activeSection === 'progreso'
                  ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 font-semibold'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: activeSection === 'progreso' ? "'FILL' 1" : "'FILL' 0" }}>trending_up</span>
              Mi Progreso
            </button>

            <button
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100/80 transition-colors text-sm font-semibold text-left"
              onClick={() => navigate('/paciente/completar-perfil')}
            >
              <span className="material-symbols-outlined text-[20px]">person</span>
              Perfil
            </button>
          </nav>

          {/* Stats rápidos */}
          <div className="mt-auto">
            <div className="glass-card rounded-2xl p-4 space-y-2 border border-slate-200/80 bg-white/90">
              <div className="flex justify-between items-center">
                <p className="text-[10px] font-extrabold text-teal-600 uppercase tracking-wider">Progreso de hoy</p>
                <span className="text-xs font-bold text-slate-700">{percentProgress}%</span>
              </div>
              <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-700"
                  style={{ width: `${percentProgress}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-medium">{completadosHoy} de {totalHoy} ejercicios</p>
            </div>
          </div>
        </aside>

        {/* Contenido principal en flujo continuo */}
        <div className="flex-1 md:ml-64 px-4 sm:px-6 md:px-8 py-8 space-y-12 max-w-5xl">

          {/* Banner: Perfil Incompleto */}
          {userProfile && (!userProfile.cedula || !userProfile.peso || !userProfile.estatura) && (
            <div className="flex items-center gap-4 p-4.5 rounded-2xl bg-amber-50/90 border border-amber-200 shadow-sm stagger-item">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-amber-900">Tu perfil clínico está incompleto</p>
                <p className="text-xs text-amber-700 mt-0.5">Agrega tu cédula, peso y estatura para activar tu seguimiento kinesiológico.</p>
              </div>
              <button
                onClick={() => navigate('/paciente/completar-perfil')}
                className="flex-shrink-0 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-sm"
              >
                Completar
              </button>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════════════ */}
          {/* SECCIÓN 1: INICIO (PANEL GENERAL)                                    */}
          {/* ════════════════════════════════════════════════════════════════════ */}
          <section id="inicio" className="space-y-6 scroll-mt-24">
            {/* ── Banner de bienvenida estilo Stitch ─────────────────────── */}
            <div className="glass-card rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-sm bg-gradient-to-r from-teal-50/90 via-emerald-50/50 to-white border border-teal-200/60 stagger-item">
              <div className="absolute -right-16 -top-16 w-64 h-64 bg-teal-300/20 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100/80 text-teal-800 text-[11px] font-bold tracking-wider uppercase">
                    <span className="material-symbols-outlined text-[14px]">volunteer_activism</span>
                    Portal del Paciente
                  </div>
                  <h1 className="font-display font-extrabold text-2xl md:text-3xl text-slate-800 tracking-tight">
                    {getSaludo()}, <span className="text-teal-600">{userProfile?.nombre}</span>
                  </h1>
                  <p className="text-slate-500 text-xs md:text-sm max-w-lg leading-relaxed">
                    Estás en tu plan de rehabilitación personalizada. Monitorea tu progreso y registra tu evolución.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 text-xs font-extrabold border border-amber-200/60">
                      <span className="material-symbols-outlined text-[16px] text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
                      {rachaActual} Días de Racha 🔥
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-500/10 text-teal-700 text-xs font-extrabold border border-teal-200/60">
                      <span className="material-symbols-outlined text-[16px] text-teal-600" style={{ fontVariationSettings: "'FILL' 1" }}>fitness_center</span>
                      {completadosHoy}/{totalHoy} Ejercicios de Hoy
                    </span>
                  </div>
                </div>

                {/* Anillo de progreso del día */}
                <div className="glass-card p-5 rounded-2xl min-w-[210px] shrink-0 bg-white/90 border border-slate-200/80 flex items-center justify-between gap-4 shadow-sm">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">PROGRESO DEL DÍA</span>
                    <span className="text-3xl font-extrabold text-teal-600">{percentProgress}%</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {totalHoy > 0 && completadosHoy === totalHoy
                        ? '¡Meta de hoy cumplida!'
                        : `${completadosHoy} de ${totalHoy} completados`}
                    </span>
                  </div>
                  <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-slate-100"
                        strokeWidth="3.5"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-teal-500 transition-all duration-1000"
                        strokeDasharray={`${percentProgress}, 100`}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span className="material-symbols-outlined text-[18px] text-teal-600 absolute" style={{ fontVariationSettings: "'FILL' 1" }}>
                      check_circle
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Grid: Izquierda (check-in dolor + maniquí) / Derecha (semana + notas) */}
            <div className="grid md:grid-cols-5 gap-5 items-start">

              {/* Columna izquierda */}
              <div className="md:col-span-3 space-y-5">

                {/* KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="glass-card p-3.5 rounded-2xl text-center stagger-item hover:shadow-sm transition-all border border-slate-200/80 bg-white/90">
                    <span className="material-symbols-outlined text-amber-500 text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">Racha</p>
                    <p className="text-xl font-extrabold text-slate-800 mt-0.5">{rachaActual} d</p>
                  </div>
                  <div className="glass-card p-3.5 rounded-2xl text-center stagger-item hover:shadow-sm transition-all border border-slate-200/80 bg-white/90">
                    <span className="material-symbols-outlined text-teal-600 text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>event_note</span>
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">Asignados</p>
                    <p className="text-xl font-extrabold text-slate-800 mt-0.5">{rutina.length}</p>
                  </div>
                  <div className="glass-card p-3.5 rounded-2xl text-center stagger-item hover:shadow-sm transition-all border border-slate-200/80 bg-white/90">
                    <span className="material-symbols-outlined text-emerald-500 text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>task_alt</span>
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">Completados</p>
                    <p className="text-xl font-extrabold text-emerald-600 mt-0.5">{rutina.filter(r => r.completado).length}</p>
                  </div>
                  <div className="glass-card p-3.5 rounded-2xl text-center stagger-item hover:shadow-sm transition-all border border-slate-200/80 bg-white/90">
                    <span className="material-symbols-outlined text-sky-500 text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>trophy</span>
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-1">Adherencia</p>
                    <p className="text-xl font-extrabold text-slate-800 mt-0.5">
                      {rutina.length > 0 ? `${Math.round((rutina.filter(r => r.completado).length / rutina.length) * 100)}%` : '0%'}
                    </p>
                  </div>
                </div>

                {/* Check-in de Dolor EVA Interactivo */}
                <div className="glass-card rounded-3xl p-5 md:p-6 space-y-4 border border-slate-200/80 bg-white/90 shadow-sm stagger-item">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200/60 flex items-center justify-center text-rose-600 shadow-sm shrink-0">
                      <HeartPulse className="w-5 h-5 text-rose-500" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-800">Check-in Diario de Dolor (Escala EVA)</h3>
                      <p className="text-[11px] text-slate-400 font-medium">Reporta cómo evoluciona tu molestia física el día de hoy.</p>
                    </div>
                  </div>

                  {dolorRegistradoExito ? (
                    <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800">
                      <Check className="w-4 h-4 text-teal-600" />
                      <p className="text-xs font-bold">¡Registro enviado correctamente a tu fisioterapeuta!</p>
                    </div>
                  ) : (
                    <>
                      <select
                        value={dolorZona}
                        onChange={e => setDolorZona(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200/80 text-xs font-bold text-slate-700 bg-slate-50/50 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none transition-all"
                      >
                        <option value="">Selecciona la zona que te duele...</option>
                        {ATLAS_REGIONS.map(r => (
                          <option key={r.id} value={r.id}>{r.icon} {r.name}</option>
                        ))}
                      </select>

                      <div className="space-y-3 bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Intensidad de Dolor (0-10)</span>
                          <span className={`text-xs font-extrabold flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                            dolorNivel <= 3 
                              ? 'bg-teal-50 text-teal-700 border-teal-200' 
                              : dolorNivel <= 6 
                              ? 'bg-amber-50 text-amber-700 border-amber-200' 
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                            <span className="text-sm">
                              {dolorNivel <= 2 ? '😊' : dolorNivel <= 4 ? '🙂' : dolorNivel <= 6 ? '😐' : dolorNivel <= 8 ? '😰' : '😭'}
                            </span>
                            {dolorNivel}/10 — {getDolorLabel(dolorNivel)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          value={dolorNivel}
                          onChange={e => setDolorNivel(Number(e.target.value))}
                          className="eva-slider w-full cursor-pointer"
                          style={{
                            background: `linear-gradient(to right, #10b981 0%, #f59e0b 50%, #f43f5e 100%)`,
                          }}
                        />
                        <div className="flex justify-between text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">
                          <span>Sin dolor (0)</span><span>Moderado (5)</span><span>Severo (10)</span>
                        </div>
                      </div>

                      <button
                        onClick={handleRegistrarDolor}
                        disabled={!dolorZona || submittingDolor}
                        className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs font-extrabold tracking-wide shadow-md shadow-rose-500/20 hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {submittingDolor ? 'Guardando...' : 'Registrar mi dolor'}
                      </button>
                    </>
                  )}

                  {registrosDolorHoy.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Reportes de hoy</p>
                      {registrosDolorHoy.map((reg, idx) => {
                        const zoneKey = (reg.zona || '').toLowerCase().trim();
                        const regionData = ATLAS_REGIONS.find(
                          r => r.id.toLowerCase() === zoneKey || r.name.toLowerCase() === zoneKey
                        );
                        const zoneName = regionData?.name || (reg.zona ? reg.zona.charAt(0).toUpperCase() + reg.zona.slice(1) : 'Zona no especificada');
                        const zoneIcon = regionData?.icon || '📍';
                        const nivelNum = typeof reg.nivel === 'number' ? reg.nivel : 0;

                        return (
                          <div key={reg.id || idx} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 shadow-xs">
                            <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
                              <span className="text-base">{zoneIcon}</span>
                              {zoneName}
                            </span>
                            <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border ${
                              nivelNum <= 3
                                ? 'bg-teal-50 text-teal-700 border-teal-200'
                                : nivelNum <= 6
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}>
                              EVA {nivelNum}/10
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Ficha de Salud Kinesiológica (Siempre visible) */}
                <div className="glass-card rounded-3xl p-5 md:p-6 space-y-4 border border-slate-200/80 bg-white/90 shadow-sm stagger-item">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/60 flex items-center justify-center text-teal-600 shadow-xs shrink-0">
                      <FolderHeart className="h-4.5 w-4.5 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-800">Mi Ficha de Salud Kinesiológica</h3>
                      <p className="text-[11px] text-slate-400 font-medium">Información clínica base para tu tratamiento</p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 pt-1">
                    <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100">
                      <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-teal-600" /> Identificación
                      </h4>
                      <div className="space-y-1 text-xs text-slate-700 font-semibold">
                        <p>Cédula: <span className="text-slate-500 font-normal">{userProfile?.cedula || 'No registrada'}</span></p>
                        <p>Edad: <span className="text-slate-500 font-normal">{userProfile?.edad ? `${userProfile.edad} años` : 'No registrada'}</span></p>
                        <p>Sexo: <span className="text-slate-500 font-normal capitalize">{userProfile?.sexo || 'No registrado'}</span></p>
                      </div>
                    </div>

                    <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100">
                      <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-teal-600" /> Indicadores
                      </h4>
                      <div className="space-y-1 text-xs text-slate-700 font-semibold">
                        <p>Peso: <span className="text-slate-500 font-normal">{userProfile?.peso ? `${userProfile.peso} kg` : 'No registrado'}</span></p>
                        <p>Estatura: <span className="text-slate-500 font-normal">{userProfile?.estatura ? `${userProfile.estatura} cm` : 'No registrada'}</span></p>
                        <p>IMC: <span className={`font-bold ${getIMCColor(Number(calcularIMC()))}`}>{calcularIMC()} kg/m²</span></p>
                      </div>
                    </div>

                    <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 flex flex-col justify-between">
                      <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Trophy className="h-3.5 w-3.5 text-teal-600" /> Diagnóstico
                      </h4>
                      <p className="text-xs font-bold text-slate-800 bg-teal-50/80 border border-teal-200/60 p-2.5 rounded-xl">
                        {userProfile?.diagnostico || 'Evaluación médica pendiente.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Columna derecha */}
              <div className="md:col-span-2 space-y-5">

                {/* Maniquí de recuperación */}
                <div className="glass-card rounded-3xl p-5 border border-slate-200/80 bg-white/90 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-teal-600 text-[18px]">body_system</span>
                    <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Mi Cuerpo en Recuperación</h3>
                  </div>
                  <div className="relative w-full max-w-[190px] mx-auto py-2">
                    <img
                      src="/atlas/body-front-skin.png"
                      alt="Mi cuerpo en recuperación"
                      className="w-full h-auto object-contain select-none opacity-90"
                      draggable={false}
                    />
                    {BODY_ZONES_MAP.map(zone => {
                      const estado = zonaColorMap[zone.id];
                      if (!estado) return null;
                      return (
                        <div
                          key={zone.id}
                          className="absolute rounded-2xl transition-all duration-700 cursor-default group"
                          style={{
                            top: zone.clickArea?.top,
                            left: zone.clickArea?.left,
                            width: zone.clickArea?.width,
                            height: zone.clickArea?.height,
                            backgroundColor: estado.color,
                            boxShadow: estado.glow,
                          }}
                          title={estado.label}
                        >
                          <div className="absolute left-1/2 -translate-x-1/2 -top-7 px-2 py-1 bg-slate-800 text-white text-[8px] font-bold tracking-wider rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-30 shadow-md">
                            {estado.label}
                            <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-800" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 justify-center">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Dolor
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" /> Moderado
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500 inline-block" /> Rehabilitado
                    </span>
                  </div>
                </div>

                {/* Weekly Compliance Widget */}
                <div className="glass-card rounded-3xl p-5 border border-slate-200/80 bg-white/90 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Esta Semana</h3>
                    <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200/50">
                      Compliance 7 días
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 text-center">
                    {['L','M','X','J','V','S','D'].map(d => (
                      <div key={d} className="text-[10px] font-extrabold text-slate-400 mb-1">{d}</div>
                    ))}
                    {currentWeekDays.map((day, i) => {
                      const isToday = day.toDateString() === new Date().toDateString();
                      const dayStr = day.toDateString();
                      const deDia = rutina.filter(r => getFechaDate(r.fecha).toDateString() === dayStr);
                      const hasCompleted = deDia.length > 0 && deDia.every(r => r.completado);
                      const partiallyCompleted = deDia.length > 0 && deDia.some(r => r.completado);

                      return (
                        <div
                          key={i}
                          className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs font-bold transition-all ${
                            isToday
                              ? 'bg-teal-500 text-white shadow-md shadow-teal-500/30 ring-2 ring-teal-300'
                              : hasCompleted
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                              : partiallyCompleted
                              ? 'bg-amber-100 text-amber-700 border border-amber-300'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                          title={`${day.toLocaleDateString('es-ES')}: ${deDia.length} asignados (${deDia.filter(r => r.completado).length} hechos)`}
                        >
                          {hasCompleted ? '✓' : day.getDate()}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Notas de Bobby (IA) */}
                <div className="glass-card rounded-3xl p-5 border border-violet-200/60 bg-gradient-to-br from-violet-50/60 to-white shadow-sm space-y-2">
                  <div className="flex items-center gap-2 text-violet-700">
                    <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider">Recomendación de Bobby (IA)</h4>
                  </div>
                  {loadingBobby ? (
                    <div className="space-y-2 py-2">
                      <div className="h-3 bg-violet-100/80 rounded w-full animate-pulse"></div>
                      <div className="h-3 bg-violet-100/80 rounded w-5/6 animate-pulse"></div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600 italic leading-relaxed bg-white/80 p-3 rounded-2xl border border-violet-100">
                      "{bobbyRecommendation}"
                    </p>
                  )}
                </div>

              </div>
            </div>
          </section>

          {/* ════════════════════════════════════════════════════════════════════ */}
          {/* SECCIÓN 2: MI RUTINA (EJERCICIOS CON LÍMITE DE 20 + VER MÁS)          */}
          {/* ════════════════════════════════════════════════════════════════════ */}
          <section id="rutina" className="space-y-6 pt-4 scroll-mt-24">
            {/* Header Hero Mi Rutina */}
            <div className="rounded-3xl p-6 md:p-8 bg-gradient-to-r from-teal-50/90 via-emerald-50/50 to-white border border-teal-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100/90 border border-teal-200 text-teal-900 font-extrabold text-[11px] uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[14px] text-teal-700" style={{ fontVariationSettings: "'FILL' 1" }}>task_alt</span>
                  Plan de Rehabilitación Activo
                </div>
                <h2 className="text-2xl md:text-3xl font-black tracking-tight text-teal-950">
                  Mi Rutina Prescrita
                </h2>
                <p className="text-xs md:text-sm text-slate-900 font-semibold max-w-lg leading-relaxed">
                  Sigue tus ejercicios diarios con tiempos de ejecución, descansos y guías interactivas.
                </p>
              </div>

              <button
                onClick={() => navigate('/paciente/workout')}
                className="px-6 py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm transition-all shadow-lg shadow-teal-600/25 flex items-center justify-center gap-2.5 shrink-0 active:scale-95 border border-teal-500"
              >
                <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>play_circle</span>
                🚀 Iniciar Sesión Guiada de Hoy
              </button>
            </div>

            {/* Filtros de estado */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60">
                <button
                  onClick={() => setRutinaFilter('todos')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    rutinaFilter === 'todos' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Todos ({rutina.length})
                </button>
                <button
                  onClick={() => setRutinaFilter('pendientes')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    rutinaFilter === 'pendientes' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Pendientes ({rutina.filter(r => !r.completado).length})
                </button>
                <button
                  onClick={() => setRutinaFilter('completados')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    rutinaFilter === 'completados' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Completados ({rutina.filter(r => r.completado).length})
                </button>
              </div>

              {rutina.length > 20 && (
                <span className="text-xs font-bold text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                  Mostrando {showAllExercises ? rutina.length : Math.min(20, rutina.length)} de {rutina.length} ejercicios
                </span>
              )}
            </div>

            {/* Lista de ejercicios con paginación de 20 */}
            {rutina.length === 0 ? (
              <div className="glass-card p-10 rounded-3xl text-center border border-slate-200/80 bg-white/90">
                <span className="material-symbols-outlined text-slate-300 text-[48px] block mb-3">fitness_center</span>
                <p className="text-sm font-extrabold text-slate-600 uppercase tracking-wider">Aún no tienes ejercicios asignados</p>
                <p className="text-xs text-slate-400 mt-1">Tu fisioterapeuta registrará tu rutina kinesiológica aquí.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid gap-4">
                  {rutina
                    .filter(item => {
                      if (rutinaFilter === 'pendientes') return !item.completado;
                      if (rutinaFilter === 'completados') return item.completado;
                      return true;
                    })
                    .slice(0, showAllExercises ? undefined : 20)
                    .map(item => {
                      const itemFecha = getFechaDate(item.fecha);
                      const fechaFormateada = itemFecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
                      return (
                        <article
                          key={item.id}
                          className={`glass-card rounded-3xl p-5 flex flex-col sm:flex-row gap-5 items-start transition-all hover:-translate-y-0.5 hover:shadow-md border border-slate-200/80 ${
                            item.completado ? 'bg-emerald-50/70 border-emerald-200/80' : 'bg-white/90'
                          }`}
                        >
                          <div className={`w-full sm:w-36 h-28 rounded-2xl overflow-hidden flex-shrink-0 flex items-center justify-center relative shadow-inner ${
                            item.completado ? 'bg-emerald-100' : 'bg-slate-100'
                          }`}>
                            <span
                              className={`material-symbols-outlined text-[52px] ${item.completado ? 'text-emerald-500' : 'text-slate-400'}`}
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              {item.completado ? 'task_alt' : 'accessibility_new'}
                            </span>
                            <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur text-white text-[10px] font-bold px-2.5 py-0.5 rounded-lg flex items-center gap-1 shadow-sm">
                              <Clock className="w-3 h-3" />
                              {item.completado ? 'Hecho ✓' : 'Pendiente'}
                            </div>
                          </div>

                          <div className="flex-1 w-full">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider mb-1.5 ${
                                  item.completado ? 'bg-emerald-100 text-emerald-700' : 'bg-teal-50 text-teal-700 border border-teal-200/60'
                                }`}>
                                  {item.zonaEjercicio}
                                </span>
                                <h3 className={`font-extrabold text-base ${
                                  item.completado ? 'text-emerald-800 line-through' : 'text-slate-800'
                                }`}>
                                  {item.tituloEjercicio}
                                </h3>
                              </div>
                              {item.completado ? (
                                <span className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-extrabold">✓ Completado</span>
                              ) : (
                                <button
                                  onClick={() => handleCompleteExercise(item.id)}
                                  className="shrink-0 w-9 h-9 rounded-xl border-2 border-slate-200 flex items-center justify-center text-slate-300 hover:border-teal-500 hover:text-teal-500 hover:bg-teal-50 transition-all active:scale-95"
                                  title="Marcar como completado"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                            </div>

                            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.descripcionEjercicio}</p>

                            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">
                              <span className="bg-slate-100 px-2.5 py-1 rounded-lg">
                                {item.series || 3} Series × {item.repeticiones || 12} Reps
                              </span>
                              <span className="bg-slate-100 px-2.5 py-1 rounded-lg">
                                Descanso {item.descanso_segundos || 30}s
                              </span>
                              <span className="text-slate-400 font-normal ml-auto">Programado: {fechaFormateada}</span>
                            </div>

                            {!item.completado && (
                              <div className="mt-4 flex items-center gap-3">
                                {item.multimediaUrl && (
                                  <a
                                    href={item.multimediaUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200 text-xs font-bold transition-all shadow-sm"
                                  >
                                    <Video className="h-3.5 w-3.5 text-teal-600" />
                                    Ver demostración
                                  </a>
                                )}
                                <button
                                  onClick={() => navigate(`/paciente/workout?exerciseId=${item.id}`)}
                                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-white text-xs font-bold transition-all shadow-md shadow-teal-500/20 active:scale-95"
                                >
                                  <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                                  Iniciar Ejercicio
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                </div>

                {/* Control de paginación para +20 ejercicios */}
                {rutina.length > 20 && (
                  <div className="glass-card rounded-3xl p-5 border border-teal-200/70 bg-gradient-to-r from-teal-50/70 to-emerald-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                    <div>
                      <p className="text-sm font-extrabold text-slate-800">
                        {showAllExercises 
                          ? `Visualizando los ${rutina.length} ejercicios prescritos` 
                          : `Se muestran los primeros 20 ejercicios de ${rutina.length}`}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Puedes expandir la lista completa o ingresar a la sesión guiada paso a paso.
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 w-full sm:w-auto">
                      <button
                        onClick={() => setShowAllExercises(!showAllExercises)}
                        className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold text-xs transition-all shadow-xs"
                      >
                        {showAllExercises ? '▲ Mostrar menos' : `▼ Ver más (${rutina.length - 20} restantes)`}
                      </button>
                      <button
                        onClick={() => navigate('/paciente/workout')}
                        className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-extrabold text-xs transition-all shadow-md shadow-teal-500/20"
                      >
                        🚀 Sesión Guiada
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* ════════════════════════════════════════════════════════════════════ */}
          {/* SECCIÓN 3: DICCIONARIO DEL DOLOR (SECCIÓN DEDICADA INTERACTIVA)       */}
          {/* ════════════════════════════════════════════════════════════════════ */}
          <section id="diccionario" className="space-y-6 pt-4 scroll-mt-24">
            <div className="glass-card rounded-3xl overflow-hidden border border-slate-200/80 bg-white/90 shadow-sm">
              <div className="p-6 md:p-8 border-b border-slate-100 bg-gradient-to-r from-teal-50/60 to-white">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-teal-500 text-white flex items-center justify-center shadow-md shadow-teal-500/20 shrink-0">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-xl md:text-2xl text-slate-800 tracking-tight">
                      Diccionario del Dolor
                    </h2>
                    <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                      Educa y entiende tu cuerpo. Selecciona una zona anatómica y <span className="text-teal-600 font-bold">toca las tarjetas para girarlas</span>.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-5">
                  {ATLAS_REGIONS.map(r => (
                    <button
                      key={r.id}
                      onClick={() => setEduZona(r.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold tracking-wide transition-all shadow-xs ${
                        (eduZona || 'hombro') === r.id
                          ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25 scale-105'
                          : 'bg-white text-slate-600 hover:bg-slate-100/90 border border-slate-200/70'
                      }`}
                    >
                      {r.icon} {r.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 md:p-8">
                <InteractiveEduCards zona={eduZona || 'hombro'} />
              </div>
            </div>
          </section>

          {/* ════════════════════════════════════════════════════════════════════ */}
          {/* SECCIÓN 4: MI PROGRESO (CUMPLIMIENTO SEMANAL E HISTORIAL DE DOLOR)   */}
          {/* ════════════════════════════════════════════════════════════════════ */}
          <section id="progreso" className="space-y-6 pt-4 pb-16 scroll-mt-24">
            {/* Header Hero Mi Progreso */}
            <div className="glass-card rounded-3xl p-6 md:p-8 bg-white/90 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200/60 font-extrabold text-[11px] uppercase tracking-wider mb-2">
                  Evolución Kinesiológica
                </span>
                <h2 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Mi Progreso y Adherencia</h2>
                <p className="text-xs md:text-sm text-slate-500 mt-1 max-w-lg">
                  Revisa el cumplimiento de tus ejercicios y la trayectoria del nivel de dolor reportado.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                  <span className="material-symbols-outlined text-amber-500 text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-0.5">Racha Actual</p>
                  <p className="text-2xl font-black text-slate-800">{rachaActual} días 🔥</p>
                </div>
                <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-center">
                  <span className="material-symbols-outlined text-teal-600 text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>trophy</span>
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mt-0.5">Adherencia</p>
                  <p className="text-2xl font-black text-teal-600">
                    {rutina.length > 0 ? `${Math.round((rutina.filter(r => r.completado).length / rutina.length) * 100)}%` : '0%'}
                  </p>
                </div>
              </div>
            </div>

            {/* Gráfico de Adherencia Semanal (7 Columnas de barras) */}
            <div className="glass-card rounded-3xl p-6 bg-white/90 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">Cumplimiento Semanal</h3>
                  <p className="text-xs text-slate-400">Porcentaje de ejercicios realizados día a día</p>
                </div>
                <span className="px-3 py-1 rounded-xl bg-teal-50 text-teal-700 text-xs font-bold border border-teal-200/60">
                  Semana Actual (7 Días)
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-6 items-end h-56 border-b border-slate-100 pb-4">
                {currentWeekDays.map((dayObj, i) => {
                  const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
                  const dName = dayNames[i];
                  const dayStr = dayObj.toDateString();
                  const isToday = dayStr === new Date().toDateString();
                  const deDia = rutina.filter(r => getFechaDate(r.fecha).toDateString() === dayStr);
                  const compDia = deDia.filter(r => r.completado).length;
                  const pct = deDia.length > 0 ? Math.round((compDia / deDia.length) * 100) : 0;
                  const hasExercises = deDia.length > 0;

                  return (
                    <div key={dName} className="flex flex-col items-center gap-2 h-full justify-end group">
                      <span className={`text-[11px] font-extrabold transition-all ${
                        pct > 0 ? 'text-teal-600' : 'text-slate-400'
                      }`}>
                        {hasExercises ? `${pct}%` : '0%'}
                      </span>
                      <div className={`w-full max-w-[32px] rounded-xl h-full flex items-end overflow-hidden p-1 transition-all ${
                        isToday ? 'bg-teal-50 border-2 border-teal-400' : 'bg-slate-100'
                      }`}>
                        <div
                          className={`w-full rounded-lg transition-all duration-700 ${
                            pct === 100 
                              ? 'bg-gradient-to-t from-teal-500 to-emerald-400 shadow-sm shadow-emerald-500/20' 
                              : pct > 0 
                              ? 'bg-gradient-to-t from-amber-500 to-teal-400' 
                              : 'bg-transparent'
                          }`}
                          style={{ height: `${pct > 0 ? Math.max(pct, 12) : 0}%` }}
                        />
                      </div>
                      <div className="text-center">
                        <span className={`text-[11px] font-extrabold uppercase block ${
                          isToday ? 'text-teal-700 font-black' : 'text-slate-500'
                        }`}>
                          {dName}
                        </span>
                        <span className="text-[9px] text-slate-400 font-medium">
                          {dayObj.getDate()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Historial de Reportes de Dolor */}
            <div className="glass-card rounded-3xl p-6 bg-white/90 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/60 flex items-center justify-center text-rose-600 shrink-0">
                  <HeartPulse className="w-5 h-5 text-rose-500" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">Historial de Dolor Registrado</h3>
                  <p className="text-xs text-slate-400">Seguimiento cronológico de las molestias físicas notificadas</p>
                </div>
              </div>

              {historialDolor.length === 0 ? (
                <div className="p-8 text-center text-slate-400 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="material-symbols-outlined text-[36px] text-slate-300 mb-1">sentiment_satisfied</span>
                  <p className="text-xs font-bold text-slate-600">Sin dolores graves reportados</p>
                  <p className="text-[11px] text-slate-400">¡Mantén tu buena postura y técnica en cada serie!</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {historialDolor.map((reg, idx) => {
                    const zoneKey = (reg.zona || '').toLowerCase().trim();
                    const regionData = ATLAS_REGIONS.find(
                      r => r.id.toLowerCase() === zoneKey || r.name.toLowerCase() === zoneKey
                    );
                    const zoneName = regionData?.name || (reg.zona ? reg.zona.charAt(0).toUpperCase() + reg.zona.slice(1) : 'Zona no especificada');
                    const zoneIcon = regionData?.icon || '📍';
                    const nivelNum = typeof reg.nivel === 'number' ? reg.nivel : 0;

                    const getFechaTexto = (fecha: any) => {
                      const d = getFechaDate(fecha);
                      const hoy = new Date();
                      if (d.toDateString() === hoy.toDateString()) return 'Registrado hoy';
                      const ayer = new Date();
                      ayer.setDate(ayer.getDate() - 1);
                      if (d.toDateString() === ayer.toDateString()) return 'Registrado ayer';
                      return `Registrado el ${d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`;
                    };

                    return (
                      <div key={reg.id || idx} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/60 shadow-xs">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{zoneIcon}</span>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{zoneName}</p>
                            <p className="text-[10px] text-slate-400 font-medium">
                              {getFechaTexto(reg.fecha)}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs font-extrabold px-3 py-1 rounded-xl border ${
                          nivelNum <= 3
                            ? 'bg-teal-50 text-teal-700 border-teal-200'
                            : nivelNum <= 6
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          EVA {nivelNum}/10
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

        </div>
      </div>

      {/* Bottom Nav mobile con ScrollSpy */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white/90 backdrop-blur-lg border-t border-slate-200/80 flex justify-around items-center py-2 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <button
          onClick={() => scrollToSection('inicio')}
          className={`flex flex-col items-center gap-0.5 p-2 ${activeSection === 'inicio' ? 'text-teal-600 font-bold' : 'text-slate-400'}`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: activeSection === 'inicio' ? "'FILL' 1" : "'FILL' 0" }}>home</span>
          <span className="text-[9px]">Inicio</span>
        </button>
        <button
          onClick={() => scrollToSection('rutina')}
          className={`flex flex-col items-center gap-0.5 p-2 ${activeSection === 'rutina' ? 'text-teal-600 font-bold' : 'text-slate-400'}`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: activeSection === 'rutina' ? "'FILL' 1" : "'FILL' 0" }}>fitness_center</span>
          <span className="text-[9px]">Rutina</span>
        </button>
        <button
          onClick={() => scrollToSection('diccionario')}
          className={`flex flex-col items-center gap-0.5 p-2 ${activeSection === 'diccionario' ? 'text-teal-600 font-bold' : 'text-slate-400'}`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: activeSection === 'diccionario' ? "'FILL' 1" : "'FILL' 0" }}>menu_book</span>
          <span className="text-[9px]">Diccionario</span>
        </button>
        <button
          onClick={() => scrollToSection('progreso')}
          className={`flex flex-col items-center gap-0.5 p-2 ${activeSection === 'progreso' ? 'text-teal-600 font-bold' : 'text-slate-400'}`}
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: activeSection === 'progreso' ? "'FILL' 1" : "'FILL' 0" }}>trending_up</span>
          <span className="text-[9px]">Progreso</span>
        </button>
        <button onClick={() => navigate('/paciente/completar-perfil')} className="flex flex-col items-center gap-0.5 p-2 text-slate-400">
          <span className="material-symbols-outlined text-[22px]">person</span>
          <span className="text-[9px] font-bold">Perfil</span>
        </button>
      </nav>
    </div>
  );
};

export default PatientDashboard;
