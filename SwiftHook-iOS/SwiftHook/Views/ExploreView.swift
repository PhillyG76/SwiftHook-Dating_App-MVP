import SwiftUI

struct ExploreView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var showingFilters = false
    @State private var showingCreateProfile = false
    @State private var cardOffsets: [String: CGSize] = [:]
    @State private var cardRotations: [String: Double] = [:]
    @State private var cardScales: [String: Double] = [:]
    
    var body: some View {
        NavigationView {
            ZStack {
                // Background gradient
                DesignSystem.Colors.gradient1
                    .opacity(0.1)
                    .ignoresSafeArea()
                
                VStack(spacing: 0) {
                    if !viewModel.hasProfile {
                        exploreOnlyView
                    } else {
                        profiledExploreView
                    }
                }
            }
            .navigationTitle("Discover")
            .navigationBarTitleDisplayMode(.large)
            .toolbar {
                if viewModel.hasProfile {
                    ToolbarItem(placement: .navigationBarTrailing) {
                        Button {
                            HapticManager.shared.impact(.light)
                            showingFilters = true
                        } label: {
                            Image(systemName: "slider.horizontal.3")
                                .foregroundColor(DesignSystem.Colors.primary)
                        }
                    }
                }
            }
            .onAppear {
                viewModel.explore()
            }
            .sheet(isPresented: $showingFilters) {
                FiltersView()
            }
            .sheet(isPresented: $showingCreateProfile) {
                CreateProfileView()
            }
        }
    }
    
    private var exploreOnlyView: some View {
        VStack(spacing: DesignSystem.Spacing.xl) {
            headerView
            
            if let note = viewModel.exploreNote {
                noteView(note)
            }
            
            exploreCardsView
            
            lockedOverlay
        }
    }
    
    private var profiledExploreView: some View {
        VStack(spacing: DesignSystem.Spacing.lg) {
            if let note = viewModel.exploreNote {
                noteView(note)
            }
            
            swipeableCardsView
        }
    }
    
    private var headerView: some View {
        VStack(spacing: DesignSystem.Spacing.lg) {
            VStack(spacing: DesignSystem.Spacing.sm) {
                Text("Jump in and Explore.")
                    .font(DesignSystem.Typography.largeTitle)
                    .foregroundColor(DesignSystem.Colors.textPrimary)
                    .multilineTextAlignment(.center)
                
                Text("Browse real people nearby, see their vibes, and get a feel for the community—no profile needed yet.")
                    .font(DesignSystem.Typography.body)
                    .foregroundColor(DesignSystem.Colors.textSecondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, DesignSystem.Spacing.lg)
            }
            
            HStack(spacing: DesignSystem.Spacing.md) {
                Button("Start Exploring") {
                    HapticManager.shared.impact(.light)
                    viewModel.explore()
                }
                .buttonStyle(ModernButtonStyle(variant: .secondary))
                
                Button("Create Free Profile") {
                    HapticManager.shared.impact(.medium)
                    showingCreateProfile = true
                }
                .buttonStyle(ModernButtonStyle(variant: .primary))
            }
        }
        .padding(.horizontal, DesignSystem.Spacing.lg)
        .padding(.top, DesignSystem.Spacing.lg)
    }
    
    private func noteView(_ note: String) -> some View {
        HStack {
            Image(systemName: "info.circle.fill")
                .foregroundColor(DesignSystem.Colors.warning)
            Text(note)
                .font(DesignSystem.Typography.caption)
                .foregroundColor(DesignSystem.Colors.textPrimary)
        }
        .padding(DesignSystem.Spacing.md)
        .background(DesignSystem.Colors.warning.opacity(0.1))
        .cornerRadius(DesignSystem.CornerRadius.medium)
        .padding(.horizontal, DesignSystem.Spacing.lg)
    }
    
    private var exploreCardsView: some View {
        ScrollView {
            LazyVGrid(columns: [
                GridItem(.flexible(), spacing: DesignSystem.Spacing.md),
                GridItem(.flexible(), spacing: DesignSystem.Spacing.md)
            ], spacing: DesignSystem.Spacing.lg) {
                ForEach(viewModel.exploreCards) { card in
                    ModernExploreCardView(card: card) {
                        if viewModel.hasProfile {
                            HapticManager.shared.impact(.medium)
                            viewModel.likeProfile(card.id)
                        }
                    }
                }
            }
            .padding(.horizontal, DesignSystem.Spacing.lg)
        }
        .refreshable {
            HapticManager.shared.impact(.light)
            viewModel.explore()
        }
    }
    
    private var swipeableCardsView: some View {
        ZStack {
            ForEach(Array(viewModel.exploreCards.enumerated().reversed()), id: \.element.id) { index, card in
                SwipeableCardView(
                    card: card,
                    isTopCard: index == viewModel.exploreCards.count - 1,
                    onSwipe: { direction in
                        handleSwipe(card: card, direction: direction)
                    }
                )
                .zIndex(Double(index))
                .offset(y: CGFloat(viewModel.exploreCards.count - 1 - index) * -4)
                .scaleEffect(1.0 - CGFloat(viewModel.exploreCards.count - 1 - index) * 0.02)
            }
        }
        .padding(.horizontal, DesignSystem.Spacing.lg)
        .frame(maxHeight: 600)
    }
    
    private var lockedOverlay: some View {
        VStack(spacing: DesignSystem.Spacing.lg) {
            VStack(spacing: DesignSystem.Spacing.md) {
                Image(systemName: "lock.fill")
                    .font(.system(size: 32))
                    .foregroundColor(DesignSystem.Colors.primary)
                
                Text("Want to connect?")
                    .font(DesignSystem.Typography.title3)
                    .foregroundColor(DesignSystem.Colors.textPrimary)
                
                Text("Create your profile to unlock likes, messages, and matches.")
                    .font(DesignSystem.Typography.body)
                    .foregroundColor(DesignSystem.Colors.textSecondary)
                    .multilineTextAlignment(.center)
            }
            
            Button("Create Free Profile") {
                HapticManager.shared.impact(.medium)
                showingCreateProfile = true
            }
            .buttonStyle(ModernButtonStyle(variant: .primary))
        }
        .padding(DesignSystem.Spacing.xl)
        .glassEffect()
        .padding(.horizontal, DesignSystem.Spacing.lg)
    }
    
    private func handleSwipe(card: ExploreCard, direction: SwipeDirection) {
        HapticManager.shared.impact(direction == .right ? .medium : .light)
        
        if direction == .right {
            viewModel.likeProfile(card.id)
        }
        
        // Remove card from view with animation
        withAnimation(DesignSystem.AnimationCurves.spring) {
            // Remove the card logic would go here
        }
    }
}

