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

private val SurfaceColor = Color(0xFF0A0C10)
private val SurfaceContainerHighColor = Color(0xFF1E2430)
private val PrimaryColor = Color(0xFF5E6C8F)
private val TextSecondaryColor = Color(0xFFA5ADC1)
private val TextPrimaryColor = Color(0xFFFFFFFF)
private val SuccessColor = Color(0xFF34D399)
private val WarningColor = Color(0xFFFBBF24)
private val DangerColor = Color(0xFFEF4444)

@Composable
fun PatientProgressScreen(
    onTabSelected: (PatientTab) -> Unit,
    onSignOut: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    PatientScaffold(
        selectedTab = PatientTab.PROGRESS,
        onTabSelected = onTabSelected,
        onSignOut = onSignOut
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceColor)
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
                    color = PrimaryColor,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Histórico de rendimiento y control del dolor",
                    style = MaterialTheme.typography.bodyMedium,
                    color = TextSecondaryColor
                )
            }

            // 2. Adherence Analytics Section
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Adherencia al Tratamiento",
                        color = TextPrimaryColor,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Progreso global", color = TextSecondaryColor)
                        Text("85%", color = SuccessColor, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    LinearProgressIndicator(
                        progress = { 0.85f },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(4.dp)),
                        color = SuccessColor,
                        trackColor = SurfaceContainerHighColor
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Completados", color = TextSecondaryColor, style = MaterialTheme.typography.bodySmall)
                            Text("102", color = TextPrimaryColor, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Asignados", color = TextSecondaryColor, style = MaterialTheme.typography.bodySmall)
                            Text("120", color = TextPrimaryColor, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            // 3. Weekly Activity Chart
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Actividad Semanal",
                        color = TextPrimaryColor,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.height(24.dp))
                    val days = listOf("Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom")
                    val heights = listOf(0.8f, 1f, 0.6f, 0.9f, 0.5f, 0.2f, 0f)
                    
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(120.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Bottom
                    ) {
                        days.forEachIndexed { index, day ->
                            val heightFraction by animateFloatAsState(targetValue = heights[index], label = "")
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Bottom,
                                modifier = Modifier.fillMaxHeight()
                            ) {
                                Box(
                                    modifier = Modifier
                                        .width(24.dp)
                                        .fillMaxHeight(heightFraction.coerceAtLeast(0.01f))
                                        .clip(RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp))
                                        .background(PrimaryColor)
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = day,
                                    color = TextSecondaryColor,
                                    style = MaterialTheme.typography.labelSmall
                                )
                            }
                        }
                    }
                }
            }

            // 4. EVA Pain History Log
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Historial de Dolor (EVA)",
                        color = TextPrimaryColor,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    val reports = listOf(
                        PainReport("10 Oct", "Rodilla Izquierda", 7, DangerColor),
                        PainReport("08 Oct", "Rodilla Izquierda", 8, DangerColor),
                        PainReport("05 Oct", "Rodilla Izquierda", 6, WarningColor)
                    )

                    reports.forEach { report ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column {
                                Text(text = report.date, color = TextSecondaryColor, style = MaterialTheme.typography.bodySmall)
                                Spacer(modifier = Modifier.height(4.dp))
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(SurfaceContainerHighColor)
                                        .padding(horizontal = 8.dp, vertical = 4.dp)
                                ) {
                                    Text(
                                        text = report.zone,
                                        color = TextPrimaryColor,
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                }
                            }
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    text = "EVA: ${report.eva}",
                                    color = TextPrimaryColor,
                                    fontWeight = FontWeight.Bold,
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Box(
                                    modifier = Modifier
                                        .size(12.dp)
                                        .clip(RoundedCornerShape(50))
                                        .background(report.statusColor)
                                )
                            }
                        }
                        HorizontalDivider(color = SurfaceContainerHighColor, modifier = Modifier.padding(vertical = 4.dp))
                    }
                }
            }
        }
    }
}

private data class PainReport(val date: String, val zone: String, val eva: Int, val statusColor: Color)
