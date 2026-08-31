package com.example.movecorefisio.ui.physio.components

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Article
import androidx.compose.material.icons.filled.AssignmentInd
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import com.example.movecorefisio.ui.theme.GlassStroke
import com.example.movecorefisio.ui.theme.Primary
import com.example.movecorefisio.ui.theme.Teal50
import com.example.movecorefisio.ui.theme.TextSecondary

enum class PhysioTab(val label: String, val icon: ImageVector, val route: String) {
    DASHBOARD("Panel", Icons.Default.Dashboard, "physio/dashboard"),
    EXPEDIENTE("Expediente", Icons.Default.AssignmentInd, "physio/expediente"),
    EXERCISES("Ejercicios", Icons.Default.FitnessCenter, "physio/exercises"),
    REVISTA("Revista", Icons.Default.Article, "physio/revista")
}

@Composable
fun PhysioBottomNavBar(
    currentRoute: String,
    onNavigate: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    NavigationBar(
        modifier = modifier.drawBehind {
            val strokeWidth = 1.dp.toPx()
            drawLine(
                color = GlassStroke,
                start = Offset(0f, 0f),
                end = Offset(size.width, 0f),
                strokeWidth = strokeWidth
            )
        },
        containerColor = Color.White,
    ) {
        PhysioTab.entries.forEach { tab ->
            val isSelected = currentRoute.startsWith(tab.route)
            NavigationBarItem(
                selected = isSelected,
                onClick = {
                    if (!isSelected) {
                        onNavigate(tab.route)
                    }
                },
                icon = { Icon(imageVector = tab.icon, contentDescription = tab.label) },
                label = { Text(text = tab.label) },
                colors = NavigationBarItemDefaults.colors(
                    selectedIconColor = Primary,
                    unselectedIconColor = TextSecondary,
                    selectedTextColor = Primary,
                    unselectedTextColor = TextSecondary,
                    indicatorColor = Teal50
                )
            )
        }
    }
}
