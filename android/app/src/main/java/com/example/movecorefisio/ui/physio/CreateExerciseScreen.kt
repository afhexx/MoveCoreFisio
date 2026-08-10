package com.example.movecorefisio.ui.physio

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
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
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.AnatomicalZoneDropdown

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateExerciseScreen(
    onBack: () -> Unit,
    viewModel: ExerciseManagerViewModel = androidx.hilt.navigation.compose.hiltViewModel()
) {
    val isEditing by viewModel.isEditing.collectAsState()
    val formTitle by viewModel.formTitle.collectAsState()
    val formTipoLesion by viewModel.formTipoLesion.collectAsState()
    val formZona by viewModel.formZona.collectAsState()
    val formDescripcion by viewModel.formDescripcion.collectAsState()
    val formInstrucciones by viewModel.formInstrucciones.collectAsState()
    val formVideoUri by viewModel.formVideoUri.collectAsState()
    val existingVideoUrl by viewModel.existingVideoUrl.collectAsState()
    
    val scrollState = rememberScrollState()

    val videoPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        viewModel.setFormVideoUri(uri)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(SurfaceColor)
            .verticalScroll(scrollState)
            .padding(16.dp)
    ) {
        // Top Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = TextPrimary)
            }
            Text(
                text = if (isEditing) "Editar Ejercicio" else "Nuevo Ejercicio",
                style = MaterialTheme.typography.titleLarge,
                color = TextPrimary,
                modifier = Modifier.padding(start = 8.dp)
            )
            Spacer(modifier = Modifier.weight(1f))
            TextButton(onClick = { 
                viewModel.saveExercise { onBack() }
            }) {
                Text("Guardar", color = Primary)
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))

        // AI Generate Button
        GlassCard(
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(PrimaryContainer)
                    .padding(16.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Default.AutoAwesome, contentDescription = "AI Generate", tint = TextPrimary)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Generar con IA", color = TextPrimary, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Form Fields
        GlassCard(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                OutlinedTextField(
                    value = formTitle,
                    onValueChange = { viewModel.setFormTitle(it) },
                    label = { Text("Título del Ejercicio") },
                    modifier = Modifier.fillMaxWidth(),
                    colors = darkTextFieldColors()
                )
                OutlinedTextField(
                    value = formTipoLesion,
                    onValueChange = { viewModel.setFormTipoLesion(it) },
                    label = { Text("Lesión / Patología") },
                    modifier = Modifier.fillMaxWidth(),
                    colors = darkTextFieldColors()
                )
                AnatomicalZoneDropdown(
                    selectedZone = formZona,
                    onZoneSelected = { viewModel.setFormZona(it.id) }
                )
                OutlinedTextField(
                    value = formDescripcion,
                    onValueChange = { viewModel.setFormDescripcion(it) },
                    label = { Text("Descripción") },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 4,
                    colors = darkTextFieldColors()
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Media Section
        GlassCard(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Media", style = MaterialTheme.typography.titleMedium, color = TextPrimary)
                Spacer(modifier = Modifier.height(12.dp))
                
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, TextSecondary, RoundedCornerShape(8.dp))
                        .padding(24.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Default.CloudUpload, contentDescription = null, tint = TextSecondary, modifier = Modifier.size(48.dp))
                        Spacer(modifier = Modifier.height(8.dp))
                        Text("Arrastra tu video aquí o", color = TextSecondary)
                        Spacer(modifier = Modifier.height(8.dp))
                        GlassButton(
                            text = "Subir Video MP4",
                            onClick = { videoPickerLauncher.launch("video/*") },
                            modifier = Modifier
                        )
                        if (formVideoUri != null) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Text("Video seleccionado", color = Success, style = MaterialTheme.typography.bodySmall)
                        } else if (existingVideoUrl != null && existingVideoUrl!!.isNotEmpty()) {
                            Spacer(modifier = Modifier.height(8.dp))
                            Text("Video actual guardado", color = Primary, style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Instructions Section
        GlassCard(modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Instrucciones", style = MaterialTheme.typography.titleMedium, color = TextPrimary)
                    Spacer(modifier = Modifier.width(8.dp))
                    BadgePill(text = "Paso a paso", backgroundColor = PrimaryContainer)
                }
                Spacer(modifier = Modifier.height(12.dp))

                formInstrucciones.forEachIndexed { index, instruction ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(24.dp)
                                .background(Secondary, CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("${index + 1}", color = TextPrimary, style = MaterialTheme.typography.bodySmall)
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        OutlinedTextField(
                            value = instruction,
                            onValueChange = { viewModel.updateInstructionStep(index, it) },
                            modifier = Modifier.weight(1f),
                            colors = darkTextFieldColors()
                        )
                        IconButton(onClick = { viewModel.removeInstructionStep(index) }) {
                            Icon(Icons.Default.Delete, contentDescription = "Delete Step", tint = Danger)
                        }
                    }
                }
                
                Spacer(modifier = Modifier.height(8.dp))
                GlassButton(
                    text = "Agregar Paso",
                    isPrimary = false,
                    onClick = { viewModel.addInstructionStep() },
                    modifier = Modifier
                )
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Bottom CTA
        GlassButton(
            text = if (isEditing) "GUARDAR CAMBIOS" else "CREAR EJERCICIO",
            onClick = { viewModel.saveExercise { onBack() } },
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(modifier = Modifier.height(32.dp))
    }
}

@Composable
fun darkTextFieldColors() = OutlinedTextFieldDefaults.colors(
    focusedBorderColor = Primary,
    unfocusedBorderColor = SurfaceContainerHigh,
    focusedTextColor = TextPrimary,
    unfocusedTextColor = TextPrimary,
    focusedContainerColor = SurfaceContainer,
    unfocusedContainerColor = SurfaceContainer
)
