package com.example.movecorefisio.data.repository

import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.ArticuloRevista
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ArticleRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    fun getAllArticles(): Flow<List<ArticuloRevista>> = callbackFlow {
        val listener = db.collection("articulos")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val articles = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(ArticuloRevista::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(articles)
            }
        awaitClose { listener.remove() }
    }

    fun getArticlesByCategory(category: String): Flow<List<ArticuloRevista>> = callbackFlow {
        val listener = db.collection("articulos")
            .whereEqualTo("categoria", category)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val articles = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(ArticuloRevista::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(articles)
            }
        awaitClose { listener.remove() }
    }

    suspend fun addArticle(article: ArticuloRevista): String {
        val ref = db.collection("articulos").document()
        ref.set(article).await()
        return ref.id
    }

    suspend fun updateArticle(id: String, fields: Map<String, Any>) {
        db.collection("articulos").document(id).update(fields).await()
    }

    suspend fun deleteArticle(id: String) {
        db.collection("articulos").document(id).delete().await()
    }
}
