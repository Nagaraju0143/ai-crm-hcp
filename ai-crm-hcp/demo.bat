@echo off
REM AI-First CRM HCP Module - Interactive Demo (Windows)

setlocal enabledelayedexpansion

set BASE_URL=http://localhost:8000
set API_URL=%BASE_URL%/api

echo ================================================
echo AI-First CRM HCP Module - Interactive Demo
echo ================================================
echo.

echo 1. Checking services...
timeout /t 1 /nobreak > nul
echo Backend URL: %BASE_URL%
echo.

echo 2. Testing Health Check...
curl -s "%BASE_URL%/health"
echo.
echo.

echo 3. Listing Recent Interactions...
curl -s "%API_URL%/interactions?limit=3"
echo.
echo.

echo 4. Testing Chat Interface...
echo Message: Log interaction with Dr Patricia Williams about NeuroSync product
echo.
curl -s -X POST "%API_URL%/chat" ^
  -H "Content-Type: application/json" ^
  -d "{\"message\": \"Log interaction with Dr Patricia Williams about NeuroSync product. She was positive.\", \"user_id\": \"demo_user\", \"session_id\": \"demo_session_001\"}"
echo.
echo.

echo 5. Getting HCP Profile History...
echo Fetching: Dr. Sarah Johnson
echo.
curl -s "%API_URL%/hcp-history/Dr.%%20Sarah%%20Johnson"
echo.
echo.

echo 6. Searching Interactions by Product...
echo Product: CardioFlow
echo.
curl -s "%API_URL%/search?q=CardioFlow&search_type=product"
echo.
echo.

echo ================================================
echo Demo Complete!
echo ================================================
echo.
echo Next steps:
echo 1. Visit Frontend: http://localhost:5173
echo 2. Try the Structured Form: /log-interaction
echo 3. Try Chat Interface: /chat
echo 4. View Dashboard: /
echo.
echo API Documentation: http://localhost:8000/docs
echo.

endlocal
