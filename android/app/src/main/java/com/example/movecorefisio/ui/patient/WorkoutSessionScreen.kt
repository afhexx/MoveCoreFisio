package com.example.movecorefisio.ui.patient

import android.net.Uri
import androidx.annotation.OptIn
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.draw.scale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.theme.*

@OptIn(UnstableApi::class)
@Composable
fun WorkoutSessionScreen(
    progressIds: String,
    onBack: () -> Unit,
    viewModel: WorkoutSessionViewModel = hiltViewModel()
) {
    val sessionState by viewModel.sessionState.collectAsState()
    val countdownSeconds by viewModel.countdownSeconds.collectAsState()
    val currentExerciseIndex by viewModel.currentExerciseIndex.collectAsState()
    val currentExercise by viewModel.currentExercise.collectAsState()
    val currentSeries by viewModel.currentSeries.collectAsState()
    val totalSeries by viewModel.totalSeries.collectAsState()
    val repetitions by viewModel.repetitions.collectAsState()
    val restTimeSeconds by viewModel.restTimeSeconds.collectAsState()
    val restTimerSeconds by viewModel.restTimerSeconds.collectAsState()
    val progressList by viewModel.progressList.collectAsState()

    var showExitDialog by remember { mutableStateOf(false) }

    val lifecycleOwner = LocalLifecycleOwner.current

    // Observe app lifecycle (pause video/timer on ON_PAUSE)
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_PAUSE) {
                viewModel.onLifecyclePause()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }

    LaunchedEffect(progressIds) {
        viewModel.loadWorkout(progressIds)
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = Surface
    ) {
        Box(modifier = Modifier.fillMaxSize()) {
            Column(modifier = Modifier.fillMaxSize()) {
                // Top Bar
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = { showExitDialog = true }) {
                        Icon(
                            imageVector = Icons.Default.Close,
                            contentDescription = "Cerrar",
                            tint = TextPrimary
                        )
                    }

                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = "Rutina Interactiva",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                        if (progressList.isNotEmpty() && sessionState != WorkoutSessionState.COMPLETED) {
                            Text(
                                text = "Ejercicio ${currentExerciseIndex + 1} de ${progressList.size}",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextSecondary
                            )
                        }
                    }

                    // Spacer to align title centrally
                    Spacer(modifier = Modifier.size(48.dp))
                }

                // Main Content Body according to SessionState
                when (sessionState) {
                    WorkoutSessionState.PREPARATION -> {
                        PreparationCountdownView(
                            countdown = countdownSeconds,
                            exerciseTitle = currentExercise?.titulo ?: "Cargando ejercicio...",
                            onStartNow = { viewModel.startWorkoutImmediately() }
                        )
                    }

                    WorkoutSessionState.ACTIVE, WorkoutSessionState.PAUSED, WorkoutSessionState.RESTING -> {
                        ActiveWorkoutView(
                            exercise = currentExercise,
                            currentSeries = currentSeries,
                            totalSeries = totalSeries,
                            repetitions = repetitions,
                            restTime = restTimeSeconds,
                            restTimer = restTimerSeconds,
                            isPaused = sessionState == WorkoutSessionState.PAUSED,
                            isResting = sessionState == WorkoutSessionState.RESTING,
                            onCompleteSeries = { viewModel.completeSeries() },
                            onPauseToggle = {
                                if (sessionState == WorkoutSessionState.PAUSED) {
                                    viewModel.resumeWorkout()
                                } else {
                                    viewModel.pauseWorkout()
                                }
                            },
                            onSkipRest = { viewModel.skipRest() }
                        )
                    }

                    WorkoutSessionState.COMPLETED -> {
                        CompletedWorkoutView(onBack = onBack)
                    }
                }
            }

            // Exit Confirmation Dialog
            if (showExitDialog) {
                AlertDialog(
                    onDismissRequest = { showExitDialog = false },
                    title = {
                        Text(
                            text = "¿Deseas salir del ejercicio?",
                            fontWeight = FontWeight.Bold,
                            color = TextPrimary
                        )
                    },
                    text = {
                        Text(
                            text = "Tu progreso no completado en esta sesión no se guardará.",
                            color = TextSecondary
                        )
                    },
                    confirmButton = {
                        TextButton(
                            onClick = {
                                showExitDialog = false
                                onBack()
                            }
                        ) {
                            Text("Salir", color = Danger, fontWeight = FontWeight.Bold)
                        }
                    },
                    dismissButton = {
                        TextButton(onClick = { showExitDialog = false }) {
                            Text("Continuar Ejercicio", color = TextPrimary)
                        }
                    },
                    containerColor = SurfaceContainerHigh,
                    shape = RoundedCornerShape(20.dp)
                )
            }
        }
    }
}

