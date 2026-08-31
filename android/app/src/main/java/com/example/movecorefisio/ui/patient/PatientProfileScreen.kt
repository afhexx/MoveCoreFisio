package com.example.movecorefisio.ui.patient

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.patient.components.PatientScaffold
import com.example.movecorefisio.ui.patient.components.PatientTab
import java.util.Locale

import com.example.movecorefisio.ui.theme.*
import androidx.compose.ui.graphics.Brush
import androidx.compose.foundation.clickable
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Cancel
import androidx.compose.material.icons.filled.Security
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import com.google.firebase.auth.EmailAuthProvider
import com.google.firebase.auth.FirebaseAuth
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await

@Composable
fun PatientProfileScreen(
    onTabSelected: (PatientTab) -> Unit,
    onNavigateToNotifications: () -> Unit = {},
    onSignOut: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    val currentUser by viewModel.currentUser.collectAsState()
    val unreadNotificationCount by viewModel.unreadNotificationCount.collectAsState()

    val displayName = currentUser?.nombre?.takeIf { it.isNotBlank() } ?: "Paciente"
    val displayEmail = currentUser?.correo?.takeIf { it.isNotBlank() }
        ?: com.google.firebase.auth.FirebaseAuth.getInstance().currentUser?.email
        ?: "Sin correo registrado"
    val displayRole = currentUser?.rol?.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.getDefault()) else it.toString() } ?: "Paciente"
    val age = currentUser?.edad?.takeIf { it > 0 }?.let { "$it años" } ?: "No registrada"
    val sex = currentUser?.sexo?.takeIf { it.isNotBlank() } ?: "No especificado"
    val weight = currentUser?.peso?.takeIf { it > 0.0 }?.let { "$it kg" } ?: "No registrado"
    val height = currentUser?.estatura?.takeIf { it > 0.0 }?.let {
        if (it > 3.0) "${String.format(Locale.getDefault(), "%.2f", it / 100.0)} m" else "$it m"
    } ?: "No registrada"

    val imcValue = if ((currentUser?.peso ?: 0.0) > 0.0 && (currentUser?.estatura ?: 0.0) > 0.0) {
        val rawH = currentUser!!.estatura
        val h = if (rawH > 3.0) rawH / 100.0 else rawH  // Si es > 3, asumimos cm → convertir a m
        val imc = currentUser!!.peso / (h * h)
        String.format(Locale.getDefault(), "%.1f", imc)
    } else null

    val diagnosis = currentUser?.diagnostico?.takeIf { it.isNotBlank() } ?: "Evaluación kinesiológica pendiente."
    val history = currentUser?.historialClinico?.takeIf { it.isNotBlank() } ?: "Sin antecedentes clínicos registrados."

    val scope = rememberCoroutineScope()
    var showPasswordChange by remember { mutableStateOf(false) }
    var currentPassword by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var confirmPassword by remember { mutableStateOf("") }
    var showCurrentPassword by remember { mutableStateOf(false) }
    var showNewPassword by remember { mutableStateOf(false) }
    var showConfirmPassword by remember { mutableStateOf(false) }
    var passwordChangeMessage by remember { mutableStateOf<String?>(null) }
    var passwordChangeSuccess by remember { mutableStateOf(false) }
    var isChangingPassword by remember { mutableStateOf(false) }
    var resetEmailMessage by remember { mutableStateOf<String?>(null) }

    PatientScaffold(
        selectedTab = PatientTab.PROFILE,
        onTabSelected = onTabSelected,
        notificationCount = unreadNotificationCount,
        onNotificationsClick = onNavigateToNotifications,
        onSignOut = onSignOut
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Surface)
                .padding(paddingValues)
                .padding(16.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // 1. User Header Box
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .size(80.dp)
                            .background(Brush.linearGradient(listOf(Primary, Success)), shape = CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.Person,
                            contentDescription = "Avatar",
                            tint = Color.White,
                            modifier = Modifier.size(40.dp)
                        )
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = displayName,
                        style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.Bold),
                        color = TextPrimary,
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = displayEmail,
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary,
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Secondary
                    ) {
                        Text(
                            text = displayRole,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 4.dp),
                            style = MaterialTheme.typography.labelMedium,
                            color = TextPrimary
                        )
                    }
                }
            }

            // 2. Ficha Clínica / Clinical Parameters
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        text = "Ficha Clínica & Biométrica",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = TextPrimary
                    )
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = "Edad", color = TextSecondary, style = MaterialTheme.typography.labelSmall)
                            Text(text = age, color = TextPrimary, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Bold)
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = "Sexo", color = TextSecondary, style = MaterialTheme.typography.labelSmall)
                            Text(text = sex, color = TextPrimary, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Bold)
                        }
                    }
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = "Peso", color = TextSecondary, style = MaterialTheme.typography.labelSmall)
                            Text(text = weight, color = TextPrimary, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Bold)
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = "Estatura", color = TextSecondary, style = MaterialTheme.typography.labelSmall)
                            Text(text = height, color = TextPrimary, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.Bold)
                        }
                    }

                    if (imcValue != null) {
                        val imcFloat = imcValue.replace(",", ".").toFloatOrNull() ?: 0f
                        val (imcBg, imcText) = when {
                            imcFloat < 18.5f -> Sky50 to Sky600
                            imcFloat < 25f -> Teal50 to Teal700
                            imcFloat < 30f -> Amber50 to Amber700
                            else -> Rose50 to Rose700
                        }
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = imcBg
                        ) {
                            Text(
                                text = "IMC: $imcValue",
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                color = imcText,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                    
                    HorizontalDivider(color = SurfaceContainerHigh)
                    
                    Text(
                        text = "Diagnóstico Kinesiológico",
                        style = MaterialTheme.typography.titleSmall,
                        color = TextSecondary
                    )
                    Text(
                        text = diagnosis,
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextPrimary
                    )
                    
                    Spacer(modifier = Modifier.height(4.dp))
                    
                    Text(
                        text = "Historial / Antecedentes",
                        style = MaterialTheme.typography.titleSmall,
                        color = TextSecondary
                    )
                    Text(
                        text = history,
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextPrimary
                    )
                }
            }

            // 3. App Info & Settings
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        text = "Configuración de la Cuenta",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = TextPrimary
                    )
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Notificaciones de Ejercicios",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TextPrimary
                        )
                        var notificationsEnabled by remember { mutableStateOf(true) }
                        Switch(
                            checked = notificationsEnabled,
                            onCheckedChange = { notificationsEnabled = it },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = TextPrimary,
                                checkedTrackColor = Primary,
                                uncheckedThumbColor = TextSecondary,
                                uncheckedTrackColor = SurfaceContainerHigh,
                                uncheckedBorderColor = Color.Transparent
                            )
                        )
                    }
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Sincronización Clínica en Tiempo Real",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TextPrimary,
                            modifier = Modifier.weight(1f).padding(end = 8.dp)
                        )
                        Text(
                            text = "Activo",
                            style = MaterialTheme.typography.labelMedium,
                            color = Success,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "MoveCoreFisio v1.0 © Performance Luxury Care",
                        style = MaterialTheme.typography.labelSmall,
                        color = TextSecondary,
                        modifier = Modifier.align(Alignment.CenterHorizontally)
                    )
                }
            }

            // 3.5 Seguridad de la Cuenta
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Security,
                            contentDescription = null,
                            tint = Primary,
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Seguridad de la Cuenta",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                            color = TextPrimary
                        )
                    }

                    // Toggle to show/hide password change form
                    GlassButton(
                        text = if (showPasswordChange) "Cancelar Cambio" else "Cambiar Contraseña",
                        onClick = {
                            showPasswordChange = !showPasswordChange
                            if (!showPasswordChange) {
                                currentPassword = ""
                                newPassword = ""
                                confirmPassword = ""
                                passwordChangeMessage = null
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (showPasswordChange) {
                        // Current password field
                        OutlinedTextField(
                            value = currentPassword,
                            onValueChange = { currentPassword = it },
                            label = { Text("Contraseña Actual") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            visualTransformation = if (showCurrentPassword) VisualTransformation.None else PasswordVisualTransformation(),
                            trailingIcon = {
                                IconButton(onClick = { showCurrentPassword = !showCurrentPassword }) {
                                    Icon(
                                        imageVector = if (showCurrentPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                        contentDescription = if (showCurrentPassword) "Ocultar" else "Mostrar"
                                    )
                                }
                            },
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = Primary,
                                unfocusedBorderColor = SurfaceContainerHigh
                            )
                        )

                        // New password field
                        OutlinedTextField(
                            value = newPassword,
                            onValueChange = { newPassword = it },
                            label = { Text("Nueva Contraseña") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            visualTransformation = if (showNewPassword) VisualTransformation.None else PasswordVisualTransformation(),
                            trailingIcon = {
                                IconButton(onClick = { showNewPassword = !showNewPassword }) {
                                    Icon(
                                        imageVector = if (showNewPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                        contentDescription = if (showNewPassword) "Ocultar" else "Mostrar"
                                    )
                                }
                            },
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = Primary,
                                unfocusedBorderColor = SurfaceContainerHigh
                            )
                        )

                        // Confirm password field
                        OutlinedTextField(
                            value = confirmPassword,
                            onValueChange = { confirmPassword = it },
                            label = { Text("Confirmar Nueva Contraseña") },
                            modifier = Modifier.fillMaxWidth(),
                            singleLine = true,
                            visualTransformation = if (showConfirmPassword) VisualTransformation.None else PasswordVisualTransformation(),
                            trailingIcon = {
                                IconButton(onClick = { showConfirmPassword = !showConfirmPassword }) {
                                    Icon(
                                        imageVector = if (showConfirmPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                        contentDescription = if (showConfirmPassword) "Ocultar" else "Mostrar"
                                    )
                                }
                            },
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = Primary,
                                unfocusedBorderColor = SurfaceContainerHigh
                            )
                        )

                        // Password requirements checklist
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            val hasMinLength = newPassword.length >= 6
                            val hasLetter = newPassword.contains(Regex("[a-zA-Z]"))
                            val hasSpecial = newPassword.contains(Regex("[!@#\$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?~]"))
                            val passwordsMatch = newPassword == confirmPassword && newPassword.isNotEmpty()

                            listOf(
                                "Mínimo 6 caracteres" to hasMinLength,
                                "Al menos una letra" to hasLetter,
                                "Al menos un carácter especial" to hasSpecial,
                                "Las contraseñas coinciden" to passwordsMatch
                            ).forEach { (label, met) ->
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = if (met) Icons.Default.CheckCircle else Icons.Default.Cancel,
                                        contentDescription = null,
                                        tint = if (met) Success else TextSecondary,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = label,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (met) Success else TextSecondary
                                    )
                                }
                            }
                        }

                        // Submit button
                        val canSubmit = newPassword.length >= 6 &&
                            newPassword.contains(Regex("[a-zA-Z]")) &&
                            newPassword.contains(Regex("[!@#\$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?~]")) &&
                            newPassword == confirmPassword &&
                            currentPassword.isNotBlank() &&
                            !isChangingPassword

                        Button(
                            onClick = {
                                scope.launch {
                                    isChangingPassword = true
                                    passwordChangeMessage = null
                                    try {
                                        val user = FirebaseAuth.getInstance().currentUser
                                        if (user?.email != null) {
                                            val credential = EmailAuthProvider.getCredential(user.email!!, currentPassword)
                                            user.reauthenticate(credential).await()
                                            user.updatePassword(newPassword).await()
                                            passwordChangeSuccess = true
                                            passwordChangeMessage = "Contraseña actualizada exitosamente."
                                            currentPassword = ""
                                            newPassword = ""
                                            confirmPassword = ""
                                            showPasswordChange = false
                                        }
                                    } catch (e: Exception) {
                                        passwordChangeSuccess = false
                                        passwordChangeMessage = when {
                                            e.message?.contains("wrong-password") == true ||
                                            e.message?.contains("invalid-credential") == true ->
                                                "La contraseña actual es incorrecta."
                                            e.message?.contains("requires-recent-login") == true ->
                                                "Por seguridad, cierra e inicia sesión nuevamente."
                                            else -> "Error: ${e.message}"
                                        }
                                    } finally {
                                        isChangingPassword = false
                                    }
                                }
                            },
                            enabled = canSubmit,
                            modifier = Modifier.fillMaxWidth().height(48.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Primary),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            if (isChangingPassword) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(20.dp),
                                    color = Color.White,
                                    strokeWidth = 2.dp
                                )
                            } else {
                                Text("Actualizar Contraseña", fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    // Password change result message
                    if (passwordChangeMessage != null) {
                        Text(
                            text = passwordChangeMessage!!,
                            color = if (passwordChangeSuccess) Success else Rose700,
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.SemiBold
                        )
                    }

                    HorizontalDivider(color = SurfaceContainerHigh)

                    // Forgot password / Reset
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                val email = FirebaseAuth.getInstance().currentUser?.email
                                if (email != null) {
                                    FirebaseAuth.getInstance().sendPasswordResetEmail(email)
                                        .addOnSuccessListener {
                                            resetEmailMessage = "Enlace de recuperación enviado a \$email"
                                        }
                                        .addOnFailureListener { e ->
                                            resetEmailMessage = "Error: \${e.message}"
                                        }
                                }
                            }
                            .padding(vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Default.Email,
                            contentDescription = null,
                            tint = Primary,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Text(
                                text = "¿Olvidaste tu contraseña?",
                                style = MaterialTheme.typography.bodyMedium,
                                color = Primary,
                                fontWeight = FontWeight.SemiBold
                            )
                            Text(
                                text = "Enviar enlace de recuperación al correo",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondary
                            )
                        }
                    }

                    if (resetEmailMessage != null) {
                        Text(
                            text = resetEmailMessage!!,
                            color = if (resetEmailMessage!!.startsWith("Enlace")) Success else Rose700,
                            style = MaterialTheme.typography.bodySmall,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }

            // 4. Logout CTA
            Button(
                onClick = onSignOut,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Rose50, contentColor = Rose700),
                shape = RoundedCornerShape(12.dp),
                border = androidx.compose.foundation.BorderStroke(1.dp, GlassStroke)
            ) {
                Text("CERRAR SESIÓN SEGURA", fontWeight = FontWeight.Bold)
            }
            
            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}
