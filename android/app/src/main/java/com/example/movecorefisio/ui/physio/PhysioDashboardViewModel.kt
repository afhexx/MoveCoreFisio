package com.example.movecorefisio.ui.physio

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.movecorefisio.data.repository.AuthRepository
import com.example.movecorefisio.data.repository.UserRepository
import com.example.movecorefisio.data.repository.PainReportRepository
import com.example.movecorefisio.ui.auth.AuthState
import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.RegistroDolorDiario
import com.movecare.fisio.model.Usuario
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject

@HiltViewModel
class PhysioDashboardViewModel @Inject constructor(
    private val userRepository: UserRepository,
    private val painReportRepository: PainReportRepository,
    private val authRepository: AuthRepository,
    private val db: FirebaseFirestore
) : ViewModel() {

    val patients: StateFlow<List<Usuario>> = userRepository.getPatients()
        .stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    val pendingReports: StateFlow<List<RegistroDolorDiario>> = painReportRepository.getAllPendingReports()
        .stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    private val allReports: StateFlow<List<RegistroDolorDiario>> = painReportRepository.getAllReports()
        .stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    @OptIn(ExperimentalCoroutinesApi::class)
    val currentUser: StateFlow<Usuario?> = authRepository.authState.flatMapLatest { state ->
        if (state is AuthState.Authenticated) {
            userRepository.getUserById(state.userId)
        } else {
            flowOf(null)
        }
    }.stateIn(viewModelScope, SharingStarted.Lazily, null)

    val activeTab = MutableStateFlow("pendientes")
    val imcPeso = MutableStateFlow("")
    val imcEstatura = MutableStateFlow("")

    val patientCount: StateFlow<Int> = patients.map { it.size }
        .stateIn(viewModelScope, SharingStarted.Lazily, 0)

    val alertCount: StateFlow<Int> = pendingReports.map { list ->
        list.count { it.nivel >= 7 && !it.revisado }
    }.stateIn(viewModelScope, SharingStarted.Lazily, 0)

    val todayReportCount: StateFlow<Int> = allReports.map { list ->
        val todayStr = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        list.count { it.fechaStr.startsWith(todayStr) }
    }.stateIn(viewModelScope, SharingStarted.Lazily, 0)

    val reviewRate: StateFlow<Int> = allReports.map { list ->
        if (list.isEmpty()) 0
        else {
            val reviewed = list.count { it.revisado }
            (reviewed * 100) / list.size
        }
    }.stateIn(viewModelScope, SharingStarted.Lazily, 0)

    val reviewedReports: StateFlow<List<RegistroDolorDiario>> = allReports.map { list ->
        list.filter { it.revisado }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    data class ReportWithPatient(
        val report: RegistroDolorDiario,
        val patientName: String
    )

    val pendingReportsWithPatient: StateFlow<List<ReportWithPatient>> = combine(pendingReports, patients) { reports, patientList ->
        reports.map { report ->
            val patient = patientList.find { it.id == report.usuarioId }
            val name = patient?.nombre?.takeIf { it.isNotBlank() } ?: "Paciente"
            ReportWithPatient(report, name)
        }.sortedByDescending { it.report.fecha.toDate().time }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    val reviewedReportsWithPatient: StateFlow<List<ReportWithPatient>> = combine(reviewedReports, patients) { reports, patientList ->
        reports.map { report ->
            val patient = patientList.find { it.id == report.usuarioId }
            val name = patient?.nombre?.takeIf { it.isNotBlank() } ?: "Paciente"
            ReportWithPatient(report, name)
        }.sortedByDescending { it.report.fecha.toDate().time }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    val painPrevalence: StateFlow<List<Pair<String, Float>>> = allReports.map { list ->
        if (list.isEmpty()) return@map emptyList()
        val zoneCounts = mutableMapOf<String, Int>()
        list.forEach { report ->
            val zone = report.zona
            zoneCounts[zone] = zoneCounts.getOrDefault(zone, 0) + 1
        }
        val totalReports = list.size
        zoneCounts.map { (zone, count) ->
            zone to (count.toFloat() / totalReports.toFloat())
        }.sortedByDescending { it.second }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    val calculatedImc: StateFlow<Float?> = combine(imcPeso, imcEstatura) { peso, estatura ->
        val p = peso.toFloatOrNull()
        val rawE = estatura.toFloatOrNull()
        if (p != null && rawE != null && rawE > 0) {
            val e = if (rawE > 3.0f) rawE / 100.0f else rawE
            p / (e * e)
        } else {
            null
        }
    }.stateIn(viewModelScope, SharingStarted.Lazily, null)

    val imcCategory: StateFlow<String> = calculatedImc.map { imc ->
        when {
            imc == null -> ""
            imc < 18.5 -> "Bajo Peso"
            imc < 25.0 -> "Normal"
            imc < 30.0 -> "Sobrepeso"
            else -> "Obesidad"
        }
    }.stateIn(viewModelScope, SharingStarted.Lazily, "")

    fun markReviewed(reportId: String, reviewed: Boolean) {
        viewModelScope.launch {
            painReportRepository.markReviewed(reportId, reviewed)
        }
    }

    fun signOut() {
        authRepository.signOut()
    }
}
