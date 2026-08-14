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

@Composable
fun PatientProfileScreen(
    onTabSelected: (PatientTab) -> Unit,
    onSignOut: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    val currentUser by viewModel.currentUser.collectAsState()

    val displayName = currentUser?.nombre?.takeIf { it.isNotBlank() } ?: "Paciente"
    val displayEmail = currentUser?.correo?.takeIf { it.isNotBlank() } ?: "Sin correo registrado"
    val displayRole = currentUser?.rol?.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.getDefault()) else it.toString() } ?: "Paciente"
    val age = currentUser?.edad?.takeIf { it > 0 }?.let { "$it años" } ?: "No registrada"
    val sex = currentUser?.sexo?.takeIf { it.isNotBlank() } ?: "No especificado"
    val weight = currentUser?.peso?.takeIf { it > 0.0 }?.let { "$it kg" } ?: "No registrado"
    val height = currentUser?.estatura?.takeIf { it > 0.0 }?.let { "$it m" } ?: "No registrada"

    val imcValue = if ((currentUser?.peso ?: 0.0) > 0.0 && (currentUser?.estatura ?: 0.0) > 0.0) {
        val h = currentUser!!.estatura
        val imc = currentUser!!.peso / (h * h)
        String.format(Locale.getDefault(), "%.1f", imc)
    } else null

    val diagnosis = currentUser?.diagnostico?.takeIf { it.isNotBlank() } ?: "Evaluación kinesiológica pendiente."
    val history = currentUser?.historialClinico?.takeIf { it.isNotBlank() } ?: "Sin antecedentes clínicos registrados."

    PatientScaffold(
        selectedTab = PatientTab.PROFILE,
        onTabSelected = onTabSelected,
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
                    modifier = Modifier.padding(16.dp),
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
                        color = TextPrimary
                    )
                    Text(
                        text = displayEmail,
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Secondary
                    ) {
                        Text(
                            text = displayRole,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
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
                            color = TextPrimary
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
