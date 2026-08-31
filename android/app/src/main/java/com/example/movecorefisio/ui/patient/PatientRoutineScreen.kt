package com.example.movecorefisio.ui.patient

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PlayCircle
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
import com.example.movecorefisio.ui.theme.*
import com.example.movecorefisio.ui.theme.Teal50
import com.example.movecorefisio.ui.theme.Teal700
import com.example.movecorefisio.ui.theme.Sky50
import com.example.movecorefisio.ui.theme.Sky600
import com.example.movecorefisio.ui.theme.Amber50
import com.example.movecorefisio.ui.theme.Amber700
import com.movecare.fisio.model.ProgresoPaciente

@Composable
fun PatientRoutineScreen(
    onStartWorkout: (String) -> Unit,
    onTabSelected: (PatientTab) -> Unit,
    onNavigateToNotifications: () -> Unit = {},
    onSignOut: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    val routineItems by viewModel.routineWithDetails.collectAsState(initial = emptyList())
    val unreadNotificationCount by viewModel.unreadNotificationCount.collectAsState()

    PatientScaffold(
        selectedTab = PatientTab.ROUTINE,
        onTabSelected = onTabSelected,
        notificationCount = unreadNotificationCount,
        onNotificationsClick = onNavigateToNotifications,
        onSignOut = onSignOut
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp)
        ) {
            Text(
                text = "Rutina de Rehabilitación Prescrita",
                style = MaterialTheme.typography.headlineMedium,
                color = TextPrimary
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Ejercicios asignados por tu fisioterapeuta",
                style = MaterialTheme.typography.bodyLarge,
                color = TextSecondary
            )
            Spacer(modifier = Modifier.height(24.dp))
            
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(routineItems) { item ->
                    val progress = item.progress
                    val exercise = item.exercise
                    
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = exercise?.titulo ?: "Ejercicio", 
                                style = MaterialTheme.typography.titleLarge,
                                color = TextPrimary
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = exercise?.zonaAnatomica?.uppercase() ?: "ZONA GENERAL",
                                style = MaterialTheme.typography.labelSmall,
                                color = Primary,
                                fontWeight = FontWeight.Bold
                            )
                            
                            Spacer(modifier = Modifier.height(12.dp))
                            
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Surface(
                                    color = Sky50.copy(alpha = 0.1f),
                                    shape = MaterialTheme.shapes.small,
                                    border = androidx.compose.foundation.BorderStroke(0.5.dp, Sky600)
                                ) {
                                    Text(
                                        text = "${progress.series} series",
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                        color = Sky600,
                                        style = MaterialTheme.typography.labelMedium
                                    )
                                }
                                Surface(
                                    color = Amber50.copy(alpha = 0.1f),
                                    shape = MaterialTheme.shapes.small,
                                    border = androidx.compose.foundation.BorderStroke(0.5.dp, Amber700)
                                ) {
                                    Text(
                                        text = "${progress.repeticiones} reps",
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                        color = Amber700,
                                        style = MaterialTheme.typography.labelMedium
                                    )
                                }
                                
                                Spacer(modifier = Modifier.weight(1f))
                                
                                val isCompleted = progress.completado
                                Surface(
                                    color = if (isCompleted) Success.copy(alpha = 0.1f) else Color.Transparent,
                                    shape = CircleShape,
                                    border = androidx.compose.foundation.BorderStroke(1.dp, if (isCompleted) Success else TextSecondary.copy(alpha = 0.3f))
                                ) {
                                    Text(
                                        text = if (isCompleted) "Completado" else "Pendiente",
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                        color = if (isCompleted) Success else TextSecondary,
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                            
                            if (exercise?.multimediaUrl?.isNotBlank() == true) {
                                Spacer(modifier = Modifier.height(12.dp))
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = androidx.compose.material.icons.Icons.Default.PlayCircle,
                                        contentDescription = null,
                                        tint = Primary,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text(
                                        text = "Video demostrativo disponible",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = TextSecondary
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(16.dp))
                            
                            GlassButton(
                                text = if (progress.completado) "Repetir Ejercicio" else "Comenzar Ejercicio",
                                onClick = { onStartWorkout(progress.id) },
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }
            }
            
            Spacer(modifier = Modifier.height(16.dp))
            
            GlassButton(
                text = "INICIAR SESIÓN WORKOUT COMPLETA",
                onClick = { onStartWorkout("all") },
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}
