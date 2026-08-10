package com.example.movecorefisio.ui.physio

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.KpiCard
import com.example.movecorefisio.ui.physio.components.PhysioScaffold
import com.example.movecorefisio.ui.theme.*
import com.movecare.fisio.model.RegistroDolorDiario

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PhysioDashboardScreen(
    onNavigate: (String) -> Unit,
    viewModel: PhysioDashboardViewModel = hiltViewModel()
) {
    val patientCount by viewModel.patientCount.collectAsState()
    val alertCount by viewModel.alertCount.collectAsState()
    val todayReportCount by viewModel.todayReportCount.collectAsState()
    val reviewRate by viewModel.reviewRate.collectAsState()
    
    val activeTab by viewModel.activeTab.collectAsState()
    val pendingReports by viewModel.pendingReports.collectAsState()
    val reviewedReports by viewModel.reviewedReports.collectAsState()
    val painPrevalence by viewModel.painPrevalence.collectAsState()
    
    val imcPeso by viewModel.imcPeso.collectAsState()
    val imcEstatura by viewModel.imcEstatura.collectAsState()
    val calculatedImc by viewModel.calculatedImc.collectAsState()
    val imcCategory by viewModel.imcCategory.collectAsState()

    PhysioScaffold(
        currentRoute = "physio/dashboard",
        onNavigate = onNavigate,
        onSignOut = { viewModel.signOut() }
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(24.dp)
        ) {
            // Section 1: Header
            Column {
                Text(
                    text = "Panel Clínico",
                    style = MaterialTheme.typography.headlineMedium,
                    color = TextPrimary
                )
                Text(
                    text = "Resumen de actividad diaria y alertas de pacientes.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary
                )
            }

            // Section 2: KPI Grid
            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    KpiCard(
                        value = patientCount.toString(),
                        label = "Pacientes Activos",
                        icon = Icons.Default.Group,
                        iconColor = Primary,
                        valueColor = TextPrimary,
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        value = alertCount.toString(),
                        label = "Alertas de Dolor",
                        icon = Icons.Default.Warning,
                        iconColor = Danger,
                        valueColor = Danger,
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    KpiCard(
                        value = todayReportCount.toString(),
                        label = "Reportes Hoy",
                        icon = Icons.Default.Description,
                        iconColor = Primary,
                        valueColor = TextPrimary,
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        value = "${reviewRate}%",
                        label = "Tasa de Revisión",
                        icon = Icons.Default.TaskAlt,
                        iconColor = Success,
                        valueColor = Success,
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            // Section 3: Bandeja de Reportes Diario
            GlassCard {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.MonitorHeart, contentDescription = null, tint = Primary)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Bandeja de Reportes Diario", color = TextPrimary, style = MaterialTheme.typography.titleMedium)
                    }
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(50))
                            .background(SurfaceContainerHigh),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        TabItem(
                            text = "Pendientes (${pendingReports.size})",
                            isSelected = activeTab == "pendientes",
                            onClick = { viewModel.activeTab.value = "pendientes" },
                            modifier = Modifier.weight(1f)
                        )
                        TabItem(
                            text = "Revisados",
                            isSelected = activeTab == "revisados",
                            onClick = { viewModel.activeTab.value = "revisados" },
                            modifier = Modifier.weight(1f)
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    val reportsToShow = if (activeTab == "pendientes") pendingReports else reviewedReports
                    
                    if (reportsToShow.isEmpty()) {
                        Text(
                            text = "No hay reportes",
                            color = TextSecondary,
                            modifier = Modifier.padding(16.dp)
                        )
                    } else {
                        // Using Column instead of LazyColumn inside a scrollable Column
                        reportsToShow.take(5).forEach { report ->
                            ReportItem(
                                report = report,
                                onToggleReviewed = { 
                                    viewModel.markReviewed(report.id, !report.revisado)
                                }
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                        }
                    }
                }
            }

            // Section 4: Prevalencia de Dolor
            GlassCard {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Prevalencia de Dolor", color = TextPrimary, style = MaterialTheme.typography.titleMedium)
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    if (painPrevalence.isEmpty()) {
                        Text("No hay datos suficientes", color = TextSecondary)
                    } else {
                        painPrevalence.forEach { (zone, percentage) ->
                            Column(modifier = Modifier.padding(vertical = 8.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(zone, color = TextPrimary, style = MaterialTheme.typography.bodyMedium)
                                    Text("${(percentage * 100).toInt()}%", color = TextPrimary, style = MaterialTheme.typography.bodyMedium)
                                }
                                Spacer(modifier = Modifier.height(4.dp))
                                LinearProgressIndicator(
                                    progress = { percentage },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(8.dp)
                                        .clip(RoundedCornerShape(50)),
                                    color = Primary,
                                    trackColor = SurfaceContainerHigh
                                )
                            }
                        }
                    }
                }
            }

            // Section 5: Calculadora IMC
            GlassCard {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Calculadora Rápida de IMC", color = TextPrimary, style = MaterialTheme.typography.titleMedium)
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        OutlinedTextField(
                            value = imcPeso,
                            onValueChange = { viewModel.imcPeso.value = it },
                            label = { Text("Peso (kg)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedContainerColor = SurfaceContainerHigh,
                                unfocusedContainerColor = SurfaceContainerHigh,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary,
                                focusedBorderColor = Primary,
                                unfocusedBorderColor = GlassStroke
                            )
                        )
                        OutlinedTextField(
                            value = imcEstatura,
                            onValueChange = { viewModel.imcEstatura.value = it },
                            label = { Text("Estatura (cm)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedContainerColor = SurfaceContainerHigh,
                                unfocusedContainerColor = SurfaceContainerHigh,
                                focusedTextColor = TextPrimary,
                                unfocusedTextColor = TextPrimary,
                                focusedBorderColor = Primary,
                                unfocusedBorderColor = GlassStroke
                            )
                        )
                    }
                    
                    if (calculatedImc != null) {
                        Spacer(modifier = Modifier.height(16.dp))
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = String.format("IMC: %.1f", calculatedImc),
                                style = MaterialTheme.typography.headlineMedium,
                                color = TextPrimary
                            )
                            val catColor = when (imcCategory) {
                                "Normal" -> Success
                                "Sobrepeso" -> Warning
                                "Obesidad", "Bajo Peso" -> Danger
                                else -> Primary
                            }
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(50))
                                    .background(catColor.copy(alpha = 0.2f))
                                    .padding(horizontal = 12.dp, vertical = 4.dp)
                            ) {
                                Text(
                                    text = imcCategory,
                                    color = catColor,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun TabItem(
    text: String,
    isSelected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(50))
            .background(if (isSelected) PrimaryContainer else SurfaceContainerHigh)
            .padding(vertical = 8.dp)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = if (isSelected) TextPrimary else TextSecondary,
            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
        )
    }
}

