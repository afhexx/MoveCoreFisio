package com.example.movecorefisio.data.repository

import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.movecare.fisio.model.Notificacion
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class NotificationRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    /**
     * Escucha notificaciones en tiempo real para un usuario dado.
     * Ordenadas por fecha_creacion descendente (más recientes primero).
     */
    fun getNotificationsByUser(userId: String): Flow<List<Notificacion>> = callbackFlow {
        val listener = db.collection("notificaciones")
            .whereEqualTo("usuario_id", userId)
            .orderBy("fecha_creacion", Query.Direction.DESCENDING)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    // Fallback sin orderBy por si no existe el índice compuesto
                    val fallbackListener = db.collection("notificaciones")
                        .whereEqualTo("usuario_id", userId)
                        .addSnapshotListener { fallbackSnapshot, fallbackError ->
                            if (fallbackError != null) {
                                trySend(emptyList())
                                return@addSnapshotListener
                            }
                            val notifs = fallbackSnapshot?.documents?.mapNotNull { doc ->
                                doc.toObject(Notificacion::class.java)?.let {
                                    if (it.id.isBlank()) it.copy(id = doc.id) else it
                                }
                            }?.sortedByDescending { it.fechaCreacion } ?: emptyList()
                            trySend(notifs)
                        }
                    return@addSnapshotListener
                }
                val notifs = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(Notificacion::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(notifs)
            }
        awaitClose { listener.remove() }
    }

    /**
     * Marca una notificación individual como leída.
     */
    suspend fun markAsRead(notificationId: String) {
        db.collection("notificaciones").document(notificationId)
            .update("leida", true).await()
    }

    /**
     * Marca todas las notificaciones pendientes del usuario como leídas.
     */
    suspend fun markAllAsRead(userId: String) {
        val snapshot = db.collection("notificaciones")
            .whereEqualTo("usuario_id", userId)
            .whereEqualTo("leida", false)
            .get().await()

        if (snapshot.isEmpty) return

        val batch = db.batch()
        snapshot.documents.forEach { doc ->
            batch.update(doc.reference, "leida", true)
        }
        batch.commit().await()
    }

    /**
     * Envía una notificación directa a un paciente específico.
     */
    suspend fun sendNotification(
        usuarioId: String,
        titulo: String,
        mensaje: String,
        tipo: String = "info"
    ): String {
        val data = hashMapOf<String, Any>(
            "usuario_id" to usuarioId,
            "titulo" to titulo,
            "mensaje" to mensaje,
            "tipo" to tipo,
            "leida" to false,
            "fecha_creacion" to com.google.firebase.Timestamp.now()
        )
        val docRef = db.collection("notificaciones").add(data).await()
        return docRef.id
    }
}
