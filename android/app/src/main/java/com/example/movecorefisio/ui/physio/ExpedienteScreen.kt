package com.example.movecorefisio.ui.physio

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.physio.components.PhysioScaffold
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.KpiCard
import com.example.movecorefisio.ui.components.AnatomicalZone
import com.example.movecorefisio.ui.components.ANATOMICAL_ZONES
import com.example.movecorefisio.ui.components.AnatomicalZoneDropdown
import com.example.movecorefisio.ui.components.EvaPainSlider
import com.movecare.fisio.model.Usuario
import com.movecare.fisio.model.Ejercicio
import com.movecare.fisio.model.ProgresoPaciente
import com.movecare.fisio.model.RegistroDolorDiario
import java.text.SimpleDateFormat
import java.util.Locale
import androidx.compose.animation.core.animateFloatAsState

import com.example.movecorefisio.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ExpedienteScreen(
    onNavigate: (String) -> Unit,
    viewModel: ExpedienteViewModel = hiltViewModel()
) {
    val patients by viewModel.filteredPatients.collectAsState()
    val selectedPatient by viewModel.selectedPatient.collectAsState()
    val searchQuery by viewModel.searchQuery.collectAsState()
    
    val scrollState = rememberScrollState()

    PhysioScaffold(
        currentRoute = "physio/expediente",
        onNavigate = onNavigate,
        onSignOut = { viewModel.signOut() }
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Surface)
                .verticalScroll(scrollState)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(24.dp)
        ) {
            // Header
            Column {
                Text(
                    text = "Expediente del Paciente",
                    style = MaterialTheme.typography.headlineMedium,
                    color = TextPrimary,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Gestión clínica y prescripción de rutinas",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary
                )
            }

            // Patient Search
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { viewModel.updateSearchQuery(it) },
                modifier = Modifier.fillMaxWidth(),
                placeholder = { Text("Buscar paciente...", color = TextSecondary) },
                leadingIcon = {
                    Icon(Icons.Default.Search, contentDescription = "Buscar", tint = TextSecondary)
                },
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Primary,
                    unfocusedBorderColor = SurfaceContainerHigh,
                    focusedTextColor = TextPrimary,
                    unfocusedTextColor = TextPrimary,
                    cursorColor = Primary,
                    focusedContainerColor = SurfaceContainer,
                    unfocusedContainerColor = SurfaceContainer
                ),
                shape = RoundedCornerShape(12.dp)
            )

            // Patient Selection Row
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(patients) { patient ->
                    val isSelected = selectedPatient?.id == patient.id
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .clickable { viewModel.selectPatient(patient.id) }
                            .padding(4.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(64.dp)
                                .clip(CircleShape)
                                .background(Teal50)
                                .border(
                                    width = if (isSelected) 3.dp else 0.dp,
                                    color = if (isSelected) Primary else Color.Transparent,
                                    shape = CircleShape
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = patient.nombre.take(1).uppercase(),
                                color = TextPrimary,
                                style = MaterialTheme.typography.titleLarge
                            )
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = patient.nombre.split(" ").firstOrNull() ?: "",
                            color = if (isSelected) TextPrimary else TextSecondary,
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                }
            }

            // Sections if patient is selected
            selectedPatient?.let { patient ->
                FichaClinicaSection(viewModel, patient)
                EvolucionSection(viewModel, patient)
                PrescripcionSection(viewModel)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FichaClinicaSection(viewModel: ExpedienteViewModel, patient: Usuario) {
    var isExpanded by remember { mutableStateOf(false) }
    var showNotifDialog by remember { mutableStateOf(false) }
    val fichaFields by viewModel.fichaFields.collectAsState()
    val fichaMessage by viewModel.fichaMessage.collectAsState()
    val isUpdating by viewModel.isUpdatingFicha.collectAsState()

    if (showNotifDialog) {
        SendNotificationDialog(
            patient = patient,
            viewModel = viewModel,
            onDismiss = { showNotifDialog = false }
        )
    }

    GlassCard(
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.AssignmentInd, contentDescription = null, tint = Primary)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Ficha Clínica",
                        style = MaterialTheme.typography.titleLarge,
                        color = TextPrimary
                    )
                }
                IconButton(onClick = { isExpanded = !isExpanded }) {
                    Icon(
                        imageVector = if (isExpanded) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                        contentDescription = "Toggle",
                        tint = TextSecondary
                    )
                }
            }

            // Patient Info Header with Send Notification Button
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = patient.nombre,
                        style = MaterialTheme.typography.headlineSmall,
                        color = TextPrimary,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Surface(
                        color = SurfaceContainerHigh,
                        shape = RoundedCornerShape(16.dp),
                    ) {
                        Text(
                            text = "ID: ${patient.cedula ?: "N/A"}",
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                            color = TextSecondary,
                            style = MaterialTheme.typography.labelSmall
                        )
                    }
                }

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Teal50,
                    border = BorderStroke(1.dp, Primary.copy(alpha = 0.3f)),
                    modifier = Modifier.clickable { showNotifDialog = true }
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.NotificationsActive,
                            contentDescription = "Enviar Notificación",
                            tint = Primary,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = "Notificar",
                            color = Primary,
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }

            // Stats Grid (Formato limpio 2x2 + Card de IMC)
            val weight = patient.peso
            val rawHeight = patient.estatura
            val heightInM = if (rawHeight > 3.0) rawHeight / 100.0 else rawHeight
            val imc = if (heightInM > 0 && weight > 0) weight / (heightInM * heightInM) else 0.0
            val formattedHeight = if (rawHeight > 0) {
                if (rawHeight > 3.0) "${String.format(Locale.getDefault(), "%.2f", rawHeight / 100.0)} m" else "${rawHeight} m"
            } else "N/A"
            val formattedWeight = if (weight > 0) "${weight} kg" else "N/A"
            val formattedSex = patient.sexo?.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.getDefault()) else it.toString() } ?: "N/A"
            val formattedAge = if ((patient.edad ?: 0) > 0) "${patient.edad} años" else "N/A"

            val (imcColor, imcBg, imcLabel) = when {
                imc <= 0.0 -> Triple(TextSecondary, SurfaceContainerHigh, "")
                imc < 18.5 -> Triple(Warning, Amber50, "Bajo Peso")
                imc < 25.0 -> Triple(Success, Emerald50, "Normal")
                imc < 30.0 -> Triple(Warning, Amber50, "Sobrepeso")
                else -> Triple(Danger, Rose50, "Obesidad")
            }

            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    StatBox("Edad", formattedAge, Modifier.weight(1f))
                    StatBox("Sexo", formattedSex, Modifier.weight(1f))
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    StatBox("Peso", formattedWeight, Modifier.weight(1f))
                    StatBox("Estatura", formattedHeight, Modifier.weight(1f))
                }
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = SurfaceContainerHigh,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Índice de Masa Corporal (IMC)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text(
                                text = if (imc > 0) String.format(Locale.getDefault(), "%.1f", imc) else "No calculado",
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = if (imc > 0) imcColor else TextPrimary
                            )
                        }
                        if (imcLabel.isNotBlank()) {
                            Surface(shape = RoundedCornerShape(16.dp), color = imcBg) {
                                Text(
                                    text = imcLabel,
                                    color = imcColor,
                                    fontWeight = FontWeight.Bold,
                                    style = MaterialTheme.typography.labelSmall,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                }
            }

            if (isExpanded) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    FichaTextField(
                        label = "Cédula (10 dígitos Ecuador)",
                        value = fichaFields["cedula"] ?: "",
                        onValueChange = { viewModel.updateFichaField("cedula", it.filter { c -> c.isDigit() }.take(10)) }
                    )
                    FichaTextField(
                        label = "Diagnóstico",
                        value = fichaFields["diagnostico"] ?: "",
                        onValueChange = { viewModel.updateFichaField("diagnostico", it) },
                        singleLine = false,
                        lines = 3
                    )
                    FichaTextField(
                        label = "Historial Clínico",
                        value = fichaFields["historial_clinico"] ?: "",
                        onValueChange = { viewModel.updateFichaField("historial_clinico", it) },
                        singleLine = false,
                        lines = 4
                    )
                    FichaTextField(
                        label = "Discapacidad",
                        value = fichaFields["discapacidad"] ?: "",
                        onValueChange = { viewModel.updateFichaField("discapacidad", it) }
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        GlassButton(
                            text = if (isUpdating) "Actualizando..." else "Actualizar Ficha",
                            onClick = { viewModel.updateFicha() },
                            modifier = Modifier.weight(1f).height(48.dp)
                        )
                        GlassButton(
                            text = "Imprimir PDF",
                            onClick = {
                                viewModel.generateSmartRoutine()
                            },
                            modifier = Modifier.weight(1f).height(48.dp),
                            isPrimary = false
                        )
                    }

                    fichaMessage?.let {
                        Text(it, color = Success, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
    }
}

@Composable
fun StatBox(label: String, value: String, modifier: Modifier = Modifier, valueColor: Color = TextPrimary) {
    Column(
        modifier = modifier
            .background(SurfaceContainer, RoundedCornerShape(8.dp))
            .padding(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(label, color = TextSecondary, style = MaterialTheme.typography.labelSmall)
        Spacer(modifier = Modifier.height(4.dp))
        Text(value, color = valueColor, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FichaTextField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    singleLine: Boolean = true,
    lines: Int = 1
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text(label, color = TextSecondary) },
        modifier = Modifier.fillMaxWidth().heightIn(min = if (!singleLine) (lines * 24 + 40).dp else androidx.compose.ui.unit.Dp.Unspecified),
        singleLine = singleLine,
        maxLines = if (singleLine) 1 else lines,
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = Primary,
            unfocusedBorderColor = GlassStroke,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            focusedContainerColor = SurfaceContainerHigh,
            unfocusedContainerColor = Color.White
        ),
        shape = RoundedCornerShape(8.dp)
    )
}

@Composable
fun EvolucionSection(viewModel: ExpedienteViewModel, patient: Usuario) {
    val assigned by viewModel.assignedCount.collectAsState()
    val completed by viewModel.completedCount.collectAsState()
    val adherence by viewModel.adherencePercent.collectAsState()
    val weeklyActivity by viewModel.weeklyActivity.collectAsState()
    val painHistory by viewModel.patientPainHistory.collectAsState()

    GlassCard(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Evolución y Desempeño",
                    style = MaterialTheme.typography.titleLarge,
                    color = TextPrimary,
                    fontWeight = FontWeight.Bold
                )
                Surface(
                    color = SurfaceContainerHigh,
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Default.Whatshot, contentDescription = "Racha", tint = Warning, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("${patient.rachaEjercicios} días", color = TextPrimary, style = MaterialTheme.typography.labelSmall, fontWeight = FontWeight.Bold)
                    }
                }
            }

            // KPI Row
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                KpiBox("Asignados", assigned.toString(), Modifier.weight(1f))
                KpiBox("Completados", completed.toString(), Modifier.weight(1f))
                KpiBox("Adherencia", "${adherence.toInt()}%", Modifier.weight(1f), 
                    valueColor = if (adherence >= 80) Success else if (adherence >= 50) Warning else Danger)
            }

            // Actividad Semanal (Formato Vertical Día por Día)
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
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
                        ExpedienteViewModel.DayActivity(it, 0f, 0, 0, 0)
                    }
                }

                displayDays.forEach { dayActivity ->
                    val animatedProgress by animateFloatAsState(targetValue = dayActivity.progress, label = "")

                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(4.dp)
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
                                style = MaterialTheme.typography.labelSmall,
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

            // Pain History (Lista Cronológica Numerada)
            if (painHistory.isNotEmpty()) {
                Text(
                    text = "Historial de Dolor EVA",
                    color = TextPrimary,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    val dateFormat = SimpleDateFormat("dd MMM yyyy, HH:mm", Locale("es"))
                    painHistory.forEachIndexed { index, report ->
                        val formattedDate = report.fecha?.toDate()?.let { dateFormat.format(it) } ?: report.fechaStr
                        val (evaBg, evaText) = when {
                            report.nivel <= 3 -> Teal50 to Teal700
                            report.nivel <= 6 -> Amber50 to Amber700
                            else -> Rose50 to Rose700
                        }

                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = SurfaceContainerHigh,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .background(Primary.copy(alpha = 0.1f), RoundedCornerShape(8.dp)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        "${index + 1}°",
                                        color = Primary,
                                        fontWeight = FontWeight.Bold,
                                        style = MaterialTheme.typography.labelMedium
                                    )
                                }
                                Spacer(modifier = Modifier.width(12.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = formattedDate,
                                        color = TextSecondary,
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                    Spacer(modifier = Modifier.height(2.dp))
                                    Text(
                                        text = report.zona.replaceFirstChar { if (it.isLowerCase()) it.titlecase(Locale.getDefault()) else it.toString() }.ifBlank { "General" },
                                        color = TextPrimary,
                                        style = MaterialTheme.typography.bodyMedium,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                                Surface(shape = RoundedCornerShape(16.dp), color = evaBg) {
                                    Text(
                                        text = "EVA: ${report.nivel}",
                                        color = evaText,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
                                        style = MaterialTheme.typography.labelMedium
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
fun KpiBox(label: String, value: String, modifier: Modifier = Modifier, valueColor: Color = TextPrimary) {
    Column(
        modifier = modifier
            .background(SurfaceContainerHigh, RoundedCornerShape(8.dp))
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(value, color = valueColor, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        Text(label, color = TextSecondary, style = MaterialTheme.typography.labelSmall)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PrescripcionSection(viewModel: ExpedienteViewModel) {
    val allExercises by viewModel.allExercises.collectAsState()
    val selectedIds by viewModel.selectedExerciseIds.collectAsState()
    val configs by viewModel.exerciseConfigs.collectAsState()
    val prescriptionDate by viewModel.prescriptionDate.collectAsState()
    val isPrescribing by viewModel.isPrescribing.collectAsState()
    val prescriptionMessage by viewModel.prescriptionMessage.collectAsState()

    GlassCard(modifier = Modifier.fillMaxWidth()) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.FitnessCenter, contentDescription = null, tint = Primary)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Prescripción de Ejercicios", style = MaterialTheme.typography.titleLarge, color = TextPrimary)
            }

            OutlinedTextField(
                value = prescriptionDate,
                onValueChange = { viewModel.setPrescriptionDate(it) },
                label = { Text("Fecha de Prescripción", color = TextSecondary) },
                modifier = Modifier.fillMaxWidth(),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Primary,
                    unfocusedBorderColor = SurfaceContainerHigh,
                    focusedTextColor = TextPrimary,
                    unfocusedTextColor = TextPrimary,
                    focusedContainerColor = SurfaceContainer,
                    unfocusedContainerColor = SurfaceContainer
                ),
                shape = RoundedCornerShape(8.dp)
            )

            // Exercise catalog inside a fixed height box since we are already in a scrollable column
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 250.dp)
                    .background(SurfaceContainer, RoundedCornerShape(8.dp))
                    .padding(8.dp)
            ) {
                LazyColumn {
                    items(allExercises) { exercise ->
                        val isSelected = selectedIds.contains(exercise.id)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { viewModel.toggleExercise(exercise.id) }
                                .padding(vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Checkbox(
                                checked = isSelected,
                                onCheckedChange = { viewModel.toggleExercise(exercise.id) },
                                colors = CheckboxDefaults.colors(
                                    checkedColor = Primary,
                                    uncheckedColor = TextSecondary,
                                    checkmarkColor = SurfaceColor
                                )
                            )
                            Text(exercise.titulo, color = TextPrimary, modifier = Modifier.weight(1f))
                            Surface(
                                color = PrimaryContainer.copy(alpha = 0.2f),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text(
                                    exercise.zonaAnatomica,
                                    color = PrimaryContainer,
                                    style = MaterialTheme.typography.labelSmall,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                }
            }

            if (selectedIds.isNotEmpty()) {
                Text("Configuración de Ejercicios", color = TextPrimary, style = MaterialTheme.typography.titleMedium)
                
                selectedIds.forEach { exId ->
                    val exercise = allExercises.find { it.id == exId }
                    val config = configs[exId] ?: ExerciseConfig()

                    if (exercise != null) {
                        Surface(
                            color = SurfaceContainerHigh,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text(exercise.titulo, color = TextPrimary, fontWeight = FontWeight.Medium)
                                
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    NumberField("Series", config.series.toString(), Modifier.weight(1f)) {
                                        viewModel.updateExerciseConfig(exId, config.copy(series = it.toIntOrNull() ?: 0))
                                    }
                                    NumberField("Reps", config.reps.toString(), Modifier.weight(1f)) {
                                        viewModel.updateExerciseConfig(exId, config.copy(reps = it.toIntOrNull() ?: 0))
                                    }
                                    NumberField("Desc. (s)", config.descanso.toString(), Modifier.weight(1f)) {
                                        viewModel.updateExerciseConfig(exId, config.copy(descanso = it.toIntOrNull() ?: 0))
                                    }
                                }

                                OutlinedTextField(
                                    value = config.indicaciones,
                                    onValueChange = { viewModel.updateExerciseConfig(exId, config.copy(indicaciones = it)) },
                                    label = { Text("Indicaciones clínicas", color = TextSecondary) },
                                    modifier = Modifier.fillMaxWidth(),
                                    colors = OutlinedTextFieldDefaults.colors(
                                        focusedBorderColor = Primary,
                                        unfocusedBorderColor = SurfaceContainerHigh,
                                        focusedTextColor = TextPrimary,
                                        unfocusedTextColor = TextPrimary
                                    )
                                )
                            }
                        }
                    }
                }

                GlassButton(
                    text = if (isPrescribing) "Prescribiendo..." else "Prescribir Rutina",
                    onClick = { viewModel.prescribeRoutine() },
                    modifier = Modifier.fillMaxWidth()
                )

                prescriptionMessage?.let {
                    Text(
                        text = it,
                        color = if (it.contains("Error")) Danger else Success,
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NumberField(label: String, value: String, modifier: Modifier = Modifier, onValueChange: (String) -> Unit) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text(label, color = TextSecondary, style = MaterialTheme.typography.labelSmall) },
        modifier = modifier,
        singleLine = true,
        colors = OutlinedTextFieldDefaults.colors(
            focusedBorderColor = Primary,
            unfocusedBorderColor = GlassStroke,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            focusedContainerColor = SurfaceContainerHigh,
            unfocusedContainerColor = Color.White
        )
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SendNotificationDialog(
    patient: Usuario,
    viewModel: ExpedienteViewModel,
    onDismiss: () -> Unit
) {
    var titulo by remember { mutableStateOf("Recordatorio de Rehabilitación 🩺") }
    var mensaje by remember { mutableStateOf("Hola, recuerda realizar tus ejercicios de hoy para mantener tu racha activa.") }
    val isSending by viewModel.isSendingNotification.collectAsState()
    val successMessage by viewModel.notificationSuccessMessage.collectAsState()

    AlertDialog(
        onDismissRequest = {
            viewModel.clearNotificationSuccessMessage()
            onDismiss()
        },
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(Icons.Default.NotificationsActive, contentDescription = null, tint = Primary)
                Text(
                    text = "Enviar Notificación Directa",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = TextPrimary
                )
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = Teal50,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Destinatario: ${patient.nombre}",
                        color = Primary,
                        fontWeight = FontWeight.Bold,
                        style = MaterialTheme.typography.labelMedium,
                        modifier = Modifier.padding(10.dp)
                    )
                }

                if (successMessage != null) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Emerald50,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = successMessage ?: "",
                            color = Success,
                            fontWeight = FontWeight.Bold,
                            style = MaterialTheme.typography.labelMedium,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "Plantillas Rápidas:",
                        style = MaterialTheme.typography.labelSmall,
                        color = TextSecondary,
                        fontWeight = FontWeight.Bold
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Amber50,
                            border = BorderStroke(1.dp, Amber700.copy(alpha = 0.3f)),
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    titulo = "Recordatorio de Racha 🔥"
                                    mensaje = "¡Tu racha está por terminar hoy! Completa tus ejercicios antes de medianoche."
                                }
                        ) {
                            Text(
                                text = "🔥 Racha",
                                color = Amber700,
                                fontWeight = FontWeight.Bold,
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 8.dp),
                                maxLines = 1
                            )
                        }

                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Teal50,
                            border = BorderStroke(1.dp, Primary.copy(alpha = 0.3f)),
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    titulo = "Nueva Rutina Asignada 🩺"
                                    mensaje = "Tu fisioterapeuta ha actualizado tu plan de ejercicios. ¡Ingresa a revisarlo!"
                                }
                        ) {
                            Text(
                                text = "🩺 Rutina",
                                color = Teal700,
                                fontWeight = FontWeight.Bold,
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 8.dp),
                                maxLines = 1
                            )
                        }

                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Rose50,
                            border = BorderStroke(1.dp, Danger.copy(alpha = 0.3f)),
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    titulo = "Registro de Dolor Pendiente 📊"
                                    mensaje = "Recuerda calificar tu nivel de dolor diario para ajustar tu plan kinesiológico."
                                }
                        ) {
                            Text(
                                text = "📊 Dolor",
                                color = Rose700,
                                fontWeight = FontWeight.Bold,
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 8.dp),
                                maxLines = 1
                            )
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Título de la Notificación *", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                    OutlinedTextField(
                        value = titulo,
                        onValueChange = { titulo = it },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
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

                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Mensaje para el Paciente *", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                    OutlinedTextField(
                        value = mensaje,
                        onValueChange = { mensaje = it },
                        minLines = 3,
                        maxLines = 4,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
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
        },
        confirmButton = {
            Button(
                onClick = {
                    if (titulo.isNotBlank() && mensaje.isNotBlank()) {
                        viewModel.sendNotificationToPatient(titulo, mensaje)
                    }
                },
                enabled = !isSending && titulo.isNotBlank() && mensaje.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = Primary),
                shape = RoundedCornerShape(10.dp)
            ) {
                if (isSending) {
                    CircularProgressIndicator(modifier = Modifier.size(16.dp), color = Color.White, strokeWidth = 2.dp)
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Enviando...", color = Color.White)
                } else {
                    Icon(Icons.Default.Send, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Enviar Notificación", color = Color.White)
                }
            }
        },
        dismissButton = {
            TextButton(onClick = {
                viewModel.clearNotificationSuccessMessage()
                onDismiss()
            }) {
                Text("Cerrar", color = TextSecondary)
            }
        },
        containerColor = Color.White,
        shape = RoundedCornerShape(16.dp)
    )
}
