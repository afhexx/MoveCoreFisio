package com.example.movecorefisio.ui.navigation

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import com.example.movecorefisio.ui.auth.AuthState
import com.example.movecorefisio.ui.auth.AuthViewModel
import com.example.movecorefisio.ui.auth.LoginScreen
import com.example.movecorefisio.ui.auth.RegisterScreen
import com.example.movecorefisio.ui.theme.TextPrimary
import com.example.movecorefisio.ui.physio.PhysioDashboardScreen
import com.example.movecorefisio.ui.physio.ExpedienteScreen
import com.example.movecorefisio.ui.physio.ExerciseManagerScreen
import com.example.movecorefisio.ui.physio.CreateExerciseScreen
import com.example.movecorefisio.ui.physio.RevistaEditorScreen
import com.example.movecorefisio.ui.patient.PatientDashboardScreen
import com.example.movecorefisio.ui.patient.PatientNotificationsScreen
import com.example.movecorefisio.ui.patient.PatientRoutineScreen
import com.example.movecorefisio.ui.patient.PatientProgressScreen
import com.example.movecorefisio.ui.patient.PatientProfileScreen
import com.example.movecorefisio.ui.patient.PatientRevistaScreen
import com.example.movecorefisio.ui.patient.PatientOnboardingScreen
import com.example.movecorefisio.ui.patient.WorkoutSessionScreen
import com.example.movecorefisio.ui.patient.components.PatientTab

sealed class Screen(val route: String) {
    object Login : Screen("login")
    object Register : Screen("register")
    // Patient
    object PatientDashboard : Screen("patient/dashboard")
    object PatientRoutine : Screen("patient/routine")
    object PatientProgress : Screen("patient/progress")
    object PatientProfile : Screen("patient/profile")
    object PatientOnboarding : Screen("patient/onboarding")
    object PatientCompleteProfile : Screen("patient/complete-profile")
    object PatientNotifications : Screen("patient/notifications")
    object PatientWorkout : Screen("patient/workout/{progressIds}") {
        fun createRoute(progressIds: String) = "patient/workout/$progressIds"
    }
    object PatientRevista : Screen("patient/revista")
    // Physio/Admin
    object PhysioDashboard : Screen("physio/dashboard")
    object PhysioExpediente : Screen("physio/expediente")
    object PhysioExercises : Screen("physio/exercises")
    object PhysioCreateExercise : Screen("physio/create-exercise")
    object PhysioRevista : Screen("physio/revista")
}

