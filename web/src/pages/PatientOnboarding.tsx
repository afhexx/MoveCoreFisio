import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { Activity, ChevronRight, ChevronLeft, UserCheck, MapPin, FileText, CheckCircle, Loader2 } from 'lucide-react';

// ─── Zonas del cuerpo disponibles para marcar el dolor ───────────────────────
const BODY_ZONES = [
  { id: 'cabeza', name: 'Cabeza', emoji: '🧠', color: 'from-purple-400 to-purple-600' },
  { id: 'cuello', name: 'Cuello / Cervical', emoji: '🫀', color: 'from-blue-400 to-blue-600' },
  { id: 'hombro', name: 'Hombro', emoji: '💪', color: 'from-sky-400 to-sky-600' },
  { id: 'codo', name: 'Codo / Antebrazo', emoji: '🦾', color: 'from-cyan-400 to-cyan-600' },
  { id: 'muneca', name: 'Muñeca / Mano', emoji: '✋', color: 'from-teal-400 to-teal-600' },
  { id: 'dorsal', name: 'Espalda Alta / Dorsal', emoji: '🔝', color: 'from-emerald-400 to-emerald-600' },
  { id: 'lumbar', name: 'Espalda Baja / Lumbar', emoji: '⚡', color: 'from-yellow-400 to-yellow-600' },
  { id: 'cadera', name: 'Cadera / Pelvis', emoji: '🦴', color: 'from-orange-400 to-orange-600' },
  { id: 'rodilla', name: 'Rodilla', emoji: '🦵', color: 'from-red-400 to-red-600' },
  { id: 'tobillo', name: 'Tobillo / Pierna', emoji: '🦶', color: 'from-pink-400 to-pink-600' },
  { id: 'pie', name: 'Pie / Talón', emoji: '👣', color: 'from-rose-400 to-rose-600' },
];

