package com.movecare.fisio.model

import com.google.firebase.Timestamp
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.PropertyName

/**
 * Modelo de notificación en tiempo real para pacientes.
 * Colección Firestore: `/notificaciones`
 * Compatible con la interfaz web NotificationCenter.
 */
@IgnoreExtraProperties
data class Notificacion(
    val id: String = "",

    @get:PropertyName("usuario_id")
    @field:PropertyName("usuario_id")
    val usuarioId: String = "",

    val titulo: String = "",

    val mensaje: String = "",

    /** Tipo de notificación: "racha", "rutina", "dolor", "hito", "preconsulta", "revista" */
    val tipo: String = "",

    val leida: Boolean = false,

    @get:PropertyName("fecha_creacion")
    @field:PropertyName("fecha_creacion")
    val fechaCreacion: Timestamp = Timestamp.now(),

    val link: String = "",

    val metadata: Map<String, Any> = emptyMap()
)
