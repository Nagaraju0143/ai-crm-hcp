# API Testing Guide – AI-First CRM HCP Module

Complete API testing documentation with curl examples and Postman collection.

## 🏥 Test Scenarios

### 1. Health Check
```bash
curl -X GET http://localhost:8000/health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "ai-crm-hcp-backend"
}
```

---

## 📝 Scenario 1: Log New Interaction (Structured Form)

### Request
```bash
curl -X POST http://localhost:8000/api/log-interaction \
  -H "Content-Type: application/json" \
  -d '{
    "hcp_name": "Dr. Sarah Johnson",
    "hcp_id": null,
    "interaction_type": "In-Person Meeting",
    "interaction_date": "2024-04-29T14:30:00",
    "attendees": ["Dr. Sarah Johnson", "John Doe - Sales Rep"],
    "topics_discussed": "Discussed clinical efficacy of CardioFlow product and potential trial participation",
    "materials_shared": ["ProductBrochure_v2.pdf", "ClinicalStudy_Summary.pdf"],
    "samples_distributed": ["CardioFlow_Sample_Kit"],
    "hcp_sentiment": "Positive",
    "outcomes": "Dr. Johnson expressed strong interest in pilot program. Agreed to review materials.",
    "follow_up_actions": ["Send formal proposal", "Schedule follow-up call in 2 weeks", "Send case studies"],
    "created_by": "user123"
  }'
```

### Response
```json
{
  "status": "success",
  "interaction_id": 1,
  "hcp_id": 1,
  "hcp_name": "Dr. Sarah Johnson",
  "message": "Interaction logged successfully with Dr. Sarah Johnson",
  "summary": "Interaction with Dr. Sarah Johnson on 2024-04-29 14:30 regarding Discussed clinical efficacy of CardioFlow product and potential trial participation. Topics: Discussed clinical efficacy of CardioFlow product and potential trial participation"
}
```

---

## 🤖 Scenario 2: Conversational Chat Interface

### Request
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Log interaction with Dr Michael Chen about OrthoRepair product. He was positive about it.",
    "user_id": "user123",
    "session_id": "session_001"
  }'
```

### Response
```json
{
  "response": "{\n  \"status\": \"success\",\n  \"interaction_id\": 2,\n  \"hcp_id\": 2,\n  \"hcp_name\": \"Dr Michael Chen\",\n  \"message\": \"Interaction logged successfully with Dr Michael Chen\",\n  \"summary\": \"Interaction with Dr Michael Chen...\"\n}",
  "intent": "log_interaction",
  "extracted_entities": {
    "hcp_name": "Dr Michael Chen",
    "doctor_name": null,
    "interaction_type": null,
    "product_mentioned": "OrthoRepair product",
    "search_query": null,
    "interaction_id": null,
    "sentiment": "Positive",
    "date_mentioned": null
  },
  "tool_used": "log_interaction",
  "session_id": "session_001"
}
```

---

## 🔍 Scenario 3: Search for HCP History

### Request
```bash
curl -X GET "http://localhost:8000/api/hcp-history/Dr.%20Sarah%20Johnson"
```

### Response
```json
{
  "status": "success",
  "hcp": {
    "id": 1,
    "name": "Dr. Sarah Johnson",
    "specialization": "Cardiology",
    "institution": "Johns Hopkins Hospital",
    "email": "dr.johnson@hospital.com",
    "phone": "+1-555-0123",
    "region": "East",
    "product_interest": ["CardioFlow", "MediTech Pro"],
    "interaction_history_count": 3,
    "last_interaction_date": "2024-04-29T14:30:00",
    "overall_sentiment": "Positive",
    "profile_notes": "Key opinion leader in Cardiology"
  },
  "recent_interactions": [
    {
      "id": 1,
      "date": "2024-04-29T14:30:00",
      "type": "In-Person Meeting",
      "sentiment": "Positive",
      "summary": "Interaction with Dr. Sarah Johnson on 2024-04-29 14:30..."
    }
  ]
}
```

---

## 📋 Scenario 4: Search Interactions by Product

### Request
```bash
curl -X GET "http://localhost:8000/api/search?q=CardioFlow&search_type=product"
```

### Response
```json
{
  "status": "success",
  "search_query": "cardioflow",
  "search_type": "product",
  "results_count": 2,
  "results": [
    {
      "id": 1,
      "hcp_name": "Dr. Sarah Johnson",
      "interaction_type": "In-Person Meeting",
      "date": "2024-04-29T14:30:00",
      "sentiment": "Positive",
      "summary": "Interaction with Dr. Sarah Johnson on 2024-04-29 14:30..."
    }
  ]
}
```

---

## 🎯 Scenario 5: Get Follow-up Recommendations

### Request
```bash
curl -X POST http://localhost:8000/api/followup-recommendation \
  -H "Content-Type: application/json" \
  -d '{
    "hcp_id": 1,
    "recent_sentiment": "Positive",
    "topics": ["Product Trial", "Clinical Data"]
  }'
