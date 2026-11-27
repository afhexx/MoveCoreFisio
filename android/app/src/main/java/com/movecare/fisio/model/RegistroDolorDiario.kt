package com.movecare.fisio.model

import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.PropertyName

@IgnoreExtraProperties
data class RegistroDolorDiario(
    @DocumentId
    val id: String = "",

    @get:PropertyName("usuario_id") 
    @field:PropertyName("usuario_id")
    val usuarioId: String = "",

    val fecha: Timestamp = Timestamp.now(),

    @get:PropertyName("fecha_str") 
    @field:PropertyName("fecha_str")
    val fechaStr: String = "",

    @get:PropertyName("zona_dolor") 
    @field:PropertyName("zona_dolor")
    val zona: String = "",

    @get:PropertyName("nivel_dolor") 
    @field:PropertyName("nivel_dolor")
    val nivel: Int = 0,

    val revisado: Boolean = false,

    val estado: String = if (revisado) "revisada" else "pendiente"
)
