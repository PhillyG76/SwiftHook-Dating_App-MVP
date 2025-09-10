import SwiftUI

// MARK: - Design System
struct DesignSystem {
    
    // MARK: - Colors
    struct Colors {
        // Primary Brand Colors
        static let primary = Color(red: 0.95, green: 0.26, blue: 0.46) // Modern pink
        static let primaryLight = Color(red: 0.98, green: 0.45, blue: 0.63)
        static let primaryDark = Color(red: 0.83, green: 0.12, blue: 0.32)
        
        // Gradient Colors
        static let gradient1 = LinearGradient(
            colors: [Color(red: 0.95, green: 0.26, blue: 0.46), Color(red: 0.98, green: 0.45, blue: 0.63)],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        
        static let gradient2 = LinearGradient(
            colors: [Color(red: 0.26, green: 0.95, blue: 0.64), Color(red: 0.12, green: 0.83, blue: 0.52)],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        
        static let sunsetGradient = LinearGradient(
            colors: [
                Color(red: 1.0, green: 0.45, blue: 0.27),
                Color(red: 0.98, green: 0.65, blue: 0.32),
                Color(red: 0.95, green: 0.26, blue: 0.46)
            ],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
        
        // Neutral Colors
        static let surface = Color(UIColor.systemBackground)
        static let surfaceSecondary = Color(UIColor.secondarySystemBackground)
        static let surfaceTertiary = Color(UIColor.tertiarySystemBackground)
        
        // Text Colors
        static let textPrimary = Color(UIColor.label)
        static let textSecondary = Color(UIColor.secondaryLabel)
        static let textTertiary = Color(UIColor.tertiaryLabel)
        
        // Accent Colors
        static let success = Color(red: 0.12, green: 0.83, blue: 0.52)
        static let warning = Color(red: 1.0, green: 0.65, blue: 0.0)
        static let error = Color(red: 0.95, green: 0.26, blue: 0.26)
        
        // Online Status
        static let onlineGreen = Color(red: 0.2, green: 0.8, blue: 0.4)
        
        // Card Shadow
        static let cardShadow = Color.black.opacity(0.08)
        static let cardShadowHover = Color.black.opacity(0.12)
    }
    
    // MARK: - Typography
    struct Typography {
        // Headings
        static let largeTitle = Font.system(size: 34, weight: .bold, design: .rounded)
        static let title1 = Font.system(size: 28, weight: .bold, design: .rounded)
        static let title2 = Font.system(size: 22, weight: .bold, design: .rounded)
        static let title3 = Font.system(size: 20, weight: .semibold, design: .rounded)
        
        // Body Text
        static let body = Font.system(size: 17, weight: .regular, design: .default)
        static let bodyMedium = Font.system(size: 17, weight: .medium, design: .default)
        static let bodySemibold = Font.system(size: 17, weight: .semibold, design: .default)
        
        // Caption Text
        static let caption = Font.system(size: 12, weight: .regular, design: .default)
        static let captionMedium = Font.system(size: 12, weight: .medium, design: .default)
        static let captionSemibold = Font.system(size: 12, weight: .semibold, design: .default)
        
        // Button Text
        static let buttonLarge = Font.system(size: 18, weight: .semibold, design: .rounded)
        static let buttonMedium = Font.system(size: 16, weight: .semibold, design: .rounded)
        static let buttonSmall = Font.system(size: 14, weight: .medium, design: .rounded)
    }
    
    // MARK: - Spacing
    struct Spacing {
        static let xs: CGFloat = 4
        static let sm: CGFloat = 8
        static let md: CGFloat = 16
        static let lg: CGFloat = 24
        static let xl: CGFloat = 32
        static let xxl: CGFloat = 48
        static let xxxl: CGFloat = 64
    }
    
    // MARK: - Corner Radius
    struct CornerRadius {
        static let small: CGFloat = 8
        static let medium: CGFloat = 12
        static let large: CGFloat = 16
        static let xlarge: CGFloat = 24
        static let full: CGFloat = 1000
    }
    
    // MARK: - Shadows
    struct Shadows {
        static let card = Shadow(color: Colors.cardShadow, radius: 8, x: 0, y: 4)
        static let cardHover = Shadow(color: Colors.cardShadowHover, radius: 12, x: 0, y: 6)
        static let button = Shadow(color: Colors.primary.opacity(0.3), radius: 6, x: 0, y: 3)
        static let subtle = Shadow(color: Color.black.opacity(0.05), radius: 4, x: 0, y: 2)
    }
    
    // MARK: - Animation Curves
    struct AnimationCurves {
        static let spring = Animation.interpolatingSpring(stiffness: 300, damping: 30)
        static let easeInOut = Animation.easeInOut(duration: 0.3)
        static let bouncy = Animation.interpolatingSpring(stiffness: 200, damping: 15)
        static let quick = Animation.easeInOut(duration: 0.2)
        static let slow = Animation.easeInOut(duration: 0.5)
    }
}

// MARK: - Helper Structures
struct Shadow {
    let color: Color
    let radius: CGFloat
    let x: CGFloat
    let y: CGFloat
}

// MARK: - View Extensions
extension View {
    func cardStyle() -> some View {
        self
            .background(DesignSystem.Colors.surface)
            .cornerRadius(DesignSystem.CornerRadius.large)
            .shadow(color: DesignSystem.Shadows.card.color, 
                   radius: DesignSystem.Shadows.card.radius,
                   x: DesignSystem.Shadows.card.x, 
                   y: DesignSystem.Shadows.card.y)
    }
    
    func modernButtonStyle() -> some View {
        self
            .font(DesignSystem.Typography.buttonMedium)
            .foregroundColor(.white)
            .padding(.horizontal, DesignSystem.Spacing.lg)
            .padding(.vertical, DesignSystem.Spacing.md)
            .background(DesignSystem.Colors.gradient1)
            .cornerRadius(DesignSystem.CornerRadius.full)
            .shadow(color: DesignSystem.Shadows.button.color,
                   radius: DesignSystem.Shadows.button.radius,
                   x: DesignSystem.Shadows.button.x,
                   y: DesignSystem.Shadows.button.y)
    }
    
    func glassEffect() -> some View {
        self
            .background(.ultraThinMaterial)
            .cornerRadius(DesignSystem.CornerRadius.large)
            .overlay(
                RoundedRectangle(cornerRadius: DesignSystem.CornerRadius.large)
                    .stroke(Color.white.opacity(0.2), lineWidth: 1)
            )
    }
    
    func shimmerEffect() -> some View {
        self.modifier(ShimmerModifier())
    }
    
    func hapticFeedback(_ style: UIImpactFeedbackGenerator.FeedbackStyle = .medium) -> some View {
        self.onTapGesture {
            let generator = UIImpactFeedbackGenerator(style: style)
            generator.impactOccurred()
        }
    }
}

// MARK: - Shimmer Modifier
struct ShimmerModifier: ViewModifier {
    @State private var isAnimating = false
    
    func body(content: Content) -> some View {
        content
            .overlay(
                Rectangle()
                    .fill(
                        LinearGradient(
                            colors: [
                                Color.white.opacity(0),
                                Color.white.opacity(0.4),
                                Color.white.opacity(0)
                            ],
                            startPoint: .leading,
                            endPoint: .trailing
                        )
                    )
                    .rotationEffect(.degrees(30))
                    .offset(x: isAnimating ? 300 : -300)
                    .animation(
                        Animation.linear(duration: 1.5).repeatForever(autoreverses: false),
                        value: isAnimating
                    )
            )
            .clipped()
            .onAppear {
                isAnimating = true
            }
    }
}

// MARK: - Custom Button Styles
struct ModernButtonStyle: ButtonStyle {
    let variant: Variant
    
    enum Variant {
        case primary, secondary, ghost, danger
    }
    
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(DesignSystem.Typography.buttonMedium)
            .padding(.horizontal, DesignSystem.Spacing.lg)
            .padding(.vertical, DesignSystem.Spacing.md)
            .background(backgroundForVariant(configuration.isPressed))
            .foregroundColor(foregroundColorForVariant())
            .cornerRadius(DesignSystem.CornerRadius.full)
            .shadow(color: shadowColorForVariant(), 
                   radius: configuration.isPressed ? 2 : 6,
                   x: 0, 
                   y: configuration.isPressed ? 1 : 3)
            .scaleEffect(configuration.isPressed ? 0.96 : 1.0)
            .animation(DesignSystem.AnimationCurves.quick, value: configuration.isPressed)
    }
    
    private func backgroundForVariant(_ isPressed: Bool) -> some View {
        Group {
            switch variant {
            case .primary:
                DesignSystem.Colors.gradient1
                    .opacity(isPressed ? 0.8 : 1.0)
            case .secondary:
                Color.clear
            case .ghost:
                Color.clear
            case .danger:
                DesignSystem.Colors.error
                    .opacity(isPressed ? 0.8 : 1.0)
            }
        }
    }
    
    private func foregroundColorForVariant() -> Color {
        switch variant {
        case .primary, .danger:
            return .white
        case .secondary, .ghost:
            return DesignSystem.Colors.primary
        }
    }
    
    private func shadowColorForVariant() -> Color {
        switch variant {
        case .primary:
            return DesignSystem.Colors.primary.opacity(0.3)
        case .danger:
            return DesignSystem.Colors.error.opacity(0.3)
        case .secondary, .ghost:
            return Color.clear
        }
    }
}

// MARK: - Haptic Feedback Manager
class HapticManager {
    static let shared = HapticManager()
    
    private init() {}
    
    func impact(_ style: UIImpactFeedbackGenerator.FeedbackStyle) {
        let generator = UIImpactFeedbackGenerator(style: style)
        generator.impactOccurred()
    }
    
    func notification(_ type: UINotificationFeedbackGenerator.FeedbackType) {
        let generator = UINotificationFeedbackGenerator()
        generator.notificationOccurred(type)
    }
    
    func selection() {
        let generator = UISelectionFeedbackGenerator()
        generator.selectionChanged()
    }
}