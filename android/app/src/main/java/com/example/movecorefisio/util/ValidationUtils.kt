package com.example.movecorefisio.util

import kotlin.math.ceil

data class ValidationResult(
    val isValid: Boolean,
    val error: String? = null,
    val formatted: String? = null
)

object ValidationUtils {

    /**
     * Validar Cédula Ecuatoriana (10 dígitos con Módulo 10)
     */
    fun validarCedulaEcuador(cedulaRaw: String): ValidationResult {
        val cedula = cedulaRaw.trim()

        if (!cedula.matches(Regex("^\\d{10}$"))) {
            return ValidationResult(false, "La cédula debe contener exactamente 10 dígitos numéricos.")
        }

        val provincia = cedula.substring(0, 2).toIntOrNull() ?: 0
        if ((provincia < 1 || provincia > 24) && provincia != 30) {
            return ValidationResult(false, "El código de provincia de la cédula es inválido para Ecuador.")
        }

        val tercerDigito = cedula[2].digitToInt()
        if (tercerDigito >= 6) {
            return ValidationResult(false, "El tercer dígito de la cédula de persona natural debe ser menor a 6.")
        }

        val coeficientes = intArrayOf(2, 1, 2, 1, 2, 1, 2, 1, 2)
        val digitoVerificadorIngresado = cedula[9].digitToInt()

        var suma = 0
        for (i in 0..8) {
            var valor = cedula[i].digitToInt() * coeficientes[i]
            if (valor >= 10) {
                valor -= 9
            }
            suma += valor
        }

        val decenaSuperior = ceil(suma / 10.0).toInt() * 10
        var digitoVerificadorCalculado = decenaSuperior - suma
        if (digitoVerificadorCalculado == 10) {
            digitoVerificadorCalculado = 0
        }

        if (digitoVerificadorCalculado != digitoVerificadorIngresado) {
            return ValidationResult(false, "La cédula ingresada no pasó la validación del último dígito verificador (Módulo 10).")
        }

        return ValidationResult(true, formatted = cedula)
    }

    /**
     * Validar y Formatear Número de Teléfono / Celular Ecuatoriano (+593)
     */
    fun validarTelefonoEcuador(phoneRaw: String): ValidationResult {
        if (phoneRaw.isBlank()) return ValidationResult(true, formatted = "")

        var cleaned = phoneRaw.replace("\\s+".toRegex(), "").replace("-", "")

        if (cleaned.startsWith("09")) {
            cleaned = "+593" + cleaned.substring(1)
        } else if (cleaned.startsWith("9") && cleaned.length == 9) {
            cleaned = "+593" + cleaned
        } else if (cleaned.startsWith("593") && !cleaned.startsWith("+")) {
            cleaned = "+$cleaned"
        }

        if (!cleaned.matches(Regex("^\\+5939\\d{8}$"))) {
            return ValidationResult(
                false,
                "El teléfono debe ser un celular ecuatoriano válido con formato +593 9XXXXXXXX (ej: +593991234567)."
            )
        }

        return ValidationResult(true, formatted = cleaned)
    }

    /**
     * Validar Nombre Completo (Sin espacios al inicio, al menos 2 palabras, solo letras)
     */
    fun validarNombreCompleto(nameRaw: String): ValidationResult {
        if (nameRaw.isBlank()) {
            return ValidationResult(false, "El nombre completo es obligatorio.")
        }

        if (nameRaw.startsWith(" ")) {
            return ValidationResult(false, "El nombre no puede comenzar con un espacio en blanco.")
        }

        val trimmed = nameRaw.trim()

        if (!trimmed.matches(Regex("^[a-zA-ZáéíóúÁÉÍÓÚñÑ\\s]+$"))) {
            return ValidationResult(false, "El nombre solo puede contener letras y espacios (sin números ni símbolos).")
        }

        val palabras = trimmed.split(Regex("\\s+"))
        if (palabras.size < 2) {
            return ValidationResult(false, "Ingresa al menos un nombre y un apellido (mínimo 2 palabras).")
        }

        // Detectar palabras consecutivas repetidas (ej: Juan Juan)
        for (i in 0 until palabras.size - 1) {
            if (palabras[i].equals(palabras[i+1], ignoreCase = true)) {
                return ValidationResult(false, "No repitas el mismo nombre o apellido consecutivamente.")
            }
        }

        return ValidationResult(true, formatted = trimmed)
    }

    /**
     * Validar Edad (1 a 120 años)
     */
    fun validarEdad(edad: Int): ValidationResult {
        if (edad < 1 || edad > 120) {
            return ValidationResult(false, "La edad debe estar entre 1 y 120 años.")
        }
        return ValidationResult(true)
    }

    /**
     * Validar Correo Electrónico (Formato estricto y dominios conocidos)
     */
    fun validarCorreoElectronico(emailRaw: String): ValidationResult {
        if (emailRaw.isBlank()) {
            return ValidationResult(false, "El correo electrónico es obligatorio.")
        }

        val email = emailRaw.trim().lowercase()
        val emailRegex = Regex("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$")
        
        if (!emailRegex.matches(email)) {
            return ValidationResult(false, "El formato del correo electrónico es inválido.")
        }

        val domain = email.substringAfter("@", "")
        if (!domain.contains(".")) {
            return ValidationResult(false, "El dominio del correo electrónico es inválido.")
        }

        return ValidationResult(true, formatted = email)
    }

    /**
     * Validar Contraseña Segura (Mínimo 6 caracteres, letras y al menos 1 carácter especial)
     */
    fun validarContrasenaSegura(password: String): ValidationResult {
        if (password.length < 6) {
            return ValidationResult(false, "La contraseña debe tener al menos 6 caracteres.")
        }

        val tieneLetras = password.contains(Regex("[a-zA-Z]"))
        if (!tieneLetras) {
            return ValidationResult(false, "La contraseña debe contener al menos una letra.")
        }

        val tieneEspecial = password.contains(Regex("[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?~]"))
        if (!tieneEspecial) {
            return ValidationResult(
                false,
                "La contraseña debe incluir al menos un carácter especial (ej. @, #, $, !, %, *, ?)."
            )
        }

        return ValidationResult(true)
    }

    /**
     * Validar Fecha de Nacimiento (Mínimo 13 años)
     */
    fun validarFechaNacimientoMinima(fechaRaw: String, minEdad: Int = 13): ValidationResult {
        if (fechaRaw.isBlank()) return ValidationResult(true)

        return try {
            val parts = fechaRaw.split("-")
            if (parts.size == 3) {
                val year = parts[0].toInt()
                val currentYear = java.util.Calendar.getInstance().get(java.util.Calendar.YEAR)
                val edadCalculada = currentYear - year
                if (edadCalculada < minEdad) {
                    ValidationResult(false, "Debes tener al menos $minEdad años de edad para usar MoveCore Fisio.")
                } else {
                    ValidationResult(true)
                }
            } else {
                ValidationResult(true)
            }
        } catch (e: Exception) {
            ValidationResult(true)
        }
    }
}