```

### Response
```json
{
  "status": "success",
  "hcp_name": "Dr. Sarah Johnson",
  "hcp_id": 1,
  "recommendations": [
    "Schedule follow-up meeting within 2 weeks to maintain momentum",
    "Send case study or white paper related to discussed topics",
    "Consider product trial or demonstration",
    "Ensure samples are delivered as promised",
    "Schedule follow-up to discuss sample results"
  ],
  "interaction_patterns": {
    "total_interactions": 3,
    "average_sentiment": "Positive",
    "interaction_frequency": "Regular"
  },
  "suggested_timeline": "7-14 days",
  "priority": "High"
}
```

---

## ✏️ Scenario 6: Edit Existing Interaction

### Request
```bash
curl -X PUT http://localhost:8000/api/edit-interaction/1 \
  -H "Content-Type: application/json" \
  -d '{
    "hcp_sentiment": "Very Positive",
    "outcomes": "Dr. Johnson confirmed participation in pilot program. Next step: contract review."
  }' \
  --header "user_id: user123"
```

### Response
```json
{
  "status": "success",
  "interaction_id": 1,
  "message": "Interaction 1 updated successfully",
  "changed_fields": ["hcp_sentiment", "outcomes"]
}
```

---

## 📊 Scenario 7: List All Interactions

### Request
```bash
curl -X GET "http://localhost:8000/api/interactions?skip=0&limit=20"
```

### Response
```json
[
  {
    "id": 1,
    "hcp_id": 1,
    "interaction_type": "In-Person Meeting",
    "interaction_date": "2024-04-29T14:30:00",
    "attendees": ["Dr. Sarah Johnson", "John Doe - Sales Rep"],
    "topics_discussed": "Discussed clinical efficacy...",
    "materials_shared": ["ProductBrochure_v2.pdf"],
    "samples_distributed": ["CardioFlow_Sample_Kit"],
    "hcp_sentiment": "Very Positive",
    "outcomes": "Dr. Johnson confirmed participation...",
    "follow_up_actions": ["Send formal proposal", "Schedule follow-up call"],
    "created_by": "user123",
    "created_at": "2024-04-29T14:30:00",
    "updated_at": "2024-04-29T15:00:00"
  }
]
```

---

## 📤 Scenario 8: Create HCP Profile

### Request
```bash
curl -X POST http://localhost:8000/api/hcp-profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Emily Martinez",
    "specialization": "Gastroenterology",
    "institution": "Stanford Medical Center",
    "email": "dr.martinez@stanford.edu",
    "phone": "+1-555-0456",
    "region": "West",
    "product_interest": ["DigestCare", "MediTech Pro"],
    "profile_notes": "Rising star in GI field"
  }'
```

### Response
```json
{
  "id": 5,
  "name": "Dr. Emily Martinez",
  "specialization": "Gastroenterology",
  "institution": "Stanford Medical Center",
  "email": "dr.martinez@stanford.edu",
  "phone": "+1-555-0456",
  "region": "West",
  "product_interest": ["DigestCare", "MediTech Pro"],
  "interaction_history_count": 0,
  "last_interaction_date": null,
  "overall_sentiment": "Neutral",
  "profile_notes": "Rising star in GI field",
  "created_at": "2024-04-29T15:30:00",
  "updated_at": "2024-04-29T15:30:00"
}
```

---

## 🔗 Postman Collection

Import this collection into Postman for easy testing:

### Collection JSON

```json
{
  "info": {
    "name": "AI-CRM HCP Module API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/health"
      }
    },
    {
      "name": "Log Interaction",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/log-interaction",
        "body": {
          "mode": "raw",
          "raw": "{\"hcp_name\": \"Dr. Sarah Johnson\", \"interaction_type\": \"In-Person Meeting\", \"interaction_date\": \"2024-04-29T14:30:00\", \"attendees\": [\"Dr. Sarah Johnson\", \"Sales Rep\"], \"topics_discussed\": \"Clinical efficacy discussion\", \"materials_shared\": [\"Brochure\"], \"samples_distributed\": [\"Sample Kit\"], \"hcp_sentiment\": \"Positive\", \"outcomes\": \"Interested\", \"follow_up_actions\": [\"Send proposal\"], \"created_by\": \"user123\"}"
        }
      }
    },
    {
      "name": "Chat - Log Interaction",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/chat",
        "body": {
          "mode": "raw",
          "raw": "{\"message\": \"Log interaction with Dr Michael Chen about OrthoRepair product. He was positive about it.\", \"user_id\": \"user123\", \"session_id\": \"session_001\"}"
        }
      }
    },
    {
      "name": "Get HCP History",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/hcp-history/Dr.%20Sarah%20Johnson"
      }
    },
    {
      "name": "Search by Product",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/search?q=CardioFlow&search_type=product"
      }
    },
    {
      "name": "Search by Doctor",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/search?q=Sarah%20Johnson&search_type=doctor"
      }
    },
    {
      "name": "Get Followup Recommendations",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/followup-recommendation",
        "body": {
          "mode": "raw",
          "raw": "{\"hcp_id\": 1, \"recent_sentiment\": \"Positive\", \"topics\": [\"Product Trial\"]}"
        }
      }
    },
    {
      "name": "Edit Interaction",
      "request": {
        "method": "PUT",
        "url": "{{base_url}}/api/edit-interaction/1",
        "body": {
          "mode": "raw",
          "raw": "{\"hcp_sentiment\": \"Very Positive\", \"outcomes\": \"Updated outcomes\"}"
        }
      }
    },
    {
      "name": "List Interactions",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/interactions?skip=0&limit=20"
      }
    },
    {
      "name": "Get Single Interaction",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/interactions/1"
      }
    },
    {
      "name": "Create HCP Profile",
      "request": {
        "method": "POST",
        "url": "{{base_url}}/api/hcp-profiles",
        "body": {
          "mode": "raw",
          "raw": "{\"name\": \"Dr. New Provider\", \"specialization\": \"Cardiology\", \"institution\": \"Hospital\", \"email\": \"dr.new@hospital.com\", \"phone\": \"+1-555-1234\", \"region\": \"North\", \"product_interest\": [\"Product1\"], \"profile_notes\": \"Notes\"}"
        }
      }
    },
    {
      "name": "Get HCP Profile",
      "request": {
        "method": "GET",
        "url": "{{base_url}}/api/hcp-profiles/1"
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:8000"
    }
  ]
}
```

### Import Steps:
1. Copy the collection JSON above
2. In Postman: Click "Import" → "Paste Raw Text"
3. Paste the JSON
4. Click "Import"
5. Set `base_url` variable to `http://localhost:8000`

