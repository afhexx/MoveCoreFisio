import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { UserRole } from '../firebase/types';
import { Activity, Mail, Lock, User, UserPlus, LogIn, Phone, Calendar, Info } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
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
        await signInWithEmailAndPassword(auth, email.trim(), password);
        navigate('/');
      } else {
        // Registrarse
        const valNombre = validarNombreCompleto(name);
        const valPhone = phone.trim() ? validarTelefonoEcuador(phone) : { formatted: '' };

        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const user = userCredential.user;

        await updateProfile(user, { displayName: valNombre.formatted || name.trim() });

        const userDocRef = doc(db, 'usuarios', user.uid);
        await setDoc(userDocRef, {
          id: user.uid,
          nombre: valNombre.formatted || name.trim(),
          correo: email.trim(),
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
            {!isLogin && (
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
    </div>
  );
};

export default Login;
