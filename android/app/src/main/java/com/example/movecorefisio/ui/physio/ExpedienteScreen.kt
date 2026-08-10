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
                .background(SurfaceColor)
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
                    text = "Gestión clínica y prescripción inteligente",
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
                                .background(SurfaceContainerHigh)
                                .border(
                                    width = if (isSelected) 3.dp else 0.dp,
                                    color = if (isSelected) PrimaryContainer else Color.Transparent,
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
    val fichaFields by viewModel.fichaFields.collectAsState()
    val fichaMessage by viewModel.fichaMessage.collectAsState()
    val isUpdating by viewModel.isUpdatingFicha.collectAsState()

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

            // Patient Info Header
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = patient.nombre,
                    style = MaterialTheme.typography.headlineSmall,
                    color = TextPrimary,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.width(8.dp))
                Surface(
                    color = SurfaceContainerHigh,
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Text(
                        text = "ID: ${patient.cedula ?: "N/A"}",
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                        color = TextSecondary,
                        style = MaterialTheme.typography.labelSmall
                    )
                }
            }

            // Stats Grid
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                val weight = patient.peso
                val height = patient.estatura
                val imc = if (height > 0) weight / (height * height) else 0.0
                val imcColor = when {
                    imc < 18.5 -> Warning
                    imc < 25.0 -> Success
                    imc < 30.0 -> Warning
                    else -> Danger
                }

                StatBox("Edad", "${patient.edad ?: 0} años", Modifier.weight(1f))
                StatBox("Sexo", patient.sexo ?: "N/A", Modifier.weight(1f))
                StatBox("Peso / Est.", "${weight}kg / ${height}m", Modifier.weight(1f))
                StatBox("IMC", String.format("%.1f", imc), Modifier.weight(1f), valueColor = imcColor)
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
                            modifier = Modifier.weight(1f)
                        )
                        GlassButton(
                            text = "Imprimir PDF",
                            onClick = {
                                viewModel.generateSmartRoutine()
                            },
                            modifier = Modifier.weight(1f),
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
            unfocusedBorderColor = SurfaceContainerHigh,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            focusedContainerColor = SurfaceContainer,
            unfocusedContainerColor = SurfaceContainer
        ),
        shape = RoundedCornerShape(8.dp)
    )
}

@Composable
fun EvolucionSection(viewModel: ExpedienteViewModel, patient: Usuario) {
    val assigned by viewModel.assignedCount.collectAsState()
    val completed by viewModel.completedCount.collectAsState()
    val adherence by viewModel.adherencePercent.collectAsState()
    val weeklyData by viewModel.weeklyData.collectAsState()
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
                    text = "Evolución",
                    style = MaterialTheme.typography.titleLarge,
                    color = TextPrimary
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
                        Text("${patient.rachaEjercicios} días", color = TextPrimary, style = MaterialTheme.typography.labelSmall)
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

            // Weekly Bar Chart
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp)
                    .background(SurfaceContainer, RoundedCornerShape(12.dp))
                    .padding(16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.Bottom
            ) {
                weeklyData.forEach { (day, rate) ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Bottom, modifier = Modifier.fillMaxHeight()) {
                        Box(
                            modifier = Modifier
                                .width(24.dp)
                                .fillMaxHeight(rate.coerceAtLeast(0.05f))
                                .background(PrimaryContainer, RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp))
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(day, color = TextSecondary, style = MaterialTheme.typography.labelSmall)
                    }
                }
            }

            // Pain History
            if (painHistory.isNotEmpty()) {
                Text("Historial de Dolor", color = TextPrimary, style = MaterialTheme.typography.titleMedium)
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    painHistory.take(3).forEach { report ->
                        GlassCard {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(report.fechaStr, color = TextSecondary, style = MaterialTheme.typography.bodySmall)
                                    Text(report.zona, color = TextPrimary, style = MaterialTheme.typography.bodyMedium)
                                }
                                val color = when (report.nivel) {
                                    in 0..3 -> Success
                                    in 4..6 -> Warning
                                    else -> Danger
                                }
                                Surface(color = color.copy(alpha = 0.2f), shape = RoundedCornerShape(12.dp)) {
                                    Text(
                                        "EVA: ${report.nivel}", 
                                        color = color,
                                        style = MaterialTheme.typography.labelMedium,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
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

            GlassButton(
                text = "Generar Rutina Inteligente (IA)",
                onClick = { viewModel.generateSmartRoutine() },
                modifier = Modifier.fillMaxWidth(),
                isPrimary = false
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
            unfocusedBorderColor = SurfaceContainerHigh,
            focusedTextColor = TextPrimary,
            unfocusedTextColor = TextPrimary,
            focusedContainerColor = SurfaceContainer,
            unfocusedContainerColor = SurfaceContainer
        )
    )
}
