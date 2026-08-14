package com.example.movecorefisio.ui.physio

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.AnatomicalZone
import com.example.movecorefisio.ui.components.ANATOMICAL_ZONES
import com.example.movecorefisio.ui.physio.components.PhysioScaffold
import com.movecare.fisio.model.Ejercicio

import com.example.movecorefisio.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ExerciseManagerScreen(
    onNavigate: (String) -> Unit,
    onCreateExercise: () -> Unit,
    viewModel: ExerciseManagerViewModel = hiltViewModel()
) {
    val filteredExercises by viewModel.filteredExercises.collectAsState()
    val searchQuery by viewModel.searchQuery.collectAsState()
    val selectedZone by viewModel.selectedZoneFilter.collectAsState()

    var showDeleteConfirm by remember { mutableStateOf<String?>(null) }
    var selectedExercise by remember { mutableStateOf<Ejercicio?>(null) }
    val sheetState = rememberModalBottomSheetState()
    var showSheet by remember { mutableStateOf(false) }

    PhysioScaffold(currentRoute = "physio/exercises", onNavigate = onNavigate) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(Surface)
                .padding(16.dp)
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Gestor de Ejercicios",
                    style = MaterialTheme.typography.headlineMedium,
                    color = TextPrimary
                )
                FilledIconButton(
                    onClick = { 
                        viewModel.openCreateForm()
                        onCreateExercise() 
                    },
                    colors = IconButtonDefaults.filledIconButtonColors(containerColor = PrimaryContainer)
                ) {
                    Icon(Icons.Default.Add, contentDescription = "Add Exercise", tint = TextPrimary)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Search Bar
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { viewModel.setSearchQuery(it) },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Search", tint = TextSecondary) },
                placeholder = { Text("Buscar por título o patología...", color = TextSecondary) },
                modifier = Modifier.fillMaxWidth(),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Primary,
                    unfocusedBorderColor = SurfaceContainerHigh,
                    focusedTextColor = TextPrimary,
                    unfocusedTextColor = TextPrimary,
                    focusedContainerColor = SurfaceContainer,
                    unfocusedContainerColor = SurfaceContainer
                )
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Filter Chips
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item {
                    FilterChip(
                        selected = selectedZone == null,
                        onClick = { viewModel.setZoneFilter(null) },
                        label = { Text("Todos") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Teal50,
                            selectedLabelColor = Teal700,
                            labelColor = TextSecondary,
                            containerColor = SurfaceContainerHigh
                        ),
                        border = FilterChipDefaults.filterChipBorder(
                            enabled = true,
                            selected = selectedZone == null,
                            borderColor = GlassStroke,
                            selectedBorderColor = Primary
                        )
                    )
                }
                items(ANATOMICAL_ZONES) { zone ->
                    FilterChip(
                        selected = selectedZone == zone.id,
                        onClick = { viewModel.setZoneFilter(zone.id) },
                        label = { Text(zone.name) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Teal50,
                            selectedLabelColor = Teal700,
                            labelColor = TextSecondary,
                            containerColor = SurfaceContainerHigh
                        ),
                        border = FilterChipDefaults.filterChipBorder(
                            enabled = true,
                            selected = selectedZone == zone.id,
                            borderColor = GlassStroke,
                            selectedBorderColor = Primary
                        )
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Exercise List
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.fillMaxSize()
            ) {
                items(filteredExercises) { exercise ->
                    GlassCard(
                        modifier = Modifier
                            .background(Color.White, RoundedCornerShape(16.dp))
                            .fillMaxWidth()
                            .clickable { 
                                selectedExercise = exercise
                                showSheet = true
                            }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Left: Icon Box (Smaller)
                            Box(
                                modifier = Modifier
                                    .size(40.dp)
                                    .background(Secondary.copy(alpha = 0.5f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                val zoneIcon = ANATOMICAL_ZONES.find { it.id == exercise.zonaAnatomica }?.icon
                                Icon(
                                    imageVector = zoneIcon ?: Icons.Default.FitnessCenter,
                                    contentDescription = null,
                                    tint = TextPrimary,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                            
                            Spacer(modifier = Modifier.width(12.dp))

                            // Middle: Texts
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = exercise.titulo,
                                    style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary,
                                    maxLines = 1,
                                    overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                                )
                                Text(
                                    text = exercise.zonaAnatomica.uppercase(),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Primary,
                                    fontWeight = FontWeight.Bold
                                )
                            }

                            if (exercise.esFeatured) {
                                Box(
                                    modifier = Modifier
                                        .background(Emerald50, RoundedCornerShape(50))
                                        .padding(horizontal = 8.dp, vertical = 4.dp)
                                ) {
                                    Text("Destacado", color = Success, style = MaterialTheme.typography.labelSmall)
                                }
                            }
                            
                            Spacer(modifier = Modifier.width(8.dp))
                            
                            Icon(
                                Icons.Default.ChevronRight,
                                contentDescription = null,
                                tint = TextSecondary.copy(alpha = 0.5f)
                            )
                        }
                    }
                }
            }
        }

        // Detail Bottom Sheet
        if (showSheet && selectedExercise != null) {
            ModalBottomSheet(
                onDismissRequest = { showSheet = false },
                sheetState = sheetState,
                containerColor = SurfaceContainer,
                dragHandle = { BottomSheetDefaults.DragHandle(color = TextSecondary.copy(alpha = 0.3f)) }
            ) {
                ExerciseDetailContent(
                    exercise = selectedExercise!!,
                    onEdit = {
                        showSheet = false
                        viewModel.openEditForm(selectedExercise!!)
                        onCreateExercise()
                    },
                    onDelete = {
                        showSheet = false
                        showDeleteConfirm = selectedExercise!!.id
                    },
                    onToggleFeatured = {
                        viewModel.toggleFeatured(selectedExercise!!.id, selectedExercise!!.esFeatured)
                        // Update local state to reflect UI change in sheet if needed, 
                        // but usually the flow will update the list and we close the sheet or re-select.
                        selectedExercise = selectedExercise?.copy(esFeatured = !selectedExercise!!.esFeatured)
                    }
                )
            }
        }

        if (showDeleteConfirm != null) {
            AlertDialog(
                onDismissRequest = { showDeleteConfirm = null },
                title = { Text("Eliminar Ejercicio", color = TextPrimary) },
                text = { Text("¿Estás seguro de que deseas eliminar este ejercicio?", color = TextSecondary) },
                confirmButton = {
                    TextButton(
                        onClick = { 
                            viewModel.deleteExercise(showDeleteConfirm!!)
                            showDeleteConfirm = null
                        }
                    ) {
                        Text("Eliminar", color = Danger)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showDeleteConfirm = null }) {
                        Text("Cancelar", color = TextPrimary)
                    }
                },
                containerColor = SurfaceContainerHigh
            )
        }
    }
}

