package com.swifthook

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.swifthook.ui.theme.SwiftHookTheme
import com.swifthook.screens.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            SwiftHookTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    SwiftHookApp()
                }
            }
        }
    }
}

@Composable
fun SwiftHookApp() {
    val navController = rememberNavController()
    val viewModel: AppViewModel = viewModel { AppViewModel(context = navController.context) }
    
    NavHost(
        navController = navController,
        startDestination = if (viewModel.isAuthenticated) {
            if (viewModel.hasProfile) "main" else "create_profile"
        } else {
            "auth"
        }
    ) {
        composable("auth") {
            AuthScreen(
                viewModel = viewModel,
                onAuthenticated = {
                    if (viewModel.hasProfile) {
                        navController.navigate("main") {
                            popUpTo("auth") { inclusive = true }
                        }
                    } else {
                        navController.navigate("create_profile") {
                            popUpTo("auth") { inclusive = true }
                        }
                    }
                }
            )
        }
        
        composable("create_profile") {
            CreateProfileScreen(
                viewModel = viewModel,
                onProfileCreated = {
                    navController.navigate("main") {
                        popUpTo("create_profile") { inclusive = true }
                    }
                }
            )
        }
        
        composable("main") {
            MainScreen(
                viewModel = viewModel,
                navController = navController
            )
        }
        
        composable("chat/{matchId}") { backStackEntry ->
            val matchId = backStackEntry.arguments?.getString("matchId")?.toIntOrNull() ?: 0
            val match = viewModel.matches.find { it.matchId == matchId }
            if (match != null) {
                ChatScreen(
                    viewModel = viewModel,
                    match = match,
                    onBack = { navController.popBackStack() }
                )
            }
        }
    }
}