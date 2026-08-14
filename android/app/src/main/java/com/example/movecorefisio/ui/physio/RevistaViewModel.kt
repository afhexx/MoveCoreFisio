package com.example.movecorefisio.ui.physio

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.movecorefisio.data.repository.ArticleRepository
import com.google.firebase.storage.FirebaseStorage
import com.movecare.fisio.model.ArticuloRevista
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import java.util.UUID
import javax.inject.Inject

@HiltViewModel
class RevistaViewModel @Inject constructor(
    private val articleRepository: ArticleRepository,
    private val storage: FirebaseStorage
) : ViewModel() {

    val allArticles: StateFlow<List<ArticuloRevista>> = articleRepository.getAllArticles()
        .stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    val searchQuery = MutableStateFlow("")
    val selectedCategory = MutableStateFlow<String?>(null)

    val categories = listOf("Prevención", "Nutrición", "Estiramientos", "Casos Clínicos")

    val filteredArticles = combine(allArticles, searchQuery, selectedCategory) { articles, query, category ->
        var result = articles
        if (category != null && category != "Todos") {
            result = result.filter { it.categoria == category }
        }
        if (query.isNotBlank()) {
            result = result.filter { it.titulo.contains(query, ignoreCase = true) }
        }
        result
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    // Form state
    val isFormOpen = MutableStateFlow(false)
    val isEditing = MutableStateFlow(false)
    val editingId = MutableStateFlow<String?>(null)
    
    val formTitulo = MutableStateFlow("")
    val formAutor = MutableStateFlow("")
    val formCategoria = MutableStateFlow("Prevención")
    val formContenido = MutableStateFlow("")
    val formPdfUri = MutableStateFlow<Uri?>(null)
    val formPdfName = MutableStateFlow<String?>(null)
    val formPdfSize = MutableStateFlow<String?>(null)
    val existingPdfUrl = MutableStateFlow<String?>(null)
    
    val isSaving = MutableStateFlow(false)

    fun openCreateForm() {
        formTitulo.value = ""
        formAutor.value = ""
        formCategoria.value = "Prevención"
        formContenido.value = ""
        formPdfUri.value = null
        formPdfName.value = null
        formPdfSize.value = null
        existingPdfUrl.value = null
        isEditing.value = false
        editingId.value = null
        isFormOpen.value = true
    }

    fun openEditForm(article: ArticuloRevista) {
        formTitulo.value = article.titulo
        formAutor.value = article.autor
        formCategoria.value = article.categoria
        formContenido.value = article.contenido
        existingPdfUrl.value = article.pdfUrl
        formPdfUri.value = null
        formPdfName.value = article.pdfNombre.takeIf { it.isNotBlank() }
        formPdfSize.value = article.pdfSize.takeIf { it.isNotBlank() }
        
        isEditing.value = true
        editingId.value = article.id
        isFormOpen.value = true
    }

    fun closeForm() {
        isFormOpen.value = false
    }

    fun saveArticle() {
        viewModelScope.launch {
            isSaving.value = true
            try {
                var finalPdfUrl = existingPdfUrl.value ?: ""
                var finalPdfName = formPdfName.value ?: ""
                var finalPdfSize = formPdfSize.value ?: ""

                val uri = formPdfUri.value
                if (uri != null) {
                    val filename = "articulos/${UUID.randomUUID()}.pdf"
                    val ref = storage.reference.child(filename)
                    ref.putFile(uri).await()
                    finalPdfUrl = ref.downloadUrl.await().toString()
                    finalPdfName = formPdfName.value ?: "Documento"
                    finalPdfSize = formPdfSize.value ?: ""
                }

                if (isEditing.value) {
                    val id = editingId.value
                    if (id != null) {
                        val updates = mutableMapOf<String, Any>(
                            "titulo" to formTitulo.value,
                            "autor" to formAutor.value,
                            "categoria" to formCategoria.value,
                            "contenido" to formContenido.value,
                            "pdf_url" to finalPdfUrl,
                            "pdf_nombre" to finalPdfName,
                            "pdf_size" to finalPdfSize
                        )
                        articleRepository.updateArticle(id, updates)
                    }
                } else {
                    val article = ArticuloRevista(
                        titulo = formTitulo.value,
                        autor = formAutor.value,
                        categoria = formCategoria.value,
                        contenido = formContenido.value,
                        pdfUrl = finalPdfUrl,
                        pdfNombre = finalPdfName,
                        pdfSize = finalPdfSize
                    )
                    articleRepository.addArticle(article)
                }
                closeForm()
            } catch (e: Exception) {
                // handle error
            } finally {
                isSaving.value = false
            }
        }
    }

    fun deleteArticle(id: String) {
        viewModelScope.launch {
            articleRepository.deleteArticle(id)
        }
    }
}
