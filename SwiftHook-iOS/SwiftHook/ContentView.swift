import SwiftUI

struct ContentView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var showSplashScreen = true
    
    var body: some View {
        ZStack {
            if showSplashScreen {
                ModernSplashScreen()
                    .transition(.asymmetric(
                        insertion: .identity,
                        removal: .opacity.combined(with: .scale(scale: 0.8))
                    ))
            } else {
                NavigationView {
                    if viewModel.isAuthenticated {
                        if viewModel.hasProfile {
                            ModernMainTabView()
                        } else {
                            CreateProfileView()
                        }
                    } else {
                        AuthView()
                    }
                }
                .transition(.asymmetric(
                    insertion: .opacity.combined(with: .scale(scale: 1.1)),
                    removal: .identity
                ))
            }
        }
        .onAppear {
            viewModel.checkAuthStatus()
            
            // Show splash screen for 2 seconds
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
                withAnimation(DesignSystem.AnimationCurves.spring) {
                    showSplashScreen = false
                }
            }
        }
        .animation(DesignSystem.AnimationCurves.spring, value: showSplashScreen)
    }
}

struct ModernSplashScreen: View {
    @State private var isAnimating = false
    @State private var currentGradientIndex = 0
    
    private let gradients = [
        DesignSystem.Colors.gradient1,
        DesignSystem.Colors.gradient2,
        DesignSystem.Colors.sunsetGradient
    ]
    
    var body: some View {
        ZStack {
            // Animated background
            gradients[currentGradientIndex]
                .ignoresSafeArea()
                .onAppear {
                    Timer.scheduledTimer(withTimeInterval: 0.8, repeats: true) { _ in
                        withAnimation(DesignSystem.AnimationCurves.easeInOut) {
                            currentGradientIndex = (currentGradientIndex + 1) % gradients.count
                        }
                    }
                }
            
            VStack(spacing: DesignSystem.Spacing.xl) {
                Spacer()
                
                // Animated logo
                ZStack {
                    // Pulsing circles
                    ForEach(0..<3) { index in
                        Circle()
                            .stroke(Color.white.opacity(0.3), lineWidth: 2)
                            .frame(width: 120 + CGFloat(index * 30), height: 120 + CGFloat(index * 30))
                            .scaleEffect(isAnimating ? 1.2 : 1.0)
                            .opacity(isAnimating ? 0.3 : 0.8)
                            .animation(
                                DesignSystem.AnimationCurves.easeInOut
                                    .delay(Double(index) * 0.2)
                                    .repeatForever(autoreverses: true),
                                value: isAnimating
                            )
                    }
                    
                    // Main logo
                    Image(systemName: "heart.fill")
                        .font(.system(size: 60, weight: .bold))
                        .foregroundColor(.white)
                        .shadow(color: .black.opacity(0.2), radius: 8, x: 0, y: 4)
                        .scaleEffect(isAnimating ? 1.1 : 1.0)
                        .animation(
                            DesignSystem.AnimationCurves.bouncy
                                .repeatForever(autoreverses: true),
                            value: isAnimating
                        )
                }
                
                // App title with typewriter effect
                VStack(spacing: DesignSystem.Spacing.sm) {
                    Text("SwiftHook")
                        .font(DesignSystem.Typography.largeTitle)
                        .foregroundColor(.white)
                        .shadow(color: .black.opacity(0.2), radius: 4, x: 0, y: 2)
                    
                    Text("Find your spark ✨")
                        .font(DesignSystem.Typography.title3)
                        .foregroundColor(.white.opacity(0.9))
                }
                .opacity(isAnimating ? 1.0 : 0.0)
                .animation(
                    DesignSystem.AnimationCurves.easeInOut.delay(0.5),
                    value: isAnimating
                )
                
                Spacer()
                
                // Loading indicator
                VStack(spacing: DesignSystem.Spacing.md) {
                    ProgressView()
                        .progressViewStyle(CircularProgressViewStyle(tint: .white))
                        .scaleEffect(1.5)
                    
                    Text("Loading your connections...")
                        .font(DesignSystem.Typography.caption)
                        .foregroundColor(.white.opacity(0.8))
                }
                .opacity(isAnimating ? 1.0 : 0.0)
                .animation(
                    DesignSystem.AnimationCurves.easeInOut.delay(1.0),
                    value: isAnimating
                )
                
                Spacer()
            }
            .padding(DesignSystem.Spacing.xl)
        }
        .onAppear {
            withAnimation(DesignSystem.AnimationCurves.spring.delay(0.2)) {
                isAnimating = true
            }
        }
    }
}