// ─── Indicador de paso ────────────────────────────────────────────────────────
const StepDot: React.FC<{ step: number; current: number; label: string }> = ({ step, current, label }) => (
  <div className="flex flex-col items-center gap-1.5">
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition-all duration-300 ${
      step < current ? 'bg-emerald-500 text-white' :
      step === current ? 'bg-gradient-to-br from-emerald-400 to-blue-500 text-white shadow-lg shadow-emerald-500/40 scale-110' :
      'bg-slate-100 text-slate-400 border border-slate-200'
    }`}>
      {step < current ? '✓' : step}
    </div>
    <span className={`text-[9px] font-bold uppercase tracking-wider hidden sm:block ${step === current ? 'text-emerald-600' : 'text-slate-400'}`}>{label}</span>
  </div>
);

// ─── Componente principal ─────────────────────────────────────────────────────
const PatientOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // Datos del formulario
  const [fisioterapeutas, setFisioterapeutas] = useState<{ id: string; nombre: string }[]>([]);
  const [selectedFisio, setSelectedFisio] = useState<{ id: string; nombre: string } | null>(null);
  const [selectedZone, setSelectedZone] = useState<{ id: string; name: string } | null>(null);
  const [nivelDolor, setNivelDolor] = useState(5);
  const [sintomas, setSintomas] = useState('');

  // Cargar fisioterapeutas desde Firebase
  useEffect(() => {
    const fetchFisios = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'usuarios'), where('rol', '==', 'fisioterapeuta'));
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map(doc => ({ id: doc.id, nombre: doc.data().nombre as string }));
        setFisioterapeutas(list);
      } catch (e) {
        console.error('Error cargando fisioterapeutas:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchFisios();
  }, []);

  const handleSubmit = async () => {
    if (!userProfile || !selectedFisio || !selectedZone) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'preconsultas'), {
        paciente_id: userProfile.id,
        paciente_nombre: userProfile.nombre,
        fisioterapeuta_id: selectedFisio.id,
        fisioterapeuta_nombre: selectedFisio.nombre,
        zona_dolor: selectedZone.id,
        zona_dolor_nombre: selectedZone.name,
        descripcion_sintomas: sintomas,
        nivel_dolor: nivelDolor,
        fecha_creacion: Timestamp.now(),
        estado: 'pendiente',
      });
      setDone(true);
      setTimeout(() => navigate('/paciente/dashboard'), 2500);
    } catch (e) {
      console.error('Error al guardar pre-consulta:', e);
    } finally {
      setSubmitting(false);
    }
  };

  const canNext = () => {
    if (step === 1) return selectedFisio !== null;
    if (step === 2) return selectedZone !== null;
    if (step === 3) return sintomas.trim().length > 5;
    return true;
  };

  // ─── Pantalla de éxito ───────────────────────────────────────────────────
  if (done) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6 px-6 text-center">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center shadow-2xl shadow-emerald-400/40 animate-bounce">
          <CheckCircle className="w-12 h-12 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">¡Pre-consulta enviada!</h2>
          <p className="text-slate-500 mt-2 text-sm max-w-sm mx-auto">
            Tu fisioterapeuta <span className="text-emerald-600 font-bold">{selectedFisio?.nombre}</span> recibirá tu información y estará listo para atenderte.
          </p>
        </div>
        <p className="text-xs text-slate-400 font-medium">Redirigiendo a tu dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-start justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex bg-gradient-to-br from-emerald-500 to-blue-600 p-3 rounded-2xl text-white mb-4 shadow-lg shadow-emerald-500/30">
            <Activity className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Cuéntanos cómo te sientes</h1>
          <p className="text-slate-500 text-sm mt-2 max-w-md mx-auto">
            En 3 pasos rápidos, tu fisioterapeuta sabrá exactamente cómo ayudarte antes de tu primera cita.
          </p>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <StepDot step={1} current={step} label="Fisioterapeuta" />
          <div className={`h-0.5 flex-1 max-w-[80px] rounded-full transition-all duration-500 ${step > 1 ? 'bg-emerald-400' : 'bg-slate-200'}`} />
          <StepDot step={2} current={step} label="Zona de dolor" />
          <div className={`h-0.5 flex-1 max-w-[80px] rounded-full transition-all duration-500 ${step > 2 ? 'bg-emerald-400' : 'bg-slate-200'}`} />
          <StepDot step={3} current={step} label="Síntomas" />
        </div>

        {/* Card del paso activo */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">

          {/* ── PASO 1: Elegir fisioterapeuta ── */}
          {step === 1 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-800">Elige tu Fisioterapeuta</h2>
                  <p className="text-xs text-slate-400 font-medium">¿Con quién tienes tu cita en el Rumi Fisio Center?</p>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                </div>
              ) : fisioterapeutas.length === 0 ? (
                <p className="text-center text-slate-400 text-sm py-8">No hay fisioterapeutas disponibles en este momento.</p>
              ) : (
                <div className="space-y-3">
                  {fisioterapeutas.map(fisio => (
                    <button
                      key={fisio.id}
                      onClick={() => setSelectedFisio(fisio)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                        selectedFisio?.id === fisio.id
                          ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-500/10'
                          : 'border-slate-200 bg-slate-50 hover:border-emerald-300 hover:bg-emerald-50/40'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-extrabold ${selectedFisio?.id === fisio.id ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'}`}>
                          {fisio.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{fisio.nombre}</p>
                          <p className="text-[11px] text-slate-400 font-medium">Fisioterapeuta · Rumi Fisio Center</p>
                        </div>
                      </div>
                      {selectedFisio?.id === fisio.id && (
                        <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-xs font-extrabold">✓</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-slate-400 mt-4 text-center">
                ¿No tienes asignado aún? Selecciona cualquiera y el centro te confirmará.
              </p>
            </div>
          )}

          {/* ── PASO 2: Zona de dolor ── */}
          {step === 2 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-800">¿Dónde sientes el dolor?</h2>
                  <p className="text-xs text-slate-400 font-medium">Selecciona la zona del cuerpo que más te molesta</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {BODY_ZONES.map(zone => (
                  <button
                    key={zone.id}
                    onClick={() => setSelectedZone(zone)}
                    className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all duration-200 text-center ${
                      selectedZone?.id === zone.id
                        ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-500/10 scale-[1.02]'
                        : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/40'
                    }`}
                  >
                    <span className="text-2xl">{zone.emoji}</span>
                    <p className={`text-xs font-extrabold leading-tight ${selectedZone?.id === zone.id ? 'text-blue-700' : 'text-slate-600'}`}>
                      {zone.name}
                    </p>
                    {selectedZone?.id === zone.id && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center">
                        <span className="text-white text-[9px] font-extrabold">✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── PASO 3: Síntomas ── */}
          {step === 3 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-800">Describe tus síntomas</h2>
                  <p className="text-xs text-slate-400 font-medium">Cuéntale a tu fisioterapeuta cómo te has sentido</p>
                </div>
              </div>

              {/* Nivel de dolor */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Nivel de Dolor</label>
                  <span className={`text-xl font-extrabold px-3 py-1 rounded-xl ${
                    nivelDolor <= 3 ? 'bg-emerald-50 text-emerald-600' :
                    nivelDolor <= 6 ? 'bg-yellow-50 text-yellow-600' :
                    'bg-red-50 text-red-600'
                  }`}>{nivelDolor}/10</span>
                </div>
                <input
                  type="range"
                  min={1} max={10}
                  value={nivelDolor}
                  onChange={e => setNivelDolor(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-emerald-500"
                  style={{
                    background: `linear-gradient(to right, ${nivelDolor <= 3 ? '#10b981' : nivelDolor <= 6 ? '#f59e0b' : '#ef4444'} ${nivelDolor * 10}%, #e2e8f0 ${nivelDolor * 10}%)`
                  }}
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5">
                  <span>😊 Sin dolor</span>
                  <span>😰 Moderado</span>
                  <span>😱 Insoportable</span>
                </div>
              </div>

              {/* Descripción */}
              <div>
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2 block">Descripción de Síntomas</label>
                <textarea
                  rows={5}
                  placeholder="Ej: Siento un dolor agudo en la parte baja de la espalda, especialmente al inclinarme hacia adelante. El dolor comenzó hace 2 semanas después de cargar objetos pesados..."
                  value={sintomas}
                  onChange={e => setSintomas(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 resize-none leading-relaxed placeholder:text-slate-300"
                />
                <p className="text-[10px] text-slate-400 mt-1.5 font-medium">{sintomas.length} caracteres — sé lo más detallado posible, esto ayuda a tu fisio a prepararse mejor.</p>
              </div>

              {/* Resumen */}
              <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">Resumen de tu Pre-consulta</p>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  <span><span className="font-bold">Fisioterapeuta:</span> {selectedFisio?.nombre}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                  <span><span className="font-bold">Zona:</span> {selectedZone?.name}</span>
                </div>
              </div>
            </div>
          )}

          {/* Navegación */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={() => step > 1 ? setStep(s => s - 1) : navigate('/paciente/dashboard')}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 font-bold transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              {step === 1 ? 'Saltar por ahora' : 'Atrás'}
            </button>

            {step < 3 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canNext()}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white text-xs font-extrabold tracking-wider uppercase shadow-md shadow-emerald-500/25 hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
              >
                Siguiente <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!canNext() || submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white text-xs font-extrabold tracking-wider uppercase shadow-md shadow-emerald-500/25 hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                {submitting ? 'Enviando...' : 'Enviar Pre-consulta'}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PatientOnboarding;
