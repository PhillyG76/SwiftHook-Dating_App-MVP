import SwiftUI

struct AuthView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var email = ""
    @State private var phone = ""
    @State private var otp = ""
    @State private var showOTPField = false
    @State private var isAnimatingLogo = false
    @State private var currentGradientIndex = 0
    @State private var animateBackground = false
    @FocusState private var focusedField: Field?
    
    enum Field {
        case email, phone, otp
    }
    
    private let gradients = [
        DesignSystem.Colors.gradient1,
        DesignSystem.Colors.gradient2,
        DesignSystem.Colors.sunsetGradient
    ]
    
    var body: some View {
        ZStack {
            // Animated Background
            gradients[currentGradientIndex]
                .ignoresSafeArea()
                .onAppear {
                    withAnimation(DesignSystem.AnimationCurves.slow.repeatForever(autoreverses: true)) {
                        animateBackground = true
                    }
                    
                    Timer.scheduledTimer(withTimeInterval: 3.0, repeats: true) { _ in
                        withAnimation(DesignSystem.AnimationCurves.slow) {
                            currentGradientIndex = (currentGradientIndex + 1) % gradients.count
                        }
                    }
                }
            
            VStack(spacing: DesignSystem.Spacing.xl) {
                Spacer()
                
                // Logo and title
                VStack(spacing: DesignSystem.Spacing.lg) {
                    ZStack {
                        // Pulsing background effect
                        Circle()
                            .fill(Color.white.opacity(0.2))
                            .frame(width: 120, height: 120)
                            .scaleEffect(isAnimatingLogo ? 1.2 : 1.0)
                            .animation(DesignSystem.AnimationCurves.bouncy.repeatForever(autoreverses: true), value: isAnimatingLogo)
                        
                        Image(systemName: "heart.fill")
                            .font(.system(size: 60, weight: .bold))
                            .foregroundColor(.white)
                            .shadow(color: .black.opacity(0.2), radius: 8, x: 0, y: 4)
                            .scaleEffect(isAnimatingLogo ? 1.1 : 1.0)
                            .animation(DesignSystem.AnimationCurves.spring.delay(0.1).repeatForever(autoreverses: true), value: isAnimatingLogo)
                    }
                    
                    VStack(spacing: DesignSystem.Spacing.sm) {
                        Text("SwiftHook")
                            .font(DesignSystem.Typography.largeTitle)
                            .foregroundColor(.white)
                            .shadow(color: .black.opacity(0.2), radius: 4, x: 0, y: 2)
                        
                        Text("Find your spark ✨")
                            .font(DesignSystem.Typography.title3)
                            .foregroundColor(.white.opacity(0.9))
                    }
                }
                .onAppear {
                    withAnimation(DesignSystem.AnimationCurves.bouncy.delay(0.5)) {
                        isAnimatingLogo = true
                    }
                }
                
                Spacer()
                
                // Auth form with glass effect
                VStack(spacing: DesignSystem.Spacing.lg) {
                    ModernTextField(
                        title: "Email",
                        text: $email,
                        keyboardType: .emailAddress,
                        focused: $focusedField,
                        fieldType: .email
                    )
                    
                    ModernTextField(
                        title: "Phone (optional)",
                        text: $phone,
                        keyboardType: .phonePad,
                        focused: $focusedField,
                        fieldType: .phone
                    )
                    
                    if showOTPField {
                        ModernTextField(
                            title: "Enter OTP",
                            text: $otp,
                            keyboardType: .numberPad,
                            focused: $focusedField,
                            fieldType: .otp
                        )
                        .transition(.asymmetric(
                            insertion: .scale.combined(with: .opacity),
                            removal: .opacity
                        ))
                        
                        Button("Verify OTP") {
                            HapticManager.shared.impact(.medium)
                            viewModel.verifyOTP(email: email, phone: phone, otp: otp)
                        }
                        .buttonStyle(ModernButtonStyle(variant: .primary))
                        .disabled(otp.isEmpty)
                        .opacity(otp.isEmpty ? 0.6 : 1.0)
                        .animation(DesignSystem.AnimationCurves.easeInOut, value: otp.isEmpty)
                    } else {
                        Button("Send OTP") {
                            HapticManager.shared.impact(.light)
                            withAnimation(DesignSystem.AnimationCurves.spring) {
                                viewModel.requestOTP(email: email, phone: phone)
                                showOTPField = true
                            }
                        }
                        .buttonStyle(ModernButtonStyle(variant: .primary))
                        .disabled(email.isEmpty)
                        .opacity(email.isEmpty ? 0.6 : 1.0)
                        .animation(DesignSystem.AnimationCurves.easeInOut, value: email.isEmpty)
                    }
                    
                    if viewModel.isLoading {
                        ProgressView()
                            .progressViewStyle(CircularProgressViewStyle(tint: .white))
                            .scaleEffect(1.2)
                            .transition(.scale.combined(with: .opacity))
                    }
                    
                    if let errorMessage = viewModel.errorMessage {
                        HStack {
                            Image(systemName: "exclamationmark.triangle.fill")
                                .foregroundColor(DesignSystem.Colors.warning)
                            Text(errorMessage)
                                .foregroundColor(.white)
                                .font(DesignSystem.Typography.caption)
                        }
                        .padding(DesignSystem.Spacing.md)
                        .background(Color.red.opacity(0.2))
                        .cornerRadius(DesignSystem.CornerRadius.medium)
                        .transition(.asymmetric(
                            insertion: .move(edge: .top).combined(with: .opacity),
                            removal: .opacity
                        ))
                    }
                }
                .padding(.horizontal, DesignSystem.Spacing.xl)
                .glassEffect()
                .padding(.horizontal, DesignSystem.Spacing.lg)
                
                Spacer()
                
                Text("By continuing, you agree to our Terms of Service and Privacy Policy")
                    .font(DesignSystem.Typography.caption)
                    .foregroundColor(.white.opacity(0.8))
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, DesignSystem.Spacing.xl)
            }
            .padding(DesignSystem.Spacing.lg)
        }
        .animation(DesignSystem.AnimationCurves.easeInOut, value: showOTPField)
        .animation(DesignSystem.AnimationCurves.easeInOut, value: viewModel.isLoading)
        .animation(DesignSystem.AnimationCurves.easeInOut, value: viewModel.errorMessage)
    }
}