---

## 🧪 Sample Data

Sample data is automatically created when running `python backend/seed_data.py`:

**HCP Profiles Created:**
- Dr. Sarah Johnson (Cardiology)
- Dr. Michael Chen (Oncology)
- Dr. Patricia Williams (Neurology)
- Dr. Robert Davis (Orthopedics)
- Dr. Emily Martinez (Gastroenterology)

**Sample Interactions:**
- 2-5 interactions per HCP
- Various interaction types and sentiments
- Random dates within last 60 days

---

## 🔍 Common Test Cases

### Test 1: Complete Workflow
1. ✅ Health check
2. ✅ Log interaction via form
3. ✅ Verify interaction in list
4. ✅ Search for interaction
5. ✅ Get HCP history
6. ✅ Get follow-up recommendations
7. ✅ Edit interaction
8. ✅ Verify audit log

### Test 2: Chat Agent Workflow
1. ✅ Send chat message
2. ✅ Verify intent classification
3. ✅ Verify entity extraction
4. ✅ Verify tool execution
5. ✅ Check interaction created

### Test 3: Error Handling
1. ✅ Missing required fields
2. ✅ Invalid HCP name
3. ✅ Invalid interaction ID
4. ✅ Database connection error

---

## 📊 API Response Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 404 | Not Found |
| 500 | Server Error |

---

## 🛠️ Troubleshooting

### Issue: Connection Refused
```bash
# Check if backend is running
curl http://localhost:8000/health

# If not, start backend:
cd backend && uvicorn main:app --reload
```

### Issue: Database Error
```bash
# Check PostgreSQL connection
psql -U ai_user -h localhost -d ai_crm_hcp

# If error, initialize database:
python backend/seed_data.py
```

### Issue: CORS Error
- Verify FRONTEND_URL in backend .env
- Check proxy settings in frontend vite.config.js

---

## 📈 Performance Testing

### Load Test Command
```bash
# Using Apache Bench (100 requests, 10 concurrent)
ab -n 100 -c 10 http://localhost:8000/api/interactions
```

### Expected Results
- Response time: < 100ms
- Throughput: > 50 requests/sec

---

## 🚀 Demo Script

Run the complete demonstration:

```bash
#!/bin/bash

BASE_URL="http://localhost:8000"
API_URL="$BASE_URL/api"

echo "=== AI-CRM HCP Module - Demo ==="
echo ""

echo "1. Health Check..."
curl -s $BASE_URL/health | jq .

echo ""
echo "2. Logging Interaction via Chat..."
curl -s -X POST $API_URL/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Log interaction with Dr Sarah Johnson about CardioFlow product. She was very positive.","user_id":"demo_user","session_id":"demo_session"}' | jq .

echo ""
echo "3. Getting HCP History..."
curl -s "$API_URL/hcp-history/Dr.%20Sarah%20Johnson" | jq .

echo ""
echo "4. Getting Recommendations..."
curl -s -X POST $API_URL/followup-recommendation \
  -H "Content-Type: application/json" \
  -d '{"hcp_id":1,"recent_sentiment":"Positive","topics":["CardioFlow"]}' | jq .

echo ""
echo "=== Demo Complete ==="
```

---

**API Testing Guide Complete!** Use these scenarios and examples to validate the full system.
