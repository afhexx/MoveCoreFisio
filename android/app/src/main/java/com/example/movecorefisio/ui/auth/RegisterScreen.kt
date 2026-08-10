package com.example.movecorefisio.ui.auth

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RegisterScreen(
    onNavigateToLogin: () -> Unit,
    viewModel: AuthViewModel = hiltViewModel()
) {
    val authState by viewModel.authState.collectAsState()
    
    var role by remember { mutableStateOf("paciente") }
    var name by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var birthDate by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var sex by remember { mutableStateOf("Femenino") }
    var acceptedPolicies by remember { mutableStateOf(false) }


    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Surface)
            .padding(16.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth(0.95f)
                .background(GlassFill, RoundedCornerShape(24.dp))
                .border(1.dp, GlassStroke, RoundedCornerShape(24.dp))
                .padding(24.dp)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "MoveCoreFisio",
                style = AppTypography.headlineMedium.copy(
                    fontWeight = FontWeight.Bold,
                    fontSize = 28.sp
                ),
                color = PrimaryContainer
            )
            Text(
                text = "PRECISION CLINICA CARE",
                style = AppTypography.bodySmall,
                color = TextSecondary
            )
            
            Spacer(modifier = Modifier.height(24.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center
            ) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(topStart = 12.dp, bottomStart = 12.dp))
                        .background(SurfaceContainer)
                        .clickable { onNavigateToLogin() }
                        .padding(vertical = 12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text("Iniciar Sesión", color = TextSecondary)
                }
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(topEnd = 12.dp, bottomEnd = 12.dp))
                        .background(PrimaryContainer)
                        .padding(vertical = 12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text("Crear Cuenta", color = TextPrimary, fontWeight = FontWeight.Bold)
                }
            }
            
            Spacer(modifier = Modifier.height(24.dp))

            Text("¿Cómo Identificas tu rol?:", color = TextPrimary, modifier = Modifier.align(Alignment.Start))
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                RadioButton(
                    selected = role == "paciente",
                    onClick = { role = "paciente" },
                    colors = RadioButtonDefaults.colors(selectedColor = Primary)
                )
                Text("Paciente", color = TextPrimary)
                Spacer(modifier = Modifier.width(16.dp))
                RadioButton(
                    selected = role == "fisioterapeuta",
                    onClick = { role = "fisioterapeuta" },
                    colors = RadioButtonDefaults.colors(selectedColor = Primary)
                )
                Text("Fisioterapeuta", color = TextPrimary)
            }

            Spacer(modifier = Modifier.height(16.dp))

            val fieldColors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = SurfaceContainerHigh,
                unfocusedContainerColor = SurfaceContainerHigh,
                focusedTextColor = TextPrimary,
                unfocusedTextColor = TextPrimary,
                focusedBorderColor = Primary,
                unfocusedBorderColor = GlassStroke
            )
            val fieldShape = RoundedCornerShape(12.dp)

            var localError by remember { mutableStateOf<String?>(null) }

            OutlinedTextField(
                value = name,
                onValueChange = { 
                    if (!it.startsWith(" ")) {
                        name = it 
                    }
                },
                label = { Text("Nombre Completo (Mínimo 2 palabras)", color = TextSecondary) },
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = phone,
                onValueChange = { 
                    val cleaned = it.replace(" ", "")
                    phone = if (cleaned.startsWith("09") && cleaned.length <= 10) {
                        "+593" + cleaned.substring(1)
                    } else {
                        cleaned
                    }
                },
                label = { Text("Teléfono Móvil (+593)", color = TextSecondary) },
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = birthDate,
                onValueChange = { birthDate = it },
                label = { Text("Fecha de Nacimiento", color = TextSecondary) },
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = email,
                onValueChange = { email = it },
                label = { Text("Email", color = TextSecondary) },
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = password,
                onValueChange = { password = it },
                label = { Text("Contraseña", color = TextSecondary) },
                visualTransformation = PasswordVisualTransformation(),
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Text(
                text = "Mínimo 6 caracteres, incluir letras y al menos 1 carácter especial (ej: @, #, $, !).",
                color = TextSecondary,
                fontSize = 11.sp,
                modifier = Modifier.fillMaxWidth().padding(start = 4.dp, top = 2.dp)
            )
            
            Spacer(modifier = Modifier.height(16.dp))

            Text("Sexo Biológico:", color = TextPrimary, modifier = Modifier.align(Alignment.Start))
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                listOf("Femenino", "Masculino", "Otro").forEach { option ->
                    RadioButton(
                        selected = sex == option,
                        onClick = { sex = option },
                        colors = RadioButtonDefaults.colors(selectedColor = Primary)
                    )
                    Text(option, color = TextPrimary, fontSize = 12.sp)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Checkbox(
                    checked = acceptedPolicies,
                    onCheckedChange = { acceptedPolicies = it },
                    colors = CheckboxDefaults.colors(checkedColor = Primary)
                )
                Text(
                    "He leído y acepto el Consentimiento Informado y Política de Privacidad",
                    color = TextSecondary,
                    fontSize = 12.sp
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            if (localError != null) {
                Text(
                    text = localError!!,
                    color = Danger,
                    style = AppTypography.bodySmall,
                    modifier = Modifier.padding(bottom = 16.dp)
                )
            } else if (authState is AuthState.Error) {
                Text(
                    text = (authState as AuthState.Error).message,
                    color = Danger,
                    style = AppTypography.bodySmall,
                    modifier = Modifier.padding(bottom = 16.dp)
                )
            }

            Button(
                onClick = { 
                    localError = null
                    val nameVal = com.example.movecorefisio.util.ValidationUtils.validarNombreCompleto(name)
                    if (!nameVal.isValid) {
                        localError = nameVal.error
                        return@Button
                    }

                    val emailVal = com.example.movecorefisio.util.ValidationUtils.validarCorreoElectronico(email)
                    if (!emailVal.isValid) {
                        localError = emailVal.error
                        return@Button
                    }

                    val passVal = com.example.movecorefisio.util.ValidationUtils.validarContrasenaSegura(password)
                    if (!passVal.isValid) {
                        localError = passVal.error
                        return@Button
                    }

                    if (birthDate.isNotBlank()) {
                        val birthVal = com.example.movecorefisio.util.ValidationUtils.validarFechaNacimientoMinima(birthDate, 13)
                        if (!birthVal.isValid) {
                            localError = birthVal.error
                            return@Button
                        }
                    }

                    if (phone.isNotBlank()) {
                        val phoneVal = com.example.movecorefisio.util.ValidationUtils.validarTelefonoEcuador(phone)
                        if (!phoneVal.isValid) {
                            localError = phoneVal.error
                            return@Button
                        }
                    }

                    if (acceptedPolicies) {
                        viewModel.register(email, password, name, phone, birthDate, sex, role)
                    }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = PrimaryContainer),
                enabled = authState !is AuthState.Loading && acceptedPolicies
            ) {
                if (authState is AuthState.Loading) {
                    CircularProgressIndicator(color = TextPrimary, modifier = Modifier.size(24.dp))
                } else {
                    Text("Crear Cuenta Segura", color = TextPrimary, fontWeight = FontWeight.Bold)
                }
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                OutlinedButton(
                    onClick = { /* TODO */ },
                    modifier = Modifier.weight(1f).height(50.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = TextPrimary),
                    border = BorderStroke(1.dp, GlassStroke)
                ) {
                    Text("Google")
                }
                OutlinedButton(
                    onClick = { /* TODO */ },
                    modifier = Modifier.weight(1f).height(50.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = TextPrimary),
                    border = BorderStroke(1.dp, GlassStroke)
                ) {
                    Text("Apple")
                }
            }
            
            Spacer(modifier = Modifier.height(32.dp))
            
            Text(
                text = "MoveCoreFisio v1.0 © Clinical Tech",
                style = AppTypography.labelSmall,
                color = TextSecondary,
                fontSize = 10.sp
            )
        }
    }
}