// MARK: - Modern Explore Card View
struct ModernExploreCardView: View {
    let card: ExploreCard
    let onTap: () -> Void
    
    @State private var isPressed = false
    
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            // Image section
            ZStack {
                AsyncImage(url: URL(string: "http://localhost:4000\(card.selfieUrl ?? "")")) { image in
                    image
                        .resizable()
                        .aspectRatio(contentMode: .fill)
                } placeholder: {
                    Rectangle()
                        .fill(DesignSystem.Colors.surfaceSecondary)
                        .overlay(
                            VStack(spacing: DesignSystem.Spacing.sm) {
                                Image(systemName: "person.fill")
                                    .font(.system(size: 32))
                                    .foregroundColor(DesignSystem.Colors.textTertiary)
                                
                                ProgressView()
                                    .progressViewStyle(CircularProgressViewStyle(tint: DesignSystem.Colors.primary))
                                    .scaleEffect(0.8)
                            }
                        )
                        .shimmerEffect()
                }
                .frame(height: 220)
                .clipped()
                
                // Online status indicator
                if card.onlineNow {
                    VStack {
                        HStack {
                            Spacer()
                            OnlineIndicator()
                        }
                        Spacer()
                    }
                    .padding(DesignSystem.Spacing.sm)
                }
                
                // Gradient overlay for text readability
                VStack {
                    Spacer()
                    LinearGradient(
                        colors: [Color.clear, Color.black.opacity(0.6)],
                        startPoint: .center,
                        endPoint: .bottom
                    )
                    .frame(height: 60)
                }
            }
            
