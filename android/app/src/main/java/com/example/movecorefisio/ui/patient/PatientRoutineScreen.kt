package com.example.movecorefisio.ui.patient

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.patient.components.PatientScaffold
import com.example.movecorefisio.ui.patient.components.PatientTab
import com.example.movecorefisio.ui.theme.*
import com.movecare.fisio.model.ProgresoPaciente

@Composable
fun PatientRoutineScreen(
    onStartWorkout: (String) -> Unit,
    onTabSelected: (PatientTab) -> Unit,
    onSignOut: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    val userProgress by viewModel.userProgress.collectAsState(initial = emptyList())

    PatientScaffold(
        selectedTab = PatientTab.ROUTINE,
        onTabSelected = onTabSelected,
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
                items(userProgress) { progress ->
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = "Ejercicio #${progress.ejercicioId?.id ?: ""}", 
                                style = MaterialTheme.typography.titleLarge,
                                color = TextPrimary
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Surface(
                                    color = PrimaryContainer,
                                    shape = MaterialTheme.shapes.small
                                ) {
                                    Text(
                                        text = "Zona",
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                        color = TextPrimary,
                                        style = MaterialTheme.typography.labelMedium
                                    )
                                }
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "${progress.series} series × ${progress.repeticiones} reps",
                                    color = TextSecondary,
                                    style = MaterialTheme.typography.bodyMedium
                                )
                            }
                            Spacer(modifier = Modifier.height(8.dp))
                            
                            val isCompleted = progress.completado
                            Surface(
                                color = if (isCompleted) Success.copy(alpha = 0.2f) else Primary.copy(alpha = 0.2f),
                                shape = MaterialTheme.shapes.small
                            ) {
                                Text(
                                    text = if (isCompleted) "Completado" else "Pendiente",
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                    color = if (isCompleted) Success else Primary,
                                    style = MaterialTheme.typography.labelMedium
                                )
                            }
                            
                            Spacer(modifier = Modifier.height(16.dp))
                            
                            GlassButton(
                                text = "Comenzar Ejercicio",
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
