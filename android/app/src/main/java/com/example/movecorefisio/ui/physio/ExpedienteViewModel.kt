package com.example.movecorefisio.ui.physio

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.movecare.fisio.model.Ejercicio
import com.movecare.fisio.model.ProgresoPaciente
import com.movecare.fisio.model.RegistroDolorDiario
import com.movecare.fisio.model.Usuario
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import com.google.firebase.Timestamp
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject
import java.util.UUID

// Repositories
import com.example.movecorefisio.data.repository.UserRepository
import com.example.movecorefisio.data.repository.ExerciseRepository
import com.example.movecorefisio.data.repository.ProgressRepository
import com.example.movecorefisio.data.repository.PainReportRepository

data class ExerciseConfig(
    val series: Int = 3,
    val reps: Int = 10,
    val descanso: Int = 30,
    val indicaciones: String = ""
)

@HiltViewModel
class ExpedienteViewModel @Inject constructor(
    private val userRepository: UserRepository,
    private val exerciseRepository: ExerciseRepository,
    private val progressRepository: ProgressRepository,
    private val painReportRepository: PainReportRepository,
    private val auth: FirebaseAuth,
    private val db: FirebaseFirestore
) : ViewModel() {

    // State
    private val _patients = MutableStateFlow<List<Usuario>>(emptyList())
    val patients: StateFlow<List<Usuario>> = _patients.asStateFlow()

    private val _selectedPatientId = MutableStateFlow<String?>(null)
    val selectedPatientId: StateFlow<String?> = _selectedPatientId.asStateFlow()

    val selectedPatient: StateFlow<Usuario?> = combine(_patients, _selectedPatientId) { pts, id ->
        pts.find { it.id == id }
    }.stateIn(viewModelScope, SharingStarted.Lazily, null)

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    val filteredPatients: StateFlow<List<Usuario>> = combine(_patients, _searchQuery) { pts, query ->
        if (query.isBlank()) pts else pts.filter { it.nombre.contains(query, ignoreCase = true) }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    private val _allExercises = MutableStateFlow<List<Ejercicio>>(emptyList())
    val allExercises: StateFlow<List<Ejercicio>> = _allExercises.asStateFlow()

    private val _patientProgress = MutableStateFlow<List<ProgresoPaciente>>(emptyList())
    val patientProgress: StateFlow<List<ProgresoPaciente>> = _patientProgress.asStateFlow()

    private val _patientPainHistory = MutableStateFlow<List<RegistroDolorDiario>>(emptyList())
    val patientPainHistory: StateFlow<List<RegistroDolorDiario>> = _patientPainHistory.asStateFlow()

    val fichaFields = MutableStateFlow(
        mapOf(
            "cedula" to "",
            "edad" to "",
            "peso" to "",
            "estatura" to "",
            "sexo" to "",
            "discapacidad" to "",
            "diagnostico" to "",
            "historial_clinico" to ""
        )
    )

    private val _prescriptionDate = MutableStateFlow(
        SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
    )
    val prescriptionDate: StateFlow<String> = _prescriptionDate.asStateFlow()

    private val _selectedExerciseIds = MutableStateFlow<Set<String>>(emptySet())
    val selectedExerciseIds: StateFlow<Set<String>> = _selectedExerciseIds.asStateFlow()

    private val _exerciseConfigs = MutableStateFlow<Map<String, ExerciseConfig>>(emptyMap())
    val exerciseConfigs: StateFlow<Map<String, ExerciseConfig>> = _exerciseConfigs.asStateFlow()

    private val _isUpdatingFicha = MutableStateFlow(false)
    val isUpdatingFicha: StateFlow<Boolean> = _isUpdatingFicha.asStateFlow()

    private val _isPrescribing = MutableStateFlow(false)
    val isPrescribing: StateFlow<Boolean> = _isPrescribing.asStateFlow()

    private val _fichaMessage = MutableStateFlow<String?>(null)
    val fichaMessage: StateFlow<String?> = _fichaMessage.asStateFlow()

    private val _prescriptionMessage = MutableStateFlow<String?>(null)
    val prescriptionMessage: StateFlow<String?> = _prescriptionMessage.asStateFlow()

    // Computed
    val assignedCount: StateFlow<Int> = _patientProgress.map { it.size }
        .stateIn(viewModelScope, SharingStarted.Lazily, 0)

    val completedCount: StateFlow<Int> = _patientProgress.map { list -> list.count { it.completado } }
        .stateIn(viewModelScope, SharingStarted.Lazily, 0)

    val adherencePercent: StateFlow<Float> = combine(assignedCount, completedCount) { assigned, completed ->
        if (assigned == 0) 0f else (completed.toFloat() / assigned.toFloat()) * 100f
    }.stateIn(viewModelScope, SharingStarted.Lazily, 0f)

    val weeklyData: StateFlow<List<Pair<String, Float>>> = _patientProgress.map { progressList ->
        // Simplified mockup logic: Map days L-D to some adherence rate
        val days = listOf("L", "M", "X", "J", "V", "S", "D")
        days.map { day ->
            val randomAdherence = if (progressList.isEmpty()) 0f else (0..100).random().toFloat() / 100f
            day to randomAdherence
        }
    }.stateIn(viewModelScope, SharingStarted.Lazily, emptyList())

    init {
        loadInitialData()
        
        viewModelScope.launch {
            _selectedPatientId.collect { id ->
                if (id != null) {
                    loadPatientData(id)
                } else {
                    _patientProgress.value = emptyList()
                    _patientPainHistory.value = emptyList()
                }
            }
        }
    }

    private fun loadInitialData() {
        viewModelScope.launch {
            try {
                // Collect patients
                userRepository.getPatients().collect { pts ->
                    _patients.value = pts
                }
            } catch (e: Exception) {
                // handle error
            }
        }
        viewModelScope.launch {
            try {
                // Collect exercises
                exerciseRepository.getAllExercises().collect { ex ->
                    _allExercises.value = ex
                }
            } catch (e: Exception) {
                // handle error
            }
        }
    }

    private fun loadPatientData(patientId: String) {
        viewModelScope.launch {
            try {
                progressRepository.getProgressByUser(patientId).collect {
                    _patientProgress.value = it
                }
            } catch (e: Exception) {
                // handle error
            }
        }
        
        viewModelScope.launch {
            try {
                painReportRepository.getReportsByUser(patientId).collect {
                    _patientPainHistory.value = it
                }
            } catch (e: Exception) {
                // handle error
            }
        }
    }

    fun updateSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun selectPatient(patientId: String) {
        _selectedPatientId.value = patientId
        val patient = _patients.value.find { it.id == patientId }
        if (patient != null) {
            fichaFields.value = mapOf(
                "cedula" to (patient.cedula ?: ""),
                "edad" to (patient.edad?.toString() ?: ""),
                "peso" to (patient.peso?.toString() ?: ""),
                "estatura" to (patient.estatura?.toString() ?: ""),
                "sexo" to (patient.sexo ?: ""),
                "discapacidad" to (patient.discapacidad ?: ""),
                "diagnostico" to (patient.diagnostico ?: ""),
                "historial_clinico" to (patient.historialClinico ?: "")
            )
        }
    }
    
    fun updateFichaField(key: String, value: String) {
        val current = fichaFields.value.toMutableMap()
        current[key] = value
        fichaFields.value = current
    }

    fun updateFicha() {
        val patientId = _selectedPatientId.value ?: return
        viewModelScope.launch {
            val cedulaVal = fichaFields.value["cedula"] ?: ""
            if (cedulaVal.isNotBlank()) {
                val validation = com.example.movecorefisio.util.ValidationUtils.validarCedulaEcuador(cedulaVal)
                if (!validation.isValid) {
                    _fichaMessage.value = validation.error ?: "Cédula ecuatoriana inválida."
                    return@launch
                }
            }

            _isUpdatingFicha.value = true
            try {
                val fieldsToUpdate = fichaFields.value.toMutableMap<String, Any>()
                fieldsToUpdate["edad"] = fieldsToUpdate["edad"].toString().toIntOrNull() ?: 0
                fieldsToUpdate["peso"] = fieldsToUpdate["peso"].toString().toFloatOrNull() ?: 0f
                fieldsToUpdate["estatura"] = fieldsToUpdate["estatura"].toString().toFloatOrNull() ?: 0f
                
                userRepository.updateUser(patientId, fieldsToUpdate)
                _fichaMessage.value = "Ficha actualizada exitosamente"
            } catch (e: Exception) {
                _fichaMessage.value = "Error al actualizar ficha: ${e.message}"
            } finally {
                _isUpdatingFicha.value = false
            }
        }
    }

    fun clearFichaMessage() {
        _fichaMessage.value = null
    }

    fun setPrescriptionDate(date: String) {
        _prescriptionDate.value = date
    }

    fun toggleExercise(exerciseId: String) {
        val current = _selectedExerciseIds.value.toMutableSet()
        if (current.contains(exerciseId)) {
            current.remove(exerciseId)
        } else {
            current.add(exerciseId)
            val currentConfigs = _exerciseConfigs.value.toMutableMap()
            if (!currentConfigs.containsKey(exerciseId)) {
                currentConfigs[exerciseId] = ExerciseConfig()
                _exerciseConfigs.value = currentConfigs
            }
        }
        _selectedExerciseIds.value = current
    }

    fun updateExerciseConfig(exerciseId: String, config: ExerciseConfig) {
        val current = _exerciseConfigs.value.toMutableMap()
        current[exerciseId] = config
        _exerciseConfigs.value = current
    }

    fun prescribeRoutine() {
        val patientId = _selectedPatientId.value ?: return
        viewModelScope.launch {
            _isPrescribing.value = true
            try {
                _selectedExerciseIds.value.forEach { exerciseId ->
                    val config = _exerciseConfigs.value[exerciseId] ?: ExerciseConfig()
                    val progress = ProgresoPaciente(
                        id = UUID.randomUUID().toString(),
                        usuarioId = db.collection("usuarios").document(patientId),
                        ejercicioId = db.collection("ejercicios").document(exerciseId),
                        completado = false,
                        fecha = Timestamp.now(),
                        series = config.series,
                        repeticiones = config.reps,
                        descansoSegundos = config.descanso,
                        indicaciones = config.indicaciones
                    )
                    progressRepository.addProgress(progress)
                }
                _prescriptionMessage.value = "Rutina prescrita exitosamente"
                _selectedExerciseIds.value = emptySet()
            } catch (e: Exception) {
                _prescriptionMessage.value = "Error al prescribir: ${e.message}"
            } finally {
                _isPrescribing.value = false
            }
        }
    }

    fun generateSmartRoutine() {
        val patient = selectedPatient.value ?: return
        val patientDiagnosis = (patient.diagnostico ?: "").lowercase()
        val latestPainZone = _patientPainHistory.value.firstOrNull()?.zona?.lowercase() ?: ""
        
        val matchingExercises = _allExercises.value.filter { ex ->
            val zone = ex.zonaAnatomica.lowercase()
            val lesion = ex.tipoLesion.lowercase()
            (latestPainZone.isNotBlank() && zone.contains(latestPainZone)) || 
            (patientDiagnosis.isNotBlank() && (lesion.contains(patientDiagnosis) || patientDiagnosis.contains(zone)))
        }.ifEmpty { _allExercises.value.take(3) }

        val newSelected = matchingExercises.map { it.id }.toSet()
        val newConfigs = matchingExercises.associate { ex ->
            ex.id to ExerciseConfig(
                series = 3,
                reps = 12,
                descanso = 45,
                indicaciones = "IA Prescripción: Realizar con control postural constante enfocado en la zona ${ex.zonaAnatomica}."
            )
        }

        _selectedExerciseIds.value = newSelected
        _exerciseConfigs.value = newConfigs
        _prescriptionMessage.value = "Rutina inteligente generada automáticamente con IA (${matchingExercises.size} ejercicios)"
    }

    fun clearPrescriptionMessage() {
        _prescriptionMessage.value = null
    }

    fun signOut() {
        auth.signOut()
    }
}
