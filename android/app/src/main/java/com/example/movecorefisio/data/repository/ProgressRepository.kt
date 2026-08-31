package com.example.movecorefisio.data.repository

import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.ProgresoPaciente
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.util.Calendar
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ProgressRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    fun getProgressByUser(userId: String): Flow<List<ProgresoPaciente>> = callbackFlow {
        val userRef = db.collection("usuarios").document(userId)
        val listener = db.collection("progreso_pacientes")
            .whereEqualTo("usuario_id", userRef)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val progress = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(ProgresoPaciente::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(progress)
            }
        awaitClose { listener.remove() }
    }

    fun getTodayProgress(userId: String): Flow<List<ProgresoPaciente>> = callbackFlow {
        val userRef = db.collection("usuarios").document(userId)
        val startOfDay = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.time
        
        val endOfDay = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 23)
            set(Calendar.MINUTE, 59)
            set(Calendar.SECOND, 59)
            set(Calendar.MILLISECOND, 999)
        }.time
        
        val listener = db.collection("progreso_pacientes")
            .whereEqualTo("usuario_id", userRef)
            .whereGreaterThanOrEqualTo("fecha", startOfDay)
            .whereLessThanOrEqualTo("fecha", endOfDay)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val progress = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(ProgresoPaciente::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(progress)
            }
        awaitClose { listener.remove() }
    }

    suspend fun markCompleted(progressId: String) {
        db.collection("progreso_pacientes").document(progressId)
            .update(
                mapOf(
                    "completado" to true,
                    "fecha" to com.google.firebase.Timestamp.now()
                )
            ).await()
    }

    suspend fun addProgress(progress: ProgresoPaciente): String {
        val ref = db.collection("progreso_pacientes").document()
        ref.set(progress).await()
        return ref.id
    }
}
