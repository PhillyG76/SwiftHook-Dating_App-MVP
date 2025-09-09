package com.swifthook.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.swifthook.AppViewModel
import com.swifthook.ExploreCard

@Composable
fun ExploreScreen(
    viewModel: AppViewModel,
    modifier: Modifier = Modifier
) {
    var showingFilters by remember { mutableStateOf(false) }
    
    LaunchedEffect(Unit) {
        viewModel.explore()
    }
    
    Column(modifier = modifier.fillMaxSize()) {
        // Header
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Explore",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold
            )
            
            if (viewModel.hasProfile) {
                TextButton(onClick = { showingFilters = true }) {
                    Text("Filters")
                }
            }
        }
        
        if (!viewModel.hasProfile) {
            ExploreOnlyView(viewModel = viewModel)
        } else {
            ProfiledExploreView(viewModel = viewModel)
        }
    }
    
    if (showingFilters) {
        FiltersDialog(
            viewModel = viewModel,
            onDismiss = { showingFilters = false }
        )
    }
}

@Composable
fun ExploreOnlyView(viewModel: AppViewModel) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Header text
        Text(
            text = "Jump in and Explore.",
            style = MaterialTheme.typography.headlineLarge,
            fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center
        )
        
        Spacer(modifier = Modifier.height(16.dp))
        
        Text(
            text = "Browse real people nearby, see their vibes, and get a feel for the community—no profile needed yet.",
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.secondary,
            textAlign = TextAlign.Center
        )
        
        Spacer(modifier = Modifier.height(32.dp))
        
        // Buttons
        Row(
            horizontalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            OutlinedButton(onClick = { viewModel.explore() }) {
                Text("Start Exploring")
            }
            
            Button(onClick = { /* Navigate to create profile */ }) {
                Text("Create Free Profile")
            }
        }
        
        Spacer(modifier = Modifier.height(32.dp))
        
        // Explore note
        viewModel.exploreNote?.let { note ->
            Card(
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.errorContainer
                )
            ) {
                Text(
                    text = note,
                    modifier = Modifier.padding(16.dp),
                    color = MaterialTheme.colorScheme.onErrorContainer,
                    textAlign = TextAlign.Center
                )
            }
            
            Spacer(modifier = Modifier.height(16.dp))
        }
        
        // Explore cards
        ExploreCardsGrid(
            cards = viewModel.exploreCards,
            onCardClick = { /* Show locked overlay */ }
        )
        
        Spacer(modifier = Modifier.height(32.dp))
        
        // Locked overlay
        Card {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "Want to connect? Create your profile to unlock likes, messages, and matches.",
                    style = MaterialTheme.typography.headlineSmall,
                    textAlign = TextAlign.Center
                )
                
                Spacer(modifier = Modifier.height(16.dp))
                
                Button(
                    onClick = { /* Navigate to create profile */ },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Create Free Profile")
                }
            }
        }
    }
}

@Composable
fun ProfiledExploreView(viewModel: AppViewModel) {
    Column(modifier = Modifier.fillMaxSize()) {
        viewModel.exploreNote?.let { note ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.errorContainer
                )
            ) {
                Text(
                    text = note,
                    modifier = Modifier.padding(16.dp),
                    color = MaterialTheme.colorScheme.onErrorContainer,
                    textAlign = TextAlign.Center
                )
            }
            
            Spacer(modifier = Modifier.height(8.dp))
        }
        
        ExploreCardsGrid(
            cards = viewModel.exploreCards,
            onCardClick = { card -> viewModel.likeProfile(card.id) }
        )
    }
}

@Composable
fun ExploreCardsGrid(
    cards: List<ExploreCard>,
    onCardClick: (ExploreCard) -> Unit
) {
    LazyVerticalGrid(
        columns = GridCells.Fixed(2),
        contentPadding = PaddingValues(16.dp),
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        items(cards) { card ->
            ExploreCardView(
                card = card,
                onClick = { onCardClick(card) }
            )
        }
    }
}

@Composable
fun ExploreCardView(
    card: ExploreCard,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
    ) {
        Column {
            AsyncImage(
                model = "http://10.0.2.2:4000${card.selfieUrl ?: ""}",
                contentDescription = "${card.firstName}'s photo",
                modifier = Modifier
                    .fillMaxWidth()
                    .height(200.dp)
                    .clip(RoundedCornerShape(topStart = 8.dp, topEnd = 8.dp)),
                contentScale = ContentScale.Crop
            )
            
            Column(
                modifier = Modifier.padding(12.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = card.firstName,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                    
                    if (card.onlineNow) {
                        Spacer(modifier = Modifier.width(8.dp))
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(RoundedCornerShape(50))
                        ) {
                            Card(
                                colors = CardDefaults.cardColors(
                                    containerColor = MaterialTheme.colorScheme.primary
                                )
                            ) {}
                        }
                    }
                }
                
                Text(
                    text = "${card.city} • ${card.distanceMi} mi away",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.secondary
                )
            }
        }
    }
}

@Composable
fun FiltersDialog(
    viewModel: AppViewModel,
    onDismiss: () -> Unit
) {
    var distanceMi by remember { mutableStateOf(viewModel.filters.distanceMi) }
    var ageMin by remember { mutableStateOf(viewModel.filters.ageMin) }
    var ageMax by remember { mutableStateOf(viewModel.filters.ageMax) }
    var onlineOnly by remember { mutableStateOf(viewModel.filters.onlineOnly) }
    
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Filters") },
        text = {
            Column {
                Text("Distance: Up to ${distanceMi.toInt()} miles")
                Slider(
                    value = distanceMi,
                    onValueChange = { distanceMi = it },
                    valueRange = 5f..100f,
                    steps = 19
                )
                
                Spacer(modifier = Modifier.height(16.dp))
                
                Text("Age: $ageMin - $ageMax")
                // Age range sliders would go here
                
                Spacer(modifier = Modifier.height(16.dp))
                
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(
                        checked = onlineOnly,
                        onCheckedChange = { onlineOnly = it }
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Online Now")
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    viewModel.filters = viewModel.filters.copy(
                        distanceMi = distanceMi,
                        ageMin = ageMin,
                        ageMax = ageMax,
                        onlineOnly = onlineOnly
                    )
                    viewModel.explore()
                    onDismiss()
                }
            ) {
                Text("Apply")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}