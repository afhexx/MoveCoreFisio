package com.example.movecorefisio.ui.auth

import android.content.Context
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.movecorefisio.data.repository.AuthRepository
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import androidx.credentials.CustomCredential
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class AuthViewModel @Inject constructor(
    private val authRepository: AuthRepository
) : ViewModel() {

    val authState: StateFlow<AuthState> = authRepository.authState
    val userRole: StateFlow<String?> = authRepository.userRole

    fun checkCurrentUser() {
        authRepository.checkCurrentUser()
    }

    fun login(email: String, pass: String) {
        if (email.isBlank() || pass.isBlank()) {
            return
        }
        authRepository.login(email.trim(), pass)
    }

    fun sendPasswordResetEmail(email: String, onResult: (Boolean, String?) -> Unit) {
        authRepository.sendPasswordResetEmail(email, onResult)
    }

    fun loginWithGoogle(context: Context) {
        val credentialManager = CredentialManager.create(context)
        
        val webClientId = try {
            context.getString(com.example.movecorefisio.R.string.default_web_client_id)
        } catch (e: Exception) {
            "915599975414-qudjc40lv679eqi9oervvvk4pj0p3ffk.apps.googleusercontent.com"
        }

        val signInWithGoogleOption = GetSignInWithGoogleOption.Builder(webClientId)
            .build()

        val request = GetCredentialRequest.Builder()
            .addCredentialOption(signInWithGoogleOption)
            .build()

        viewModelScope.launch {
            try {
                val result = credentialManager.getCredential(context, request)
                handleGoogleSignInResult(result)
            } catch (e: androidx.credentials.exceptions.GetCredentialCancellationException) {
                // El usuario canceló o cerró el diálogo de Google
            } catch (e: androidx.credentials.exceptions.NoCredentialException) {
                authRepository.setError("No se encontraron cuentas de Google configuradas en este dispositivo o la cuenta no está vinculada.")
            } catch (e: Exception) {
                authRepository.setError(e.message ?: "Error al iniciar sesión con Google")
            }
        }
    }

    private fun handleGoogleSignInResult(result: GetCredentialResponse) {
        val credential = result.credential
        when (credential) {
            is GoogleIdTokenCredential -> {
                authRepository.loginWithGoogle(credential.idToken)
            }
            is CustomCredential -> {
                if (credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                    try {
                        val googleIdTokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
                        authRepository.loginWithGoogle(googleIdTokenCredential.idToken)
                    } catch (e: Exception) {
                        authRepository.setError("Error al procesar credencial de Google: ${e.message}")
                    }
                } else {
                    authRepository.setError("Tipo de credencial no soportado: ${credential.type}")
                }
            }
            else -> {
                authRepository.setError("No se pudo obtener las credenciales de Google")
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
        authRepository.register(email, pass, name, phone, birthDate, sex, role)
    }

    fun signOut() {
        authRepository.signOut()
    }
}
