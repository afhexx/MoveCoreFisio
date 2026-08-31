package com.example.movecorefisio.ui.patient.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.graphics.Color
import com.example.movecorefisio.ui.theme.GlassStroke
import com.example.movecorefisio.ui.theme.Primary
import com.example.movecorefisio.ui.theme.TextPrimary
import com.example.movecorefisio.ui.theme.TextSecondary

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PatientScaffold(
    selectedTab: PatientTab,
    onTabSelected: (PatientTab) -> Unit,
    userName: String = "Paciente",
    notificationCount: Int = 0,
    onNotificationsClick: () -> Unit = {},
    onSignOut: () -> Unit = {},
    content: @Composable (PaddingValues) -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                modifier = Modifier.drawBehind {
                    val strokeWidth = 1.dp.toPx()
                    drawLine(
                        color = GlassStroke,
                        start = Offset(0f, size.height),
                        end = Offset(size.width, size.height),
                        strokeWidth = strokeWidth
                    )
                },
                title = {
                    Row {
                        Text(text = "MoveCore", color = TextPrimary, style = MaterialTheme.typography.titleMedium)
                        Text(text = "Fisio", color = Primary, style = MaterialTheme.typography.titleMedium)
                    }
                },
                actions = {
                    // Campana de Notificaciones con Badge
                    BadgedBox(
                        badge = {
                            if (notificationCount > 0) {
                                Badge {
                                    Text(if (notificationCount > 9) "9+" else "$notificationCount")
                                }
                            }
                        }
                    ) {
                        IconButton(onClick = onNotificationsClick) {
                            Icon(
                                imageVector = Icons.Default.Notifications,
                                contentDescription = "Notificaciones",
                                tint = TextSecondary
                            )
                        }
                    }
                    // Logout
                    IconButton(onClick = onSignOut) {
                        Icon(
                            imageVector = Icons.Default.Logout,
                            contentDescription = "Cerrar sesión",
                            tint = TextSecondary
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color.White
                )
            )
        },
        bottomBar = {
            PatientBottomNavBar(
                selectedTab = selectedTab,
                onTabSelected = onTabSelected
            )
        }
    ) { paddingValues ->
        Surface(
            color = com.example.movecorefisio.ui.theme.Surface
        ) {
            content(paddingValues)
        }
    }
}
