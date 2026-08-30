import React, { useState, useEffect, useRef } from 'react';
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
  getDoc,
  Timestamp 
} from 'firebase/firestore';
import { ProgresoPaciente, Ejercicio } from '../firebase/types';
import { 
  CheckCircle2, 
  Play, 
  Pause, 
  SkipForward, 
  ArrowLeft, 
  Clock, 
  Video, 
  Trophy, 
  Flame, 
  Info
} from 'lucide-react';

interface EjercicioSesion extends ProgresoPaciente {
  tituloEjercicio: string;
  zonaEjercicio: string;
  descripcionEjercicio: string;
  multimediaUrl?: string;
}

type Phase = 'INITIAL_COUNTDOWN' | 'EXERCISING' | 'REST_SET' | 'REST_EXERCISE' | 'FINISHED';

const WorkoutSession: React.FC = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetExerciseId = searchParams.get('exerciseId');

  const [loading, setLoading] = useState(true);
  const [playlist, setPlaylist] = useState<EjercicioSesion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Estados de fase y timers
  const [phase, setPhase] = useState<Phase>('INITIAL_COUNTDOWN');
  const [countdown, setCountdown] = useState(5);
  const [currentSet, setCurrentSet] = useState(1);
  const [setTimer, setSetTimer] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [restTimer, setRestTimer] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [showInlineVideo, setShowInlineVideo] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);

  const timerRef = useRef<any>(null);

  // Referencia para helper de YouTube (seguro sin throw)
  const getYouTubeEmbedUrl = (url?: string) => {
    if (!url || typeof url !== 'string') return null;
    try {
      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
        const match = url.match(regExp);
        if (match && match[2].length === 11) {
          return `https://www.youtube.com/embed/${match[2]}?autoplay=1`;
        }
      }
    } catch (e) {
      console.error("Error al procesar URL de video:", e);
    }
    return null;
  };

  // Cargar ejercicios de la rutina de hoy
  useEffect(() => {
    const fetchSessionExercises = async () => {
      if (!userProfile) {
        setLoading(false);
        return;
      }
      setLoading(true);

      try {
        const patientRef = doc(db, 'usuarios', userProfile.id);
        let q = query(
          collection(db, 'progreso_pacientes'),
          where('usuario_id', '==', patientRef)
        );

        let snapshot = await getDocs(q);

        if (snapshot.empty) {
          const qStr = query(
            collection(db, 'progreso_pacientes'),
            where('usuario_id', '==', userProfile.id as any)
          );
          snapshot = await getDocs(qStr);
        }

        const list: EjercicioSesion[] = await Promise.all(
          snapshot.docs.map(async (d) => {
            const data = d.data() as ProgresoPaciente;
            let titulo = 'Ejercicio de Rehabilitación';
            let zona = 'General';
            let desc = '';
            let url = '';

            if (data.ejercicio_id) {
              try {
                let exRef: any = data.ejercicio_id;
                if (typeof exRef === 'string') {
                  exRef = doc(db, 'ejercicios', exRef);
                }
                const exDoc = await getDoc(exRef);
                if (exDoc.exists()) {
                  const exData = exDoc.data() as Ejercicio;
                  titulo = exData.titulo || titulo;
                  zona = exData.zona_anatomica || zona;
                  desc = exData.descripcion || desc;
                  url = exData.multimedia_url || url;
                }
              } catch (exErr) {
                console.error("Error al obtener detalle del ejercicio:", exErr);
              }
            }

            return {
              ...data,
              id: d.id,
              tituloEjercicio: titulo,
              zonaEjercicio: zona,
              descripcionEjercicio: desc,
              multimediaUrl: url
            };
          })
        );

        // Filtrar ejercicios de hoy no completados (o si se especificó uno)
        const hoyStr = new Date().toDateString();
        let pending = list.filter(item => {
          let itemFecha = new Date();
          if (item.fecha && typeof item.fecha.toDate === 'function') {
            itemFecha = item.fecha.toDate();
          } else if (item.fecha && (item.fecha as any) instanceof Date) {
            itemFecha = item.fecha as any;
          }
          return itemFecha.toDateString() === hoyStr;
        });

        if (pending.length === 0) {
          pending = list; // Fallback si no hay específicos de hoy
        }

        // Si venimos de un ejercicio específico, ponerlo al inicio
        if (targetExerciseId) {
          const targetIdx = pending.findIndex(e => e.id === targetExerciseId);
          if (targetIdx > 0) {
            const [target] = pending.splice(targetIdx, 1);
            pending.unshift(target);
          }
        }

        setPlaylist(pending);
        
        if (pending.length > 0) {
          setPhase('INITIAL_COUNTDOWN');
          setCountdown(5);
        } else {
          setPhase('FINISHED');
        }

      } catch (err) {
        console.error("Error al cargar la sesión:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSessionExercises();
  }, [userProfile, targetExerciseId]);

  const currentEx = playlist[currentIndex];
  const totalSets = currentEx?.series || 3;
  const repsPerSet = currentEx?.repeticiones || 12;
  const restSecondsBetweenSets = currentEx?.descanso_segundos || 45;

  // 1. Manejo del Countdown Inicial (5, 4, 3, 2, 1...)
  useEffect(() => {
    if (phase === 'INITIAL_COUNTDOWN' && hasStarted) {
      if (countdown > 0) {
        timerRef.current = setTimeout(() => setCountdown(prev => prev - 1), 1000);
      } else {
        setPhase('EXERCISING');
        setSetTimer(0);
        setCurrentSet(1);
      }
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [phase, countdown, hasStarted]);

  // 2. Timer de Ejercicio Activo
  useEffect(() => {
    if (phase === 'EXERCISING' && !isPaused) {
      timerRef.current = setInterval(() => {
        setSetTimer(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, isPaused]);

  // 3. Timer de Descanso entre Series / Ejercicios
  useEffect(() => {
    if (phase === 'REST_SET' || phase === 'REST_EXERCISE') {
      if (restTimer > 0 && !isPaused) {
        timerRef.current = setTimeout(() => setRestTimer(prev => prev - 1), 1000);
      } else if (restTimer === 0) {
        if (phase === 'REST_SET') {
          setCurrentSet(prev => prev + 1);
          setPhase('EXERCISING');
          setSetTimer(0);
        } else if (phase === 'REST_EXERCISE') {
          if (currentIndex + 1 < playlist.length) {
            setCurrentIndex(prev => prev + 1);
            setCurrentSet(1);
            setPhase('EXERCISING');
            setSetTimer(0);
          } else {
            setPhase('FINISHED');
          }
        }
      }
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [phase, restTimer, isPaused, currentIndex, playlist.length]);

  // Marcar ejercicio actual como completado en Firebase
  const markCurrentExerciseCompleted = async () => {
    if (!currentEx) return;
    try {
      await updateDoc(doc(db, 'progreso_pacientes', currentEx.id), {
        completado: true,
        fecha: Timestamp.now()
      });
      setCompletedCount(prev => prev + 1);
    } catch (err) {
      console.error("Error al guardar progreso en Firebase:", err);
    }
  };

  // Avanzar a la siguiente serie o terminar ejercicio
  const handleFinishSet = () => {
    if (currentSet < totalSets) {
      setPhase('REST_SET');
      setRestTimer(restSecondsBetweenSets);
    } else {
      // Completó todas las series del ejercicio actual
      markCurrentExerciseCompleted();
      if (currentIndex + 1 < playlist.length) {
        setPhase('REST_EXERCISE');
        setRestTimer(10); // 10 segundos para prepararse para el siguiente ejercicio
      } else {
        setPhase('FINISHED');
        // Actualizar racha del usuario en Firestore al completar toda la rutina
        if (userProfile?.id) {
          try {
            const userRef = doc(db, 'usuarios', userProfile.id);
            const ahora = new Date();
            const ultimaRacha = userProfile.ultima_racha_fecha?.toDate ? userProfile.ultima_racha_fecha.toDate() : null;
            let nuevaRacha = (userProfile.racha_ejercicios || 0) + 1;

            if (ultimaRacha) {
              const ayer = new Date(ahora);
              ayer.setDate(ayer.getDate() - 1);
              const mismaFecha = ultimaRacha.toDateString() === ahora.toDateString();
              const esAyer = ultimaRacha.toDateString() === ayer.toDateString();

              if (mismaFecha) {
                nuevaRacha = userProfile.racha_ejercicios || 1;
              } else if (esAyer) {
                nuevaRacha = (userProfile.racha_ejercicios || 0) + 1;
              } else {
                nuevaRacha = 1;
              }
            }

            updateDoc(userRef, {
              racha_ejercicios: nuevaRacha,
              ultima_racha_fecha: Timestamp.now()
            }).catch(e => console.warn('Error guardando racha:', e));
          } catch (rachaErr) {
            console.warn('Error al calcular racha:', rachaErr);
          }
        }
      }
    }
  };

  // Saltar descanso
  const handleSkipRest = () => {
    setRestTimer(0);
  };

  // Formatear segundos a MM:SS
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4fbf8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 rounded-full border-4 border-teal-200 border-t-teal-500 animate-spin mb-4" />
        <h3 className="font-extrabold text-lg text-slate-800">Preparando tu Sesión de Entrenamiento...</h3>
        <p className="text-slate-400 text-xs mt-1">Cargando prescripciones médicas e indicaciones</p>
      </div>
    );
  }

  if (playlist.length === 0) {
    return (
      <div className="min-h-screen bg-[#f4fbf8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600 mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-extrabold text-xl text-slate-800">¡Rutina Completada por Hoy!</h3>
        <p className="text-slate-500 text-xs mt-1 max-w-sm">No tienes más ejercicios pendientes por realizar hoy. ¡Gran trabajo!</p>
        <button
          onClick={() => navigate('/paciente/dashboard')}
          className="mt-6 px-6 py-3 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white font-bold text-sm transition-all shadow-md shadow-teal-500/25"
        >
          Volver al Panel
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4fbf8] text-slate-800 flex flex-col justify-between p-4 md:p-8 pt-28 md:pt-32">

      {/* Header flotante superior */}
      <header className="max-w-3xl mx-auto w-full flex items-center justify-between bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
        <button
          onClick={() => navigate('/paciente/dashboard')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Salir
        </button>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse" />
          <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
            Ejercicio {currentIndex + 1} de {playlist.length}
          </span>
        </div>

        <div className="text-xs font-extrabold text-teal-600 bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200/60">
          Serie {currentSet}/{totalSets}
        </div>
      </header>

      {/* ── FASE 1: COUNTDOWN INICIAL (5, 4, 3, 2, 1) ── */}
      {phase === 'INITIAL_COUNTDOWN' && (
        <div className="max-w-md mx-auto w-full flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <div className="relative flex items-center justify-center">
            <div className={`w-40 h-40 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white text-6xl font-black shadow-2xl shadow-teal-500/40 ${hasStarted ? 'animate-bounce' : ''}`}>
              {countdown}
            </div>
          </div>
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-teal-100 text-teal-800 font-extrabold text-xs uppercase tracking-wider mb-2">
              ¡Prepárate!
            </span>
            <h2 className="text-2xl font-extrabold text-slate-800">{currentEx?.tituloEjercicio}</h2>
            <p className="text-xs text-slate-500 mt-1 mb-6">{currentEx?.zonaEjercicio} · {totalSets} series × {repsPerSet} repeticiones</p>
            
            {!hasStarted && (
              <button 
                onClick={() => setHasStarted(true)}
                className="mt-4 px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-sm tracking-widest uppercase transition-all shadow-xl shadow-teal-500/30 flex items-center gap-2 mx-auto active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" /> Iniciar Sesión
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── FASE 2: EJERCICIO ACTIVO (HACIENDO LAS REPETICIONES) ── */}
      {phase === 'EXERCISING' && (
        <main className="max-w-3xl mx-auto w-full flex-1 flex flex-col gap-6">

          {/* Tarjeta del Ejercicio */}
          <div className="glass-card rounded-3xl p-6 md:p-8 bg-white/90 border border-slate-200/80 shadow-md space-y-6">

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="inline-block px-3 py-1 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/60 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                  {currentEx?.zonaEjercicio}
                </span>
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
                  {currentEx?.tituloEjercicio}
                </h1>
              </div>

              {currentEx?.multimediaUrl && (
                <button
                  onClick={() => setShowInlineVideo(!showInlineVideo)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-bold transition-all border border-teal-200/60 shrink-0"
                >
                  <Video className="w-4 h-4 text-teal-600" />
                  {showInlineVideo ? 'Ocultar video' : 'Ver video demostración'}
                </button>
              )}
            </div>

            {/* Video Player Integrado en la misma pantalla */}
            {currentEx?.multimediaUrl && showInlineVideo && (
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-video shadow-md border border-slate-200/80">
                {getYouTubeEmbedUrl(currentEx.multimediaUrl) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(currentEx.multimediaUrl)!}
                    title={currentEx.tituloEjercicio}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={currentEx.multimediaUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-contain"
                  />
                )}
              </div>
            )}

            {/* Panel de Timer + Indicador de Repeticiones */}
            <div className="grid sm:grid-cols-2 gap-4">

              {/* Timer de la Serie */}
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/60 text-center flex flex-col items-center justify-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-teal-600" /> TIEMPO EN SERIE
                </span>
                <span className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight font-mono">
                  {formatTime(setTimer)}
                </span>
                <button
                  onClick={() => setIsPaused(!isPaused)}
                  className="mt-3 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-100 transition-all"
                >
                  {isPaused ? <Play className="w-3.5 h-3.5 text-teal-600" /> : <Pause className="w-3.5 h-3.5 text-amber-500" />}
                  {isPaused ? 'Reanudar' : 'Pausar'}
                </button>
              </div>

              {/* Indicador de Serie y Repeticiones */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white text-center flex flex-col items-center justify-center shadow-lg shadow-teal-500/20">
                <span className="text-[10px] font-extrabold text-teal-100 uppercase tracking-widest mb-1">
                  SERIE ACTUAL
                </span>
                <span className="text-4xl md:text-5xl font-black tracking-tight">
                  {currentSet} <span className="text-xl font-bold text-teal-200">/ {totalSets}</span>
                </span>
                <span className="text-xs font-extrabold text-white/90 mt-2 bg-white/20 px-3 py-1 rounded-full">
                  Haz {repsPerSet} Repeticiones
                </span>
              </div>
            </div>

            {/* Descripción / Indicaciones del Fisioterapeuta */}
            <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-200/60 text-xs text-slate-600 leading-relaxed space-y-1">
              <span className="font-extrabold text-slate-800 flex items-center gap-1">
                <Info className="w-4 h-4 text-teal-600" /> Instrucciones del ejercicio:
              </span>
              <p>{currentEx?.descripcionEjercicio || 'Realiza el movimiento de forma controlada sin forzar el rango de dolor.'}</p>
            </div>

            {/* Botón Prominente para Finalizar Serie */}
            <button
              onClick={handleFinishSet}
              className="w-full py-4 rounded-2xl bg-teal-500 hover:bg-teal-400 text-white font-extrabold text-base tracking-wide transition-all shadow-lg shadow-teal-500/30 active:scale-98 flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              {currentSet < totalSets ? 'Completar Serie y Descansar' : 'Completar Ejercicio Completo'}
            </button>

          </div>
        </main>
      )}

      {/* ── FASE 3: DESCANSO ENTRE SERIES (REST_SET) ── */}
      {phase === 'REST_SET' && (
        <div className="max-w-md mx-auto w-full flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <div className="glass-card rounded-3xl p-8 bg-white/90 border border-slate-200/80 shadow-lg w-full space-y-6">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-xs uppercase tracking-wider">
              Tiempo de Descanso
            </span>
            <h2 className="text-2xl font-extrabold text-slate-800">Recupera la respiración</h2>

            {/* Circular Countdown */}
            <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-amber-500 transition-all duration-1000"
                  strokeDasharray={`${(restTimer / restSecondsBetweenSets) * 100}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="text-4xl font-black text-slate-800 font-mono absolute">
                {restTimer}s
              </span>
            </div>

            <p className="text-xs text-slate-500 font-medium">
              Siguiente: <span className="font-bold text-slate-700">Serie {currentSet + 1} de {totalSets}</span> ({repsPerSet} repeticiones)
            </p>

            <button
              onClick={handleSkipRest}
              className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <SkipForward className="w-4 h-4 text-slate-500" />
              Omitir descanso e iniciar serie
            </button>
          </div>
        </div>
      )}

      {/* ── FASE 4: TRANSICIÓN AL SIGUIENTE EJERCICIO (REST_EXERCISE) ── */}
      {phase === 'REST_EXERCISE' && (
        <div className="max-w-md mx-auto w-full flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <div className="glass-card rounded-3xl p-8 bg-white/90 border border-slate-200/80 shadow-lg w-full space-y-6">
            <span className="inline-block px-3 py-1 rounded-full bg-teal-100 text-teal-800 font-extrabold text-xs uppercase tracking-wider">
              ¡Excelente trabajo!
            </span>
            <h2 className="text-xl font-extrabold text-slate-800">Prepárate para el siguiente ejercicio</h2>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 text-left">
              <span className="text-[10px] font-extrabold text-teal-600 uppercase tracking-widest">SIGUIENTE</span>
              <h3 className="font-extrabold text-base text-slate-800 mt-1">{playlist[currentIndex + 1]?.tituloEjercicio}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{playlist[currentIndex + 1]?.zonaEjercicio} · {playlist[currentIndex + 1]?.series || 3} series</p>
            </div>

            <div className="text-3xl font-black text-teal-600 font-mono">
              Inicia en {restTimer}s
            </div>

            <button
              onClick={handleSkipRest}
              className="w-full py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-white font-bold text-xs transition-all shadow-md shadow-teal-500/25 flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              Iniciar Siguiente Ejercicio Ahora
            </button>
          </div>
        </div>
      )}

      {/* ── FASE 5: SESIÓN COMPLETADA (FINISHED) ── */}
      {phase === 'FINISHED' && (
        <div className="max-w-md mx-auto w-full flex-1 flex flex-col items-center justify-center text-center space-y-6 my-auto">
          <div className="glass-card rounded-3xl p-8 bg-gradient-to-b from-white to-teal-50/50 border border-teal-200/80 shadow-xl w-full space-y-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white shadow-xl shadow-teal-500/30 mx-auto animate-bounce">
              <Trophy className="w-10 h-10" />
            </div>

            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs uppercase tracking-wider mb-2">
                ¡Misión Cumplida!
              </span>
              <h2 className="text-2xl font-black text-slate-800">¡Completaste tu Entrenamiento!</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Tus datos de progreso han sido enviados a tu fisioterapeuta en tiempo real.
              </p>
            </div>

            {/* Resumen de Stats */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/60 shadow-sm text-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Ejercicios</span>
                <p className="text-2xl font-extrabold text-teal-600 mt-0.5">{completedCount || playlist.length}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/60 shadow-sm text-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Racha</span>
                <p className="text-2xl font-extrabold text-amber-500 mt-0.5 flex items-center justify-center gap-1">
                  <Flame className="w-5 h-5 fill-amber-500" />
                  {(userProfile?.racha_ejercicios || 0) + 1}d
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/paciente/dashboard')}
              className="w-full py-4 rounded-2xl bg-teal-500 hover:bg-teal-400 text-white font-extrabold text-sm transition-all shadow-lg shadow-teal-500/30 active:scale-95"
            >
              Volver al Panel Principal
            </button>
          </div>
        </div>
      )}

      {/* Footer minimalista */}
      <footer className="max-w-3xl mx-auto w-full text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-4">
        MoveCoreFisio — Sistema de Rehabilitación Kinesiológica Guiada
      </footer>
    </div>
  );
};

export default WorkoutSession;
