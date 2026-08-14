package com.example.movecorefisio.ui.physio.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import com.example.movecorefisio.ui.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PhysioScaffold(
    currentRoute: String,
    onNavigate: (String) -> Unit,
    onSignOut: () -> Unit = {},
    userName: String = "Dr. Fisioterapeuta",
    content: @Composable () -> Unit
) {
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(
                drawerContainerColor = Color.White,
                drawerContentColor = TextPrimary,
                modifier = Modifier.width(300.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row {
                        Text(
                            text = "MoveCore",
                            style = MaterialTheme.typography.headlineMedium,
                            color = TextPrimary
                        )
                        Text(
                            text = "Fisio",
                            style = MaterialTheme.typography.headlineMedium,
                            color = Primary
                        )
                    }
                    Text(
                        text = "Panel Clínico",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary
                    )
                }
                HorizontalDivider(color = GlassStroke)
                Spacer(modifier = Modifier.height(16.dp))
                
                val items = listOf(
                    Triple(Icons.Default.Dashboard, "Panel Clínico", "physio/dashboard"),
                    Triple(Icons.Default.Assignment, "Expediente", "physio/expediente"),
                    Triple(Icons.Default.FitnessCenter, "Ejercicios", "physio/exercises"),
                    Triple(Icons.Default.Article, "Revista", "physio/revista")
                )
                
                items.forEach { (icon, title, route) ->
                    val selected = currentRoute == route
                    NavigationDrawerItem(
                        icon = { Icon(icon, contentDescription = title) },
                        label = { Text(title) },
                        selected = selected,
                        onClick = {
                            scope.launch { drawerState.close() }
                            onNavigate(route)
                        },
                        colors = NavigationDrawerItemDefaults.colors(
                            selectedContainerColor = Primary,
                            selectedIconColor = Color.White,
                            selectedTextColor = Color.White,
                            unselectedIconColor = TextSecondary,
                            unselectedTextColor = TextSecondary
                        ),
                        modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding)
                    )
                }
                
                Spacer(modifier = Modifier.weight(1f))
                HorizontalDivider(color = GlassStroke)
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Logout, contentDescription = "Cerrar Sesión") },
                    label = { Text("Cerrar Sesión") },
                    selected = false,
                    onClick = {
                        scope.launch { drawerState.close() }
                        onSignOut()
                    },
                    colors = NavigationDrawerItemDefaults.colors(
                        unselectedIconColor = Danger,
                        unselectedTextColor = Danger
                    ),
                    modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding)
                )
                Spacer(modifier = Modifier.height(16.dp))
            }
        }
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
                    title = { Text("Panel Clínico", color = TextPrimary) },
                    navigationIcon = {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) {
                            Icon(Icons.Default.Menu, contentDescription = "Menú", tint = TextPrimary)
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = Color.White,
                        titleContentColor = TextPrimary,
                        navigationIconContentColor = TextPrimary
                    )
                )
            },
            containerColor = Surface
        ) { paddingValues ->
            Box(modifier = Modifier.padding(paddingValues)) {
                content()
            }
        }
    }
}
