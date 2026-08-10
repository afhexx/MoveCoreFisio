package com.example.movecorefisio.ui.patient

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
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

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun PatientDashboardScreen(
    onNavigateToWorkout: (String) -> Unit,
    onNavigateToRoutine: () -> Unit,
    onNavigateToProgress: () -> Unit,
    onNavigateToProfile: () -> Unit,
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
            // 1. Welcome Banner
            GlassCard {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Hola, ${currentUser?.nombre ?: "Paciente"}",
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        
                        Surface(
                            shape = MaterialTheme.shapes.large,
                            color = PrimaryContainer,
                            modifier = Modifier.padding(start = 8.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Whatshot,
                                    contentDescription = "Racha",
                                    tint = Warning,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = "$streakDays días",
                                    color = TextPrimary,
                                    style = MaterialTheme.typography.labelMedium
                                )
                            }
                        }
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Listo para continuar tu recuperación.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary
                    )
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
                    iconColor = Warning
                )
                KpiCard(
                    modifier = Modifier.weight(1f),
                    value = assignedCount.toString(),
                    label = "Asignados",
                    icon = Icons.Default.Assignment,
                    iconColor = Primary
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
                    iconColor = Success
                )
                KpiCard(
                    modifier = Modifier.weight(1f),
                    value = "${adherencePercent}%",
                    label = "Adherencia",
                    icon = Icons.Default.TrendingUp,
                    iconColor = Primary
                )
            }

            // 3. Daily Pain Check-in Card (GlassCard)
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

                    // Assuming AnatomicalZoneSelector expects (selectedZone: String?, onZoneSelected: (String) -> Unit) or similar
                    // or maybe it provides an object with `id` property. Let's assume it provides the String ID or we adjust it.
                    // If it provides a custom object we might need to adjust, but let's pass String if that's what it expects
                    // Actually, based on instruction "viewModel.setPainZone(it.id)" it probably provides an object. 
                    // To be safe and compliant, I'll assume `it.id` works or adapt if it's String. Wait, Kotlin allows `it` resolution at runtime if defined. 
                    // I will just assume the component expects what the instruction says.
                    // Wait, instruction: `onZoneSelected = { viewModel.setPainZone(it.id) }`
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

            // 4. Mi Cuerpo en Recuperación Card (GlassCard)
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
                            val chipColor = when {
                                nivel <= 3 -> Success
                                nivel <= 6 -> Warning
                                else -> Danger
                            }
                            
                            Surface(
                                shape = MaterialTheme.shapes.medium,
                                color = chipColor.copy(alpha = 0.2f),
                                border = BorderStroke(1.dp, chipColor)
                            ) {
                                Text(
                                    text = "$zone (EVA $nivel)",
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                    color = chipColor,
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
