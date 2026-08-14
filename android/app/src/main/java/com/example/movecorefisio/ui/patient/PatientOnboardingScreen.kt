package com.example.movecorefisio.ui.patient

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.example.movecorefisio.ui.components.AnatomicalZoneSelector
import com.example.movecorefisio.ui.components.EvaPainSlider
import com.example.movecorefisio.ui.components.GlassButton
import com.example.movecorefisio.ui.components.GlassCard
import com.example.movecorefisio.ui.theme.*
import com.example.movecorefisio.ui.components.EvaPainSlider
import com.example.movecorefisio.ui.components.GlassButton

@Composable
fun PatientOnboardingScreen(
    onOnboardingComplete: () -> Unit,
    viewModel: PatientDashboardViewModel = hiltViewModel()
) {
    var symptomsText by remember { mutableStateOf("") }
    val selectedPainZone by viewModel.selectedPainZone.collectAsState()
    val painLevel by viewModel.painLevel.collectAsState()
    val scrollState = rememberScrollState()

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = Surface
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp)
                .verticalScroll(scrollState)
        ) {
            Text(
                text = "Bienvenido a MoveCoreFisio",
                style = MaterialTheme.typography.headlineLarge,
                color = Primary
            )
            
            Spacer(modifier = Modifier.height(8.dp))
            
            Text(
                text = "Evaluación inicial de recuperación",
                style = MaterialTheme.typography.titleMedium,
                color = TextSecondary
            )

            Spacer(modifier = Modifier.height(32.dp))

            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Selecciona la zona principal donde sientes dolor o malestar:",
                        style = MaterialTheme.typography.bodyLarge,
                        color = TextPrimary
                    )
                    
                    Spacer(modifier = Modifier.height(16.dp))

                    AnatomicalZoneSelector(
                        selectedZone = selectedPainZone,
                        onZoneSelected = { viewModel.setPainZone(it.id) }
                    )
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Indica tu nivel de dolor actual (EVA 0-10):",
                        style = MaterialTheme.typography.bodyLarge,
                        color = TextPrimary
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    EvaPainSlider(
                        value = painLevel,
                        onValueChange = { viewModel.setPainLevel(it) }
                    )
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            GlassCard(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Describe brevemente tus síntomas:",
                        style = MaterialTheme.typography.bodyLarge,
                        color = TextPrimary
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    OutlinedTextField(
                        value = symptomsText,
                        onValueChange = { symptomsText = it },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(120.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = Primary,
                            unfocusedBorderColor = GlassStroke,
                            focusedContainerColor = Color.White,
                            unfocusedContainerColor = Color.White,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        )
                    )
                }
            }

            Spacer(modifier = Modifier.height(48.dp))

            GlassButton(
                text = "FINALIZAR Y ENVIAR PRECONSULTA",
                onClick = {
                    viewModel.submitPainReport()
                    onOnboardingComplete()
                },
                modifier = Modifier.fillMaxWidth()
            )
            
            Spacer(modifier = Modifier.height(32.dp))
        }
    }
}
