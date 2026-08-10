/**
 * validationUtils.ts
 * ─────────────────────────────────────────────────────────────
 * Reglas de Validación de Datos e Identidad (Ecuador)
 * para MoveCore Fisio.
 * ─────────────────────────────────────────────────────────────
 */

import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  formatted?: string;
}

/**
 * Validar Cédula Ecuatoriana (10 dígitos con algoritmo Módulo 10)
 */
export function validarCedulaEcuador(cedulaRaw: string): ValidationResult {
  const cedula = cedulaRaw.trim();

  // 1. Debe tener exactamente 10 dígitos numéricos
  if (!/^\d{10}$/.test(cedula)) {
    return {
      isValid: false,
      error: 'La cédula debe contener exactamente 10 dígitos numéricos.'
    };
  }

  // 2. Código de Provincia (2 primeros dígitos: 01 a 24, o 30 para extranjeros)
  const provincia = parseInt(cedula.substring(0, 2), 10);
  if ((provincia < 1 || provincia > 24) && provincia !== 30) {
    return {
      isValid: false,
      error: 'El código de provincia de la cédula es inválido para Ecuador.'
    };
  }

  // 3. Tercer dígito < 6 (Persona natural)
  const tercerDigito = parseInt(cedula.charAt(2), 10);
  if (tercerDigito >= 6) {
    return {
      isValid: false,
      error: 'El tercer dígito de la cédula de persona natural debe ser menor a 6.'
    };
  }

  // 4. Algoritmo Módulo 10
  const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  const digitoVerificadorIngresado = parseInt(cedula.charAt(9), 10);

  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let valor = parseInt(cedula.charAt(i), 10) * coeficientes[i];
    if (valor >= 10) {
      valor -= 9;
    }
    suma += valor;
  }

  const decenaSuperior = Math.ceil(suma / 10) * 10;
  let digitoVerificadorCalculado = decenaSuperior - suma;
  if (digitoVerificadorCalculado === 10) {
    digitoVerificadorCalculado = 0;
  }

  if (digitoVerificadorCalculado !== digitoVerificadorIngresado) {
    return {
      isValid: false,
      error: 'La cédula ingresada no pasó la validación del último dígito verificador (Módulo 10).'
    };
  }

  return { isValid: true, formatted: cedula };
}

/**
 * Validar y Formatear Número de Teléfono / Celular Ecuatoriano (+593)
 */
export function validarTelefonoEcuador(phoneRaw: string): ValidationResult {
  if (!phoneRaw || !phoneRaw.trim()) {
    return { isValid: true, formatted: '' }; // Opcional si se deja vacío
  }

  let cleaned = phoneRaw.replace(/\s+/g, '').replace(/-/g, '');

  // Autocompletar formato +593
  if (cleaned.startsWith('09')) {
    cleaned = '+593' + cleaned.substring(1);
  } else if (cleaned.startsWith('9') && cleaned.length === 9) {
    cleaned = '+593' + cleaned;
  } else if (cleaned.startsWith('593') && !cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }

  // Validar formato estricto: +593 seguido de 9 dígitos que inician en 9
  const phoneRegex = /^\+5939\d{8}$/;
  if (!phoneRegex.test(cleaned)) {
    return {
      isValid: false,
      error: 'El teléfono debe ser un celular ecuatoriano válido con formato +593 9XXXXXXXX (ej: +593991234567).'
    };
  }

  return { isValid: true, formatted: cleaned };
}

/**
 * Validar Nombre Completo (Sin espacios al inicio, al menos 2 palabras, solo letras)
 */
export function validarNombreCompleto(nameRaw: string): ValidationResult {
  if (!nameRaw) {
    return { isValid: false, error: 'El nombre completo es obligatorio.' };
  }

  if (nameRaw.startsWith(' ')) {
    return { isValid: false, error: 'El nombre no puede comenzar con un espacio en blanco.' };
  }

  const trimmed = nameRaw.trim();

  // Solo letras, tildes y eñes
  const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
  if (!nameRegex.test(trimmed)) {
    return {
      isValid: false,
      error: 'El nombre solo puede contener letras y espacios (sin números ni símbolos).'
    };
  }

  const palabras = trimmed.split(/\s+/);
  if (palabras.length < 2) {
    return {
      isValid: false,
      error: 'Ingresa al menos un nombre y un apellido (mínimo 2 palabras).'
    };
  }

  return { isValid: true, formatted: trimmed };
}

/**
 * Validar Fecha de Nacimiento (Mínimo 13 años de edad)
 */