            // Content section
            VStack(alignment: .leading, spacing: DesignSystem.Spacing.sm) {
                HStack(alignment: .center) {
                    Text(card.firstName)
                        .font(DesignSystem.Typography.title3)
                        .foregroundColor(DesignSystem.Colors.textPrimary)
                    
                    Spacer()
                    
                    if card.onlineNow {
                        HStack(spacing: DesignSystem.Spacing.xs) {
                            Circle()
                                .fill(DesignSystem.Colors.onlineGreen)
                                .frame(width: 6, height: 6)
                            Text("Online")
                                .font(DesignSystem.Typography.captionMedium)
                                .foregroundColor(DesignSystem.Colors.onlineGreen)
                        }
                    }
                }
                
                HStack(spacing: DesignSystem.Spacing.xs) {
                    Image(systemName: "location.fill")
                        .font(.system(size: 12))
                        .foregroundColor(DesignSystem.Colors.textTertiary)
                    
                    Text("\(card.city) • \(card.distanceMi) mi away")
                        .font(DesignSystem.Typography.caption)
                        .foregroundColor(DesignSystem.Colors.textSecondary)
                }
            }
            .padding(DesignSystem.Spacing.md)
        }
        .background(DesignSystem.Colors.surface)
        .cornerRadius(DesignSystem.CornerRadius.large)
        .shadow(
            color: isPressed ? DesignSystem.Shadows.cardHover.color : DesignSystem.Shadows.card.color,
            radius: isPressed ? DesignSystem.Shadows.cardHover.radius : DesignSystem.Shadows.card.radius,
            x: 0,
            y: isPressed ? DesignSystem.Shadows.cardHover.y : DesignSystem.Shadows.card.y
        )
        .scaleEffect(isPressed ? 0.98 : 1.0)
        .animation(DesignSystem.AnimationCurves.quick, value: isPressed)
        .onTapGesture {
            onTap()
        }
        .onLongPressGesture(minimumDuration: 0) { _ in
            // Empty on press
        } onPressingChanged: { pressing in
            withAnimation(DesignSystem.AnimationCurves.quick) {
                isPressed = pressing
            }
        }
    }
}

// MARK: - Swipeable Card View
struct SwipeableCardView: View {
    let card: ExploreCard
    let isTopCard: Bool
    let onSwipe: (SwipeDirection) -> Void
    
    @State private var offset = CGSize.zero
    @State private var rotation: Double = 0
    @GestureState private var isDragging = false
    
    private let swipeThreshold: CGFloat = 100
    
