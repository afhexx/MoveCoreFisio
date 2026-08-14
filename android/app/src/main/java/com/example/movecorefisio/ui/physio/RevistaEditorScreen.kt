package com.example.movecorefisio.ui.physio

import android.net.Uri
import android.provider.OpenableColumns
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Article
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.physio.components.PhysioScaffold
import com.movecare.fisio.model.ArticuloRevista
import java.text.SimpleDateFormat
import java.util.Locale
import com.example.movecorefisio.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RevistaEditorScreen(
    onNavigate: (String) -> Unit,
    viewModel: RevistaViewModel = hiltViewModel()
) {
    val isFormOpen by viewModel.isFormOpen.collectAsState()

    PhysioScaffold(
        currentRoute = "physio/revista",
        onNavigate = onNavigate,
        onSignOut = { }
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Surface)
        ) {
            if (isFormOpen) {
                RevistaForm(viewModel)
            } else {
                RevistaList(viewModel)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RevistaForm(viewModel: RevistaViewModel) {
    val isEditing by viewModel.isEditing.collectAsState()
    val isSaving by viewModel.isSaving.collectAsState()

    val formTitulo by viewModel.formTitulo.collectAsState()
    val formAutor by viewModel.formAutor.collectAsState()
    val formCategoria by viewModel.formCategoria.collectAsState()
    val formContenido by viewModel.formContenido.collectAsState()
    val formPdfName by viewModel.formPdfName.collectAsState()

    val context = LocalContext.current
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        uri?.let {
            viewModel.formPdfUri.value = it
            // Get file name and size
            context.contentResolver.query(it, null, null, null, null)?.use { cursor ->
                if (cursor.moveToFirst()) {
                    val nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                    val sizeIndex = cursor.getColumnIndex(OpenableColumns.SIZE)
                    if (nameIndex >= 0) viewModel.formPdfName.value = cursor.getString(nameIndex)
                    if (sizeIndex >= 0) {
                        val bytes = cursor.getLong(sizeIndex)
                        val sizeFormatted = if (bytes >= 1024 * 1024) {
                            String.format(java.util.Locale.US, "%.1f MB", bytes.toDouble() / (1024 * 1024))
                        } else {
                            "${bytes / 1024} KB"
                        }
                        viewModel.formPdfSize.value = sizeFormatted
                    }
                }
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(bottom = 16.dp)
        ) {
            IconButton(onClick = { viewModel.closeForm() }) {
                Icon(
                    imageVector = Icons.Default.ArrowBack,
                    contentDescription = "Volver",
                    tint = TextPrimary
                )
            }
            Text(
                text = if (isEditing) "Editar Documento" else "Nuevo Documento",
                style = MaterialTheme.typography.titleLarge,
                color = TextPrimary,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(start = 8.dp)
            )
        }

        GlassCard {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                OutlinedTextField(
                    value = formTitulo,
                    onValueChange = { viewModel.formTitulo.value = it },
                    label = { Text("Título", color = TextSecondary) },
                    modifier = Modifier.fillMaxWidth(),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = TextPrimary,
                        unfocusedTextColor = TextPrimary,
                        focusedBorderColor = Primary, focusedContainerColor = SurfaceContainerHigh,
                        unfocusedBorderColor = GlassStroke, unfocusedContainerColor = androidx.compose.ui.graphics.Color.White
                    )
                )

                OutlinedTextField(
                    value = formAutor,
                    onValueChange = { viewModel.formAutor.value = it },
                    label = { Text("Autor", color = TextSecondary) },
                    modifier = Modifier.fillMaxWidth(),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = TextPrimary,
                        unfocusedTextColor = TextPrimary,
                        focusedBorderColor = Primary, focusedContainerColor = SurfaceContainerHigh,
                        unfocusedBorderColor = GlassStroke, unfocusedContainerColor = androidx.compose.ui.graphics.Color.White
                    )
                )

                var expanded by remember { mutableStateOf(false) }
                ExposedDropdownMenuBox(
                    expanded = expanded,
                    onExpandedChange = { expanded = it }
                ) {
                    OutlinedTextField(
                        value = formCategoria,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Categoría", color = TextSecondary) },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .menuAnchor(),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary,
                            focusedBorderColor = Primary, focusedContainerColor = SurfaceContainerHigh,
                            unfocusedBorderColor = GlassStroke, unfocusedContainerColor = androidx.compose.ui.graphics.Color.White
                        )
                    )
                    ExposedDropdownMenu(
                        expanded = expanded,
                        onDismissRequest = { expanded = false }
                    ) {
                        viewModel.categories.forEach { category ->
                            DropdownMenuItem(
                                text = { Text(category) },
                                onClick = {
                                    viewModel.formCategoria.value = category
                                    expanded = false
                                }
                            )
                        }
                    }
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .border(1.dp, GlassStroke, RoundedCornerShape(8.dp))
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = Icons.Default.PictureAsPdf,
                            contentDescription = "PDF",
                            tint = TextSecondary,
                            modifier = Modifier.size(48.dp)
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        if (formPdfName != null) {
                            Text(
                                text = formPdfName!!,
                                color = TextPrimary,
                                style = MaterialTheme.typography.bodyMedium
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                        }
                        Button(
                            onClick = { launcher.launch("application/pdf") },
                            colors = ButtonDefaults.buttonColors(containerColor = GlassStroke)
                        ) {
                            Text("Subir PDF")
                        }
                    }
                }

                OutlinedTextField(
                    value = formContenido,
                    onValueChange = { viewModel.formContenido.value = it },
                    label = { Text("Contenido / Resumen", color = TextSecondary) },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 8,
                    maxLines = 12,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = TextPrimary,
                        unfocusedTextColor = TextPrimary,
                        focusedBorderColor = Primary, focusedContainerColor = SurfaceContainerHigh,
                        unfocusedBorderColor = GlassStroke, unfocusedContainerColor = androidx.compose.ui.graphics.Color.White
                    )
                )

                Spacer(modifier = Modifier.height(16.dp))

                GlassButton(
                    text = if (isEditing) "GUARDAR CAMBIOS" else "PUBLICAR DOCUMENTO",
                    onClick = { viewModel.saveArticle() },
                    isPrimary = true,
                    modifier = Modifier.fillMaxWidth()
                )
                
                Spacer(modifier = Modifier.height(8.dp))

                GlassButton(
                    text = "Cancelar",
                    onClick = { viewModel.closeForm() },
                    isPrimary = false,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RevistaList(viewModel: RevistaViewModel) {
    val articles by viewModel.filteredArticles.collectAsState()
    val searchQuery by viewModel.searchQuery.collectAsState()
    val selectedCategory by viewModel.selectedCategory.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Default.Article,
                contentDescription = "Revista",
                tint = TextPrimary,
                modifier = Modifier.size(32.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Editor de Revista",
                style = MaterialTheme.typography.headlineSmall,
                color = TextPrimary,
                fontWeight = FontWeight.Bold
            )
            Spacer(modifier = Modifier.weight(1f))
            FilledIconButton(
                onClick = { viewModel.openCreateForm() },
                colors = IconButtonDefaults.filledIconButtonColors(containerColor = Primary)
            ) {
                Text("+", color = TextPrimary, style = MaterialTheme.typography.titleLarge)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        OutlinedTextField(
            value = searchQuery,
            onValueChange = { viewModel.searchQuery.value = it },
            placeholder = { Text("Buscar artículos por título...", color = TextSecondary) },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Buscar", tint = TextSecondary) },
            modifier = Modifier.fillMaxWidth(),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = TextPrimary,
                unfocusedTextColor = TextPrimary,
                focusedBorderColor = Primary, focusedContainerColor = SurfaceContainerHigh,
                unfocusedBorderColor = GlassStroke, unfocusedContainerColor = androidx.compose.ui.graphics.Color.White
            ),
            shape = RoundedCornerShape(12.dp)
        )

        Spacer(modifier = Modifier.height(16.dp))

        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            item {
                FilterChip(
                    selected = selectedCategory == null || selectedCategory == "Todos",
                    onClick = { viewModel.selectedCategory.value = "Todos" },
                    label = { Text("Todos", color = TextPrimary) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = Primary,
                        containerColor = SurfaceContainerHigh
                    )
                )
            }
            items(viewModel.categories) { category ->
                FilterChip(
                    selected = selectedCategory == category,
                    onClick = { viewModel.selectedCategory.value = category },
                    label = { Text(category, color = TextPrimary) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = Primary,
                        containerColor = SurfaceContainerHigh
                    )
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            items(articles) { article ->
                ArticleCard(article = article, viewModel = viewModel)
            }
        }
    }
}

@Composable
fun ArticleCard(article: ArticuloRevista, viewModel: RevistaViewModel) {
    val dateFormat = SimpleDateFormat("dd/MM/yyyy", Locale.getDefault())

    GlassCard(
        modifier = Modifier
            .background(androidx.compose.ui.graphics.Color.White, RoundedCornerShape(16.dp))
            .border(1.dp, GlassStroke, RoundedCornerShape(16.dp))
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .background(Sky50, RoundedCornerShape(16.dp))
                        .padding(horizontal = 12.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = article.categoria,
                        color = Sky600,
                        style = MaterialTheme.typography.labelSmall
                    )
                }
                Spacer(modifier = Modifier.weight(1f))
                IconButton(onClick = { viewModel.openEditForm(article) }) {
                    Icon(Icons.Default.Edit, contentDescription = "Editar", tint = TextSecondary)
                }
                IconButton(onClick = { viewModel.deleteArticle(article.id) }) {
                    Icon(Icons.Default.Delete, contentDescription = "Eliminar", tint = Danger)
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = article.titulo,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.Bold,
                color = TextPrimary
            )

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = article.contenido,
                style = MaterialTheme.typography.bodySmall,
                color = TextSecondary,
                maxLines = 3,
                overflow = TextOverflow.Ellipsis
            )

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "${article.autor} • ${dateFormat.format(article.fechaPublicacion.toDate())}",
                    style = MaterialTheme.typography.labelSmall,
                    color = TextSecondary
                )
                Spacer(modifier = Modifier.weight(1f))
                if (article.pdfUrl.isNotBlank()) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .background(SurfaceContainerHigh, RoundedCornerShape(8.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.PictureAsPdf,
                            contentDescription = "PDF",
                            tint = Danger,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = "PDF",
                            color = TextSecondary,
                            style = MaterialTheme.typography.labelSmall
                        )
                    }
                }
            }
        }
    }
}
