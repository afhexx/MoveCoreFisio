package com.example.movecorefisio.ui.patient

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.auth.FirebaseAuth
import com.movecare.fisio.model.Ejercicio
import com.movecare.fisio.model.ProgresoPaciente
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

import com.example.movecorefisio.data.repository.ExerciseRepository
import com.example.movecorefisio.data.repository.ProgressRepository
import com.example.movecorefisio.data.repository.UserRepository
import kotlinx.coroutines.flow.first

@HiltViewModel
class WorkoutSessionViewModel @Inject constructor(
    private val progressRepository: ProgressRepository,
    private val exerciseRepository: ExerciseRepository,
    private val userRepository: UserRepository,
    private val auth: FirebaseAuth
) : ViewModel() {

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

    private val _restTimerSeconds = MutableStateFlow(0)
    val restTimerSeconds: StateFlow<Int> = _restTimerSeconds.asStateFlow()

    private val _isResting = MutableStateFlow(false)
    val isResting: StateFlow<Boolean> = _isResting.asStateFlow()

    private val _isWorkoutFinished = MutableStateFlow(false)
    val isWorkoutFinished: StateFlow<Boolean> = _isWorkoutFinished.asStateFlow()

    fun loadWorkout(progressIds: String) {
        viewModelScope.launch {
            // Implementation for loading workout data
            // In a real scenario, this would fetch from repository
            _progressList.value = emptyList() // Fetch logic
            if (_progressList.value.isNotEmpty()) {
                loadExerciseDetails()
            }
        }
    }

    private suspend fun loadExerciseDetails() {
        val currentProgress = _progressList.value.getOrNull(_currentExerciseIndex.value)
        if (currentProgress != null) {
            val exerciseIdStr = currentProgress.ejercicioId?.id ?: ""
            _currentExercise.value = exerciseRepository.getAllExercises().first().find { it.id == exerciseIdStr }
            _currentSeries.value = 1
            _totalSeries.value = currentProgress.series
        } else {
            _isWorkoutFinished.value = true
        }
    }

    fun completeSeries() {
        viewModelScope.launch {
            val currentSeriesVal = _currentSeries.value
            val totalSeriesVal = _totalSeries.value

            if (currentSeriesVal < totalSeriesVal) {
                _currentSeries.value = currentSeriesVal + 1
                startRestTimer(30)
            } else {
                val currentProgress = _progressList.value.getOrNull(_currentExerciseIndex.value)
                if (currentProgress != null) {
                    progressRepository.markCompleted(currentProgress.id)
                }
                
                _currentExerciseIndex.value += 1
                
                if (_currentExerciseIndex.value < _progressList.value.size) {
                    startRestTimer(30)
                    loadExerciseDetails()
                } else {
                    _isWorkoutFinished.value = true
                }
            }
        }
    }

    private fun startRestTimer(seconds: Int) {
        viewModelScope.launch {
            _isResting.value = true
            _restTimerSeconds.value = seconds
            while (_restTimerSeconds.value > 0 && _isResting.value) {
                delay(1000)
                _restTimerSeconds.value -= 1
            }
            _isResting.value = false
        }
    }

    fun skipRest() {
        _isResting.value = false
        _restTimerSeconds.value = 0
    }
}
