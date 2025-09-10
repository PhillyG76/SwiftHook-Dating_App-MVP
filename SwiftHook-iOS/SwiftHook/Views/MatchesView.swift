import SwiftUI

struct MatchesView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var showingNewMatchAnimation = false
    @State private var selectedMatch: Match?
    
    var body: some View {
        NavigationView {
            ZStack {
                // Background
                DesignSystem.Colors.surfaceSecondary
                    .opacity(0.3)
                    .ignoresSafeArea()
                
                if viewModel.matches.isEmpty {
                    emptyStateView
                } else {
                    matchesContent
                }
            }
            .navigationTitle("Matches")
            .navigationBarTitleDisplayMode(.large)
            .onAppear {
                viewModel.loadMatches()
            }
            .refreshable {
                HapticManager.shared.impact(.light)
                viewModel.loadMatches()
            }
            .sheet(item: $selectedMatch) { match in
                ChatView(match: match)
            }
        }
    }
    
    private var matchesContent: some View {
        ScrollView {
            LazyVStack(spacing: DesignSystem.Spacing.md) {
                // Recent matches section
                if !viewModel.matches.prefix(3).isEmpty {
                    recentMatchesSection
                }
                
                // All matches section
                allMatchesSection
            }
            .padding(.horizontal, DesignSystem.Spacing.lg)
            .padding(.top, DesignSystem.Spacing.md)
        }
    }
    
    private var recentMatchesSection: some View {
        VStack(alignment: .leading, spacing: DesignSystem.Spacing.md) {
            HStack {
                Text("Recent Matches")
                    .font(DesignSystem.Typography.title3)
                    .foregroundColor(DesignSystem.Colors.textPrimary)
                
                Spacer()
                
                Image(systemName: "sparkles")
                    .font(.system(size: 16))
                    .foregroundColor(DesignSystem.Colors.primary)
            }
            
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: DesignSystem.Spacing.md) {
                    ForEach(Array(viewModel.matches.prefix(5))) { match in
                        RecentMatchCardView(match: match) {
                            HapticManager.shared.impact(.medium)
                            selectedMatch = match
                        }
                    }
                }
                .padding(.horizontal, 2) // For shadow
            }
        }
    }
    
    private var allMatchesSection: some View {
        VStack(alignment: .leading, spacing: DesignSystem.Spacing.md) {
            Text("All Matches")
                .font(DesignSystem.Typography.title3)
                .foregroundColor(DesignSystem.Colors.textPrimary)
            
            LazyVStack(spacing: DesignSystem.Spacing.sm) {
                ForEach(viewModel.matches) { match in
                    ModernMatchRowView(match: match) {
                        HapticManager.shared.impact(.light)
                        selectedMatch = match
                    }
                }
            }
        }
    }
    
    private var emptyStateView: some View {
        VStack(spacing: DesignSystem.Spacing.xl) {
            Spacer()
            
            // Animated empty state
            VStack(spacing: DesignSystem.Spacing.lg) {
                ZStack {
                    Circle()
                        .fill(DesignSystem.Colors.primary.opacity(0.1))
                        .frame(width: 120, height: 120)
                    
                    Image(systemName: "heart.text.square")
                        .font(.system(size: 50, weight: .light))
                        .foregroundColor(DesignSystem.Colors.primary)
                }
                
                VStack(spacing: DesignSystem.Spacing.md) {
                    Text("No Matches Yet")
                        .font(DesignSystem.Typography.title2)
                        .foregroundColor(DesignSystem.Colors.textPrimary)
                    
                    VStack(spacing: DesignSystem.Spacing.sm) {
                        Text("Keep exploring and liking profiles")
                        Text("to find your perfect matches! 💕")
                    }
                    .font(DesignSystem.Typography.body)
                    .foregroundColor(DesignSystem.Colors.textSecondary)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, DesignSystem.Spacing.xl)
                }
                
                Button("Start Exploring") {
                    HapticManager.shared.impact(.medium)
                    // Navigate to explore tab
                }
                .buttonStyle(ModernButtonStyle(variant: .primary))
            }
            
            Spacer()
        }
        .padding(DesignSystem.Spacing.lg)
    }
}

// MARK: - Recent Match Card View
struct RecentMatchCardView: View {
    let match: Match
    let onTap: () -> Void
    
    @State private var isPressed = false
    
