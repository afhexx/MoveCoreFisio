package com.example.movecorefisio.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.movecorefisio.ui.theme.Danger
import com.example.movecorefisio.ui.theme.Success
import com.example.movecorefisio.ui.theme.TextPrimary
import com.example.movecorefisio.ui.theme.Warning

/**
 * EVA Pain scale slider (Clean minimalist design).
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EvaPainSlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier
) {
    val intValue = value.toInt()
    
    val (statusLabel, statusColor) = when (intValue) {
        in 0..3 -> "Leve" to Success
        in 4..6 -> "Moderado" to Warning
        else -> "Severo" to Danger
    }

    Column(
        modifier = modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = "$intValue / 10",
            style = MaterialTheme.typography.displayMedium,
            fontWeight = FontWeight.Bold,
            color = statusColor
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Slider(
            value = value,
            onValueChange = onValueChange,
            valueRange = 0f..10f,
            steps = 9,
            colors = SliderDefaults.colors(
                thumbColor = statusColor,
                activeTrackColor = statusColor,
                inactiveTrackColor = statusColor.copy(alpha = 0.2f)
            ),
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp)
        )
        
        Spacer(modifier = Modifier.height(8.dp))

        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(12.dp))
                .background(statusColor.copy(alpha = 0.15f))
                .padding(horizontal = 16.dp, vertical = 6.dp)
        ) {
            Text(
                text = "Nivel: $statusLabel",
                style = MaterialTheme.typography.labelLarge,
                color = statusColor
            )
        }
    }
}