export function validarFechaNacimientoMinima(fechaRaw: string, minEdad = 13): ValidationResult {
  if (!fechaRaw || !fechaRaw.trim()) {
    return { isValid: true }; // Opcional si no se proporciona
  }

  const birthDate = new Date(fechaRaw);
  if (isNaN(birthDate.getTime())) {
    return { isValid: false, error: 'La fecha de nacimiento no tiene un formato válido.' };
  }

  const today = new Date();
  let edad = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    edad--;
  }

  if (edad < minEdad) {
    return {
      isValid: false,
      error: `Debes tener al menos ${minEdad} años de edad para registrarte y usar MoveCore Fisio.`
    };
  }

  if (edad > 120 || birthDate > today) {
    return {
      isValid: false,
      error: 'La fecha de nacimiento no es coherente o es futura.'
    };
  }

  return { isValid: true };
}

/**
 * Validar Correo Electrónico (Formato estricto y dominios conocidos o educativos)
 */
export function validarCorreoElectronico(emailRaw: string): ValidationResult {
  if (!emailRaw) {
    return { isValid: false, error: 'El correo electrónico es obligatorio.' };
  }

  const email = emailRaw.trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'El formato del correo electrónico es inválido.' };
  }

  const domain = email.split('@')[1];
  if (!domain || !domain.includes('.')) {
    return { isValid: false, error: 'El dominio del correo electrónico es inválido.' };
  }

  // Comprobar que no sea un dominio basura evidente (ej: x.x, test.test)
  const parts = domain.split('.');
  if (parts.some(p => p.length < 2) && !domain.endsWith('.ec')) {
    return { isValid: false, error: 'Ingresa un correo electrónico existente con un dominio válido (ej. Gmail, Outlook, Yahoo o Institucional).' };
  }

  return { isValid: true, formatted: email };
}

/**
 * Validar Contraseña Segura (Mínimo 6 caracteres, contener letras y al menos 1 carácter especial)
 */
export function validarContrasenaSegura(password: string): ValidationResult {
  if (!password || password.length < 6) {
    return { isValid: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  const tieneLetras = /[a-zA-Z]/.test(password);
  if (!tieneLetras) {
    return { isValid: false, error: 'La contraseña debe contener al menos una letra.' };
  }

  const tieneEspecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(password);
  if (!tieneEspecial) {
    return {
      isValid: false,
      error: 'La contraseña debe incluir al menos un carácter especial (ejemplo: @, #, $, !, %, *, ?).'
    };
  }

  return { isValid: true };
}

/**
 * Validar Edad (1 a 120 años)
 */
export function validarEdad(edad: number): ValidationResult {
  if (isNaN(edad) || !Number.isInteger(edad) || edad < 1 || edad > 120) {
    return {
      isValid: false,
      error: 'La edad debe ser un número entero entre 1 y 120 años.'
    };
  }
  return { isValid: true };
}

/**
 * Validar Peso (2.0 a 300.0 kg)
 */
export function validarPeso(peso: number): ValidationResult {
  if (isNaN(peso) || peso < 2.0 || peso > 300.0) {
    return {
      isValid: false,
      error: 'El peso debe estar en un rango válido de 2.0 kg a 300.0 kg.'
    };
  }
  return { isValid: true };
}

/**
 * Validar Estatura (40 a 250 cm)
 */
export function validarEstatura(estatura: number): ValidationResult {
  if (isNaN(estatura) || estatura < 40 || estatura > 250) {
    return {
      isValid: false,
      error: 'La estatura debe estar entre 40 cm y 250 cm.'
    };
  }
  return { isValid: true };
}

/**
 * Verificar Unicidad de Cédula, Teléfono o Correo en Firestore /usuarios
 */
export async function checkUnicidadCampo(
  campo: 'cedula' | 'telefono' | 'correo',
  valor: string,
  currentUserId?: string
): Promise<{ isUnique: boolean; error?: string }> {
  if (!valor || !valor.trim()) return { isUnique: true };

  try {
    const usuariosRef = collection(db, 'usuarios');
    const q = query(usuariosRef, where(campo, '==', valor.trim()));
    const snapshot = await getDocs(q);

    let isDuplicate = false;
    snapshot.forEach(docSnap => {
      if (docSnap.id !== currentUserId) {
        isDuplicate = true;
      }
    });

    if (isDuplicate) {
      const labels: Record<string, string> = {
        cedula: 'La cédula de identidad',
        telefono: 'El número de teléfono',
        correo: 'El correo electrónico'
      };
      return {
        isUnique: false,
        error: `${labels[campo]} "${valor}" ya se encuentra registrado en el sistema por otro usuario.`
      };
    }

    return { isUnique: true };
  } catch (err) {
    console.error(`Error verificando unicidad de ${campo}:`, err);
    return { isUnique: true }; // En caso de fallo de red, no bloquear de forma agresiva
  }
}
