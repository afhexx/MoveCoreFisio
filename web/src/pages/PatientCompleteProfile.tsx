import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Weight,
  Ruler,
  CreditCard,
  Calendar,
  CheckCircle,
  Loader2,
  ArrowLeft,
  Activity,
  Eye,
  EyeOff,
  Lock,
  KeyRound,
  ShieldCheck,
  Info,
  CheckCircle2,
  XCircle
} from 'lucide-react';

import {
  validarCedulaEcuador,
  validarTelefonoEcuador,
  validarEdad,
  validarPeso,
  validarEstatura,
  validarContrasenaSegura,
  checkUnicidadCampo
} from '../utils/validationUtils';

const PatientCompleteProfile: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, refreshUserProfile } = useAuth();

  // Pre-llenar con datos existentes del perfil
  const [cedula, setCedula] = useState(userProfile?.cedula || '');
  const [edad, setEdad] = useState<string>(userProfile?.edad?.toString() || '');
  const [sexo, setSexo] = useState<'masculino' | 'femenino' | 'otro' | ''>(
    userProfile?.sexo || ''
  );
  const [peso, setPeso] = useState<string>(userProfile?.peso?.toString() || '');
  const [estatura, setEstatura] = useState<string>(
    userProfile?.estatura?.toString() || ''
  );
  const [telefono, setTelefono] = useState(userProfile?.telefono || '');
  const [fechaNacimiento, setFechaNacimiento] = useState(
    userProfile?.fecha_nacimiento || ''
  );

  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // Estados para Cambio de Contraseña y Ojo 👁️
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [changingPass, setChangingPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (!currentPassword) {
      setPassError('Por favor ingresa tu contraseña actual para reautenticarte.');
      return;
    }

    if (!newPassword) {
      setPassError('Por favor ingresa la nueva contraseña.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    const valPass = validarContrasenaSegura(newPassword);
    if (!valPass.isValid) {
      setPassError(valPass.error || 'La contraseña no cumple con los requisitos de seguridad.');
      return;
    }

    setChangingPass(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        setPassError('No se encontró una sesión activa en Firebase.');
        return;
      }

      // Reautenticar primero
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);

      // Actualizar contraseña
      await updatePassword(currentUser, newPassword);

      setPassSuccess('¡Tu contraseña ha sido actualizada con éxito! Utilízala en tu próximo inicio de sesión.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error('Error cambiando contraseña:', err);
      const code = err.code || '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setPassError('La contraseña actual ingresada es incorrecta.');
      } else if (code === 'auth/requires-recent-login') {
        setPassError('Por motivos de seguridad, cierra e inicia sesión nuevamente antes de cambiar tu clave.');
      } else {
        setPassError(`Error al actualizar la contraseña (${code}): ${err.message || 'Inténtalo de nuevo.'}`);
      }
    } finally {
      setChangingPass(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setError('');

    // 1. Validar Cédula Ecuatoriana
    const valCedula = validarCedulaEcuador(cedula);
    if (!valCedula.isValid) {
      setError(valCedula.error || 'Cédula inválida.');
      return;
    }

    // 2. Validar Edad
    const valEdad = validarEdad(Number(edad));
    if (!valEdad.isValid) {
      setError(valEdad.error || 'Edad inválida.');
      return;
    }

    // 3. Validar Peso
    const valPeso = validarPeso(Number(peso));
    if (!valPeso.isValid) {
      setError(valPeso.error || 'Peso inválido.');
      return;
    }

    // 4. Validar Estatura
    const valEstatura = validarEstatura(Number(estatura));
    if (!valEstatura.isValid) {
      setError(valEstatura.error || 'Estatura inválida.');
      return;
    }

    // 5. Validar Sexo
    if (!sexo) {
      setError('Por favor selecciona tu sexo.');
      return;
    }

    // 6. Validar Teléfono si fue ingresado
    let formattedPhone = telefono;
    if (telefono.trim()) {
      const valPhone = validarTelefonoEcuador(telefono);
      if (!valPhone.isValid) {
        setError(valPhone.error || 'Teléfono inválido.');
        return;
      }
      formattedPhone = valPhone.formatted || telefono;
    }

    setSubmitting(true);

    try {
      // 7. Verificar unicidad de Cédula y Teléfono en Firestore
      const cedulaCheck = await checkUnicidadCampo('cedula', cedula.trim(), userProfile.id);
      if (!cedulaCheck.isUnique) {
        setError(cedulaCheck.error || 'Cédula ya registrada por otro usuario.');
        setSubmitting(false);
        return;
      }

      if (formattedPhone) {
        const phoneCheck = await checkUnicidadCampo('telefono', formattedPhone, userProfile.id);
        if (!phoneCheck.isUnique) {
          setError(phoneCheck.error || 'Teléfono ya registrado por otro usuario.');
          setSubmitting(false);
          return;
        }
      }

      const userDocRef = doc(db, 'usuarios', userProfile.id);
      await updateDoc(userDocRef, {
        cedula: cedula.trim(),
        edad: Number(edad),
        sexo,
        peso: Number(peso),
        estatura: Number(estatura),
        ...(formattedPhone && { telefono: formattedPhone }),
        ...(fechaNacimiento && { fecha_nacimiento: fechaNacimiento }),
      });

      // Refrescar el perfil en el contexto global
      await refreshUserProfile();

      setDone(true);
      setTimeout(() => navigate('/paciente/dashboard'), 2000);
    } catch (err) {
      console.error('Error actualizando perfil:', err);
      setError('Ocurrió un error al guardar. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Pantalla de éxito ──────────────────────────────────────────────────────
  if (done) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6 px-6 text-center">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center shadow-2xl shadow-emerald-400/40 animate-bounce">
          <CheckCircle className="w-12 h-12 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            ¡Perfil completado!
          </h2>
          <p className="text-slate-500 mt-2 text-sm max-w-sm mx-auto">
            Tu ficha clínica ha sido guardada. Tu fisioterapeuta ya puede ver
            tu información completa.
          </p>
        </div>
        <p className="text-xs text-slate-400 font-medium">
          Redirigiendo a tu panel...
        </p>
      </div>
    );
  }

  // ── Formulario ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-[85vh] flex items-start justify-center px-4 py-12 pt-24 bg-[#f4fbf8]">
      <div className="w-full max-w-xl">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex bg-gradient-to-br from-emerald-500 to-blue-600 p-3 rounded-2xl text-white mb-4 shadow-lg shadow-emerald-500/30">
            <Activity className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">
            Completa tu ficha clínica
          </h1>
          <p className="text-slate-500 text-sm mt-2 max-w-md mx-auto">
            Estos datos permiten a tu fisioterapeuta calcular tu IMC y personalizar
            tu plan de rehabilitación.
          </p>
        </div>

        {/* Tarjeta de usuario */}
        {userProfile && (
          <div className="flex items-center gap-3 mb-6 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-extrabold text-lg">
              {userProfile.nombre.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">{userProfile.nombre}</p>
              <p className="text-[11px] text-slate-400">{userProfile.correo}</p>
            </div>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">

          {/* Cédula */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              <CreditCard className="w-3.5 h-3.5" /> Número de Cédula *
            </label>
            <input
              type="text"
              maxLength={10}
              value={cedula}
              onChange={(e) => setCedula(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Ej: 1722345673 (10 dígitos)"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-mono placeholder:text-slate-300"
              required
            />
          </div>

          {/* Edad y Sexo */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                <Calendar className="w-3.5 h-3.5" /> Edad *
              </label>
              <input
                type="number"
                value={edad}
                onChange={(e) => setEdad(e.target.value)}
                placeholder="Ej: 30"
                min={1}
                max={120}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium placeholder:text-slate-300"
                required
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                <User className="w-3.5 h-3.5" /> Sexo *
              </label>
              <select
                value={sexo}
                onChange={(e) => setSexo(e.target.value as 'masculino' | 'femenino' | 'otro')}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium"
                required
              >
                <option value="" disabled>Seleccionar...</option>
                <option value="masculino">Masculino</option>
                <option value="femenino">Femenino</option>
                <option value="otro">Otro</option>
              </select>
            </div>
          </div>

          {/* Peso y Estatura */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                <Weight className="w-3.5 h-3.5" /> Peso (kg) *
              </label>
              <input
                type="number"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
                placeholder="Ej: 70"
                min={1}
                max={300}
                step={0.1}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium placeholder:text-slate-300"
                required
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                <Ruler className="w-3.5 h-3.5" /> Estatura (cm) *
              </label>
              <input
                type="number"
                value={estatura}
                onChange={(e) => setEstatura(e.target.value)}
                placeholder="Ej: 175"
                min={50}
                max={250}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium placeholder:text-slate-300"
                required
              />
            </div>
          </div>

          {/* Vista previa IMC */}
          {Number(peso) > 0 && Number(estatura) > 0 && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-500 mb-1">
                Previsión de IMC
              </p>
              <p className="text-2xl font-extrabold text-emerald-700">
                {(Number(peso) / ((Number(estatura) / 100) ** 2)).toFixed(1)}{' '}
                <span className="text-base font-bold text-emerald-500">kg/m²</span>
              </p>
            </div>
          )}

          {/* Teléfono (opcional) */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Teléfono <span className="text-slate-300 font-normal normal-case">(opcional)</span>
            </label>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: 0991234567"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium placeholder:text-slate-300"
            />
          </div>

          {/* Fecha de nacimiento (opcional) */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Fecha de Nacimiento <span className="text-slate-300 font-normal normal-case">(opcional)</span>
            </label>
            <input
              type="date"
              value={fechaNacimiento}
              onChange={(e) => setFechaNacimiento(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-500 font-bold bg-red-50 border border-red-100 rounded-xl p-3">
              {error}
            </p>
          )}

          {/* Botones */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate('/paciente/dashboard')}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 font-bold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al panel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white text-xs font-extrabold tracking-wider uppercase shadow-md shadow-emerald-500/25 hover:shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
              {submitting ? 'Guardando...' : 'Guardar datos'}
            </button>
          </div>
        </form>

        {/* Tarjeta de Seguridad y Contraseña */}
        <form onSubmit={handlePasswordChange} className="mt-8 bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6 text-left">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-100 text-teal-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800">Seguridad & Contraseña</h2>
              <p className="text-xs text-slate-400 font-medium">Gestiona tu contraseña de acceso e información de seguridad.</p>
            </div>
          </div>

          {passError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{passError}</span>
            </div>
          )}

          {passSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{passSuccess}</span>
            </div>
          )}

          {/* Contraseña Actual */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              <Lock className="w-3.5 h-3.5" /> Contraseña Actual *
            </label>
            <div className="relative">
              <input
                type={showCurrentPass ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Ingresa tu clave actual..."
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPass(!showCurrentPass)}
                className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition-colors"
                title={showCurrentPass ? "Ocultar contraseña" : "Ver contraseña"}
              >
                {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Nueva Contraseña */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              <KeyRound className="w-3.5 h-3.5" /> Nueva Contraseña *
            </label>
            <div className="relative">
              <input
                type={showNewPass ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres..."
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium"
              />
              <button
                type="button"
                onClick={() => setShowNewPass(!showNewPass)}
                className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition-colors"
                title={showNewPass ? "Ocultar contraseña" : "Ver contraseña"}
              >
                {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Requisitos y Checklist de Contraseña en tiempo real */}
            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Requisitos para una clave segura:</p>
              <div className="flex items-center gap-2 text-xs">
                {newPassword.length >= 6 ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                <span className={newPassword.length >= 6 ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                  Mínimo 6 caracteres
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                {/[a-zA-Z]/.test(newPassword) ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                <span className={/[a-zA-Z]/.test(newPassword) ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                  Al menos una letra (a-z, A-Z)
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                {/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(newPassword) ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                <span className={/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(newPassword) ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                  Al menos un carácter especial (ej: @, #, $, !, %, *)
                </span>
              </div>
            </div>
          </div>

          {/* Confirmar Nueva Contraseña */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              <Lock className="w-3.5 h-3.5" /> Confirmar Nueva Contraseña *
            </label>
            <div className="relative">
              <input
                type={showConfirmPass ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repite la nueva clave..."
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:outline-none text-sm text-slate-700 font-medium"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPass(!showConfirmPass)}
                className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition-colors"
                title={showConfirmPass ? "Ocultar contraseña" : "Ver contraseña"}
              >
                {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={changingPass}
              className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              {changingPass ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>{changingPass ? 'Actualizando...' : 'Cambiar Contraseña'}</span>
            </button>
          </div>
        </form>

        <p className="text-center text-[11px] text-slate-400 mt-4 font-medium">
          * Campos obligatorios. Estos datos son privados y solo los verá tu fisioterapeuta.
        </p>
      </div>
    </div>
  );
};

export default PatientCompleteProfile;
