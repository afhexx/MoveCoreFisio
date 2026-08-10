package com.example.movecorefisio.ui.patient

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.patient.components.PatientScaffold
import com.example.movecorefisio.ui.patient.components.PatientTab
import com.example.movecorefisio.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WorkoutSessionScreen(
    progressIds: String,
    onBack: () -> Unit,
    viewModel: WorkoutSessionViewModel = hiltViewModel()
) {
    val isWorkoutFinished by viewModel.isWorkoutFinished.collectAsState()
    val isResting by viewModel.isResting.collectAsState()
    val restTimerSeconds by viewModel.restTimerSeconds.collectAsState()
    val currentExerciseIndex by viewModel.currentExerciseIndex.collectAsState()
    val currentExercise by viewModel.currentExercise.collectAsState()
    val currentSeries by viewModel.currentSeries.collectAsState()
    val totalSeries by viewModel.totalSeries.collectAsState()
    val progressList by viewModel.progressList.collectAsState()

    LaunchedEffect(progressIds) {
        viewModel.loadWorkout(progressIds)
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = Surface
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            TopAppBar(
                title = { 
                    Column {
                        Text("Sesión Workout", color = TextPrimary)
                        if (!isWorkoutFinished && progressList.isNotEmpty()) {
                            Text(
                                "Ejercicio ${currentExerciseIndex + 1} de ${progressList.size}",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondary
                            )
                        }
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = TextPrimary)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Surface,
                    titleContentColor = TextPrimary,
                    navigationIconContentColor = TextPrimary
                )
            )

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                if (isWorkoutFinished) {
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(32.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Icon(
                                Icons.Default.CheckCircle,
                                contentDescription = "Success",
                                tint = Success,
                                modifier = Modifier.size(64.dp)
                            )
                            Spacer(modifier = Modifier.height(16.dp))
                            Text(
                                text = "¡Workout Completado!",
                                style = MaterialTheme.typography.headlineLarge,
                                color = TextPrimary
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "Has cumplido con tu rutina de hoy. Tu racha ha aumentado.",
                                style = MaterialTheme.typography.bodyLarge,
                                color = TextSecondary,
                                textAlign = TextAlign.Center
                            )
                            Spacer(modifier = Modifier.height(32.dp))
                            GlassButton(
                                text = "FINALIZAR Y VOLVER",
                                onClick = onBack,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                } else {
                    Column(modifier = Modifier.fillMaxSize()) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(200.dp)
                                .background(SurfaceContainerHigh, shape = MaterialTheme.shapes.medium),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                Icons.Default.PlayArrow,
                                contentDescription = "Play",
                                tint = TextPrimary,
                                modifier = Modifier.size(48.dp)
                            )
                        }
                        
                        Spacer(modifier = Modifier.height(24.dp))
                        
                        GlassCard(modifier = Modifier.fillMaxWidth().weight(1f)) {
                            Column(modifier = Modifier.padding(24.dp)) {
                                Text(
                                    text = currentExercise?.titulo ?: "Cargando ejercicio...",
                                    style = MaterialTheme.typography.headlineMedium,
                                    color = TextPrimary
                                )
                                Spacer(modifier = Modifier.height(16.dp))
                                
                                Surface(
                                    color = PrimaryContainer,
                                    shape = MaterialTheme.shapes.small
                                ) {
                                    Text(
                                        text = "Serie $currentSeries de $totalSeries",
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                        color = TextPrimary,
                                        style = MaterialTheme.typography.labelLarge
                                    )
                                }
                                
                                Spacer(modifier = Modifier.height(24.dp))
                                Text(
                                    text = "Indicaciones",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = TextPrimary
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = currentExercise?.descripcion ?: "Sigue las instrucciones en el video.",
                                    style = MaterialTheme.typography.bodyLarge,
                                    color = TextSecondary
                                )
                                
                                Spacer(modifier = Modifier.weight(1f))
                                
                                if (isResting) {
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Text(
                                            text = "Descanso: ${restTimerSeconds}s",
                                            style = MaterialTheme.typography.headlineLarge,
                                            color = Warning
                                        )
                                        Spacer(modifier = Modifier.height(16.dp))
                                        GlassButton(
                                            text = "SALTAR DESCANSO",
                                            onClick = { viewModel.skipRest() },
                                            modifier = Modifier.fillMaxWidth()
                                        )
                                    }
                                } else {
                                    GlassButton(
                                        text = "COMPLETAR SERIE",
                                        onClick = { viewModel.completeSeries() },
                                        modifier = Modifier.fillMaxWidth()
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
