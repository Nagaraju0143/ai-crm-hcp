# 🚀 Quick Start Guide – AI-First CRM HCP Module

Get up and running in 5 minutes!

## Option 1: Docker (Fastest - 2 minutes)

```bash
# 1. Navigate to project
cd ai-crm-hcp

# 2. Setup environment
cp backend/.env.example backend/.env
# Edit backend/.env and add your GROQ_API_KEY

# 3. Start all services
docker-compose up --build

# Wait for services to start (1-2 minutes)
```

**Services Ready:**
- ✅ Frontend: http://localhost:5173
- ✅ Backend API: http://localhost:8000
- ✅ API Docs: http://localhost:8000/docs
- ✅ PostgreSQL: localhost:5432

---

## Option 2: Local Development (5 minutes)

### Step 1: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp .env.example .env

# Edit .env and add:
# GROQ_API_KEY=your_groq_api_key_here
# DATABASE_URL=postgresql://ai_user:ai_password_123@localhost/ai_crm_hcp

# Create database (ensure PostgreSQL is running)
python seed_data.py

# Start backend
uvicorn main:app --reload
# Backend running at: http://localhost:8000
```

### Step 2: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create environment
cp .env.example .env.local

# Start development server
npm run dev
# Frontend running at: http://localhost:5173
```

---

## ✅ Verify Everything Works

### Test 1: Health Check
```bash
curl http://localhost:8000/health
# Expected: {"status": "healthy", "service": "ai-crm-hcp-backend"}
```

### Test 2: Run Demo Script
```bash
# On macOS/Linux:
bash demo.sh

# On Windows:
demo.bat
```

### Test 3: Visit Applications

**Frontend Dashboard**
- Visit: http://localhost:5173
- You should see: Dashboard with interaction stats

**Backend API Documentation**
- Visit: http://localhost:8000/docs
- You should see: Swagger UI with all API endpoints

---

## 🎯 First Steps

### 1. Log Your First Interaction (Structured Form)
- Go to: http://localhost:5173/log-interaction
- Fill out the form with HCP details
- Click "Log Interaction"
- See success message

### 2. Try Chat Interface
- Go to: http://localhost:5173/chat
- Type: "Log interaction with Dr Sarah Johnson about CardioFlow product. She was very positive."
- Watch LangGraph agent process it
- See interaction logged automatically

### 3. View Dashboard
- Go to: http://localhost:5173
- See dashboard statistics
- Browse recent interactions
- View interaction details

---

## 🔑 Key Credentials

**PostgreSQL (if using local DB):**
- Host: localhost
- Port: 5432
- User: ai_user
- Password: ai_password_123
- Database: ai_crm_hcp

**Groq API:**
- Get key from: https://console.groq.com
- Model: gemma2-9b-it

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| README.md | Full project overview |
| API_TESTING.md | Complete API documentation with examples |
| SUBMISSION_CHECKLIST.md | Project completion status |
| demo.sh / demo.bat | Automated testing scripts |

---

## 🐛 Common Issues

### Issue: "Connection Refused" at localhost:8000
```bash
# Check if backend is running
curl http://localhost:8000/health

# If not, restart:
cd backend && uvicorn main:app --reload
```

### Issue: "Database Connection Error"
```bash
# Check PostgreSQL is running
psql -U ai_user -h localhost

# If error, recreate database:
python backend/seed_data.py
```

### Issue: "Module not found" in Python
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

### Issue: "npm ERR!" when installing frontend
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: "CORS Error" in browser console
```bash
# Check FRONTEND_URL in backend/.env
# Should match your frontend URL (http://localhost:5173)
```

---

## 🚀 Production Build

### Build Frontend
```bash
cd frontend
npm run build
# Creates: frontend/dist/
```

### Build Backend Docker Image
```bash
docker build -t ai-crm-backend:latest backend/
docker run -p 8000:8000 ai-crm-backend:latest
```

---

## 📞 Need Help?

1. **Check API Documentation**
   - Visit: http://localhost:8000/docs
   - Try endpoints interactively

2. **Review Test Examples**
   - See: API_TESTING.md
   - Copy curl examples and modify

3. **Check Demo Script**
   - See: demo.sh or demo.bat
   - Shows all major workflows

4. **Review Code Comments**
   - Backend: app/agent/langgraph_agent.py
   - Frontend: src/components/ChatInterface.jsx

---

## 🎓 Learning Path

1. ✅ **Day 1:** Setup and run locally
2. ✅ **Day 2:** Test all API endpoints (use API_TESTING.md)
3. ✅ **Day 3:** Understand LangGraph agent workflow
4. ✅ **Day 4:** Explore Redux state management
5. ✅ **Day 5:** Customize for your use case

---

## 📊 Project Structure at a Glance

```
ai-crm-hcp/
├── backend/              # Python FastAPI + LangGraph
│   ├── app/
│   │   ├── agent/        # LangGraph agent logic
│   │   ├── tools/        # 5 LangGraph tools
│   │   ├── routes/       # API endpoints
│   │   ├── models/       # Database models
│   │   └── schemas/      # Pydantic validation
│   └── main.py           # FastAPI app
│
├── frontend/             # React + Vite + Redux
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── store/        # Redux slices
│   │   └── services/     # API calls
│   └── index.html
│
├── docker-compose.yml    # Container orchestration
└── README.md            # Full documentation
```

---

## 🚦 Ready to Go?

✅ **Environment:** .env files created  
✅ **Database:** Schema ready  
✅ **Backend:** FastAPI + LangGraph ready  
✅ **Frontend:** React + Redux ready  
✅ **AI Agent:** 5 tools configured  
✅ **Tests:** Demo scripts ready  

**You're all set! Start with:**

```bash
docker-compose up --build
```

**Then open:** http://localhost:5173

---

**Happy coding! 🎉**
