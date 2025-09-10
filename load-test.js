// SwiftHook Load Testing Suite
const axios = require('axios');
const WebSocket = require('ws');

const API_BASE = 'http://localhost:4000';
const WS_BASE = 'ws://localhost:4000';

class LoadTester {
    constructor() {
        this.users = [];
        this.results = {
            requests: 0,
            successes: 0,
            failures: 0,
            avgResponseTime: 0,
            totalTime: 0
        };
    }

    async createTestUser(userId) {
        const startTime = Date.now();
        
        try {
            // 1. Authenticate
            const auth = await axios.post(`${API_BASE}/auth/verify-otp`, {
                email: `test${userId}@swifthook.com`,
                otp: '123456'
            });
            
            const token = auth.data.token;
            
            // 2. Create profile  
            await axios.post(`${API_BASE}/profiles`, {
                firstName: `TestUser${userId}`,
                age: 20 + (userId % 20),
                gender: userId % 2 === 0 ? 'Man' : 'Woman',
                orientation: 'Straight',
                city: 'San Francisco',
                lat: 37.7749 + (Math.random() - 0.5) * 0.1,
                lng: -122.4194 + (Math.random() - 0.5) * 0.1,
                interests: [1, 2, 3]
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            // 3. Explore
            await axios.get(`${API_BASE}/explore?lat=37.7749&lng=-122.4194&radiusMi=25`);
            
            const endTime = Date.now();
            this.recordSuccess(endTime - startTime);
            
            return { userId, token, success: true };
            
        } catch (error) {
            this.recordFailure();
            return { userId, error: error.message, success: false };
        }
    }

    async simulateUserActivity(userCount = 50, duration = 60000) {
        console.log(`🚀 Starting load test: ${userCount} users for ${duration/1000}s`);
        
        // Create users
        const userPromises = [];
        for (let i = 0; i < userCount; i++) {
            userPromises.push(this.createTestUser(i));
        }
        
        const users = await Promise.all(userPromises);
        const successfulUsers = users.filter(u => u.success);
        
        console.log(`👥 Created ${successfulUsers.length}/${userCount} users successfully`);
        
        // Simulate activity
        const activityInterval = setInterval(async () => {
            const randomUser = successfulUsers[Math.floor(Math.random() * successfulUsers.length)];
            if (randomUser) {
                await this.simulateRandomAction(randomUser);
            }
        }, 1000); // 1 action per second
        
        // Stop after duration
        setTimeout(() => {
            clearInterval(activityInterval);
            this.printResults();
        }, duration);
    }

    async simulateRandomAction(user) {
        const actions = ['explore', 'like', 'getMatches'];
        const action = actions[Math.floor(Math.random() * actions.length)];
        const startTime = Date.now();
        
        try {
            switch (action) {
                case 'explore':
                    await axios.get(`${API_BASE}/explore?lat=37.7749&lng=-122.4194&radiusMi=25`);
                    break;
                case 'like':
                    await axios.post(`${API_BASE}/likes`, {
                        targetProfileId: Math.floor(Math.random() * 100) + 1,
                        lat: 37.7749,
                        lng: -122.4194
                    }, {
                        headers: { Authorization: `Bearer ${user.token}` }
                    });
                    break;
                case 'getMatches':
                    await axios.get(`${API_BASE}/matches`, {
                        headers: { Authorization: `Bearer ${user.token}` }
                    });
                    break;
            }
            
            this.recordSuccess(Date.now() - startTime);
            
        } catch (error) {
            this.recordFailure();
        }
    }

    recordSuccess(responseTime) {
        this.results.requests++;
        this.results.successes++;
        this.results.totalTime += responseTime;
        this.results.avgResponseTime = this.results.totalTime / this.results.successes;
    }

    recordFailure() {
        this.results.requests++;
        this.results.failures++;
    }

    printResults() {
        console.log('\n📊 Load Test Results:');
        console.log('=====================');
        console.log(`Total Requests: ${this.results.requests}`);
        console.log(`Successes: ${this.results.successes} (${((this.results.successes/this.results.requests)*100).toFixed(1)}%)`);
        console.log(`Failures: ${this.results.failures} (${((this.results.failures/this.results.requests)*100).toFixed(1)}%)`);
        console.log(`Avg Response Time: ${this.results.avgResponseTime.toFixed(0)}ms`);
        console.log(`Requests/sec: ${(this.results.requests/60).toFixed(1)}`);
        
        // Performance benchmarks
        console.log('\n🎯 Performance Analysis:');
        if (this.results.avgResponseTime < 200) {
            console.log('✅ Excellent response time (<200ms)');
        } else if (this.results.avgResponseTime < 500) {
            console.log('✅ Good response time (<500ms)');
        } else {
            console.log('⚠️  Slow response time (>500ms) - optimization needed');
        }
        
        if (this.results.successes / this.results.requests > 0.95) {
            console.log('✅ Excellent success rate (>95%)');
        } else if (this.results.successes / this.results.requests > 0.90) {
            console.log('✅ Good success rate (>90%)');
        } else {
            console.log('❌ Poor success rate (<90%) - stability issues');
        }
    }
}

// Run load test
const tester = new LoadTester();

// Test with 10 users for 30 seconds (light load)
tester.simulateUserActivity(10, 30000);

// Uncomment for heavier load testing:
// tester.simulateUserActivity(50, 60000);  // 50 users for 1 minute
// tester.simulateUserActivity(100, 120000); // 100 users for 2 minutes