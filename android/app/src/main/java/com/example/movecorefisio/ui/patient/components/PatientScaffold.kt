package com.example.movecorefisio.ui.patient.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import com.example.movecorefisio.ui.theme.Primary
import com.example.movecorefisio.ui.theme.SurfaceContainer
import com.example.movecorefisio.ui.theme.TextPrimary
import com.example.movecorefisio.ui.theme.TextSecondary
import androidx.compose.material3.MaterialTheme

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PatientScaffold(
    selectedTab: PatientTab,
    onTabSelected: (PatientTab) -> Unit,
    userName: String = "Paciente",
    onSignOut: () -> Unit = {},
    content: @Composable (PaddingValues) -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(text = "MoveCoreFisio", color = Primary, style = MaterialTheme.typography.titleMedium)
                        Text(text = "Hola, $userName", color = TextSecondary, style = MaterialTheme.typography.bodyMedium)
                    }
                },
                actions = {
                    IconButton(onClick = onSignOut) {
                        Icon(
                            imageVector = Icons.Default.Logout,
                            contentDescription = "Cerrar sesión",
                            tint = TextPrimary
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = SurfaceContainer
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
