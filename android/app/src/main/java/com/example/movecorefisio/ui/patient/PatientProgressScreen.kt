package com.example.movecorefisio.ui.patient

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.KpiCard
import com.example.movecorefisio.ui.patient.components.PatientScaffold
import com.example.movecorefisio.ui.patient.components.PatientTab

import com.example.movecorefisio.ui.theme.*
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun PatientProgressScreen(
    onTabSelected: (PatientTab) -> Unit,
    onNavigateToNotifications: () -> Unit = {},
    onSignOut: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    val painReports by viewModel.painReports.collectAsState()
    val unreadNotificationCount by viewModel.unreadNotificationCount.collectAsState()
    val assignedCount by viewModel.assignedCount.collectAsState()
    val completedCount by viewModel.completedCount.collectAsState()
    val adherencePercent by viewModel.adherencePercent.collectAsState()
    val weeklyActivity by viewModel.weeklyActivity.collectAsState()

    PatientScaffold(
        selectedTab = PatientTab.PROGRESS,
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
                .padding(24.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(24.dp)
        ) {
            // 1. Header
            Column {
                Text(
                    text = "Mi Progreso y Evolución",
                    style = MaterialTheme.typography.headlineMedium,
                    color = Primary,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Histórico de rendimiento y control del dolor",
                    style = MaterialTheme.typography.bodyMedium,
                    color = TextSecondary
                )
            }

            // 2. Adherence Analytics Section (Datos Reales de Ejercicios)
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Adherencia al Tratamiento",
                        color = TextPrimary,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Progreso global", color = TextSecondary)
                        Text("$adherencePercent%", color = Success, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    LinearProgressIndicator(
                        progress = { if (assignedCount > 0) completedCount.toFloat() / assignedCount.toFloat() else 0f },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(4.dp)),
                        color = Success,
                        trackColor = SurfaceContainerHigh
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Ejercicios Completados", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                            Text(completedCount.toString(), color = TextPrimary, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Ejercicios Asignados", color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                            Text(assignedCount.toString(), color = TextPrimary, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            // 3. Actividad Semanal (Formato Vertical Dinámico Día por Día)
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Column {
                        Text(
                            text = "Actividad Semanal",
                            color = TextPrimary,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = "Cumplimiento de ejercicios de la semana actual",
                            color = TextSecondary,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }

                    val displayDays = if (weeklyActivity.isNotEmpty()) {
                        weeklyActivity
                    } else {
                        listOf("Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo").map {
                            PatientDashboardViewModel.DayActivity(it, 0f, 0, 0, 0)
                        }
                    }

                    displayDays.forEach { dayActivity ->
                        val animatedProgress by animateFloatAsState(targetValue = dayActivity.progress, label = "")

                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = dayActivity.dayName,
                                    color = TextPrimary,
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.Medium
                                )
                                val statusText = when {
                                    dayActivity.totalCount == 0 -> "Sin actividad"
                                    dayActivity.percent == 100 -> "100% (Completado)"
                                    else -> "${dayActivity.percent}% (${dayActivity.completedCount}/${dayActivity.totalCount})"
                                }
                                Text(
                                    text = statusText,
                                    color = if (dayActivity.percent >= 80) Success else if (dayActivity.percent > 0) Primary else TextSecondary,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }

                            LinearProgressIndicator(
                                progress = { animatedProgress },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(8.dp)
                                    .clip(RoundedCornerShape(4.dp)),
                                color = if (dayActivity.percent >= 80) Success else Primary,
                                trackColor = SurfaceContainerHigh
                            )
                        }
                    }
                }
            }

            // 4. EVA Pain History Log
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Mi Cuerpo en Recuperación — Historial EVA",
                        color = TextPrimary,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    val sortedReports = painReports.sortedByDescending { it.fecha }
                    
                    if (sortedReports.isEmpty()) {
                        Text(
                            text = "No hay registros de dolor aún.",
                            color = TextSecondary,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.padding(vertical = 16.dp)
                        )
                    } else {
                        val dateFormat = SimpleDateFormat("dd MMM yyyy, HH:mm", Locale("es"))
                        sortedReports.forEachIndexed { index, report ->
                            val formattedDate = report.fecha?.toDate()?.let { dateFormat.format(it) } ?: report.fechaStr
                            
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                // Ordinal number badge
                                Box(
                                    modifier = Modifier.size(32.dp).background(Primary.copy(alpha = 0.1f), RoundedCornerShape(8.dp)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("${index + 1}°", color = Primary, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.labelMedium)
                                }
                                Spacer(modifier = Modifier.width(12.dp))
                                // Date + Zone
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = formattedDate,
                                        color = TextSecondary,
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                    Spacer(modifier = Modifier.height(2.dp))
                                    Text(
                                        text = report.zona.replaceFirstChar { it.uppercase() },
                                        color = TextPrimary,
                                        style = MaterialTheme.typography.bodyMedium,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                                // EVA Badge
                                val (chipBg, chipText) = when {
                                    report.nivel <= 3 -> Teal50 to Teal700
                                    report.nivel <= 6 -> Amber50 to Amber700
                                    else -> Rose50 to Rose700
                                }
                                Surface(shape = RoundedCornerShape(16.dp), color = chipBg) {
                                    Text(
                                        text = "EVA: ${report.nivel}",
                                        color = chipText,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
                                        style = MaterialTheme.typography.labelMedium
                                    )
                                }
                            }
                            HorizontalDivider(color = SurfaceContainerHigh, modifier = Modifier.padding(vertical = 4.dp))
                        }
                    }
                }
            }
        }
    }
}