/**
 * Vista de Preparación (Cuenta regresiva 5s con animación de rebote constante)
 */
@Composable
fun PreparationCountdownView(
    countdown: Int,
    exerciseTitle: String,
    onStartNow: () -> Unit
) {
    val infiniteTransition = rememberInfiniteTransition(label = "bounce")
    val bounceScale by infiniteTransition.animateFloat(
        initialValue = 1f,
        targetValue = 1.15f,
        animationSpec = infiniteRepeatable(
            animation = tween(600, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "scale"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "Prepárate para comenzar",
            style = MaterialTheme.typography.headlineSmall,
            color = TextSecondary
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Text(
            text = exerciseTitle,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            color = TextPrimary,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(48.dp))

        // Animated Bounce Central Button
        Box(
            modifier = Modifier
                .scale(bounceScale)
                .size(160.dp)
                .clip(CircleShape)
                .background(PrimaryContainer)
                .border(2.dp, GlassStroke, CircleShape)
                .padding(16.dp),
            contentAlignment = Alignment.Center
        ) {
            Button(
                onClick = onStartNow,
                shape = CircleShape,
                colors = ButtonDefaults.buttonColors(containerColor = Primary),
                modifier = Modifier.fillMaxSize()
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = "$countdown",
                        style = MaterialTheme.typography.headlineLarge.copy(
                            fontSize = 44.sp,
                            fontWeight = FontWeight.ExtraBold
                        ),
                        color = TextPrimary
                    )
                    Text(
                        text = "Iniciar Ya",
                        style = MaterialTheme.typography.labelSmall,
                        color = TextPrimary
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(32.dp))

        Text(
            text = "Asegúrate de tener espacio suficiente para realizar el movimiento.",
            style = MaterialTheme.typography.bodyMedium,
            color = TextSecondary,
            textAlign = TextAlign.Center
        )
    }
}

/**
 * Vista del Ejercicio Activo (Reproductor de Video + Panel de Información + Controles)
 */
@Composable
fun ActiveWorkoutView(
    exercise: com.movecare.fisio.model.Ejercicio?,
    currentSeries: Int,
    totalSeries: Int,
    repetitions: Int,
    restTime: Int,
    restTimer: Int,
    isPaused: Boolean,
    isResting: Boolean,
    onCompleteSeries: () -> Unit,
    onPauseToggle: () -> Unit,
    onSkipRest: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Video Player Box
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(240.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(SurfaceContainerHigh)
                .border(1.dp, GlassStroke, RoundedCornerShape(20.dp)),
            contentAlignment = Alignment.Center
        ) {
            val videoUrl = exercise?.multimediaUrl ?: ""
            if (videoUrl.isNotBlank()) {
                LoopingVideoPlayer(
                    videoUrl = videoUrl,
                    isPaused = isPaused || isResting,
                    modifier = Modifier.fillMaxSize()
                )
            } else {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = Icons.Default.PlayArrow,
                        contentDescription = "Video Placeholder",
                        tint = Primary,
                        modifier = Modifier.size(64.dp)
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Demostración de Ejercicio en Bucle",
                        color = TextSecondary,
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }

            // Pause Overlay
            if (isPaused) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Surface.copy(alpha = 0.75f)),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = "EJERCICIO EN PAUSA",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = Warning
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        IconButton(
                            onClick = onPauseToggle,
                            modifier = Modifier
                                .size(56.dp)
                                .background(PrimaryContainer, CircleShape)
                        ) {
                            Icon(Icons.Default.PlayArrow, contentDescription = "Reanudar", tint = TextPrimary)
                        }
                    }
                }
            }
        }

        // Quick Stats Row (Series / Repeticiones / Descanso)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MetricChip(
                modifier = Modifier.weight(1f),
                label = "Serie",
                value = "$currentSeries / $totalSeries",
                color = Primary
            )
            MetricChip(
                modifier = Modifier.weight(1f),
                label = "Repeticiones",
                value = "$repetitions reps",
                color = Primary
            )
            MetricChip(
                modifier = Modifier.weight(1f),
                label = "Descanso",
                value = "${restTime}s",
                color = Primary
            )
        }

        // Info Card & Instructions
        GlassCard(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = exercise?.titulo ?: "Ejercicio Clínico",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary
                )
                
                Spacer(modifier = Modifier.height(8.dp))

                Text(
                    text = exercise?.descripcion?.takeIf { it.isNotBlank() } ?: "Realiza el movimiento de forma fluida y controlada, manteniendo la respiración rítmica.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = TextSecondary
                )

                if (!exercise?.instrucciones.isNullOrEmpty()) {
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Pasos del movimiento:",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.Bold,
                        color = TextPrimary
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    exercise!!.instrucciones.forEachIndexed { idx, paso ->
                        Text(
                            text = "${idx + 1}. $paso",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextSecondary,
                            modifier = Modifier.padding(vertical = 2.dp)
                        )
                    }
                }
            }
        }

        // Bottom Controls (Resting / Complete / Pause)
        if (isResting) {
            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Tiempo de Descanso entre Series",
                        style = MaterialTheme.typography.labelMedium,
                        color = TextSecondary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "${restTimer}s",
                        style = MaterialTheme.typography.headlineLarge.copy(fontSize = 40.sp),
                        fontWeight = FontWeight.Bold,
                        color = Primary
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    GlassButton(
                        text = "SALTAR DESCANSO",
                        onClick = onSkipRest,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        } else {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = onPauseToggle,
                    modifier = Modifier
                        .size(48.dp)
                        .background(Color.White, RoundedCornerShape(12.dp))
                        .border(1.dp, GlassStroke, RoundedCornerShape(12.dp))
                ) {
                    Icon(
                        imageVector = if (isPaused) Icons.Default.PlayArrow else Icons.Default.Pause,
                        contentDescription = "Pausar",
                        tint = TextPrimary
                    )
                }

                GlassButton(
                    text = "COMPLETAR SERIE $currentSeries",
                    onClick = onCompleteSeries,
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}

/**
 * Chip para mostrar indicadores métricos (Series, Reps, Descanso)
 */
@Composable
fun MetricChip(
    modifier: Modifier = Modifier,
    label: String,
    value: String,
    color: androidx.compose.ui.graphics.Color
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        color = color.copy(alpha = 0.2f),
        border = androidx.compose.foundation.BorderStroke(1.dp, color)
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = TextSecondary
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )
        }
    }
}

