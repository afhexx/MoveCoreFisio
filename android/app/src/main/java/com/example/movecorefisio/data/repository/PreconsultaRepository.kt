package com.example.movecorefisio.data.repository

import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.Preconsulta
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PreconsultaRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    suspend fun addPreconsulta(preconsulta: Preconsulta): String {
        val ref = db.collection("preconsultas").document()
        ref.set(preconsulta).await()
        return ref.id
    }

    fun getPreconsultasByPatient(patientId: String): Flow<List<Preconsulta>> = callbackFlow {
        val listener = db.collection("preconsultas")
            .whereEqualTo("paciente_id", patientId)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val preconsultas = snapshot?.toObjects(Preconsulta::class.java) ?: emptyList()
                trySend(preconsultas)
            }
        awaitClose { listener.remove() }
    }
}
