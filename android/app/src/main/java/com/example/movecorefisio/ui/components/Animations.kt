package com.example.movecorefisio.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import com.example.movecorefisio.ui.theme.SurfaceContainerHigh
import com.example.movecorefisio.ui.theme.SurfaceContainerHighest

/**
 * Modifier that adds a press-scale animation to any composable.
 * When pressed, the element scales down to [pressedScale] and bounces back on release.
 */
fun Modifier.scaleOnPress(
    pressedScale: Float = 0.96f,
    interactionSource: MutableInteractionSource? = null
): Modifier = composed {
    val source = interactionSource ?: remember { MutableInteractionSource() }
    val isPressed by source.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (isPressed) pressedScale else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium
        ),
        label = "scaleOnPress"
    )
    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
}

/**
 * Animated counter that counts up from 0 to the target value.
 */
@Composable
fun AnimatedCounter(
    targetValue: Int,
    suffix: String = "",
    modifier: Modifier = Modifier,
    style: androidx.compose.ui.text.TextStyle = MaterialTheme.typography.titleMedium,
    color: androidx.compose.ui.graphics.Color = com.example.movecorefisio.ui.theme.TextPrimary
) {
    val animatedValue by animateIntAsState(
        targetValue = targetValue,
        animationSpec = tween(
            durationMillis = 800,
            easing = FastOutSlowInEasing
        ),
        label = "counterAnim"
    )
    Text(
        text = "$animatedValue$suffix",
        style = style,
        color = color,
        modifier = modifier
    )
}

/**
 * Shimmer loading placeholder modifier.
 * Draws an animated gradient that sweeps across the composable.
 */
fun Modifier.shimmerEffect(): Modifier = composed {
    val transition = rememberInfiniteTransition(label = "shimmer")
    val translateAnim by transition.animateFloat(
        initialValue = -300f,
        targetValue = 1000f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shimmerTranslate"
    )
    val shimmerBrush = Brush.linearGradient(
        colors = listOf(
            SurfaceContainerHigh,
            SurfaceContainerHighest,
            SurfaceContainerHigh
        ),
        start = Offset(translateAnim, 0f),
        end = Offset(translateAnim + 300f, 0f)
    )
    this.background(shimmerBrush)
}

/**
 * Shimmer placeholder box for loading states.
 */
@Composable
fun ShimmerPlaceholder(
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .shimmerEffect()
    )
}
