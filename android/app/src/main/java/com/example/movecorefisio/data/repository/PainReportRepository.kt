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
    private fun mapDocumentToReport(doc: com.google.firebase.firestore.DocumentSnapshot): RegistroDolorDiario? {
        return try {
            val data = doc.data ?: return null
            
            // Extract usuario_id as String UID (handling string or DocumentReference)
            val usuarioIdRaw = data["usuario_id"]
            val userIdStr = when (usuarioIdRaw) {
                is String -> usuarioIdRaw
                is com.google.firebase.firestore.DocumentReference -> usuarioIdRaw.id
                else -> ""
            }

            // Extract zona (handling 'zona' or legacy 'zona_dolor')
            val zonaStr = (data["zona"] as? String) ?: (data["zona_dolor"] as? String) ?: ""

            // Extract nivel (handling 'nivel' or legacy 'nivel_dolor')
            val nivelInt = (data["nivel"] as? Long)?.toInt() 
                ?: (data["nivel_dolor"] as? Long)?.toInt() 
                ?: 0

            val revisadoRaw = data["revisado"]
            val estadoRaw = data["estado"] as? String
            val isRevisado = when (revisadoRaw) {
                is Boolean -> revisadoRaw
                is String -> revisadoRaw.equals("true", ignoreCase = true) || revisadoRaw.equals("revisado", ignoreCase = true) || revisadoRaw.equals("revisada", ignoreCase = true)
                else -> estadoRaw == "revisada" || estadoRaw == "revisado"
            }

            RegistroDolorDiario(
                id = doc.id,
                usuarioId = userIdStr,
                fecha = data["fecha"] as? com.google.firebase.Timestamp ?: com.google.firebase.Timestamp.now(),
                fechaStr = data["fecha_str"] as? String ?: "",
                zona = zonaStr,
                nivel = nivelInt,
                revisado = isRevisado,
                estado = if (isRevisado) "revisada" else "pendiente"
            )
        } catch (e: Exception) {
            null
        }
    }

    fun getReportsByUser(userId: String): Flow<List<RegistroDolorDiario>> = callbackFlow {
        val userRef = db.collection("usuarios").document(userId)
        val listener = db.collection("registros_dolor_diario")
            .whereIn("usuario_id", listOf(userId, userRef)) // Support both string UID and DocumentRef
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val reports = snapshot?.documents?.mapNotNull { doc ->
                    mapDocumentToReport(doc)
                }?.sortedByDescending { it.fecha.toDate().time } ?: emptyList()
                trySend(reports)
            }
        awaitClose { listener.remove() }
    }

    fun getTodayReports(userId: String): Flow<List<RegistroDolorDiario>> = callbackFlow {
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

        val listener = db.collection("registros_dolor_diario")
            .whereIn("usuario_id", listOf(userId, userRef))
            .whereGreaterThanOrEqualTo("fecha", startOfDay)
            .whereLessThanOrEqualTo("fecha", endOfDay)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val reports = snapshot?.documents?.mapNotNull { doc ->
                    mapDocumentToReport(doc)
                }?.sortedByDescending { it.fecha.toDate().time } ?: emptyList()
                trySend(reports)
            }
        awaitClose { listener.remove() }
    }

    fun getAllPendingReports(): Flow<List<RegistroDolorDiario>> = callbackFlow {
        val listener = db.collection("registros_dolor_diario")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val reports = snapshot?.documents?.mapNotNull { doc ->
                    mapDocumentToReport(doc)
                }?.filter { !it.revisado }?.sortedByDescending { it.fecha.toDate().time } ?: emptyList()
                trySend(reports)
            }
        awaitClose { listener.remove() }
    }

    fun getAllReports(): Flow<List<RegistroDolorDiario>> = callbackFlow {
        val listener = db.collection("registros_dolor_diario")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                val reports = snapshot?.documents?.mapNotNull { doc ->
                    mapDocumentToReport(doc)
                }?.sortedByDescending { it.fecha.toDate().time } ?: emptyList()
                trySend(reports)
            }
        awaitClose { listener.remove() }
    }

    suspend fun addReport(report: RegistroDolorDiario): String {
        val ref = db.collection("registros_dolor_diario").document()
        val data = hashMapOf(
            "id" to ref.id,
            "usuario_id" to report.usuarioId,
            "fecha" to report.fecha,
            "fecha_str" to report.fechaStr,
            "zona" to report.zona,
            "zona_dolor" to report.zona,
            "nivel" to report.nivel,
            "nivel_dolor" to report.nivel,
            "revisado" to report.revisado,
            "estado" to if (report.revisado) "revisada" else "pendiente"
        )
        ref.set(data).await()
        return ref.id
    }

    suspend fun markReviewed(reportId: String, reviewed: Boolean) {
        if (reportId.isBlank()) return
        val updates = hashMapOf<String, Any>(
            "revisado" to reviewed,
            "estado" to if (reviewed) "revisada" else "pendiente",
            "id" to reportId
        )
        db.collection("registros_dolor_diario").document(reportId)
            .update(updates).await()
    }
}
