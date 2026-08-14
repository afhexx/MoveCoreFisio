package com.example.movecorefisio.ui.patient

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.MonitorHeart
import androidx.compose.material.icons.filled.TaskAlt
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.Whatshot
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.AnatomicalZoneSelector
import com.example.movecorefisio.ui.components.EvaPainSlider
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.KpiCard
import com.example.movecorefisio.ui.patient.components.PatientScaffold
import com.example.movecorefisio.ui.patient.components.PatientTab
import com.example.movecorefisio.ui.theme.*
import com.example.movecorefisio.ui.theme.Amber50
import com.example.movecorefisio.ui.theme.Amber700
import com.example.movecorefisio.ui.theme.Emerald50
import com.example.movecorefisio.ui.theme.Rose50
import com.example.movecorefisio.ui.theme.Rose700
import com.example.movecorefisio.ui.theme.Sky50
import com.example.movecorefisio.ui.theme.Teal50
import com.example.movecorefisio.ui.theme.Teal700

@OptIn(ExperimentalLayoutApi::class, ExperimentalMaterial3Api::class)
@Composable
fun PatientDashboardScreen(
    onNavigateToWorkout: (String) -> Unit,
    onNavigateToRoutine: () -> Unit,
    onNavigateToProgress: () -> Unit,
    onNavigateToProfile: () -> Unit,
    onNavigateToRevista: () -> Unit = {},
    onNavigateToBobbyIA: () -> Unit = {},
    onSignOut: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    val currentUser by viewModel.currentUser.collectAsState()
    val streakDays by viewModel.streakDays.collectAsState()
    val assignedCount by viewModel.assignedCount.collectAsState()
    val completedCount by viewModel.completedCount.collectAsState()
    val adherencePercent by viewModel.adherencePercent.collectAsState()
    val activePainZones by viewModel.activePainZones.collectAsState()
    val painLevel by viewModel.painLevel.collectAsState()
    val selectedPainZone by viewModel.selectedPainZone.collectAsState()
    val reportMessage by viewModel.reportMessage.collectAsState()

    PatientScaffold(
        selectedTab = PatientTab.HOME,
        onTabSelected = { tab ->
            when (tab) {
                PatientTab.HOME -> { /* Already here */ }
                PatientTab.ROUTINE -> onNavigateToRoutine()
                PatientTab.PROGRESS -> onNavigateToProgress()
                PatientTab.PROFILE -> onNavigateToProfile()
            }
        },
        onSignOut = {
            viewModel.signOut()
            onSignOut()
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // 1. Welcome Banner (Clean Luxury Styling)
            GlassCard {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Hola, ${currentUser?.nombre?.takeIf { it.isNotBlank() } ?: "Paciente"}",
                                style = MaterialTheme.typography.headlineMedium,
                                fontWeight = FontWeight.Bold,
                                color = TextPrimary
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "Listo para continuar tu recuperación diaria.",
                                style = MaterialTheme.typography.bodyMedium,
                                color = TextSecondary
                            )
                        }

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier
                                .background(
                                    color = Amber50,
                                    shape = RoundedCornerShape(20.dp)
                                )
                                .padding(horizontal = 12.dp, vertical = 8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Whatshot,
                                contentDescription = "Racha",
                                tint = Amber700,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "$streakDays días",
                                color = Amber700,
                                style = MaterialTheme.typography.labelLarge,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }

            // 2. 4-Card KPI Grid (2x2)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                KpiCard(
                    modifier = Modifier.weight(1f),
                    value = streakDays.toString(),
                    label = "Racha (Días)",
                    icon = Icons.Default.Whatshot,
                    iconColor = Amber700,
                    iconBgColor = Amber50
                )
                KpiCard(
                    modifier = Modifier.weight(1f),
                    value = assignedCount.toString(),
                    label = "Asignados",
                    icon = Icons.Default.Assignment,
                    iconColor = Primary,
                    iconBgColor = Sky50
                )
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                KpiCard(
                    modifier = Modifier.weight(1f),
                    value = completedCount.toString(),
                    label = "Completados",
                    icon = Icons.Default.TaskAlt,
                    iconColor = Success,
                    iconBgColor = Emerald50
                )
                KpiCard(
                    modifier = Modifier.weight(1f),
                    value = "${adherencePercent}%",
                    label = "Adherencia",
                    icon = Icons.Default.TrendingUp,
                    iconColor = Primary,
                    iconBgColor = Teal50
                )
            }

            // 3. Biblioteca & Recursos
            GlassCard(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onNavigateToRevista() }
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .background(Teal50, RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.MenuBook,
                            contentDescription = null,
                            tint = Primary,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(16.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Biblioteca de Salud",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        Text(
                            text = "Guías, PDF y artículos de rehabilitación.",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondary
                        )
                    }
                    Icon(
                        imageVector = Icons.Default.ArrowForward,
                        contentDescription = null,
                        tint = TextSecondary
                    )
                }
            }

            // 4. Daily Pain Check-in Card (GlassCard)
            GlassCard {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.MonitorHeart,
                            contentDescription = "Registro de Dolor",
                            tint = Warning
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Registro de Dolor (EVA)",
                            style = MaterialTheme.typography.titleMedium,
                            color = TextPrimary,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    EvaPainSlider(
                        value = painLevel,
                        onValueChange = { viewModel.setPainLevel(it) }
                    )

                    AnatomicalZoneSelector(
                        selectedZone = selectedPainZone,
                        onZoneSelected = { viewModel.setPainZone(it.id) }
                    )

                    GlassButton(
                        text = "Registrar Dolor",
                        onClick = { viewModel.submitPainReport() },
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (reportMessage != null) {
                        Text(
                            text = reportMessage!!,
                            color = Success,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.align(Alignment.CenterHorizontally)
                        )
                    }
                }
            }

            // 5. Mi Cuerpo en Recuperación Card (GlassCard)
            GlassCard {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp)
                ) {
                    Text(
                        text = "Mi Cuerpo en Recuperación",
                        style = MaterialTheme.typography.titleMedium,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        activePainZones.forEach { (zone, nivel) ->
                            val (chipBg, chipText) = when {
                                nivel <= 3 -> Teal50 to Teal700
                                nivel <= 6 -> Amber50 to Amber700
                                else -> Rose50 to Rose700
                            }
                            
                            Surface(
                                shape = MaterialTheme.shapes.medium,
                                color = chipBg
                            ) {
                                Text(
                                    text = "$zone (EVA $nivel)",
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                    color = chipText,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                    if (activePainZones.isEmpty()) {
                        Text(
                            text = "No hay zonas de dolor registradas recientemente.",
                            color = TextSecondary,
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                }
            }
        }
    }
}
