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
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.physio.components.PhysioScaffold
import com.movecare.fisio.model.ArticuloRevista
import java.text.SimpleDateFormat
import java.util.Locale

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
                .background(Color(0xFF0A0C10))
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
                    if (sizeIndex >= 0) viewModel.formPdfSize.value = cursor.getLong(sizeIndex)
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
                    tint = Color.White
                )
            }
            Text(
                text = if (isEditing) "Editar Documento" else "Nuevo Documento",
                style = MaterialTheme.typography.titleLarge,
                color = Color.White,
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
                    label = { Text("Título", color = Color(0xFFA5ADC1)) },
                    modifier = Modifier.fillMaxWidth(),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White,
                        focusedBorderColor = Color(0xFF5E6C8F),
                        unfocusedBorderColor = Color(0xFF3E445B)
                    )
                )

                OutlinedTextField(
                    value = formAutor,
                    onValueChange = { viewModel.formAutor.value = it },
                    label = { Text("Autor", color = Color(0xFFA5ADC1)) },
                    modifier = Modifier.fillMaxWidth(),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White,
                        focusedBorderColor = Color(0xFF5E6C8F),
                        unfocusedBorderColor = Color(0xFF3E445B)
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
                        label = { Text("Categoría", color = Color(0xFFA5ADC1)) },
                        trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .menuAnchor(),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedTextColor = Color.White,
                            unfocusedTextColor = Color.White,
                            focusedBorderColor = Color(0xFF5E6C8F),
                            unfocusedBorderColor = Color(0xFF3E445B)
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
                        .border(1.dp, Color(0xFF3E445B), RoundedCornerShape(8.dp))
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = Icons.Default.PictureAsPdf,
                            contentDescription = "PDF",
                            tint = Color(0xFFA5ADC1),
                            modifier = Modifier.size(48.dp)
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        if (formPdfName != null) {
                            Text(
                                text = formPdfName!!,
                                color = Color.White,
                                style = MaterialTheme.typography.bodyMedium
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                        }
                        Button(
                            onClick = { launcher.launch("application/pdf") },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF3E445B))
                        ) {
                            Text("Subir PDF")
                        }
                    }
                }

                OutlinedTextField(
                    value = formContenido,
                    onValueChange = { viewModel.formContenido.value = it },
                    label = { Text("Contenido / Resumen", color = Color(0xFFA5ADC1)) },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 6,
                    maxLines = 6,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = Color.White,
                        unfocusedTextColor = Color.White,
                        focusedBorderColor = Color(0xFF5E6C8F),
                        unfocusedBorderColor = Color(0xFF3E445B)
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
                tint = Color.White,
                modifier = Modifier.size(32.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Editor de Revista",
                style = MaterialTheme.typography.headlineSmall,
                color = Color.White,
                fontWeight = FontWeight.Bold
            )
            Spacer(modifier = Modifier.weight(1f))
            FilledIconButton(
                onClick = { viewModel.openCreateForm() },
                colors = IconButtonDefaults.filledIconButtonColors(containerColor = Color(0xFF5E6C8F))
            ) {
                Text("+", color = Color.White, style = MaterialTheme.typography.titleLarge)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        OutlinedTextField(
            value = searchQuery,
            onValueChange = { viewModel.searchQuery.value = it },
            placeholder = { Text("Buscar artículos por título...", color = Color(0xFFA5ADC1)) },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Buscar", tint = Color(0xFFA5ADC1)) },
            modifier = Modifier.fillMaxWidth(),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White,
                focusedBorderColor = Color(0xFF5E6C8F),
                unfocusedBorderColor = Color(0xFF3E445B),
                focusedContainerColor = Color(0xFF141820),
                unfocusedContainerColor = Color(0xFF141820)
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
                    label = { Text("Todos", color = Color.White) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = Color(0xFF5E6C8F),
                        containerColor = Color(0xFF1E2430)
                    )
                )
            }
            items(viewModel.categories) { category ->
                FilterChip(
                    selected = selectedCategory == category,
                    onClick = { viewModel.selectedCategory.value = category },
                    label = { Text(category, color = Color.White) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = Color(0xFF5E6C8F),
                        containerColor = Color(0xFF1E2430)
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

    GlassCard {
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
                        .background(Color(0xFF3E445B), RoundedCornerShape(16.dp))
                        .padding(horizontal = 12.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = article.categoria,
                        color = Color.White,
                        style = MaterialTheme.typography.labelSmall
                    )
                }
                Spacer(modifier = Modifier.weight(1f))
                IconButton(onClick = { viewModel.openEditForm(article) }) {
                    Icon(Icons.Default.Edit, contentDescription = "Editar", tint = Color(0xFFA5ADC1))
                }
                IconButton(onClick = { viewModel.deleteArticle(article.id) }) {
                    Icon(Icons.Default.Delete, contentDescription = "Eliminar", tint = Color(0xFFEF4444))
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = article.titulo,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )

            Spacer(modifier = Modifier.height(4.dp))

            Text(
                text = article.contenido,
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFFA5ADC1),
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
                    color = Color(0xFFA5ADC1)
                )
                Spacer(modifier = Modifier.weight(1f))
                if (article.pdfUrl.isNotBlank()) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .background(Color(0xFF1E2430), RoundedCornerShape(8.dp))
                            .padding(horizontal = 8.dp, vertical = 4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.PictureAsPdf,
                            contentDescription = "PDF",
                            tint = Color(0xFFEF4444),
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = "PDF",
                            color = Color(0xFFA5ADC1),
                            style = MaterialTheme.typography.labelSmall
                        )
                    }
                }
            }
        }
    }
}