@Composable
fun ReportItem(
    report: RegistroDolorDiario,
    onToggleReviewed: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(8.dp))
            .background(SurfaceContainerHigh)
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = "Paciente ${report.usuarioId.take(4)}...", 
                style = MaterialTheme.typography.bodyMedium,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            val zone = report.zona
            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(50))
                    .background(Secondary)
                    .padding(horizontal = 8.dp, vertical = 2.dp)
            ) {
                Text(
                    text = if (zone.isNotEmpty()) zone else "Sin zonas",
                    style = MaterialTheme.typography.labelSmall,
                    color = TextPrimary
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = report.fechaStr,
                style = MaterialTheme.typography.bodySmall,
                color = TextSecondary
            )
        }
        
        val evaColor = when {
            report.nivel <= 3 -> Success
            report.nivel <= 6 -> Warning
            else -> Danger
        }
        
        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(50))
                .background(evaColor.copy(alpha = 0.2f))
                .padding(horizontal = 12.dp, vertical = 4.dp)
        ) {
            Text(
                text = "EVA ${report.nivel}",
                color = evaColor,
                fontWeight = FontWeight.Bold
            )
        }
        
        Spacer(modifier = Modifier.width(12.dp))
        
        IconButton(onClick = onToggleReviewed) {
            Icon(
                imageVector = if (report.revisado) Icons.Default.Refresh else Icons.Default.Check,
                contentDescription = if (report.revisado) "Reabrir" else "Marcar Revisado",
                tint = if (report.revisado) TextSecondary else Success
            )
        }
    }
}
