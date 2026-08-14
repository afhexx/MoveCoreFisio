import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { UserRole } from '../firebase/types';
import { Activity, Mail, Lock, User, UserPlus, LogIn, Phone, Calendar, Info, KeyRound, Send, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { 
  validarNombreCompleto, 
  validarTelefonoEcuador, 
  validarCorreoElectronico,
  validarContrasenaSegura,
  validarFechaNacimientoMinima,
  checkUnicidadCampo 
} from '../utils/validationUtils';

const Login: React.FC = () => {
  const [searchParams] = useSearchParams();
  const defaultRole = (searchParams.get('role') as UserRole) || 'paciente';

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(defaultRole);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [phone, setPhone] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [sex, setSex] = useState<'masculino' | 'femenino' | 'otro'>('masculino');

  // Estados para Recuperación de Contraseña
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetError, setResetError] = useState('');

  const navigate = useNavigate();
  const { userProfile, loading: authLoading } = useAuth();

  React.useEffect(() => {
    if (!authLoading && userProfile) {
      if (userProfile.rol === 'paciente') {
        navigate('/paciente/dashboard', { replace: true });
      } else {
        navigate('/fisioterapeuta/dashboard', { replace: true });
      }
    }
  }, [userProfile, authLoading, navigate]);

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Verificar si el usuario ya cuenta con documento registrado en Firestore
      const userDocRef = doc(db, 'usuarios', user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        // Crear documento inicial si es un usuario nuevo registrándose con Google
        await setDoc(userDocRef, {
          id: user.uid,
          nombre: user.displayName || 'Usuario Google',
          correo: user.email || '',
          rol: role || 'paciente',
          fecha_registro: Timestamp.now(),
          acepto_politicas: true,
          fecha_aceptacion: Timestamp.now(),
          telefono: user.phoneNumber || '',
          fecha_nacimiento: '',
          sexo: 'masculino'
        });
      }

      const assignedRole = userDocSnap.exists() 
        ? (userDocSnap.data()?.rol || 'paciente') 
        : (role || 'paciente');

      if (assignedRole === 'paciente') {
        navigate('/paciente/dashboard');
      } else {
        navigate('/fisioterapeuta/dashboard');
      }
    } catch (err: any) {
      console.error('Error al iniciar sesión con Google:', err);
      const code = err.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Inicios de sesión cancelados al cerrar la ventana emergente de Google.');
      } else if (code === 'auth/popup-blocked') {
        setError('El navegador bloqueó la ventana emergente de Google. Habilita las ventanas emergentes en tu navegador.');
      } else if (code === 'auth/account-exists-with-different-credential') {
        setError('Este correo electrónico ya está registrado con otro método de acceso.');
      } else {
        setError(`Error en autenticación de Google (${code}): ${err.message || 'Inténtalo de nuevo.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    const valEmail = validarCorreoElectronico(resetEmail);
    if (!valEmail.isValid) {
      setResetError(valEmail.error || 'Ingresa un correo electrónico válido.');
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim().toLowerCase());
      setResetSuccess('¡Enlace enviado! Revisa tu bandeja de entrada o carpeta de correo no deseado (spam) para restablecer tu contraseña.');
    } catch (err: any) {
      console.error('Error enviando enlace de recuperación:', err);
      if (err.code === 'auth/user-not-found') {
        setResetError('No existe ninguna cuenta registrada con este correo electrónico.');
      } else if (err.code === 'auth/invalid-email') {
        setResetError('El formato del correo electrónico no es válido.');
      } else {
        setResetError('Ocurrió un error al intentar enviar el enlace. Inténtalo nuevamente.');
      }
    } finally {
      setResetLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validar Correo Electrónico
    const valEmail = validarCorreoElectronico(email);
    if (!valEmail.isValid) {
      setError(valEmail.error || 'Correo electrónico inválido.');
      return;
    }

    if (!isLogin) {
      if (!acceptTerms) {
        setError('Debes aceptar el consentimiento informado y políticas de privacidad para registrarte.');
        return;
      }

      // Validar Nombre
      const valNombre = validarNombreCompleto(name);
      if (!valNombre.isValid) {
        setError(valNombre.error || 'Nombre inválido.');
        return;
      }

      // Validar Contraseña Segura
      const valPass = validarContrasenaSegura(password);
      if (!valPass.isValid) {
        setError(valPass.error || 'Contraseña inválida.');
        return;
      }

      // Validar Fecha de Nacimiento (mínimo 13 años)
      if (birthdate) {
        const valFecha = validarFechaNacimientoMinima(birthdate, 13);
        if (!valFecha.isValid) {
          setError(valFecha.error || 'Debes tener al menos 13 años.');
          return;
        }
      }

      // Validar Teléfono si fue ingresado
      let formattedPhone = phone;
      if (phone.trim()) {
        const valPhone = validarTelefonoEcuador(phone);
        if (!valPhone.isValid) {
          setError(valPhone.error || 'Teléfono inválido.');
          return;
        }
        formattedPhone = valPhone.formatted || phone;
      }

      // Verificar unicidad de Teléfono en Firestore
      if (formattedPhone) {
        const phoneCheck = await checkUnicidadCampo('telefono', formattedPhone);
        if (!phoneCheck.isUnique) {
          setError(phoneCheck.error || 'El teléfono ya está registrado.');
          return;
        }
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        // Iniciar Sesión
        await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
        navigate('/');
      } else {
        // Registrarse
        const valNombre = validarNombreCompleto(name);
        const valPhone = phone.trim() ? validarTelefonoEcuador(phone) : { formatted: '' };

        const userCredential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
        const user = userCredential.user;

        await updateProfile(user, { displayName: valNombre.formatted || name.trim() });

        const userDocRef = doc(db, 'usuarios', user.uid);
        await setDoc(userDocRef, {
          id: user.uid,
          nombre: valNombre.formatted || name.trim(),
          correo: email.trim().toLowerCase(),
          rol: role,
          fecha_registro: Timestamp.now(),
          acepto_politicas: true,
          fecha_aceptacion: Timestamp.now(),
          telefono: valPhone.formatted || phone.trim(),
          fecha_nacimiento: birthdate,
          sexo: sex
        });

        if (role === 'paciente') {
          navigate('/paciente/dashboard');
        } else {
          navigate('/fisioterapeuta/dashboard');
        }
      }
    } catch (err: any) {
      console.error("Error de autenticación:", err);
      const code = err.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setError('Correo o contraseña incorrectos.');
      } else if (code === 'auth/email-already-in-use') {
        setError('El correo electrónico ya está registrado.');
      } else if (code === 'auth/weak-password') {
        setError('La contraseña debe tener al menos 6 caracteres.');
      } else {
        setError(`Error (${code}): ${err.message || 'Inténtalo de nuevo.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12 pt-24 relative overflow-hidden bg-[#f4fbf8] text-slate-800">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-br from-emerald-500/5 to-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Tarjeta del Formulario */}
      <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-slate-200 bg-white relative z-10 shadow-lg">
        <div className="text-center mb-8">
          <div className="inline-flex bg-gradient-to-br from-emerald-500 to-blue-600 p-3 rounded-2xl text-white mb-4">
            <Activity className="h-6 w-6 font-bold" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-wider text-slate-800">
            {isLogin ? 'INICIAR SESIÓN' : 'CREAR CUENTA'}
          </h2>
          <p className="text-slate-500 text-xs mt-1 tracking-wide font-medium">
            {isLogin ? 'Accede a tu panel clínico y de entrenamiento' : 'Forma parte del ecosistema MoveCare Fisio'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo Nombre (Solo registro) */}
          {!isLogin && (
            <>
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Nombre Completo</label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Elena Mendoza"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                  />
                </div>
              </div>

              {/* Teléfono Móvil */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Teléfono Móvil</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="0987654321"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                  />
                </div>
              </div>

              {/* Fecha de Nacimiento */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Fecha de Nacimiento</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
                  <input
                    type="date"
                    required
                    value={birthdate}
                    onChange={(e) => setBirthdate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                  />
                </div>
              </div>

              {/* Sexo Biológico */}
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Sexo Biológico</label>
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value as any)}
                  className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                >
                  <option value="masculino">Masculino</option>
                  <option value="femenino">Femenino</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
            </>
          )}

          {/* Campo Correo */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Correo Electrónico</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="email"
                required
                placeholder="e.mendoza@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
              />
            </div>
          </div>

          {/* Campo Contraseña */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700"
              />
            </div>
            {isLogin ? (
              <div className="text-right mt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetError('');
                    setResetSuccess('');
                    setIsForgotPasswordOpen(true);
                  }}
                  className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-teal-700 font-medium mt-1.5 flex items-start gap-1 bg-teal-50/60 p-2 rounded-lg border border-teal-100">
                <Info className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                <span>La contraseña debe tener mínimo 6 caracteres, incluir letras y al menos un carácter especial (ejemplo: @, #, $, !, %, *).</span>
              </p>
            )}
          </div>

          {/* Campo Rol (Solo registro) */}
          {!isLogin && (
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Tipo de Usuario</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
              >
                <option value="paciente">Paciente (Entrenamiento y Progreso)</option>
                <option value="fisioterapeuta">Fisioterapeuta (Gestión y Asignación)</option>
              </select>
            </div>
          )}

          {/* Consentimiento Informado (Solo registro) */}
          {!isLogin && (
            <div className="flex items-start gap-2 text-left mt-3">
              <input
                type="checkbox"
                id="accept-policies"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-350 text-emerald-600 focus:ring-emerald-500 accent-emerald-500 cursor-pointer"
              />
              <label htmlFor="accept-policies" className="text-[11px] text-slate-500 font-medium leading-snug cursor-pointer">
                Acepto los términos del{' '}
                <Link to="/politica-privacidad" target="_blank" className="text-emerald-600 hover:text-emerald-700 underline font-semibold">
                  Consentimiento Informado y Política de Privacidad de Datos de Salud
                </Link>{' '}
                de MoveCare Fisio.
              </label>
            </div>
          )}

          {/* Botón de Enviar */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 py-3.5 bg-emerald-600 text-white font-extrabold tracking-widest text-xs uppercase rounded-xl neon-button-glow hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            ) : isLogin ? (
              <>
                <LogIn className="h-4.5 w-4.5" /> ACCEDER AL SISTEMA
              </>
            ) : (
              <>
                <UserPlus className="h-4.5 w-4.5" /> REGISTRAR CUENTA
              </>
            )}
          </button>

          {/* Divisor "O continúa con" */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative inline-block px-3 bg-white text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              O continúa con
            </div>
          </div>

          {/* Botón de Google Sign-In / Register */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3.5 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-3 hover:border-slate-300 disabled:opacity-50 cursor-pointer"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{isLogin ? 'Continuar con Google' : 'Registrarse con Google'}</span>
          </button>
        </form>

        {/* Cambiar entre Login y Registro */}
        <div className="mt-8 pt-6 border-t border-slate-200 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs text-slate-500 hover:text-emerald-600 transition-colors font-bold"
          >
            {isLogin ? '¿No tienes cuenta? Regístrate aquí' : '¿Ya tienes una cuenta? Inicia sesión aquí'}
          </button>
        </div>
      </div>

      {/* Modal de Recuperación de Contraseña */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-100 text-left space-y-5 relative">
            <button
              onClick={() => setIsForgotPasswordOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
              title="Cerrar modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-100 text-teal-600 flex items-center justify-center mb-2">
                <KeyRound className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-800">Recuperar Acceso</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Ingresa el correo electrónico asociado a tu cuenta y te enviaremos un enlace seguro para restablecer tu contraseña.
              </p>
            </div>

            {resetError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <Info className="w-4 h-4 text-red-500 shrink-0" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {!resetSuccess ? (
              <form onSubmit={handleSendPasswordReset} className="space-y-4">
                <div className="space-y-1 text-left">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Correo Registrado</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="ejemplo@correo.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-semibold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-3 bg-emerald-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
                >
                  {resetLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Enviar Enlace de Recuperación
                    </>
                  )}
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsForgotPasswordOpen(false)}
                className="w-full py-3 bg-slate-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl hover:bg-slate-900 transition-all"
              >
                Entendido / Volver al Inicio
              </button>
            )}

            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-[11px] text-slate-400 font-medium">
                ¿Olvidaste el correo de tu cuenta? Contacta a tu fisioterapeuta o al soporte clínico de <span className="font-bold text-slate-600">MoveCare Fisio</span>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
