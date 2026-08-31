package com.example.movecorefisio.ui.physio.components

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.example.movecorefisio.ui.theme.*

/**
 * Scaffold principal para el módulo de Fisioterapeuta / Administrador.
 * Implementa barra superior con branding y logout, y barra inferior con 4 pestañas.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PhysioScaffold(
    currentRoute: String,
    onNavigate: (String) -> Unit,
    onSignOut: () -> Unit = {},
    userName: String = "Dr. Fisioterapeuta",
    content: @Composable () -> Unit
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
                        Text(
                            text = "MoveCore",
                            color = TextPrimary,
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            text = "Fisio",
                            color = Primary,
                            style = MaterialTheme.typography.titleMedium
                        )
                    }
                },
                actions = {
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
            PhysioBottomNavBar(
                currentRoute = currentRoute,
                onNavigate = onNavigate
            )
        },
        containerColor = Surface
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            content()
        }
    }
}