@Composable
fun ExerciseDetailContent(
    exercise: Ejercicio,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onToggleFeatured: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 12.dp)
            .padding(bottom = 32.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                text = exercise.titulo,
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
                color = TextPrimary,
                modifier = Modifier.weight(1f)
            )
            IconButton(onClick = onToggleFeatured) {
                Icon(
                    imageVector = if (exercise.esFeatured) Icons.Default.Star else Icons.Default.StarBorder,
                    contentDescription = "Featured",
                    tint = if (exercise.esFeatured) Warning else TextSecondary
                )
            }
        }
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            BadgePill(
                text = exercise.zonaAnatomica.uppercase(),
                backgroundColor = PrimaryContainer.copy(alpha = 0.2f),
                textColor = Primary
            )
            if (exercise.tipoLesion.isNotBlank()) {
                BadgePill(
                    text = exercise.tipoLesion,
                    backgroundColor = Secondary,
                    textColor = TextPrimary
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))
        
        Text(
            text = "Descripción",
            style = MaterialTheme.typography.titleSmall,
            color = TextSecondary,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = exercise.descripcion.ifBlank { "Sin descripción disponible." },
            style = MaterialTheme.typography.bodyMedium,
            color = TextPrimary.copy(alpha = 0.8f)
        )
        
        if (exercise.instrucciones.isNotEmpty()) {
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "Instrucciones",
                style = MaterialTheme.typography.titleSmall,
                color = TextSecondary,
                fontWeight = FontWeight.Bold
            )
            exercise.instrucciones.forEachIndexed { index, step ->
                Row(modifier = Modifier.padding(vertical = 4.dp)) {
                    Text("${index + 1}.", color = Primary, fontWeight = FontWeight.Bold)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(step, color = TextPrimary, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Button(
                onClick = onEdit,
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.buttonColors(containerColor = PrimaryContainer),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("Editar")
            }
            OutlinedButton(
                onClick = onDelete,
                modifier = Modifier.weight(1f),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = Danger),
                border = BorderStroke(1.dp, Danger.copy(alpha = 0.5f)),
                shape = RoundedCornerShape(12.dp)
            ) {
                Icon(Icons.Default.Delete, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("Eliminar")
            }
        }
    }
}

@Composable
fun BadgePill(text: String, backgroundColor: Color, textColor: Color = TextPrimary) {
    Surface(
        color = backgroundColor,
        shape = RoundedCornerShape(4.dp)
    ) {
        Text(
            text = text,
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
            style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
            color = textColor
        )
    }
}