    var body: some View {
        ZStack {
            // Main card content
            VStack(alignment: .leading, spacing: 0) {
                // Image with overlay indicators
                ZStack {
                    AsyncImage(url: URL(string: "http://localhost:4000\(card.selfieUrl ?? "")")) { image in
                        image
                            .resizable()
                            .aspectRatio(contentMode: .fill)
                    } placeholder: {
                        Rectangle()
                            .fill(DesignSystem.Colors.surfaceSecondary)
                            .overlay(
                                ProgressView()
                                    .progressViewStyle(CircularProgressViewStyle(tint: DesignSystem.Colors.primary))
                                    .scaleEffect(1.5)
                            )
                            .shimmerEffect()
                    }
                    .frame(height: 500)
                    .clipped()
                    
                    // Swipe indicators
                    if abs(offset.width) > 50 {
                        SwipeIndicators(direction: offset.width > 0 ? .right : .left)
                    }
                }
                
                // Card info
                VStack(alignment: .leading, spacing: DesignSystem.Spacing.md) {
                    HStack(alignment: .firstTextBaseline) {
                        Text(card.firstName)
                            .font(DesignSystem.Typography.title1)
                            .foregroundColor(DesignSystem.Colors.textPrimary)
                        
                        Spacer()
                        
                        if card.onlineNow {
                            OnlineIndicator()
                        }
                    }
                    
                    HStack(spacing: DesignSystem.Spacing.sm) {
                        Image(systemName: "location.fill")
                            .foregroundColor(DesignSystem.Colors.primary)
                        
                        Text("\(card.city) • \(card.distanceMi) mi away")
                            .font(DesignSystem.Typography.body)
                            .foregroundColor(DesignSystem.Colors.textSecondary)
                    }
                }
                .padding(DesignSystem.Spacing.lg)
            }
        }
        .background(DesignSystem.Colors.surface)
        .cornerRadius(DesignSystem.CornerRadius.xlarge)
        .shadow(
            color: DesignSystem.Shadows.card.color,
            radius: DesignSystem.Shadows.card.radius,
            x: DesignSystem.Shadows.card.x,
            y: DesignSystem.Shadows.card.y
        )
        .offset(offset)
        .rotationEffect(.degrees(rotation))
        .scaleEffect(isDragging ? 1.05 : 1.0)
        .animation(DesignSystem.AnimationCurves.spring, value: isDragging)
        .gesture(
            DragGesture()
                .updating($isDragging) { _, state, _ in
                    state = true
                }
                .onChanged { value in
                    if isTopCard {
                        offset = value.translation
                        rotation = Double(value.translation.width / 20)
                    }
                }
                .onEnded { value in
                    if isTopCard {
                        let swipeDistance = abs(value.translation.width)
                        
                        if swipeDistance > swipeThreshold {
                            let direction: SwipeDirection = value.translation.width > 0 ? .right : .left
                            
                            // Animate card off screen
                            withAnimation(DesignSystem.AnimationCurves.spring) {
                                offset = CGSize(
                                    width: value.translation.width > 0 ? 500 : -500,
                                    height: value.translation.height
                                )
                                rotation = value.translation.width > 0 ? 45 : -45
                            }
                            
                            // Notify parent
                            DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) {
                                onSwipe(direction)
                            }
                        } else {
                            // Snap back to center
                            withAnimation(DesignSystem.AnimationCurves.spring) {
                                offset = .zero
                                rotation = 0
                            }
                        }
                    }
                }
        )
    }
}

// MARK: - Supporting Views
struct OnlineIndicator: View {
    var body: some View {
        HStack(spacing: DesignSystem.Spacing.xs) {
            Circle()
                .fill(DesignSystem.Colors.onlineGreen)
                .frame(width: 8, height: 8)
            
            Text("Online")
                .font(DesignSystem.Typography.captionSemibold)
                .foregroundColor(DesignSystem.Colors.onlineGreen)
        }
        .padding(.horizontal, DesignSystem.Spacing.sm)
        .padding(.vertical, DesignSystem.Spacing.xs)
        .background(DesignSystem.Colors.onlineGreen.opacity(0.1))
        .cornerRadius(DesignSystem.CornerRadius.full)
    }
}

struct SwipeIndicators: View {
    let direction: SwipeDirection
    
    var body: some View {
        VStack {
            HStack {
                if direction == .left {
                    SwipeLabel(text: "PASS", color: .red, icon: "xmark")
                    Spacer()
                } else {
                    Spacer()
                    SwipeLabel(text: "LIKE", color: .green, icon: "heart.fill")
                }
            }
            Spacer()
        }
        .padding(DesignSystem.Spacing.lg)
    }
}

struct SwipeLabel: View {
    let text: String
    let color: Color
    let icon: String
    
    var body: some View {
        VStack(spacing: DesignSystem.Spacing.sm) {
            Image(systemName: icon)
                .font(.system(size: 32, weight: .bold))
            
            Text(text)
                .font(DesignSystem.Typography.buttonMedium)
        }
        .foregroundColor(color)
        .padding(DesignSystem.Spacing.lg)
        .background(Color.white.opacity(0.9))
        .cornerRadius(DesignSystem.CornerRadius.large)
        .shadow(color: color.opacity(0.3), radius: 8, x: 0, y: 4)
    }
}

enum SwipeDirection {
    case left, right
}

#Preview {
    ExploreView()
        .environmentObject(AppViewModel())
}