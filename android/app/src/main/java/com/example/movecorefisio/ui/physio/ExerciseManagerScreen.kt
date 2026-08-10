package com.example.movecorefisio.ui.physio

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.components.AnatomicalZone
import com.example.movecorefisio.ui.components.ANATOMICAL_ZONES
import com.example.movecorefisio.ui.physio.components.PhysioScaffold
import com.movecare.fisio.model.Ejercicio

val SurfaceColor = Color(0xFF0A0C10)
val SurfaceContainer = Color(0xFF141820)
val SurfaceContainerHigh = Color(0xFF1E2430)
val PrimaryContainer = Color(0xFF5E6C8F)
val Primary = Color(0xFF5E6C8F)
val Secondary = Color(0xFF3E445B)
val TextSecondary = Color(0xFFA5ADC1)
val TextPrimary = Color(0xFFFFFFFF)
val Success = Color(0xFF34D399)
val Warning = Color(0xFFFBBF24)
val Danger = Color(0xFFEF4444)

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

    PhysioScaffold(currentRoute = "physio/exercises", onNavigate = onNavigate) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceColor)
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
                            selectedContainerColor = PrimaryContainer,
                            selectedLabelColor = TextPrimary,
                            labelColor = TextSecondary,
                            containerColor = SurfaceContainer
                        ),
                        border = null
                    )
                }
                items(ANATOMICAL_ZONES) { zone ->
                    FilterChip(
                        selected = selectedZone == zone.id,
                        onClick = { viewModel.setZoneFilter(zone.id) },
                        label = { Text(zone.name) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = PrimaryContainer,
                            selectedLabelColor = TextPrimary,
                            labelColor = TextSecondary,
                            containerColor = SurfaceContainer
                        ),
                        border = null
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
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Left: Icon Box
                            Box(
                                modifier = Modifier
                                    .size(48.dp)
                                    .background(Secondary, CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                val zoneIcon = ANATOMICAL_ZONES.find { it.id == exercise.zonaAnatomica }?.icon
                                if (zoneIcon != null) {
                                    Icon(zoneIcon, contentDescription = null, tint = TextPrimary)
                                } else {
                                    Icon(Icons.Default.FitnessCenter, contentDescription = null, tint = TextPrimary)
                                }
                            }
                            
                            Spacer(modifier = Modifier.width(16.dp))

                            // Middle: Texts
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = exercise.titulo,
                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    BadgePill(text = exercise.zonaAnatomica, backgroundColor = PrimaryContainer)
                                    BadgePill(text = exercise.tipoLesion, backgroundColor = Secondary)
                                }
                            }

                            // Right: Actions
                            Row {
                                IconButton(onClick = { viewModel.toggleFeatured(exercise.id, exercise.esFeatured) }) {
                                    Icon(
                                        imageVector = if (exercise.esFeatured) Icons.Default.Star else Icons.Default.StarBorder,
                                        contentDescription = "Featured",
                                        tint = if (exercise.esFeatured) Warning else TextSecondary
                                    )
                                }
                                IconButton(onClick = { 
                                    viewModel.openEditForm(exercise)
                                    onCreateExercise()
                                }) {
                                    Icon(Icons.Default.Edit, contentDescription = "Edit", tint = TextPrimary)
                                }
                                IconButton(onClick = { showDeleteConfirm = exercise.id }) {
                                    Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Danger)
                                }
                            }
                        }
                    }
                }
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
fun BadgePill(text: String, backgroundColor: Color) {
    Surface(
        color = backgroundColor,
        shape = CircleShape
    ) {
        Text(
            text = text,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
            style = MaterialTheme.typography.labelSmall,
            color = TextPrimary
        )
    }
}
