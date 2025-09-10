@echo off
echo 🚀 Starting SwiftHook Test Environment...
echo.

echo 📊 Setting up database...
createdb swifthook_test 2>nul
psql swifthook_test -f SwiftHook-API\db\schema.sql >nul 2>&1
psql swifthook_test -f SwiftHook-API\db\seed_interests.sql >nul 2>&1
echo ✅ Database ready

echo.
echo 🖥️ Starting API server...
cd SwiftHook-API
start "SwiftHook API" cmd /k "set DATABASE_URL=postgresql://localhost:5432/swifthook_test && set JWT_SECRET=test-secret-key-12345678901234567890 && set PORT=4000 && npm install && node server.js"

echo.
echo ⏳ Waiting for API to start...
timeout /t 5

echo.
echo 🧪 Running API tests...
cd ..
npm install axios
node test-api.js

echo.
echo ✅ Test environment ready!
echo 📱 API running at: http://localhost:4000
echo 🌐 Open browser to test endpoints
echo.
pause