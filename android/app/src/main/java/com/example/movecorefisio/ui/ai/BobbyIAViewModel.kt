package com.example.movecorefisio.ui.ai

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ChatMessage(val text: String, val isFromUser: Boolean)

@HiltViewModel
class BobbyIAViewModel @Inject constructor(
    private val bobbyIAService: BobbyIAService
) : ViewModel() {

    private val _messages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()

    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    fun sendMessage(prompt: String) {
        if (prompt.isBlank()) return

        // Add user message
        val currentMessages = _messages.value.toMutableList()
        currentMessages.add(ChatMessage(text = prompt, isFromUser = true))
        _messages.value = currentMessages
        
        _isLoading.value = true

        viewModelScope.launch {
            val responseText = bobbyIAService.getClinicalAdvice(prompt)
            
            // Add bot response
            val updatedMessages = _messages.value.toMutableList()
            updatedMessages.add(ChatMessage(text = responseText, isFromUser = false))
            _messages.value = updatedMessages
            
            _isLoading.value = false
        }
    }
}
