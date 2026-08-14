package com.example.movecorefisio.ui.auth

import android.content.Context
import androidx.credentials.CredentialManager
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.movecorefisio.data.repository.AuthRepository
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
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
            "915599975414-webclient.apps.googleusercontent.com"
        }

        val googleIdOption = GetGoogleIdOption.Builder()
            .setFilterByAuthorizedAccounts(false)
            .setServerClientId(webClientId)
            .setAutoSelectEnabled(false)
            .build()

        val request = GetCredentialRequest.Builder()
            .addCredentialOption(googleIdOption)
            .build()

        viewModelScope.launch {
            try {
                val result = credentialManager.getCredential(context, request)
                handleGoogleSignInResult(result)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    private fun handleGoogleSignInResult(result: GetCredentialResponse) {
        val credential = result.credential
        if (credential is GoogleIdTokenCredential) {
            val idToken = credential.idToken
            authRepository.loginWithGoogle(idToken)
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
