package com.example.movecorefisio.data.repository

import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.RegistroDolorDiario
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.util.Calendar
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PainReportRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    fun getReportsByUser(userId: String): Flow<List<RegistroDolorDiario>> = callbackFlow {
        val listener = db.collection("registro_dolor")
            .whereEqualTo("usuario_id", userId)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val reports = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(RegistroDolorDiario::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(reports)
            }
        awaitClose { listener.remove() }
    }

    fun getTodayReports(userId: String): Flow<List<RegistroDolorDiario>> = callbackFlow {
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

        val listener = db.collection("registro_dolor")
            .whereEqualTo("usuario_id", userId)
            .whereGreaterThanOrEqualTo("fecha", startOfDay)
            .whereLessThanOrEqualTo("fecha", endOfDay)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val reports = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(RegistroDolorDiario::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(reports)
            }
        awaitClose { listener.remove() }
    }

    fun getAllPendingReports(): Flow<List<RegistroDolorDiario>> = callbackFlow {
        val listener = db.collection("registro_dolor")
            .whereEqualTo("revisado", false)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val reports = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject(RegistroDolorDiario::class.java)?.let {
                        if (it.id.isBlank()) it.copy(id = doc.id) else it
                    }
                } ?: emptyList()
                trySend(reports)
            }
        awaitClose { listener.remove() }
    }

    suspend fun addReport(report: RegistroDolorDiario): String {
        val ref = db.collection("registro_dolor").document()
        ref.set(report).await()
        return ref.id
    }

    suspend fun markReviewed(reportId: String, reviewed: Boolean) {
        db.collection("registro_dolor").document(reportId)
            .update("revisado", reviewed).await()
    }
}
