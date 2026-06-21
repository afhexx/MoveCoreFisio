import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { X, Activity, CheckCircle, Loader2, ChevronRight, ChevronLeft, UserPlus, ArrowRight } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialRegionId: string | null;
}

const BODY_ZONES: Record<string, { name: string; emoji: string }> = {
  cabeza: { name: 'Cabeza', emoji: '🧠' },
  cuello: { name: 'Cuello / Cervical', emoji: '🫀' },
  hombro: { name: 'Hombro', emoji: '💪' },
  codo: { name: 'Codo / Antebrazo', emoji: '🦾' },
  muneca: { name: 'Muñeca / Mano', emoji: '✋' },
  dorsal: { name: 'Espalda Alta / Dorsal', emoji: '🔝' },
  lumbar: { name: 'Espalda Baja / Lumbar', emoji: '⚡' },
  cadera: { name: 'Cadera / Pelvis', emoji: '🦴' },
  rodilla: { name: 'Rodilla', emoji: '🦵' },
  tobillo: { name: 'Tobillo / Pierna', emoji: '🦶' },
  pie: { name: 'Pie / Talón', emoji: '👣' },
};

const PublicOnboardingModal: React.FC<Props> = ({ isOpen, onClose, initialRegionId }) => {
  const { userProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // Form Data
  const [sintomas, setSintomas] = useState('');
  const [nivelDolor, setNivelDolor] = useState(5);
  const [fisioterapeutas, setFisioterapeutas] = useState<{ id: string; nombre: string }[]>([]);

  // Auth Data (login quick-access)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setDone(false);
      setSintomas('');
      setNivelDolor(5);
      setAuthError('');
      setEmail('');
      setPassword('');
    }
  }, [isOpen]);

  // Load Physios in background
  useEffect(() => {
    if (isOpen && fisioterapeutas.length === 0) {
      const fetchFisios = async () => {
        setLoading(true);
        try {
          const q = query(collection(db, 'usuarios'), where('rol', '==', 'fisioterapeuta'));
          const snapshot = await getDocs(q);
          const list = snapshot.docs.map(d => ({ id: d.id, nombre: d.data().nombre as string }));
          setFisioterapeutas(list);
        } catch (e) {
          console.error('Error cargando fisioterapeutas:', e);
        } finally {
          setLoading(false);
        }
      };
      fetchFisios();
    }
  }, [isOpen, fisioterapeutas.length]);

  if (!isOpen) return null;

  const zoneInfo = initialRegionId && BODY_ZONES[initialRegionId]
    ? BODY_ZONES[initialRegionId]
    : { name: 'Zona General', emoji: '🩺' };

  const submitPreconsulta = async (userId: string, userName: string) => {
    try {
      // Auto-assign random physio
      let assignedFisio = { id: 'unassigned', nombre: 'Pendiente de asignar' };
      if (fisioterapeutas.length > 0) {
        const randomIndex = Math.floor(Math.random() * fisioterapeutas.length);
        assignedFisio = fisioterapeutas[randomIndex];
      }

      await addDoc(collection(db, 'preconsultas'), {
        paciente_id: userId,
        paciente_nombre: userName,
        fisioterapeuta_id: assignedFisio.id,
        fisioterapeuta_nombre: assignedFisio.nombre,
        zona_dolor: initialRegionId || 'general',
        zona_dolor_nombre: zoneInfo.name,
        descripcion_sintomas: sintomas,
        nivel_dolor: nivelDolor,
        fecha_creacion: Timestamp.now(),
        estado: 'pendiente',
      });

      setDone(true);
      setTimeout(() => {
        onClose();
        window.location.href = '/paciente/dashboard';
      }, 3000);
    } catch (e) {
      console.error('Error al guardar pre-consulta:', e);
      setAuthError('Ocurrió un error al enviar tu consulta. Intenta nuevamente.');
      setSubmitting(false);
    }
  };

  // For logged-in users: directly submit
  const handleNext = async () => {
    if (step === 1 && sintomas.trim().length > 5) {
      if (userProfile) {
        setSubmitting(true);
        await submitPreconsulta(userProfile.id, userProfile.nombre);
      } else {
        setStep(2);
      }
    }
  };

  // Quick login from modal (for existing users)
  const handleQuickLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDocs(query(collection(db, 'usuarios'), where('correo', '==', email)));
      const uName = userDoc.docs[0]?.data()?.nombre || email;
      await submitPreconsulta(userCred.user.uid, uName);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setAuthError('Correo o contraseña incorrectos.');
      } else {
        setAuthError(err.message || 'Error de autenticación.');
      }
      setSubmitting(false);
    }
  };

  // Redirect to full registration, saving symptom data first
  const handleGoToRegister = () => {
    // Save pending preconsulta data to sessionStorage so it can be submitted post-registration
    sessionStorage.setItem('pendingPreconsulta', JSON.stringify({
      zona_dolor: initialRegionId || 'general',
      zona_dolor_nombre: zoneInfo.name,
      descripcion_sintomas: sintomas,
      nivel_dolor: nivelDolor,
    }));
    onClose();
    window.location.href = '/login?mode=register&from=atlas';
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm">Evaluación Kinesiológica</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {zoneInfo.emoji} Zona: {zoneInfo.name}
              </p>
            </div>
          </div>
          {!done && !submitting && (
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {done ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 flex items-center justify-center shadow-inner">
                <CheckCircle className="w-10 h-10 text-emerald-500 animate-bounce" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-800">¡Recibimos tu caso!</h2>
                <p className="text-slate-500 text-sm mt-2">
                  Un especialista ha sido notificado. Redirigiendo a tu panel...
                </p>
              </div>
            </div>
          ) : submitting ? (
            <div className="text-center py-16 space-y-4">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mx-auto" />
              <p className="text-slate-500 font-bold animate-pulse text-sm">Procesando solicitud...</p>
            </div>
          ) : (
            <>
              {/* ── Paso 1: Síntomas ── */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-800">¿Qué sientes exactamente?</h2>
                    <p className="text-xs text-slate-500 mt-1">Describe tu dolor en la zona del <span className="font-bold text-slate-700">{zoneInfo.name.toLowerCase()}</span>.</p>
                  </div>

                  <div className="space-y-4">
                    <textarea
                      value={sintomas}
                      onChange={(e) => setSintomas(e.target.value)}
                      placeholder="Ej. Siento un pinchazo agudo al levantar el brazo..."
                      className="w-full h-32 p-4 rounded-2xl bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm resize-none outline-none"
                    />

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-extrabold text-slate-700">Nivel de Dolor: <span className="text-emerald-600">{nivelDolor}/10</span></label>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">{nivelDolor < 4 ? 'Leve' : nivelDolor < 8 ? 'Moderado' : 'Severo'}</span>
                      </div>
                      <input
                        type="range" min="1" max="10" value={nivelDolor}
                        onChange={(e) => setNivelDolor(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 font-bold">
                        <span>Poco</span><span>Insoportable</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleNext}
                    disabled={sintomas.trim().length < 5 || loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-extrabold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/20"
                  >
                    {userProfile ? 'Enviar Consulta' : 'Siguiente'} <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* ── Paso 2: Auth ── */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setStep(1)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-800">¿Ya tienes cuenta?</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Inicia sesión para enviar tu caso directamente.</p>
                    </div>
                  </div>

                  {/* Quick Login */}
                  <form onSubmit={handleQuickLogin} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Correo Electrónico</label>
                      <input
                        type="email" required value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm outline-none"
                        placeholder="tu@correo.com"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Contraseña</label>
                      <input
                        type="password" required minLength={6} value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm outline-none"
                        placeholder="••••••••"
                      />
                    </div>

                    {authError && (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-bold text-center">
                        {authError}
                      </div>
                    )}

                    <button type="submit" className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-extrabold text-sm hover:opacity-90 transition-opacity shadow-md shadow-emerald-500/20">
                      Ingresar y Enviar
                    </button>
                  </form>

                  {/* Divider */}
                  <div className="relative flex items-center gap-3 my-1">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">¿No tienes cuenta?</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>

                  {/* Go to full registration */}
                  <button
                    onClick={handleGoToRegister}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 border-emerald-200 bg-emerald-50 text-emerald-700 font-extrabold text-sm hover:border-emerald-400 hover:bg-emerald-100 transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    Crear cuenta completa
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="text-center text-[10px] text-slate-400 font-medium -mt-2">
                    Te pediremos teléfono, fecha de nacimiento y más datos para tu ficha clínica.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicOnboardingModal;
