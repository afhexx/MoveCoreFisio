package com.example.movecorefisio.ui.patient

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.movecorefisio.data.repository.ExerciseRepository
import com.example.movecorefisio.data.repository.PainReportRepository
import com.example.movecorefisio.data.repository.ProgressRepository
import com.example.movecorefisio.data.repository.UserRepository
import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseAuth
import com.movecare.fisio.model.Ejercicio
import com.movecare.fisio.model.ProgresoPaciente
import com.movecare.fisio.model.RegistroDolorDiario
import com.movecare.fisio.model.Usuario
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject

@HiltViewModel
class PatientDashboardViewModel @Inject constructor(
    private val userRepository: UserRepository,
    private val painReportRepository: PainReportRepository,
    private val progressRepository: ProgressRepository,
    private val exerciseRepository: ExerciseRepository,
    private val auth: FirebaseAuth
) : ViewModel() {

    private val currentUid = auth.currentUser?.uid

    val currentUser: StateFlow<Usuario?> = if (currentUid != null) {
        userRepository.getUserById(currentUid).stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            null
        )
    } else {
        MutableStateFlow(null)
    }

    val painReports: StateFlow<List<RegistroDolorDiario>> = if (currentUid != null) {
        painReportRepository.getReportsByUser(currentUid).stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            emptyList()
        )
    } else {
        MutableStateFlow(emptyList())
    }

    val userProgress: StateFlow<List<ProgresoPaciente>> = if (currentUid != null) {
        progressRepository.getProgressByUser(currentUid).stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            emptyList()
        )
    } else {
        MutableStateFlow(emptyList())
    }

    val todayProgress: StateFlow<List<ProgresoPaciente>> = if (currentUid != null) {
        progressRepository.getTodayProgress(currentUid).stateIn(
            viewModelScope,
            SharingStarted.WhileSubscribed(5000),
            emptyList()
        )
    } else {
        MutableStateFlow(emptyList())
    }

    val allExercises: StateFlow<List<Ejercicio>> = exerciseRepository.getAllExercises().stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5000),
        emptyList()
    )

    data class ProgressWithExercise(
        val progress: ProgresoPaciente,
        val exercise: Ejercicio?
    )

    val routineWithDetails: StateFlow<List<ProgressWithExercise>> = combine(userProgress, allExercises) { progressList, exercises ->
        progressList.map { progress ->
            val exercise = exercises.find { it.id == progress.ejercicioId?.id }
            ProgressWithExercise(progress, exercise)
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _painLevel = MutableStateFlow<Float>(2f)
    val painLevel: StateFlow<Float> = _painLevel.asStateFlow()

    private val _selectedPainZone = MutableStateFlow<String?>("lumbar")
    val selectedPainZone: StateFlow<String?> = _selectedPainZone.asStateFlow()

    private val _isSubmittingReport = MutableStateFlow(false)
    val isSubmittingReport: StateFlow<Boolean> = _isSubmittingReport.asStateFlow()

    private val _reportMessage = MutableStateFlow<String?>(null)
    val reportMessage: StateFlow<String?> = _reportMessage.asStateFlow()

    val streakDays: StateFlow<Int> = currentUser.map { it?.rachaEjercicios ?: 0 }.stateIn(
        viewModelScope, SharingStarted.WhileSubscribed(5000), 0
    )

    val assignedCount: StateFlow<Int> = userProgress.map { it.size }.stateIn(
        viewModelScope, SharingStarted.WhileSubscribed(5000), 0
    )

    val completedCount: StateFlow<Int> = userProgress.map { progressList ->
        progressList.count { it.completado }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val adherencePercent: StateFlow<Int> = combine(assignedCount, completedCount) { assigned, completed ->
        if (assigned > 0) (completed * 100) / assigned else 0
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    val activePainZones: StateFlow<List<Pair<String, Int>>> = painReports.map { reports ->
        reports.groupBy { it.zona }
            .mapNotNull { (zone, zoneReports) ->
                val latest = zoneReports.maxByOrNull { it.fecha }
                if (latest != null) zone to latest.nivel else null
            }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun setPainLevel(level: Float) {
        _painLevel.value = level
    }

    fun setPainZone(zone: String?) {
        _selectedPainZone.value = zone
    }

    fun submitPainReport() {
        val uid = currentUid ?: return
        val zone = _selectedPainZone.value ?: return

        viewModelScope.launch {
            _isSubmittingReport.value = true
            val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
            val todayStr = dateFormat.format(Date())

            val report = RegistroDolorDiario(
                usuarioId = uid,
                fecha = Timestamp.now(),
                fechaStr = todayStr,
                zona = zone,
                nivel = _painLevel.value.toInt(),
                revisado = false
            )

            try {
                painReportRepository.addReport(report)
                _reportMessage.value = "Reporte de dolor registrado con éxito"
            } catch (e: Exception) {
                _reportMessage.value = "Error al registrar dolor: ${e.message}"
            } finally {
                _isSubmittingReport.value = false
            }
        }
    }

    fun clearReportMessage() {
        _reportMessage.value = null
    }

    fun signOut() {
        auth.signOut()
    }
}
