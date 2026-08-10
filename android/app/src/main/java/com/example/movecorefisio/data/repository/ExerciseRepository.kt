package com.example.movecorefisio.data.repository

import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.Ejercicio
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ExerciseRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    fun getAllExercises(): Flow<List<Ejercicio>> = callbackFlow {
        val listener = db.collection("ejercicios")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val exercises = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(Ejercicio::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(exercises)
            }
        awaitClose { listener.remove() }
    }

    fun getExercisesByZone(zone: String): Flow<List<Ejercicio>> = callbackFlow {
        val listener = db.collection("ejercicios")
            .whereEqualTo("zona_anatomica", zone)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val exercises = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(Ejercicio::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(exercises)
            }
        awaitClose { listener.remove() }
    }

    fun getFeaturedExercises(): Flow<List<Ejercicio>> = callbackFlow {
        val listener = db.collection("ejercicios")
            .whereEqualTo("es_featured", true)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val exercises = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(Ejercicio::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(exercises)
            }
        awaitClose { listener.remove() }
    }

    suspend fun addExercise(ejercicio: Ejercicio): String {
        val ref = db.collection("ejercicios").document()
        // Try to set directly. Data classes might handle ID differently.
        ref.set(ejercicio).await()
        return ref.id
    }

    suspend fun updateExercise(id: String, fields: Map<String, Any>) {
        db.collection("ejercicios").document(id).update(fields).await()
    }

    suspend fun deleteExercise(id: String) {
        db.collection("ejercicios").document(id).delete().await()
    }
}