    var body: some View {
        VStack(spacing: DesignSystem.Spacing.sm) {
            ZStack {
                AsyncImage(url: URL(string: "http://localhost:4000\(match.peer.selfieUrl ?? "")")) { image in
                    image
                        .resizable()
                        .aspectRatio(contentMode: .fill)
                } placeholder: {
                    Rectangle()
                        .fill(DesignSystem.Colors.surfaceSecondary)
                        .overlay(
                            VStack(spacing: DesignSystem.Spacing.xs) {
                                Image(systemName: "person.fill")
                                    .font(.system(size: 20))
                                    .foregroundColor(DesignSystem.Colors.textTertiary)
                                
                                ProgressView()
                                    .progressViewStyle(CircularProgressViewStyle(tint: DesignSystem.Colors.primary))
                                    .scaleEffect(0.7)
                            }
                        )
                        .shimmerEffect()
                }
                .frame(width: 100, height: 120)
                .clipped()
                .cornerRadius(DesignSystem.CornerRadius.large)
                
                // New match indicator
                VStack {
                    HStack {
                        Spacer()
                        Circle()
                            .fill(DesignSystem.Colors.success)
                            .frame(width: 12, height: 12)
                            .overlay(
                                Circle()
                                    .stroke(Color.white, lineWidth: 2)
                            )
                    }
                    Spacer()
                }
                .padding(DesignSystem.Spacing.xs)
            }
            
            VStack(spacing: DesignSystem.Spacing.xs) {
                Text(match.peer.firstName)
                    .font(DesignSystem.Typography.captionSemibold)
                    .foregroundColor(DesignSystem.Colors.textPrimary)
                    .lineLimit(1)
                
                Text(match.peer.city)
                    .font(DesignSystem.Typography.caption)
                    .foregroundColor(DesignSystem.Colors.textSecondary)
                    .lineLimit(1)
            }
            .frame(width: 100)
        }
        .scaleEffect(isPressed ? 0.95 : 1.0)
        .animation(DesignSystem.AnimationCurves.quick, value: isPressed)
        .onTapGesture {
            onTap()
        }
        .onLongPressGesture(minimumDuration: 0) { _ in
            // Empty
        } onPressingChanged: { pressing in
            withAnimation(DesignSystem.AnimationCurves.quick) {
                isPressed = pressing
            }
        }
    }
}

// MARK: - Modern Match Row View
struct ModernMatchRowView: View {
    let match: Match
    let onTap: () -> Void
    
    @State private var isPressed = false
    
    var body: some View {
        HStack(spacing: DesignSystem.Spacing.md) {
            // Profile image with online status
            ZStack {
                AsyncImage(url: URL(string: "http://localhost:4000\(match.peer.selfieUrl ?? "")")) { image in
                    image
                        .resizable()
                        .aspectRatio(contentMode: .fill)
                } placeholder: {
                    Circle()
                        .fill(DesignSystem.Colors.surfaceSecondary)
                        .overlay(
                            VStack(spacing: DesignSystem.Spacing.xs) {
                                Image(systemName: "person.fill")
                                    .font(.system(size: 16))
                                    .foregroundColor(DesignSystem.Colors.textTertiary)
                                
                                ProgressView()
                                    .progressViewStyle(CircularProgressViewStyle(tint: DesignSystem.Colors.primary))
                                    .scaleEffect(0.6)
                            }
                        )
                        .shimmerEffect()
                }
                .frame(width: 65, height: 65)
                .clipShape(Circle())
                
                // Online status indicator
                if match.peer.onlineNow {
                    VStack {
                        Spacer()
                        HStack {
                            Spacer()
                            Circle()
                                .fill(DesignSystem.Colors.onlineGreen)
                                .frame(width: 16, height: 16)
                                .overlay(
                                    Circle()
                                        .stroke(Color.white, lineWidth: 2)
                                )
                        }
                    }
                }
            }
            
            // Match info
            VStack(alignment: .leading, spacing: DesignSystem.Spacing.xs) {
                HStack {
                    Text(match.peer.firstName)
                        .font(DesignSystem.Typography.bodySemibold)
                        .foregroundColor(DesignSystem.Colors.textPrimary)
                    
                    if match.peer.onlineNow {
                        Text("Online")
                            .font(DesignSystem.Typography.caption)
                            .foregroundColor(DesignSystem.Colors.onlineGreen)
                            .padding(.horizontal, DesignSystem.Spacing.xs)
                            .padding(.vertical, 2)
                            .background(DesignSystem.Colors.onlineGreen.opacity(0.1))
                            .cornerRadius(DesignSystem.CornerRadius.small)
                    }
                    
                    Spacer()
                }
                
                Text(match.peer.city)
                    .font(DesignSystem.Typography.caption)
                    .foregroundColor(DesignSystem.Colors.textSecondary)
                
                HStack(spacing: DesignSystem.Spacing.xs) {
                    Image(systemName: "message.fill")
                        .font(.system(size: 12))
                        .foregroundColor(DesignSystem.Colors.primary)
                    
                    Text("Tap to start chatting")
                        .font(DesignSystem.Typography.caption)
                        .foregroundColor(DesignSystem.Colors.primary)
                }
            }
            
            Spacer()
            
            // Action indicator
            VStack {
                Image(systemName: "chevron.right")
                    .font(.system(size: 14, weight: .medium))
                    .foregroundColor(DesignSystem.Colors.textTertiary)
                
                Spacer()
            }
        }
        .padding(DesignSystem.Spacing.md)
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
            // Empty
        } onPressingChanged: { pressing in
            withAnimation(DesignSystem.AnimationCurves.quick) {
                isPressed = pressing
            }
        }
    }
}

#Preview {
    MatchesView()
        .environmentObject(AppViewModel())
}