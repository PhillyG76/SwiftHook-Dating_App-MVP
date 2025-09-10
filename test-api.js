// SwiftHook API Test Suite
const axios = require('axios');

const API_BASE = 'http://localhost:4000';
let authToken = '';

// Test suite for all API endpoints
async function runAPITests() {
    console.log('🚀 Starting SwiftHook API Tests...\n');
    
    try {
        // 1. Health check
        console.log('1. Testing health endpoint...');
        const health = await axios.get(`${API_BASE}/health`);
        console.log('✅ Health check:', health.data);
        
        // 2. Get interests
        console.log('\n2. Testing interests endpoint...');
        const interests = await axios.get(`${API_BASE}/interests`);
        console.log('✅ Interests loaded:', interests.data.items.length, 'interests');
        
        // 3. Request OTP
        console.log('\n3. Testing OTP request...');
        const otpRequest = await axios.post(`${API_BASE}/auth/request-otp`, {
            email: 'test@swifthook.com',
            phone: '+1234567890'
        });
        console.log('✅ OTP request:', otpRequest.data);
        
        // 4. Verify OTP (stub)
        console.log('\n4. Testing OTP verification...');
        const auth = await axios.post(`${API_BASE}/auth/verify-otp`, {
            email: 'test@swifthook.com',
            otp: '123456'
        });
        authToken = auth.data.token;
        console.log('✅ Auth successful, token received');
        
        // 5. Create profile
        console.log('\n5. Testing profile creation...');
        const profile = await axios.post(`${API_BASE}/profiles`, {
            firstName: 'TestUser',
            age: 25,
            gender: 'Man',
            orientation: 'Straight',
            city: 'San Francisco',
            lat: 37.7749,
            lng: -122.4194,
            interests: [1, 2, 3]
        }, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        console.log('✅ Profile created:', profile.data);
        
        // 6. Get profile
        console.log('\n6. Testing profile retrieval...');
        const myProfile = await axios.get(`${API_BASE}/profiles/me`, {
            headers: { Authorization: `Bearer ${authToken}` }
        });
        console.log('✅ Profile retrieved:', myProfile.data.firstName);
        
        // 7. Test explore
        console.log('\n7. Testing explore endpoint...');
        const explore = await axios.get(`${API_BASE}/explore?lat=37.7749&lng=-122.4194&radiusMi=25`);
        console.log('✅ Explore results:', explore.data.items.length, 'profiles found');
        
        console.log('\n🎉 All API tests passed!');
        
    } catch (error) {
        console.error('❌ API test failed:', error.response?.data || error.message);
    }
}

// Run tests
runAPITests();