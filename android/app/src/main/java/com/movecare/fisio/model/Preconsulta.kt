package com.movecare.fisio.model

import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.PropertyName

@IgnoreExtraProperties
data class Preconsulta(
    val id: String = "",

    @get:PropertyName("paciente_id") @field:PropertyName("paciente_id")
    val pacienteId: String = "",

    @get:PropertyName("paciente_nombre") @field:PropertyName("paciente_nombre")
    val pacienteNombre: String = "",

    @get:PropertyName("fisioterapeuta_id") @field:PropertyName("fisioterapeuta_id")
    val fisioterapeutaId: String = "",

    @get:PropertyName("fisioterapeuta_nombre") @field:PropertyName("fisioterapeuta_nombre")
    val fisioterapeutaNombre: String = "",

    @get:PropertyName("zona_dolor") @field:PropertyName("zona_dolor")
    val zonaDolor: String = "",

    @get:PropertyName("zona_dolor_nombre") @field:PropertyName("zona_dolor_nombre")
    val zonaDolorNombre: String = "",

    @get:PropertyName("descripcion_sintomas") @field:PropertyName("descripcion_sintomas")
    val descripcionSintomas: String = "",

    @get:PropertyName("nivel_dolor") @field:PropertyName("nivel_dolor")
    val nivelDolor: Int = 0,

    @get:PropertyName("fecha_creacion") @field:PropertyName("fecha_creacion")
    val fechaCreacion: Timestamp = Timestamp.now(),

    val estado: String = "pendiente" // pendiente, revisada, cerrada
)