// MARK: - Modern TextField Component
struct ModernTextField: View {
    let title: String
    @Binding var text: String
    let keyboardType: UIKeyboardType
    @FocusState.Binding var focused: AuthView.Field?
    let fieldType: AuthView.Field
    
    @State private var isAnimatingFocus = false
    
    var body: some View {
        VStack(alignment: .leading, spacing: DesignSystem.Spacing.sm) {
            Text(title)
                .font(DesignSystem.Typography.captionMedium)
                .foregroundColor(.white.opacity(0.9))
                .scaleEffect(focused == fieldType ? 1.05 : 1.0)
                .animation(DesignSystem.AnimationCurves.quick, value: focused == fieldType)
            
            TextField("", text: $text)
                .font(DesignSystem.Typography.body)
                .foregroundColor(.white)
                .keyboardType(keyboardType)
                .autocapitalization(fieldType == .email ? .none : .words)
                .focused($focused, equals: fieldType)
                .padding(DesignSystem.Spacing.md)
                .background(
                    RoundedRectangle(cornerRadius: DesignSystem.CornerRadius.medium)
                        .fill(Color.white.opacity(focused == fieldType ? 0.25 : 0.15))
                        .overlay(
                            RoundedRectangle(cornerRadius: DesignSystem.CornerRadius.medium)
                                .stroke(
                                    Color.white.opacity(focused == fieldType ? 0.8 : 0.3),
                                    lineWidth: focused == fieldType ? 2 : 1
                                )
                        )
                )
                .animation(DesignSystem.AnimationCurves.easeInOut, value: focused == fieldType)
                .onTapGesture {
                    HapticManager.shared.selection()
                }
        }
    }
}

#Preview {
    AuthView()
        .environmentObject(AppViewModel())
}