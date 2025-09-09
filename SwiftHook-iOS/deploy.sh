#!/bin/bash

# SwiftHook iOS Deployment Script
# This script provides easy deployment commands for the SwiftHook iOS app

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="SwiftHook"
SCHEME_NAME="SwiftHook"
BUNDLE_ID="com.swifthook.app"

# Functions
print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE} SwiftHook iOS Deployment Tool ${NC}"
    echo -e "${BLUE}================================${NC}"
    echo ""
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

check_requirements() {
    print_info "Checking deployment requirements..."
    
    # Check if we're on macOS
    if [[ "$OSTYPE" != "darwin"* ]]; then
        print_error "This script must be run on macOS with Xcode installed"
        exit 1
    fi
    
    # Check if Xcode is installed
    if ! command -v xcodebuild &> /dev/null; then
        print_error "Xcode command line tools are not installed"
        print_info "Run: xcode-select --install"
        exit 1
    fi
    
    # Check if Fastlane is installed
    if ! command -v fastlane &> /dev/null; then
        print_warning "Fastlane is not installed. Installing now..."
        sudo gem install fastlane
    fi
    
    # Check if we're in the right directory
    if [[ ! -f "SwiftHook.xcodeproj/project.pbxproj" ]]; then
        print_error "Please run this script from the SwiftHook-iOS directory"
        exit 1
    fi
    
    print_success "All requirements met"
}

build_app() {
    print_info "Building SwiftHook app..."
    
    xcodebuild -project SwiftHook.xcodeproj \
               -scheme "$SCHEME_NAME" \
               -destination "generic/platform=iOS" \
               -configuration Release \
               clean build
    
    if [[ $? -eq 0 ]]; then
        print_success "Build completed successfully"
    else
        print_error "Build failed"
        exit 1
    fi
}

archive_app() {
    print_info "Archiving SwiftHook app..."
    
    xcodebuild -project SwiftHook.xcodeproj \
               -scheme "$SCHEME_NAME" \
               -destination "generic/platform=iOS" \
               -configuration Release \
               -archivePath "./build/SwiftHook.xcarchive" \
               archive
    
    if [[ $? -eq 0 ]]; then
        print_success "Archive completed successfully"
    else
        print_error "Archive failed"
        exit 1
    fi
}

export_ipa() {
    print_info "Exporting IPA file..."
    
    # Create export options plist
    cat > ./build/export_options.plist << EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>method</key>
    <string>app-store</string>
    <key>teamID</key>
    <string>YOUR_TEAM_ID</string>
    <key>provisioningProfiles</key>
    <dict>
        <key>$BUNDLE_ID</key>
        <string>SwiftHook Production</string>
    </dict>
    <key>signingStyle</key>
    <string>manual</string>
    <key>uploadBitcode</key>
    <false/>
    <key>uploadSymbols</key>
    <true/>
</dict>
</plist>
EOF
    
    xcodebuild -exportArchive \
               -archivePath "./build/SwiftHook.xcarchive" \
               -exportPath "./build" \
               -exportOptionsPlist "./build/export_options.plist"
    
    if [[ $? -eq 0 ]]; then
        print_success "IPA export completed successfully"
    else
        print_error "IPA export failed"
        exit 1
    fi
}

deploy_testflight() {
    print_info "Deploying to TestFlight..."
    fastlane beta
    
    if [[ $? -eq 0 ]]; then
        print_success "TestFlight deployment completed successfully"
    else
        print_error "TestFlight deployment failed"
        exit 1
    fi
}

deploy_appstore() {
    print_info "Deploying to App Store..."
    fastlane release
    
    if [[ $? -eq 0 ]]; then
        print_success "App Store deployment completed successfully"
    else
        print_error "App Store deployment failed"
        exit 1
    fi
}

setup_certificates() {
    print_info "Setting up certificates and provisioning profiles..."
    fastlane certificates
    
    if [[ $? -eq 0 ]]; then
        print_success "Certificates setup completed successfully"
    else
        print_error "Certificates setup failed"
        exit 1
    fi
}

run_tests() {
    print_info "Running tests..."
    fastlane test
    
    if [[ $? -eq 0 ]]; then
        print_success "All tests passed"
    else
        print_error "Tests failed"
        exit 1
    fi
}

show_help() {
    echo "SwiftHook iOS Deployment Script"
    echo ""
    echo "Usage: ./deploy.sh [command]"
    echo ""
    echo "Commands:"
    echo "  check         Check deployment requirements"
    echo "  build         Build the app"
    echo "  archive       Archive the app"
    echo "  export        Export IPA file"
    echo "  certificates  Setup certificates and provisioning profiles"
    echo "  test          Run tests"
    echo "  testflight    Deploy to TestFlight"
    echo "  appstore      Deploy to App Store"
    echo "  full          Complete build and archive process"
    echo "  help          Show this help message"
    echo ""
    echo "Examples:"
    echo "  ./deploy.sh testflight    # Deploy to TestFlight"
    echo "  ./deploy.sh appstore      # Deploy to App Store"
    echo "  ./deploy.sh full          # Complete build process"
}

# Create build directory
mkdir -p build

# Main script logic
case "$1" in
    "check")
        print_header
        check_requirements
        ;;
    "build")
        print_header
        check_requirements
        build_app
        ;;
    "archive")
        print_header
        check_requirements
        archive_app
        ;;
    "export")
        print_header
        check_requirements
        export_ipa
        ;;
    "certificates")
        print_header
        check_requirements
        setup_certificates
        ;;
    "test")
        print_header
        check_requirements
        run_tests
        ;;
    "testflight")
        print_header
        check_requirements
        deploy_testflight
        ;;
    "appstore")
        print_header
        check_requirements
        deploy_appstore
        ;;
    "full")
        print_header
        check_requirements
        build_app
        archive_app
        export_ipa
        print_success "Complete build process finished"
        ;;
    "help"|"--help"|"-h"|"")
        print_header
        show_help
        ;;
    *)
        print_error "Unknown command: $1"
        echo ""
        show_help
        exit 1
        ;;
esac