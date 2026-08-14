package com.example.movecorefisio.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.movecorefisio.ui.theme.*

/**
 * EVA Pain scale slider with animated color transitions and tinted badges.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EvaPainSlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier
) {
    val intValue = value.toInt()

    val (statusLabel, statusColor, badgeBg, badgeText) = when (intValue) {
        in 0..3 -> StatusInfo("Leve", Success, Teal50, Teal700)
        in 4..6 -> StatusInfo("Moderado", Warning, Amber50, Amber700)
        else -> StatusInfo("Severo", Danger, Rose50, Rose700)
    }

    // Animated color transition when crossing severity thresholds
    val animatedThumbColor by animateColorAsState(
        targetValue = statusColor,
        animationSpec = tween(300),
        label = "thumbColor"
    )
    val animatedBadgeBg by animateColorAsState(
        targetValue = badgeBg,
        animationSpec = tween(300),
        label = "badgeBg"
    )
    val animatedBadgeText by animateColorAsState(
        targetValue = badgeText,
        animationSpec = tween(300),
        label = "badgeText"
    )

    Column(
        modifier = modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = "$intValue / 10",
            style = MaterialTheme.typography.displayMedium,
            fontWeight = FontWeight.Bold,
            color = animatedThumbColor
        )

        Spacer(modifier = Modifier.height(8.dp))

        Slider(
            value = value,
            onValueChange = onValueChange,
            valueRange = 0f..10f,
            steps = 9,
            colors = SliderDefaults.colors(
                thumbColor = animatedThumbColor,
                activeTrackColor = animatedThumbColor,
                inactiveTrackColor = animatedThumbColor.copy(alpha = 0.15f)
            ),
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp)
        )

        Spacer(modifier = Modifier.height(8.dp))

        Box(
            modifier = Modifier
                .clip(RoundedCornerShape(20.dp))
                .background(animatedBadgeBg)
                .border(1.dp, animatedBadgeText.copy(alpha = 0.2f), RoundedCornerShape(20.dp))
                .padding(horizontal = 16.dp, vertical = 6.dp)
        ) {
            Text(
                text = "Nivel: $statusLabel",
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold,
                color = animatedBadgeText
            )
        }
    }
}

private data class StatusInfo(
    val label: String,
    val color: androidx.compose.ui.graphics.Color,
    val badgeBg: androidx.compose.ui.graphics.Color,
    val badgeText: androidx.compose.ui.graphics.Color
)
