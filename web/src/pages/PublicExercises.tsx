import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Ejercicio } from '../firebase/types';
import { getCachedExercises } from '../services/dataCache';
import { Activity, Play, Lock, ChevronRight, Dumbbell, Zap, Shield, Search, RefreshCcw } from 'lucide-react';

const ZONE_ICONS: Record<string, string> = {
  rodilla: '🦵', hombro: '💪', lumbar: '⚡', cuello: '🫀',
  tobillo: '🦶', cadera: '🦴', muneca: '✋', codo: '🦾',
  dorsal: '🔝', pie: '👣', cabeza: '🧠',
};

const PublicExercises: React.FC = () => {
  const { userProfile } = useAuth();
  const { regionId } = useParams<{ regionId?: string }>();
  const [exercises, setExercises] = useState<Ejercicio[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeZone, setActiveZone] = useState<string>(regionId || 'todos');

  useEffect(() => {
    if (regionId) {
      setActiveZone(regionId);
    } else {
      setActiveZone('todos');
    }
  }, [regionId]);

  useEffect(() => {
    const fetchExercisesData = async () => {
      setLoading(true);
      try {
        const now = new Date();
        const allExercises = await getCachedExercises();
        const list: Ejercicio[] = [];
        
        allExercises.forEach(data => {
          if (!userProfile) {
            if (data.esFeatured) {
              const hasta = (data as any).featuredHasta;
              const expDate = hasta?.toDate ? hasta.toDate() : (hasta?.seconds ? new Date(hasta.seconds * 1000) : null);
              if (!expDate || expDate >= now) {
                list.push(data);
              }
            }
          } else {
            list.push(data);
          }
        });
        setExercises(list);
      } catch (e) {
        console.error('Error cargando ejercicios:', e);
        alert('Error de conexión al cargar los ejercicios. Por favor, intenta de nuevo más tarde.');
      } finally {
        setLoading(false);
      }
    };
    fetchExercisesData();
  }, [userProfile]);

  const zones = ['todos', ...Array.from(new Set(exercises.map(e => e.zona_anatomica)))];
  const filtered = activeZone === 'todos' ? exercises : exercises.filter(e => e.zona_anatomica === activeZone);

  return (
    <div className="min-h-[85vh] bg-[#f4fbf8] pt-20">

      {/* ─── Hero Banner ─────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 py-20 px-6">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-extrabold tracking-widest uppercase mb-6">
            <RefreshCcw className="w-3.5 h-3.5" />
            Vitrina Semanal
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            {userProfile ? 'Catálogo de' : 'Ejercicios de'}<br />
            <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
              {userProfile ? 'Ejercicios' : 'Rehabilitación'}
            </span>
          </h1>
          <p className="text-slate-400 text-base max-w-xl mx-auto leading-relaxed mb-8">
            {userProfile 
              ? 'Catálogo completo de ejercicios de fisioterapia elaborados por profesionales del Rumi Fisio Center.'
              : 'Selección semanal de rutinas de fisioterapia elaboradas por profesionales del Rumi Fisio Center. Totalmente gratis.'
            }
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap items-center justify-center gap-6 mb-10">
            {[
              { icon: Dumbbell, label: `${exercises.length} ejercicios esta semana` },
              { icon: Shield, label: 'Validados por fisioterapeutas' },
              { icon: Zap, label: 'Actualizado cada semana' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <Icon className="w-4 h-4 text-emerald-400" />
                {label}
              </div>
            ))}
          </div>

          {/* CTA privado (solo si no está logueado) */}
          {!userProfile && (
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <Lock className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <div className="text-left">
                <p className="text-white text-xs font-extrabold">¿Quieres el catálogo completo?</p>
                <p className="text-slate-400 text-[11px]">Regístrate gratis — sin tarjeta, sin pago.</p>
              </div>
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white text-xs font-extrabold whitespace-nowrap hover:opacity-90 transition-opacity shadow-lg shadow-emerald-500/25"
              >
                Registrarme <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ─── Filtro por zona ──────────────────────────────────────────── */}
      {!loading && exercises.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 pt-10">
          <div className="flex items-center gap-2 flex-wrap">
            {zones.map(z => (
              <button
                key={z}
                onClick={() => setActiveZone(z)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all ${
                  activeZone === z
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : 'bg-white border border-slate-200 text-slate-500 hover:border-emerald-300'
                }`}
              >
                {z !== 'todos' && <span>{ZONE_ICONS[z] || '🩺'}</span>}
                {z === 'todos' ? 'Todas las zonas' : z}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ─── Grid de ejercicios ───────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 border-2 border-emerald-300 border-t-emerald-500 rounded-full animate-spin" />
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Cargando vitrina...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 space-y-4">
            <Search className="w-12 h-12 text-slate-200 mx-auto" />
            <div>
              <p className="text-slate-500 font-extrabold text-sm">Sin ejercicios {userProfile ? 'disponibles' : 'en vitrina esta semana'}</p>
              <p className="text-slate-400 text-xs mt-1">El fisioterapeuta aún no ha publicado ejercicios destacados.</p>
            </div>
            {!userProfile && (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-extrabold hover:bg-emerald-600 transition-colors"
              >
                Acceder al catálogo completo <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(ex => (
              <ExerciseCard key={ex.id} exercise={ex} />
            ))}

            {/* Tarjeta CTA al final (solo si no está logueado) */}
            {!userProfile && (
              <div className="relative flex flex-col items-center justify-center gap-4 p-8 rounded-3xl border-2 border-dashed border-slate-200 bg-gradient-to-br from-slate-50 to-emerald-50/40 text-center group hover:border-emerald-300 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center shadow-lg shadow-emerald-400/30">
                  <Lock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-extrabold text-slate-700 text-sm">+50 ejercicios más</p>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed">Accede al catálogo completo con instrucciones HD y seguimiento de progreso.</p>
                </div>
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white text-xs font-extrabold hover:opacity-90 transition-opacity shadow-md shadow-emerald-400/25"
                >
                  Registrarme gratis <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Helper para YouTube (para ejercicios que usan enlaces de YT en lugar de MP4)
const getYouTubeEmbedUrl = (url?: string) => {
  if (!url || typeof url !== 'string') return null;
  try {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) {
        return `https://www.youtube.com/embed/${match[2]}`;
      }
    }
  } catch (e) {
    console.error("Error al procesar URL de video:", e);
  }
  return null;
};

// ─── Tarjeta de ejercicio ─────────────────────────────────────────────────────
const ExerciseCard: React.FC<{ exercise: Ejercicio }> = ({ exercise: ex }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="group bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all overflow-hidden flex flex-col">
      {/* Video / Thumbnail */}
      <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 aspect-video flex items-center justify-center overflow-hidden">
        {ex.multimedia_url ? (
          getYouTubeEmbedUrl(ex.multimedia_url) ? (
            <iframe
              src={getYouTubeEmbedUrl(ex.multimedia_url)!}
              title={ex.titulo}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={ex.multimedia_url}
              className="w-full h-full object-cover"
              controls
              preload="metadata"
            />
          )
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <Play className="w-10 h-10" />
            <span className="text-xs font-bold">Video próximamente</span>
          </div>
        )}
        {/* Zone badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase tracking-wider">
          <span>{ZONE_ICONS[ex.zona_anatomica] || '🩺'}</span>
          {ex.zona_anatomica}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col gap-3">
        <div>
          <h3 className="font-extrabold text-slate-800 text-sm leading-tight">{ex.titulo}</h3>
          <p className="text-slate-500 text-[11px] mt-1 leading-relaxed line-clamp-2">{ex.descripcion}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-extrabold uppercase tracking-wider border border-slate-200">
            {ex.tipo_lesion}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600 text-[10px] font-extrabold uppercase tracking-wider border border-emerald-100">
            {ex.instrucciones.length} pasos
          </span>
        </div>

        {/* Instrucciones expandibles */}
        {ex.instrucciones.length > 0 && (
          <div>
            <button
              onClick={() => setExpanded(e => !e)}
              className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-extrabold hover:text-emerald-700 transition-colors"
            >
              <Activity className="w-3.5 h-3.5" />
              {expanded ? 'Ocultar instrucciones' : 'Ver instrucciones'}
              <ChevronRight className={`w-3 h-3 transition-transform ${expanded ? 'rotate-90' : ''}`} />
            </button>
            {expanded && (
              <ol className="mt-3 space-y-2">
                {ex.instrucciones.map((step, i) => (
                  <li key={i} className="flex gap-2.5 text-xs text-slate-600">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-extrabold mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicExercises;
