#!/bin/bash

BASE_URL="http://localhost:8000"
API_URL="$BASE_URL/api"

echo "================================================"
echo "AI-First CRM HCP Module - Interactive Demo"
echo "================================================"
echo ""

check_service() {
    if ! curl -s $BASE_URL/health > /dev/null 2>&1; then
        echo "❌ Backend not running at $BASE_URL"
        echo "Start backend with: cd backend && uvicorn main:app --reload"
        exit 1
    fi
    echo "✅ Backend is running"
}

echo "1. Checking services..."
check_service
echo ""

echo "2. Testing Health Check..."
curl -s "$BASE_URL/health" | jq .
echo ""

echo "3. Listing Recent Interactions..."
curl -s "$API_URL/interactions?limit=3" | jq '.[] | {id, interaction_type, hcp_sentiment, created_at}'
echo ""

echo "4. Testing Chat Interface..."
echo "Message: 'Log interaction with Dr Patricia Williams about NeuroSync product. She was positive.'"
echo ""
curl -s -X POST "$API_URL/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Log interaction with Dr Patricia Williams about NeuroSync product. She was positive.",
    "user_id": "demo_user",
    "session_id": "demo_session_001"
  }' | jq '{intent, tool_used, extracted_entities}'
echo ""

echo "5. Getting HCP Profile History..."
echo "Fetching: Dr. Sarah Johnson"
curl -s "$API_URL/hcp-history/Dr.%20Sarah%20Johnson" | jq '{hcp: .hcp.name, sentiment: .hcp.overall_sentiment, interaction_count: .hcp.interaction_history_count}'
echo ""

echo "6. Searching Interactions by Product..."
echo "Product: CardioFlow"
curl -s "$API_URL/search?q=CardioFlow&search_type=product" | jq '{results_count, results: .results[0:2]}'
echo ""

echo "7. Getting AI Follow-up Recommendations..."
curl -s -X POST "$API_URL/followup-recommendation" \
  -H "Content-Type: application/json" \
  -d '{
    "hcp_id": 1,
    "recent_sentiment": "Positive",
    "topics": ["CardioFlow", "Clinical Trial"]
  }' | jq '{hcp_name, priority, recommendations: .recommendations[0:3]}'
echo ""

echo "8. Creating Sample HCP Profile..."
curl -s -X POST "$API_URL/hcp-profiles" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Advanced Smith",
    "specialization": "Internal Medicine",
    "institution": "Advanced Medical Center",
    "email": "dr.asmith@medical.com",
    "phone": "+1-555-9999",
    "region": "Central",
    "product_interest": ["MediTech Pro", "HealthTrack"],
    "profile_notes": "Test profile created during demo"
  }' | jq '{id, name, specialization, institution}'
echo ""

echo "================================================"
echo "✅ Demo Complete!"
echo "================================================"
echo ""
echo "Next steps:"
echo "1. Visit Frontend: http://localhost:5173"
echo "2. Try the Structured Form: /log-interaction"
echo "3. Try Chat Interface: /chat"
echo "4. View Dashboard: /"
echo ""
echo "API Documentation: http://localhost:8000/docs"
echo ""
