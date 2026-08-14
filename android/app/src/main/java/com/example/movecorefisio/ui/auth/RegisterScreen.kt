package com.example.movecorefisio.ui.auth

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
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
    val focusManager = LocalFocusManager.current
    val context = androidx.compose.ui.platform.LocalContext.current
    
    var role by remember { mutableStateOf("paciente") }
    var name by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("") }
    var birthDate by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var sex by remember { mutableStateOf("Femenino") }
    var acceptedPolicies by remember { mutableStateOf(false) }

    var expandedRole by remember { mutableStateOf(false) }
    var expandedSex by remember { mutableStateOf(false) }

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
                .shadow(elevation = 4.dp, shape = RoundedCornerShape(24.dp))
                .background(Color.White, RoundedCornerShape(24.dp))
                .border(1.dp, GlassStroke, RoundedCornerShape(24.dp))
                .padding(24.dp)
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "MoveCore",
                    fontFamily = OutfitFamily,
                    fontWeight = FontWeight.Bold,
                    fontSize = 28.sp,
                    color = TextPrimary
                )
                Text(
                    text = "Fisio",
                    fontFamily = OutfitFamily,
                    fontWeight = FontWeight.Bold,
                    fontSize = 28.sp,
                    color = Primary
                )
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center
            ) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(topStart = 12.dp, bottomStart = 12.dp))
                        .background(SurfaceContainerHigh)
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
                        .background(Primary)
                        .padding(vertical = 12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text("Registrarse", color = Color.White, fontWeight = FontWeight.Bold)
                }
            }
            
            Spacer(modifier = Modifier.height(24.dp))

            ExposedDropdownMenuBox(
                expanded = expandedRole,
                onExpandedChange = { expandedRole = !expandedRole },
                modifier = Modifier.fillMaxWidth()
            ) {
                OutlinedTextField(
                    readOnly = true,
                    value = role.replaceFirstChar { it.uppercase() },
                    onValueChange = { },
                    label = { Text("¿Cómo Identificas tu rol?", color = TextSecondary) },
                    trailingIcon = {
                        ExposedDropdownMenuDefaults.TrailingIcon(expanded = expandedRole)
                    },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = SurfaceContainerHigh,
                        unfocusedContainerColor = Color.White,
                        focusedTextColor = Surface,
                        unfocusedTextColor = Surface,
                        focusedBorderColor = Primary,
                        unfocusedBorderColor = GlassStroke
                    ),
                    modifier = Modifier.menuAnchor().fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                ExposedDropdownMenu(
                    expanded = expandedRole,
                    onDismissRequest = { expandedRole = false },
                    modifier = Modifier.background(Color.White)
                ) {
                    DropdownMenuItem(
                        text = { Text("Paciente", color = TextPrimary) },
                        onClick = {
                            role = "paciente"
                            expandedRole = false
                        }
                    )
                    DropdownMenuItem(
                        text = { Text("Fisioterapeuta", color = TextPrimary) },
                        onClick = {
                            role = "fisioterapeuta"
                            expandedRole = false
                        }
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            val fieldColors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = SurfaceContainerHigh,
                unfocusedContainerColor = Color.White,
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
                    // Solo letras y espacios. Sin espacio al inicio. Sin espacios dobles.
                    val filtered = it.filter { c -> c.isLetter() || c.isWhitespace() }
                    if (filtered.startsWith(" ")) return@OutlinedTextField
                    if (filtered.contains("  ")) return@OutlinedTextField
                    name = filtered
                },
                label = { Text("Nombre Completo (Mínimo 2 palabras)", color = TextSecondary) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = phone,
                onValueChange = { 
                    // Solo números
                    val cleaned = it.filter { c -> c.isDigit() }
                    phone = if (cleaned.startsWith("09") && cleaned.length <= 10) {
                        "+593" + cleaned.substring(1)
                    } else {
                        cleaned
                    }
                },
                label = { Text("Teléfono Móvil (+593)", color = TextSecondary) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone, imeAction = ImeAction.Next),
                keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = birthDate,
                onValueChange = { 
                    if (it.startsWith(" ")) return@OutlinedTextField
                    birthDate = it 
                },
                label = { Text("Fecha de Nacimiento", color = TextSecondary) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = email,
                onValueChange = { 
                    // Sin espacios
                    if (it.contains(" ")) return@OutlinedTextField
                    email = it 
                },
                label = { Text("Email", color = TextSecondary) },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next),
                keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                modifier = Modifier.fillMaxWidth(),
                colors = fieldColors,
                shape = fieldShape
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = password,
                onValueChange = { 
                    if (it.contains(" ")) return@OutlinedTextField
                    password = it 
                },
                label = { Text("Contraseña", color = TextSecondary) },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password, imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { focusManager.clearFocus() }),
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

            ExposedDropdownMenuBox(
                expanded = expandedSex,
                onExpandedChange = { expandedSex = !expandedSex },
                modifier = Modifier.fillMaxWidth()
            ) {
                OutlinedTextField(
                    readOnly = true,
                    value = sex,
                    onValueChange = { },
                    label = { Text("Sexo Biológico", color = TextSecondary) },
                    trailingIcon = {
                        ExposedDropdownMenuDefaults.TrailingIcon(expanded = expandedSex)
                    },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = SurfaceContainerHigh,
                        unfocusedContainerColor = Color.White,
                        focusedTextColor = Surface,
                        unfocusedTextColor = Surface,
                        focusedBorderColor = Primary,
                        unfocusedBorderColor = GlassStroke
                    ),
                    modifier = Modifier.menuAnchor().fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                ExposedDropdownMenu(
                    expanded = expandedSex,
                    onDismissRequest = { expandedSex = false },
                    modifier = Modifier.background(Color.White)
                ) {
                    listOf("Femenino", "Masculino", "Otro").forEach { option ->
                        DropdownMenuItem(
                            text = { Text(option, color = Surface) },
                            onClick = {
                                sex = option
                                expandedSex = false
                            }
                        )
                    }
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
                colors = ButtonDefaults.buttonColors(containerColor = Primary),
                enabled = authState !is AuthState.Loading && acceptedPolicies
            ) {
                if (authState is AuthState.Loading) {
                    CircularProgressIndicator(color = OnPrimary, modifier = Modifier.size(24.dp))
                } else {
                    Text("Registrarse de forma Segura", color = OnPrimary, fontWeight = FontWeight.Bold)
                }
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
                OutlinedButton(
                    onClick = { viewModel.loginWithGoogle(context) },
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Primary),
                    border = BorderStroke(1.dp, Primary.copy(alpha = 0.5f))
                ) {
                    Icon(Icons.Default.Email, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Continuar con Google", fontWeight = FontWeight.Bold)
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
