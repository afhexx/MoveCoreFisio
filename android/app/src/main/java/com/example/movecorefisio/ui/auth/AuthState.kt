package com.example.movecorefisio.ui.auth

sealed class AuthState {
    object Idle : AuthState()
    object Loading : AuthState()
    data class Authenticated(val userId: String, val role: String? = null) : AuthState()
    data class Error(val message: String) : AuthState()
}
