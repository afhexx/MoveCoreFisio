package com.example.movecorefisio.ui.auth

import androidx.lifecycle.ViewModel
import com.example.movecorefisio.data.repository.AuthRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import javax.inject.Inject
import kotlinx.coroutines.flow.StateFlow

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
            // Error state is handled by the repo if we want, but local validation is fine
            // However, the repo is the source of truth now.
            authRepository.login(email, pass)
            return
        }
        authRepository.login(email, pass)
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