@Composable
fun AppNavigation(
    navController: NavHostController,
    authViewModel: AuthViewModel = hiltViewModel()
) {
    val authState by authViewModel.authState.collectAsState()

    LaunchedEffect(Unit) {
        authViewModel.checkCurrentUser()
    }

    LaunchedEffect(authState) {
        val currentRoute = navController.currentDestination?.route
        when (val state = authState) {
            is AuthState.Authenticated -> {
                if (state.role != null && (currentRoute == Screen.Login.route || currentRoute == Screen.Register.route || currentRoute == null)) {
                    val targetRoute = if (state.role == "paciente") {
                        Screen.PatientDashboard.route
                    } else {
                        Screen.PhysioDashboard.route
                    }
                    navController.navigate(targetRoute) {
                        popUpTo(0) { inclusive = true }
                    }
                }
            }
            is AuthState.Idle -> {
                if (currentRoute != Screen.Login.route && currentRoute != Screen.Register.route) {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(0) { inclusive = true }
                    }
                }
            }
            else -> {
                // Loading or Error
            }
        }
    }

    NavHost(
        navController = navController,
        startDestination = Screen.Login.route,
        enterTransition = { fadeIn(tween(300)) + slideInHorizontally(initialOffsetX = { it / 6 }) },
        exitTransition = { fadeOut(tween(200)) + slideOutHorizontally(targetOffsetX = { -it / 6 }) },
        popEnterTransition = { fadeIn(tween(300)) + slideInHorizontally(initialOffsetX = { -it / 6 }) },
        popExitTransition = { fadeOut(tween(200)) + slideOutHorizontally(targetOffsetX = { it / 6 }) }
    ) {
        composable(Screen.Login.route) {
            LoginScreen(
                onNavigateToRegister = {
                    navController.navigate(Screen.Register.route)
                }
            )
        }
        composable(Screen.Register.route) {
            RegisterScreen(
                onNavigateToLogin = {
                    navController.navigate(Screen.Login.route) {
                        popUpTo(Screen.Register.route) { inclusive = true }
                    }
                }
            )
        }
        
        // Patient Screens
        composable(Screen.PatientDashboard.route) {
            PatientDashboardScreen(
                onNavigateToWorkout = { progressId ->
                    navController.navigate(Screen.PatientWorkout.createRoute(progressId))
                },
                onNavigateToRoutine = {
                    navController.navigate(Screen.PatientRoutine.route)
                },
                onNavigateToProgress = {
                    navController.navigate(Screen.PatientProgress.route)
                },
                onNavigateToProfile = {
                    navController.navigate(Screen.PatientProfile.route)
                },
                onNavigateToRevista = {
                    navController.navigate(Screen.PatientRevista.route)
                },
                onNavigateToNotifications = {
                    navController.navigate(Screen.PatientNotifications.route)
                },
                onSignOut = {
                    authViewModel.signOut()
                }
            )
        }
        composable(Screen.PatientRoutine.route) {
            PatientRoutineScreen(
                onStartWorkout = { progressId ->
                    navController.navigate(Screen.PatientWorkout.createRoute(progressId))
                },
                onTabSelected = { tab ->
                    when (tab) {
                        PatientTab.HOME -> navController.navigate(Screen.PatientDashboard.route)
                        PatientTab.ROUTINE -> { /* Already here */ }
                        PatientTab.PROGRESS -> navController.navigate(Screen.PatientProgress.route)
                        PatientTab.PROFILE -> navController.navigate(Screen.PatientProfile.route)
                    }
                },
                onNavigateToNotifications = {
                    navController.navigate(Screen.PatientNotifications.route)
                },
                onSignOut = { authViewModel.signOut() }
            )
        }
        composable(Screen.PatientProgress.route) {
            PatientProgressScreen(
                onTabSelected = { tab ->
                    when (tab) {
                        PatientTab.HOME -> navController.navigate(Screen.PatientDashboard.route)
                        PatientTab.ROUTINE -> navController.navigate(Screen.PatientRoutine.route)
                        PatientTab.PROGRESS -> { /* Already here */ }
                        PatientTab.PROFILE -> navController.navigate(Screen.PatientProfile.route)
                    }
                },
                onNavigateToNotifications = {
                    navController.navigate(Screen.PatientNotifications.route)
                },
                onSignOut = { authViewModel.signOut() }
            )
        }
        composable(Screen.PatientProfile.route) {
            PatientProfileScreen(
                onTabSelected = { tab ->
                    when (tab) {
                        PatientTab.HOME -> navController.navigate(Screen.PatientDashboard.route)
                        PatientTab.ROUTINE -> navController.navigate(Screen.PatientRoutine.route)
                        PatientTab.PROGRESS -> navController.navigate(Screen.PatientProgress.route)
                        PatientTab.PROFILE -> { /* Already here */ }
                    }
                },
                onNavigateToNotifications = {
                    navController.navigate(Screen.PatientNotifications.route)
                },
                onSignOut = { authViewModel.signOut() }
            )
        }
        composable(Screen.PatientOnboarding.route) {
            PatientOnboardingScreen(
                onOnboardingComplete = {
                    navController.navigate(Screen.PatientDashboard.route) {
                        popUpTo(Screen.PatientOnboarding.route) { inclusive = true }
                    }
                }
            )
        }
        composable(Screen.PatientWorkout.route) { backStackEntry ->
            val progressIds = backStackEntry.arguments?.getString("progressIds") ?: "all"
            WorkoutSessionScreen(
                progressIds = progressIds,
                onBack = { navController.popBackStack() }
            )
        }
        composable(Screen.PatientRevista.route) {
            PatientRevistaScreen(
                onBack = { navController.popBackStack() }
            )
        }
        composable(Screen.PatientNotifications.route) {
            PatientNotificationsScreen(
                onBack = { navController.popBackStack() }
            )
        }
        
        // Physio Screens
        composable(Screen.PhysioDashboard.route) {
            PhysioDashboardScreen(onNavigate = { route ->
                navController.navigate(route)
            })
        }
        composable(Screen.PhysioExpediente.route) {
            ExpedienteScreen(onNavigate = { route ->
                navController.navigate(route)
            })
        }
        composable(Screen.PhysioExercises.route) {
            ExerciseManagerScreen(
                onNavigate = { route -> navController.navigate(route) },
                onCreateExercise = { navController.navigate(Screen.PhysioCreateExercise.route) }
            )
        }
        composable(Screen.PhysioCreateExercise.route) {
            CreateExerciseScreen(
                onBack = { navController.popBackStack() }
            )
        }
        composable(Screen.PhysioRevista.route) {
            RevistaEditorScreen(onNavigate = { route ->
                navController.navigate(route)
            })
        }
    }
}
