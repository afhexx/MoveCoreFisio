import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, getDocs, Timestamp, setDoc, doc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { X, Activity, CheckCircle, Loader2, ChevronRight, ChevronLeft } from 'lucide-react';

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
  const [selectedFisio, setSelectedFisio] = useState<{ id: string; nombre: string } | null>(null);

  // Auth Data
  const [isLoginView, setIsLoginView] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [authError, setAuthError] = useState('');

  // Auto-skip Auth step if already logged in
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setDone(false);
      setSintomas('');
      setNivelDolor(5);
      setSelectedFisio(null);
      setAuthError('');
    }
  }, [isOpen]);

  // Load Physios
  useEffect(() => {
    if (isOpen && fisioterapeutas.length === 0) {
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
    }
  }, [isOpen, fisioterapeutas.length]);

  if (!isOpen) return null;

  const zoneInfo = initialRegionId && BODY_ZONES[initialRegionId] 
    ? BODY_ZONES[initialRegionId] 
    : { name: 'Zona General', emoji: '🩺' };

  const submitPreconsulta = async (userId: string, userName: string) => {
    if (!selectedFisio) return;
    try {
      await addDoc(collection(db, 'preconsultas'), {
        paciente_id: userId,
        paciente_nombre: userName,
        fisioterapeuta_id: selectedFisio.id,
        fisioterapeuta_nombre: selectedFisio.nombre,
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
        window.location.href = '/paciente/dashboard'; // Force navigation
      }, 3000);
    } catch (e) {
      console.error('Error al guardar pre-consulta:', e);
      setAuthError('Ocurrió un error al enviar tu consulta. Intenta nuevamente.');
      setSubmitting(false);
    }
  };

  const handleNext = async () => {
    if (step === 1 && sintomas.trim().length > 5) setStep(2);
    else if (step === 2 && selectedFisio) {
      if (userProfile) {
        // Already logged in, submit directly
        setSubmitting(true);
        await submitPreconsulta(userProfile.id, userProfile.nombre);
      } else {
        setStep(3);
      }
    }
  };

  const handleAuthAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);

    try {
      if (isLoginView) {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        // Obtener nombre del perfil
        const userDoc = await getDocs(query(collection(db, 'usuarios'), where('email', '==', email)));
        const uName = userDoc.docs[0]?.data()?.nombre || email;
        await submitPreconsulta(userCred.user.uid, uName);
      } else {
        if (!nombre.trim()) throw new Error('El nombre es requerido');
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        
        // Crear perfil
        const newUserProfile = {
          nombre,
          email,
          rol: 'paciente',
          fecha_registro: Timestamp.now(),
        };
        await setDoc(doc(db, 'usuarios', userCred.user.uid), newUserProfile);
        
        await submitPreconsulta(userCred.user.uid, nombre);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setAuthError('El correo ya está registrado. Por favor, inicia sesión.');
        setIsLoginView(true);
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setAuthError('Correo o contraseña incorrectos.');
      } else {
        setAuthError(err.message || 'Error de autenticación.');
      }
      setSubmitting(false);
    }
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
                  El fisioterapeuta {selectedFisio?.nombre} ha sido notificado. Redirigiendo a tu panel...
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
              {/* Paso 1: Síntomas */}
              {step === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-800">¿Qué sientes exactamente?</h2>
                    <p className="text-xs text-slate-500 mt-1">Describe tu dolor en la zona del <span className="font-bold text-slate-700">{zoneInfo.name.toLowerCase()}</span>.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <textarea
                      value={sintomas}
                      onChange={(e) => setSintomas(e.target.value)}
                      placeholder="Ej. Siento un pinchazo agudo al levantar el brazo..."
                      className="w-full h-32 p-4 rounded-2xl bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm resize-none"
                    />

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-extrabold text-slate-700">Nivel de Dolor: <span className="text-emerald-600">{nivelDolor}/10</span></label>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">{nivelDolor < 4 ? 'Leve' : nivelDolor < 8 ? 'Moderado' : 'Severo'}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={nivelDolor}
                        onChange={(e) => setNivelDolor(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 font-bold">
                        <span>Poco</span>
                        <span>Insuportable</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleNext}
                    disabled={sintomas.trim().length < 5}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-extrabold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/20"
                  >
                    Siguiente <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Paso 2: Fisioterapeuta */}
              {step === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setStep(1)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-800">Selecciona al Profesional</h2>
                      <p className="text-xs text-slate-500 mt-1">¿Quién quieres que revise tu caso?</p>
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-emerald-500 animate-spin" /></div>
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
                              <p className="text-[10px] text-slate-400 font-medium">Fisioterapeuta Especialista</p>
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

                  <button
                    onClick={handleNext}
                    disabled={!selectedFisio}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-extrabold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/20 mt-4"
                  >
                    {userProfile ? 'Enviar Consulta' : 'Siguiente'} <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Paso 3: Auth (Solo para visitantes) */}
              {step === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                  <div className="flex items-center gap-2 mb-2">
                    <button onClick={() => setStep(2)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-800">Último paso</h2>
                      <p className="text-xs text-slate-500 mt-1">
                        {isLoginView ? 'Inicia sesión para enviar tu caso' : 'Crea tu cuenta gratuita para acceder al panel'}
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleAuthAndSubmit} className="space-y-4">
                    {!isLoginView && (
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Nombre Completo</label>
                        <input
                          type="text"
                          required
                          value={nombre}
                          onChange={(e) => setNombre(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm outline-none"
                          placeholder="Ej. Juan Pérez"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Correo Electrónico</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all text-sm outline-none"
                        placeholder="tu@correo.com"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Contraseña</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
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

                    <button
                      type="submit"
                      className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-extrabold text-sm hover:opacity-90 transition-opacity shadow-md shadow-emerald-500/20"
                    >
                      {isLoginView ? 'Ingresar y Enviar' : 'Crear Cuenta y Enviar'}
                    </button>

                    <div className="text-center mt-4">
                      <button
                        type="button"
                        onClick={() => { setIsLoginView(!isLoginView); setAuthError(''); }}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                      >
                        {isLoginView ? '¿No tienes cuenta? Regístrate gratis' : '¿Ya tienes cuenta? Inicia sesión'}
                      </button>
                    </div>
                  </form>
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
