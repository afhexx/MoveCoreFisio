package com.example.movecorefisio.ui.patient.components

import androidx.compose.foundation.border
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.QueryStats
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import com.example.movecorefisio.ui.theme.GlassStroke
import com.example.movecorefisio.ui.theme.Primary
import com.example.movecorefisio.ui.theme.PrimaryContainer
import com.example.movecorefisio.ui.theme.SurfaceContainer
import com.example.movecorefisio.ui.theme.TextPrimary
import com.example.movecorefisio.ui.theme.TextSecondary
import com.example.movecorefisio.ui.theme.Teal50
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Box
import androidx.compose.material3.Divider

enum class PatientTab(val label: String, val icon: ImageVector) {
    HOME("Inicio", Icons.Default.Home),
    ROUTINE("Rutina", Icons.Default.FitnessCenter),
    PROGRESS("Progreso", Icons.Default.QueryStats),
    PROFILE("Perfil", Icons.Default.Person)
}


@Composable
fun PatientBottomNavBar(
    selectedTab: PatientTab,
    onTabSelected: (PatientTab) -> Unit,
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
        PatientTab.entries.forEach { tab ->
            NavigationBarItem(
                selected = selectedTab == tab,
                onClick = { onTabSelected(tab) },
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
