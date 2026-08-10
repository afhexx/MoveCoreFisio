package com.example.movecorefisio.data.repository

import com.google.firebase.Timestamp
import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.Usuario
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class UserRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    fun getUserById(userId: String): Flow<Usuario?> = callbackFlow {
        val listener = db.collection("usuarios").document(userId)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(null)
                    return@addSnapshotListener
                }
                val user = snapshot?.toObject(Usuario::class.java)?.let {
                    if (it.id.isBlank()) it.copy(id = snapshot.id) else it
                }
                trySend(user)
            }
        awaitClose { listener.remove() }
    }

    suspend fun updateUser(userId: String, fields: Map<String, Any>) {
        db.collection("usuarios").document(userId).update(fields).await()
    }

    fun getPatients(): Flow<List<Usuario>> = callbackFlow {
        val listener = db.collection("usuarios")
            .whereEqualTo("rol", "paciente")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val patients = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(Usuario::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(patients)
            }
        awaitClose { listener.remove() }
    }

    fun getTherapists(): Flow<List<Usuario>> = callbackFlow {
        val listener = db.collection("usuarios")
            .whereEqualTo("rol", "fisioterapeuta")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val therapists = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(Usuario::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(therapists)
            }
        awaitClose { listener.remove() }
    }

    suspend fun updateStreak(userId: String, streak: Int, date: Timestamp) {
        db.collection("usuarios").document(userId).update(
            mapOf(
                "racha_actual" to streak,
                "ultima_sesion" to date
            )
        ).await()
    }
}
