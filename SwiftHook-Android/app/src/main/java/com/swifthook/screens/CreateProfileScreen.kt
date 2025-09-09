package com.swifthook.screens

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.swifthook.AppViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateProfileScreen(
    viewModel: AppViewModel,
    onProfileCreated: () -> Unit
) {
    var firstName by remember { mutableStateOf("") }
    var age by remember { mutableStateOf(25) }
    var gender by remember { mutableStateOf("") }
    var orientation by remember { mutableStateOf("") }
    var city by remember { mutableStateOf("") }
    var selectedInterests by remember { mutableStateOf(setOf<Int>()) }
    var selfieUrl by remember { mutableStateOf<String?>(null) }
    var videoUrl by remember { mutableStateOf<String?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    
    val genderSuggestions = listOf(
        "Man", "Woman", "Nonbinary", "Trans man", "Trans woman", 
        "Genderqueer", "Agender", "Prefer not to say"
    )
    
    val orientationSuggestions = listOf(
        "Straight", "Gay", "Lesbian", "Bi", "Pansexual", 
        "Asexual", "Queer", "Prefer not to say"
    )
    
    LaunchedEffect(viewModel.hasProfile) {
        if (viewModel.hasProfile) {
            onProfileCreated()
        }
    }
    
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Text(
            text = "Create Your Profile",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(bottom = 24.dp)
        )
        
        // Basic Info
        OutlinedTextField(
            value = firstName,
            onValueChange = { firstName = it },
            label = { Text("First Name (optional)") },
            modifier = Modifier.fillMaxWidth()
        )
        
        Spacer(modifier = Modifier.height(16.dp))
        
        Text(
            text = "Age: $age",
            style = MaterialTheme.typography.bodyLarge,
            fontWeight = FontWeight.Medium
        )
        Slider(
            value = age.toFloat(),
            onValueChange = { age = it.toInt() },
            valueRange = 18f..99f,
            modifier = Modifier.fillMaxWidth()
        )
        
        Spacer(modifier = Modifier.height(24.dp))
        
        // Gender
        Text(
            text = "Gender Identity",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        OutlinedTextField(
            value = gender,
            onValueChange = { gender = it },
            label = { Text("Gender") },
            modifier = Modifier.fillMaxWidth()
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            genderSuggestions.forEach { suggestion ->
                FilterChip(
                    onClick = { gender = suggestion },
                    label = { Text(suggestion) },
                    selected = gender == suggestion
                )
            }
        }
        
        Spacer(modifier = Modifier.height(24.dp))
        
        // Orientation
        Text(
            text = "Sexual Orientation",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        OutlinedTextField(
            value = orientation,
            onValueChange = { orientation = it },
            label = { Text("Sexual Orientation") },
            modifier = Modifier.fillMaxWidth()
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            orientationSuggestions.forEach { suggestion ->
                FilterChip(
                    onClick = { orientation = suggestion },
                    label = { Text(suggestion) },
                    selected = orientation == suggestion
                )
            }
        }
        
        Spacer(modifier = Modifier.height(24.dp))
        
        // City
        OutlinedTextField(
            value = city,
            onValueChange = { city = it },
            label = { Text("City") },
            modifier = Modifier.fillMaxWidth()
        )
        
        Spacer(modifier = Modifier.height(24.dp))
        
        // Media
        Text(
            text = "Photos & Videos",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedButton(
                onClick = { /* Handle selfie upload */ },
                modifier = Modifier.weight(1f)
            ) {
                Text("Upload Selfie")
            }
            
            OutlinedButton(
                onClick = { /* Handle video recording */ },
                modifier = Modifier.weight(1f)
            ) {
                Text("Record Video")
            }
        }
        
        Text(
            text = "Add a quick 10-second vibe check. Profiles with videos get noticed more.",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.secondary,
            modifier = Modifier.padding(top = 4.dp)
        )
        
        Spacer(modifier = Modifier.height(24.dp))
        
        // Interests
        Text(
            text = "Interests (up to 5)",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.SemiBold
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.height(300.dp) // Fixed height for the grid
        ) {
            items(viewModel.interests) { interest ->
                FilterChip(
                    onClick = {
                        selectedInterests = if (selectedInterests.contains(interest.id)) {
                            selectedInterests - interest.id
                        } else if (selectedInterests.size < 5) {
                            selectedInterests + interest.id
                        } else {
                            selectedInterests
                        }
                    },
                    label = { 
                        Text("${interest.emoji} ${interest.label}")
                    },
                    selected = selectedInterests.contains(interest.id),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
        
        errorMessage?.let { error ->
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = error,
                color = MaterialTheme.colorScheme.error,
                style = MaterialTheme.typography.bodySmall
            )
        }
        
        Spacer(modifier = Modifier.height(32.dp))
        
        Button(
            onClick = {
                viewModel.createProfile(
                    firstName = firstName.ifEmpty { "Anonymous" },
                    age = age,
                    gender = gender,
                    orientation = orientation,
                    selfieUrl = selfieUrl,
                    videoUrl = videoUrl,
                    city = city.ifEmpty { "Unknown" },
                    selectedInterests = selectedInterests.toList()
                )
            },
            enabled = gender.isNotEmpty() && orientation.isNotEmpty() && !viewModel.isLoading,
            modifier = Modifier.fillMaxWidth()
        ) {
            if (viewModel.isLoading) {
                CircularProgressIndicator(
                    modifier = Modifier.size(16.dp),
                    color = MaterialTheme.colorScheme.onPrimary
                )
            } else {
                Text("Save Profile")
            }
        }
        
        Spacer(modifier = Modifier.height(16.dp))
    }
}