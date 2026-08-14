package com.example.movecorefisio.ui.patient

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.PictureAsPdf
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
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.physio.RevistaViewModel
import com.movecare.fisio.model.ArticuloRevista
import java.text.SimpleDateFormat
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PatientRevistaScreen(
    onBack: () -> Unit,
    viewModel: RevistaViewModel = hiltViewModel()
) {
    val articles by viewModel.filteredArticles.collectAsState()
    val isLoading by viewModel.isSaving.collectAsState() // Reusing as loading indicator

    Scaffold(
        containerColor = Color(0xFF0A0C10),
        topBar = {
            TopAppBar(
                title = { Text("Biblioteca de Salud", fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color(0xFF141820),
                    titleContentColor = Color.White
                )
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(16.dp)
        ) {
            Text(
                text = "Recursos y Guías Clínicas",
                style = MaterialTheme.typography.titleMedium,
                color = Color(0xFFA5ADC1),
                modifier = Modifier.padding(bottom = 16.dp)
            )

            if (articles.isEmpty()) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    Text("No hay artículos disponibles en este momento.", color = Color(0xFFA5ADC1))
                }
            } else {
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                    modifier = Modifier.fillMaxSize()
                ) {
                    items(articles) { article ->
                        PatientArticleCard(article)
                    }
                }
            }
        }
    }
}

@Composable
fun PatientArticleCard(article: ArticuloRevista) {
    val context = LocalContext.current
    val dateFormat = SimpleDateFormat("dd MMM, yyyy", Locale.getDefault())
    val hasPdf = article.pdfUrl.isNotBlank()

    GlassCard {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Surface(
                    color = Color(0xFF5E6C8F).copy(alpha = 0.15f),
                    shape = RoundedCornerShape(4.dp)
                ) {
                    Text(
                        text = article.categoria.uppercase(),
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                        color = Color(0xFF8B9BBF),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold
                    )
                }
                
                if (hasPdf) {
                    Surface(
                        color = Color(0xFFEF4444).copy(alpha = 0.1f),
                        shape = RoundedCornerShape(4.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                        ) {
                            Icon(Icons.Default.PictureAsPdf, contentDescription = null, tint = Color(0xFFEF4444), modifier = Modifier.size(12.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                text = "PDF",
                                color = Color(0xFFEF4444),
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
                
                Spacer(modifier = Modifier.weight(1f))
                Text(
                    text = dateFormat.format(article.fechaPublicacion.toDate()),
                    style = MaterialTheme.typography.labelSmall,
                    color = Color(0xFFA5ADC1)
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Text(
                text = article.titulo,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = article.contenido,
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFFA5ADC1),
                maxLines = 3,
                overflow = TextOverflow.Ellipsis
            )

            if (hasPdf) {
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = {
                        try {
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(article.pdfUrl))
                            context.startActivity(intent)
                        } catch (e: Exception) {
                            // Handle if no PDF viewer
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF5E6C8F)),
                    shape = MaterialTheme.shapes.medium,
                    contentPadding = PaddingValues(vertical = 12.dp)
                ) {
                    Icon(Icons.Default.PictureAsPdf, contentDescription = null, modifier = Modifier.size(20.dp))
                    Spacer(modifier = Modifier.width(10.dp))
                    Text("Abrir Guía Clínica (PDF)", fontWeight = FontWeight.Bold)
                }
            } else {
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = "Este artículo es solo de lectura rápida.",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color(0xFFA5ADC1).copy(alpha = 0.5f)
                )
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Por: ${article.autor}",
                style = MaterialTheme.typography.labelSmall,
                color = Color(0xFFA5ADC1).copy(alpha = 0.7f)
            )
        }
    }
}
