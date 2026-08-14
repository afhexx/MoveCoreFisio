package com.example.movecorefisio.ui.patient

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.movecorefisio.data.repository.ExerciseRepository
import com.example.movecorefisio.data.repository.ProgressRepository
import com.example.movecorefisio.data.repository.UserRepository
import com.google.firebase.auth.FirebaseAuth
import com.movecare.fisio.model.Ejercicio
import com.movecare.fisio.model.ProgresoPaciente
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import javax.inject.Inject

enum class WorkoutSessionState {
    PREPARATION, // 5s bounce countdown
    ACTIVE,      // Video playing, user doing reps
    PAUSED,      // Video & timer paused
    RESTING,     // Rest timer between sets
    COMPLETED    // All exercises in session done
}

@HiltViewModel
class WorkoutSessionViewModel @Inject constructor(
    private val progressRepository: ProgressRepository,
    private val exerciseRepository: ExerciseRepository,
    private val userRepository: UserRepository,
    private val auth: FirebaseAuth
) : ViewModel() {

    private val _sessionState = MutableStateFlow(WorkoutSessionState.PREPARATION)
    val sessionState: StateFlow<WorkoutSessionState> = _sessionState.asStateFlow()

    private val _countdownSeconds = MutableStateFlow(5)
    val countdownSeconds: StateFlow<Int> = _countdownSeconds.asStateFlow()

    private val _progressList = MutableStateFlow<List<ProgresoPaciente>>(emptyList())
    val progressList: StateFlow<List<ProgresoPaciente>> = _progressList.asStateFlow()

    private val _currentExerciseIndex = MutableStateFlow(0)
    val currentExerciseIndex: StateFlow<Int> = _currentExerciseIndex.asStateFlow()

    private val _currentExercise = MutableStateFlow<Ejercicio?>(null)
    val currentExercise: StateFlow<Ejercicio?> = _currentExercise.asStateFlow()

    private val _currentSeries = MutableStateFlow(1)
    val currentSeries: StateFlow<Int> = _currentSeries.asStateFlow()

    private val _totalSeries = MutableStateFlow(3)
    val totalSeries: StateFlow<Int> = _totalSeries.asStateFlow()

    private val _repetitions = MutableStateFlow(10)
    val repetitions: StateFlow<Int> = _repetitions.asStateFlow()

    private val _restTimeSeconds = MutableStateFlow(30)
    val restTimeSeconds: StateFlow<Int> = _restTimeSeconds.asStateFlow()

    private val _restTimerSeconds = MutableStateFlow(0)
    val restTimerSeconds: StateFlow<Int> = _restTimerSeconds.asStateFlow()

    private var countdownJob: Job? = null
    private var restJob: Job? = null

    fun loadWorkout(progressIds: String) {
        val uid = auth.currentUser?.uid ?: return
        viewModelScope.launch {
            val allUserProgress = progressRepository.getProgressByUser(uid).first()
            
            val filtered = if (progressIds == "all" || progressIds.isBlank()) {
                allUserProgress.filter { !it.completado }
            } else {
                val idList = progressIds.split(",")
                allUserProgress.filter { idList.contains(it.id) }
            }

            _progressList.value = if (filtered.isNotEmpty()) filtered else allUserProgress
            _currentExerciseIndex.value = 0

            if (_progressList.value.isNotEmpty()) {
                loadExerciseDetails()
                startPreparationCountdown()
            } else {
                _sessionState.value = WorkoutSessionState.COMPLETED
            }
        }
    }

    private suspend fun loadExerciseDetails() {
        val currentProgress = _progressList.value.getOrNull(_currentExerciseIndex.value)
        if (currentProgress != null) {
            val allExercises = exerciseRepository.getAllExercises().first()
            val exerciseIdStr = currentProgress.ejercicioId?.id ?: ""
            val exerciseObj = allExercises.find { it.id == exerciseIdStr }
                ?: allExercises.firstOrNull()

            _currentExercise.value = exerciseObj
            _currentSeries.value = 1
            _totalSeries.value = if (currentProgress.series > 0) currentProgress.series else 3
            _repetitions.value = if (currentProgress.repeticiones > 0) currentProgress.repeticiones else 12
            _restTimeSeconds.value = if (currentProgress.descansoSegundos > 0) currentProgress.descansoSegundos else 30
        } else {
            _sessionState.value = WorkoutSessionState.COMPLETED
        }
    }

    private fun startPreparationCountdown() {
        countdownJob?.cancel()
        _sessionState.value = WorkoutSessionState.PREPARATION
        _countdownSeconds.value = 5

        countdownJob = viewModelScope.launch {
            while (_countdownSeconds.value > 0 && _sessionState.value == WorkoutSessionState.PREPARATION) {
                delay(1000)
                _countdownSeconds.value -= 1
            }
            if (_sessionState.value == WorkoutSessionState.PREPARATION) {
                startWorkoutImmediately()
            }
        }
    }

    fun startWorkoutImmediately() {
        countdownJob?.cancel()
        _sessionState.value = WorkoutSessionState.ACTIVE
    }

    fun pauseWorkout() {
        if (_sessionState.value == WorkoutSessionState.ACTIVE || _sessionState.value == WorkoutSessionState.RESTING) {
            _sessionState.value = WorkoutSessionState.PAUSED
        }
    }

    fun resumeWorkout() {
        if (_sessionState.value == WorkoutSessionState.PAUSED) {
            _sessionState.value = if (_restTimerSeconds.value > 0) WorkoutSessionState.RESTING else WorkoutSessionState.ACTIVE
        }
    }

    fun completeSeries() {
        viewModelScope.launch {
            val currentSeriesVal = _currentSeries.value
            val totalSeriesVal = _totalSeries.value

            if (currentSeriesVal < totalSeriesVal) {
                _currentSeries.value = currentSeriesVal + 1
                startRestTimer(_restTimeSeconds.value)
            } else {
                val currentProgress = _progressList.value.getOrNull(_currentExerciseIndex.value)
                if (currentProgress != null) {
                    progressRepository.markCompleted(currentProgress.id)
                }

                _currentExerciseIndex.value += 1

                if (_currentExerciseIndex.value < _progressList.value.size) {
                    loadExerciseDetails()
                    startRestTimer(_restTimeSeconds.value)
                } else {
                    _sessionState.value = WorkoutSessionState.COMPLETED
                }
            }
        }
    }

    private fun startRestTimer(seconds: Int) {
        restJob?.cancel()
        _sessionState.value = WorkoutSessionState.RESTING
        _restTimerSeconds.value = seconds

        restJob = viewModelScope.launch {
            while (_restTimerSeconds.value > 0 && _sessionState.value == WorkoutSessionState.RESTING) {
                delay(1000)
                _restTimerSeconds.value -= 1
            }
            if (_sessionState.value == WorkoutSessionState.RESTING) {
                _sessionState.value = WorkoutSessionState.ACTIVE
            }
        }
    }

    fun skipRest() {
        restJob?.cancel()
        _restTimerSeconds.value = 0
        _sessionState.value = WorkoutSessionState.ACTIVE
    }

    fun onLifecyclePause() {
        if (_sessionState.value == WorkoutSessionState.ACTIVE || _sessionState.value == WorkoutSessionState.RESTING) {
            _sessionState.value = WorkoutSessionState.PAUSED
        }
    }

    override fun onCleared() {
        super.onCleared()
        countdownJob?.cancel()
        restJob?.cancel()
    }
}
