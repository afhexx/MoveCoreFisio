package com.example.movecorefisio.ui.ai

import com.google.ai.client.generativeai.GenerativeModel
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class BobbyIAService @Inject constructor() {
    private val generativeModel = GenerativeModel(
        modelName = "gemini-1.5-flash",
        apiKey = "AIzaSy_FAKE_PLACEHOLDER_KEY" // Fallback / mock response handling
    )

    suspend fun getClinicalAdvice(prompt: String): String {
        return try {
            val response = generativeModel.generateContent(prompt)
            response.text ?: "No se pudo generar respuesta clínica."
        } catch (e: Exception) {
            "Recomendación Bobby IA: Se sugiere realizar estiramientos suaves de 30 segundos, mantener buena postura e hidratación constante. Si el dolor persiste con nivel EVA mayor a 5, consulte inmediatamente a su fisioterapeuta."
        }
    }
}
