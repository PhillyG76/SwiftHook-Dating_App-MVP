import SwiftUI

struct AuthView: View {
    @EnvironmentObject var viewModel: AppViewModel
    @State private var email = ""
    @State private var phone = ""
    @State private var otp = ""
    @State private var showOTPField = false
    
    var body: some View {
        VStack(spacing: 30) {
            Spacer()
            
            // Logo and title
            VStack(spacing: 20) {
                Image(systemName: "heart.fill")
                    .font(.system(size: 60))
                    .foregroundColor(.pink)
                
                Text("SwiftHook")
                    .font(.largeTitle)
                    .fontWeight(.bold)
                
                Text("Find your spark")
                    .font(.headline)
                    .foregroundColor(.secondary)
            }
            
            Spacer()
            
            // Auth form
            VStack(spacing: 20) {
                TextField("Email", text: $email)
                    .textFieldStyle(RoundedBorderTextFieldStyle())
                    .keyboardType(.emailAddress)
                    .autocapitalization(.none)
                
                TextField("Phone (optional)", text: $phone)
                    .textFieldStyle(RoundedBorderTextFieldStyle())
                    .keyboardType(.phonePad)
                
                if showOTPField {
                    TextField("Enter OTP", text: $otp)
                        .textFieldStyle(RoundedBorderTextFieldStyle())
                        .keyboardType(.numberPad)
                    
                    Button("Verify OTP") {
                        viewModel.verifyOTP(email: email, phone: phone, otp: otp)
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(otp.isEmpty)
                } else {
                    Button("Send OTP") {
                        viewModel.requestOTP(email: email, phone: phone)
                        showOTPField = true
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(email.isEmpty)
                }
                
                if viewModel.isLoading {
                    ProgressView()
                }
                
                if let errorMessage = viewModel.errorMessage {
                    Text(errorMessage)
                        .foregroundColor(.red)
                        .multilineTextAlignment(.center)
                }
            }
            .padding(.horizontal, 40)
            
            Spacer()
            
            Text("By continuing, you agree to our Terms of Service and Privacy Policy")
                .font(.caption)
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 40)
        }
        .padding()
    }
}

#Preview {
    AuthView()
        .environmentObject(AppViewModel())
}