/**
 * Reproductor de video ExoPlayer en bucle
 */
@OptIn(UnstableApi::class)
@Composable
fun LoopingVideoPlayer(
    videoUrl: String,
    isPaused: Boolean,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val exoPlayer = remember(context, videoUrl) {
        ExoPlayer.Builder(context).build().apply {
            setMediaItem(MediaItem.fromUri(Uri.parse(videoUrl)))
            repeatMode = Player.REPEAT_MODE_ALL
            prepare()
            playWhenReady = true
        }
    }

    LaunchedEffect(isPaused) {
        exoPlayer.playWhenReady = !isPaused
    }

    DisposableEffect(Unit) {
        onDispose {
            exoPlayer.release()
        }
    }

    AndroidView(
        factory = { ctx ->
            PlayerView(ctx).apply {
                player = exoPlayer
                useController = false
            }
        },
        modifier = modifier
    )
}

/**
 * Vista de Completado
 */
@Composable
fun CompletedWorkoutView(onBack: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        GlassCard(modifier = Modifier.fillMaxWidth()) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(32.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(
                    imageVector = Icons.Default.CheckCircle,
                    contentDescription = "Éxito",
                    tint = Success,
                    modifier = Modifier.size(72.dp)
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = "¡Rutina Completada!",
                    style = MaterialTheme.typography.headlineLarge,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Has cumplido con la ejecución clínica de hoy. Excelente disciplina.",
                    style = MaterialTheme.typography.bodyLarge,
                    color = TextSecondary,
                    textAlign = TextAlign.Center
                )
                Spacer(modifier = Modifier.height(32.dp))
                GlassButton(
                    text = "FINALIZAR Y VOLVER AL INICIO",
                    onClick = onBack,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}
