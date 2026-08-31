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
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.KpiCard
import com.example.movecorefisio.ui.physio.components.PhysioScaffold
import com.example.movecorefisio.ui.theme.*
import com.movecare.fisio.model.RegistroDolorDiario
import java.util.Locale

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
    val pendingReports by viewModel.pendingReportsWithPatient.collectAsState()
    val reviewedReports by viewModel.reviewedReportsWithPatient.collectAsState()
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
                    style = MaterialTheme.typography.displaySmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = TextPrimary,
                    letterSpacing = (-0.5).sp
                )
                Text(
                    text = "Gestión de actividad y alertas críticas",
                    style = MaterialTheme.typography.labelMedium,
                    color = TextSecondary,
                    letterSpacing = 0.5.sp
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
                        iconBgColor = Teal50,
                        valueColor = TextPrimary,
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        value = alertCount.toString(),
                        label = "Alertas de Dolor",
                        icon = Icons.Default.Warning,
                        iconColor = Danger,
                        iconBgColor = Rose50,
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
                        iconBgColor = Sky50,
                        valueColor = TextPrimary,
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        value = "${reviewRate}%",
                        label = "Tasa de Revisión",
                        icon = Icons.Default.TaskAlt,
                        iconColor = Success,
                        iconBgColor = Emerald50,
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
                        Text("Bandeja de Reportes Diario", color = TextPrimary, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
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
                            text = "Revisados (${reviewedReports.size})",
                            isSelected = activeTab == "revisados",
                            onClick = { viewModel.activeTab.value = "revisados" },
                            modifier = Modifier.weight(1f)
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    val reportsToShow = if (activeTab == "pendientes") pendingReports else reviewedReports
                    
                    if (reportsToShow.isEmpty()) {
                        Text(
                            text = if (activeTab == "pendientes") "No hay reportes pendientes de revisión" else "No hay reportes revisados",
                            color = TextSecondary,
                            modifier = Modifier.padding(16.dp),
                            style = MaterialTheme.typography.bodyMedium
                        )
                    } else {
                        reportsToShow.take(10).forEach { item ->
                            ReportItem(
                                item = item,
                                onToggleReviewed = { 
                                    viewModel.markReviewed(item.report.id, !item.report.revisado)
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

            // Section 5: Calculadora Rápida de IMC
            GlassCard {
                Column(
                    modifier = Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Calculate, contentDescription = null, tint = Primary)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Calculadora Rápida de IMC",
                            color = TextPrimary,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = "Peso",
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = TextPrimary
                            )
                            OutlinedTextField(
                                value = imcPeso,
                                onValueChange = { viewModel.imcPeso.value = it },
                                placeholder = { Text("Ej. 70.0", color = TextSecondary) },
                                suffix = { Text("kg", color = TextSecondary, style = MaterialTheme.typography.labelMedium) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(12.dp),
                                singleLine = true,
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

                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = "Estatura",
                                style = MaterialTheme.typography.bodyMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = TextPrimary
                            )
                            OutlinedTextField(
                                value = imcEstatura,
                                onValueChange = { viewModel.imcEstatura.value = it },
                                placeholder = { Text("175 o 1.75", color = TextSecondary) },
                                suffix = { Text("cm / m", color = TextSecondary, style = MaterialTheme.typography.labelMedium) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(12.dp),
                                singleLine = true,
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
                    }

                    if (calculatedImc != null) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = SurfaceContainerHigh,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 16.dp, vertical = 12.dp)
                            ) {
                                Column {
                                    Text(
                                        text = "Índice de Masa Corporal",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = TextSecondary
                                    )
                                    Text(
                                        text = String.format(Locale.getDefault(), "IMC: %.1f", calculatedImc),
                                        style = MaterialTheme.typography.titleLarge,
                                        fontWeight = FontWeight.Bold,
                                        color = TextPrimary
                                    )
                                }

                                val (catBg, catText) = when (imcCategory) {
                                    "Normal" -> Emerald50 to Success
                                    "Sobrepeso" -> Amber50 to Warning
                                    "Obesidad", "Bajo Peso" -> Rose50 to Danger
                                    else -> Teal50 to Primary
                                }

                                Surface(
                                    shape = RoundedCornerShape(20.dp),
                                    color = catBg
                                ) {
                                    Text(
                                        text = imcCategory,
                                        color = catText,
                                        fontWeight = FontWeight.Bold,
                                        style = MaterialTheme.typography.labelMedium,
                                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
                                    )
                                }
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
            .background(if (isSelected) Primary else SurfaceContainerHigh)
            .padding(vertical = 8.dp)
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = if (isSelected) androidx.compose.ui.graphics.Color.White else TextSecondary,
            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
        )
    }
}

@Composable
fun ReportItem(
    item: PhysioDashboardViewModel.ReportWithPatient,
    onToggleReviewed: () -> Unit
) {
    val report = item.report
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(SurfaceContainerHigh)
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = item.patientName,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(4.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = Primary.copy(alpha = 0.1f)
                ) {
                    Text(
                        text = report.zona.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.getDefault()) else it.toString() }.ifBlank { "General" },
                        style = MaterialTheme.typography.labelSmall,
                        color = Primary,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                    )
                }
                Text(
                    text = report.fechaStr,
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary
                )
            }
        }

        val (evaBg, evaText) = when {
            report.nivel <= 3 -> Teal50 to Teal700
            report.nivel <= 6 -> Amber50 to Amber700
            else -> Rose50 to Rose700
        }

        Surface(
            shape = RoundedCornerShape(16.dp),
            color = evaBg
        ) {
            Text(
                text = "EVA ${report.nivel}",
                color = evaText,
                fontWeight = FontWeight.Bold,
                style = MaterialTheme.typography.labelMedium,
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp)
            )
        }

        Spacer(modifier = Modifier.width(12.dp))

        IconButton(
            onClick = onToggleReviewed,
            modifier = Modifier.size(36.dp)
        ) {
            Icon(
                imageVector = if (report.revisado) Icons.Default.Refresh else Icons.Default.CheckCircle,
                contentDescription = if (report.revisado) "Reabrir reporte" else "Marcar como revisado",
                tint = if (report.revisado) TextSecondary else Success,
                modifier = Modifier.size(24.dp)
            )
        }
    }
}
