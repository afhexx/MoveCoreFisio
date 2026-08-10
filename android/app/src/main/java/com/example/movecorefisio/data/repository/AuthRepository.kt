package com.example.movecorefisio.data.repository

import com.example.movecorefisio.ui.auth.AuthState
import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class AuthRepository @Inject constructor(
    private val auth: FirebaseAuth,
    private val firestore: FirebaseFirestore
) {
    private val _authState = MutableStateFlow<AuthState>(AuthState.Idle)
    val authState: StateFlow<AuthState> = _authState.asStateFlow()

    private val _userRole = MutableStateFlow<String?>(null)
    val userRole: StateFlow<String?> = _userRole.asStateFlow()

    init {
        checkCurrentUser()
    }

    fun checkCurrentUser() {
        val user = auth.currentUser
        if (user != null) {
            fetchUserRole(user.uid)
        } else {
            _authState.value = AuthState.Idle
            _userRole.value = null
        }
    }

    fun login(email: String, pass: String) {
        _authState.value = AuthState.Loading
        auth.signInWithEmailAndPassword(email, pass)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    val uid = task.result.user?.uid
                    if (uid != null) {
                        fetchUserRole(uid)
                    } else {
                        _authState.value = AuthState.Error("Error al obtener usuario")
                    }
                } else {
                    _authState.value = AuthState.Error(task.exception?.message ?: "Error al iniciar sesión")
                }
            }
    }

    fun register(
        email: String,
        pass: String,
        name: String,
        phone: String,
        birthDate: String,
        sex: String,
        role: String
    ) {
        _authState.value = AuthState.Loading
        auth.createUserWithEmailAndPassword(email, pass)
            .addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    val uid = task.result.user?.uid
                    if (uid != null) {
                        val userMap = hashMapOf(
                            "email" to email,
                            "nombre" to name,
                            "telefono" to phone,
                            "fecha_nacimiento" to birthDate,
                            "sexo" to sex,
                            "rol" to role,
                            "acepto_politicas" to true,
                            "fecha_registro" to Timestamp.now()
                        )
                        firestore.collection("usuarios").document(uid)
                            .set(userMap)
                            .addOnSuccessListener {
                                _userRole.value = role
                                _authState.value = AuthState.Authenticated(uid, role)
                            }
                            .addOnFailureListener { e ->
                                _authState.value = AuthState.Error(e.message ?: "Error al guardar perfil")
                            }
                    }
                } else {
                    _authState.value = AuthState.Error(task.exception?.message ?: "Error al crear cuenta")
                }
            }
    }

    private fun fetchUserRole(userId: String) {
        firestore.collection("usuarios").document(userId).get()
            .addOnSuccessListener { document ->
                if (document != null && document.exists()) {
                    val role = document.getString("rol")
                    _userRole.value = role
                    _authState.value = AuthState.Authenticated(userId, role)
                } else {
                    _authState.value = AuthState.Error("Usuario no encontrado en la base de datos")
                }
            }
            .addOnFailureListener { e ->
                _authState.value = AuthState.Error(e.message ?: "Error al obtener rol")
            }
    }

    fun signOut() {
        auth.signOut()
        _userRole.value = null
        _authState.value = AuthState.Idle
    }
}