struct ModernMainTabView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var selectedTab = 0
    
    var body: some View {
        TabView(selection: $selectedTab) {
            ExploreView()
                .tabItem {
                    TabItemView(
                        icon: selectedTab == 0 ? "heart.fill" : "heart",
                        title: "Discover",
                        isSelected: selectedTab == 0
                    )
                }
                .tag(0)
            
            MatchesView()
                .tabItem {
                    TabItemView(
                        icon: selectedTab == 1 ? "message.fill" : "message",
                        title: "Matches",
                        isSelected: selectedTab == 1
                    )
                }
                .tag(1)
            
            ProfileView()
                .tabItem {
                    TabItemView(
                        icon: selectedTab == 2 ? "person.fill" : "person",
                        title: "Profile",
                        isSelected: selectedTab == 2
                    )
                }
                .tag(2)
        }
        .accentColor(DesignSystem.Colors.primary)
        .onAppear {
            // Customize tab bar appearance
            let appearance = UITabBarAppearance()
            appearance.configureWithOpaqueBackground()
            appearance.backgroundColor = UIColor.systemBackground
            
            // Selected state
            appearance.stackedLayoutAppearance.selected.iconColor = UIColor(DesignSystem.Colors.primary)
            appearance.stackedLayoutAppearance.selected.titleTextAttributes = [
                .foregroundColor: UIColor(DesignSystem.Colors.primary),
                .font: UIFont.systemFont(ofSize: 12, weight: .semibold)
            ]
            
            // Normal state
            appearance.stackedLayoutAppearance.normal.iconColor = UIColor.systemGray
            appearance.stackedLayoutAppearance.normal.titleTextAttributes = [
                .foregroundColor: UIColor.systemGray,
                .font: UIFont.systemFont(ofSize: 12, weight: .medium)
            ]
            
            UITabBar.appearance().standardAppearance = appearance
            UITabBar.appearance().scrollEdgeAppearance = appearance
        }
        .onChange(of: selectedTab) { _ in
            HapticManager.shared.selection()
        }
    }
}

struct TabItemView: View {
    let icon: String
    let title: String
    let isSelected: Bool
    
    var body: some View {
        VStack(spacing: 2) {
            Image(systemName: icon)
                .font(.system(size: 20, weight: isSelected ? .semibold : .medium))
                .foregroundColor(isSelected ? DesignSystem.Colors.primary : .gray)
            
            Text(title)
                .font(.system(size: 12, weight: isSelected ? .semibold : .medium))
                .foregroundColor(isSelected ? DesignSystem.Colors.primary : .gray)
        }
        .scaleEffect(isSelected ? 1.05 : 1.0)
        .animation(DesignSystem.AnimationCurves.quick, value: isSelected)
    }
}

// MARK: - Custom Navigation Styles
struct ModernNavigationBarModifier: ViewModifier {
    let title: String
    let backgroundColor: Color
    let foregroundColor: Color
    
    func body(content: Content) -> some View {
        content
            .navigationBarTitleDisplayMode(.large)
            .onAppear {
                let appearance = UINavigationBarAppearance()
                appearance.configureWithOpaqueBackground()
                appearance.backgroundColor = UIColor(backgroundColor)
                appearance.titleTextAttributes = [
                    .foregroundColor: UIColor(foregroundColor),
                    .font: UIFont.systemFont(ofSize: 18, weight: .semibold)
                ]
                appearance.largeTitleTextAttributes = [
                    .foregroundColor: UIColor(foregroundColor),
                    .font: UIFont.systemFont(ofSize: 34, weight: .bold)
                ]
                
                UINavigationBar.appearance().standardAppearance = appearance
                UINavigationBar.appearance().scrollEdgeAppearance = appearance
                UINavigationBar.appearance().compactAppearance = appearance
            }
    }
}

extension View {
    func modernNavigationBar(
        title: String,
        backgroundColor: Color = DesignSystem.Colors.surface,
        foregroundColor: Color = DesignSystem.Colors.textPrimary
    ) -> some View {
        self.modifier(ModernNavigationBarModifier(
            title: title,
            backgroundColor: backgroundColor,
            foregroundColor: foregroundColor
        ))
    }
}

#Preview {
    ContentView()
        .environmentObject(AppViewModel())
}