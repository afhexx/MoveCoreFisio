package com.example.movecorefisio.ui.physio

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.movecorefisio.data.repository.ExerciseRepository
import com.movecare.fisio.model.Ejercicio
import com.google.firebase.storage.FirebaseStorage
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import java.util.UUID
import javax.inject.Inject

@HiltViewModel
class ExerciseManagerViewModel @Inject constructor(
    private val exerciseRepository: ExerciseRepository,
    private val storage: FirebaseStorage
) : ViewModel() {

    private val _searchQuery = MutableStateFlow("")
    val searchQuery = _searchQuery.asStateFlow()

    private val _selectedZoneFilter = MutableStateFlow<String?>(null)
    val selectedZoneFilter = _selectedZoneFilter.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading = _isLoading.asStateFlow()

    val allExercises = exerciseRepository.getAllExercises()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val filteredExercises = combine(allExercises, _searchQuery, _selectedZoneFilter) { exercises, query, zone ->
        exercises.filter {
            val matchesQuery = it.titulo.contains(query, ignoreCase = true) || 
                               it.tipoLesion.contains(query, ignoreCase = true)
            val matchesZone = zone == null || it.zonaAnatomica == zone
            matchesQuery && matchesZone
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Create/Edit form state
    private val _isEditing = MutableStateFlow(false)
    val isEditing = _isEditing.asStateFlow()

    private val _editingId = MutableStateFlow<String?>(null)

    private val _formTitle = MutableStateFlow("")
    val formTitle = _formTitle.asStateFlow()

    private val _formTipoLesion = MutableStateFlow("")
    val formTipoLesion = _formTipoLesion.asStateFlow()

    private val _formZona = MutableStateFlow<String?>(null)
    val formZona = _formZona.asStateFlow()

    private val _formDescripcion = MutableStateFlow("")
    val formDescripcion = _formDescripcion.asStateFlow()

    private val _formInstrucciones = MutableStateFlow<List<String>>(listOf(""))
    val formInstrucciones = _formInstrucciones.asStateFlow()

    private val _formVideoUri = MutableStateFlow<Uri?>(null)
    val formVideoUri = _formVideoUri.asStateFlow()

    private val _existingVideoUrl = MutableStateFlow<String?>(null)
    val existingVideoUrl = _existingVideoUrl.asStateFlow()

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun setZoneFilter(zone: String?) {
        _selectedZoneFilter.value = zone
    }

    fun toggleFeatured(exerciseId: String, currentValue: Boolean) {
        viewModelScope.launch {
            exerciseRepository.updateExercise(exerciseId, mapOf("esFeatured" to !currentValue))
        }
    }

    fun deleteExercise(exerciseId: String) {
        viewModelScope.launch {
            exerciseRepository.deleteExercise(exerciseId)
        }
    }

    fun openCreateForm() {
        _isEditing.value = false
        _editingId.value = null
        _formTitle.value = ""
        _formTipoLesion.value = ""
        _formZona.value = null
        _formDescripcion.value = ""
        _formInstrucciones.value = listOf("")
        _formVideoUri.value = null
        _existingVideoUrl.value = null
    }

    fun openEditForm(exercise: Ejercicio) {
        _isEditing.value = true
        _editingId.value = exercise.id
        _formTitle.value = exercise.titulo
        _formTipoLesion.value = exercise.tipoLesion
        _formZona.value = exercise.zonaAnatomica
        _formDescripcion.value = exercise.descripcion
        _formInstrucciones.value = if (exercise.instrucciones.isEmpty()) listOf("") else exercise.instrucciones
        _formVideoUri.value = null
        _existingVideoUrl.value = exercise.multimediaUrl
    }

    fun addInstructionStep() {
        _formInstrucciones.value = _formInstrucciones.value + ""
    }

    fun removeInstructionStep(index: Int) {
        val current = _formInstrucciones.value.toMutableList()
        if (current.size > 1) {
            current.removeAt(index)
            _formInstrucciones.value = current
        }
    }

    fun updateInstructionStep(index: Int, text: String) {
        val current = _formInstrucciones.value.toMutableList()
        current[index] = text
        _formInstrucciones.value = current
    }

    fun setFormTitle(title: String) { _formTitle.value = title }
    fun setFormTipoLesion(tipo: String) { _formTipoLesion.value = tipo }
    fun setFormZona(zona: String?) { _formZona.value = zona }
    fun setFormDescripcion(desc: String) { _formDescripcion.value = desc }
    fun setFormVideoUri(uri: Uri?) { _formVideoUri.value = uri }

    fun saveExercise(onComplete: () -> Unit) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                var finalVideoUrl = _existingVideoUrl.value

                val uri = _formVideoUri.value
                if (uri != null) {
                    val filename = UUID.randomUUID().toString() + ".mp4"
                    val ref = storage.reference.child("ejercicios/$filename")
                    ref.putFile(uri).await()
                    finalVideoUrl = ref.downloadUrl.await().toString()
                }

                val ejercicio = Ejercicio(
                    id = _editingId.value ?: "",
                    titulo = _formTitle.value,
                    descripcion = _formDescripcion.value,
                    zonaAnatomica = _formZona.value ?: "",
                    tipoLesion = _formTipoLesion.value,
                    instrucciones = _formInstrucciones.value.filter { it.isNotBlank() },
                    multimediaUrl = finalVideoUrl ?: "",
                    esFeatured = false
                )

                if (_isEditing.value && _editingId.value != null) {
                    exerciseRepository.updateExercise(_editingId.value!!, mapOf(
                        "titulo" to ejercicio.titulo,
                        "descripcion" to ejercicio.descripcion,
                        "zona_anatomica" to ejercicio.zonaAnatomica,
                        "tipo_lesion" to ejercicio.tipoLesion,
                        "instrucciones" to ejercicio.instrucciones,
                        "multimedia_url" to ejercicio.multimediaUrl
                    ))
                } else {
                    exerciseRepository.addExercise(ejercicio)
                }

                openCreateForm()
                onComplete()
            } catch (e: Exception) {
                // Handle error conceptually
            } finally {
                _isLoading.value = false
            }
        }
    }
}
