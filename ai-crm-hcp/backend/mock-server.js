// Mock Backend API Server - Node.js Express
// This provides mock data while Python backend setup is resolved

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock Database
const mockData = {
  hcps: [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      specialization: 'Cardiology',
      institution: 'Heart Hospital',
      email: 'sarah.johnson@hospital.org',
      phone: '+1-555-0101',
      region: 'Northeast',
      product_interest: ['CardioFlow', 'VascularShield'],
      interaction_history_count: 5,
      last_interaction_date: '2024-04-25',
      overall_sentiment: 'Positive',
      profile_notes: 'Key opinion leader in cardiology',
    },
    {
      id: 2,
      name: 'Dr. Patricia Williams',
      specialization: 'Neurology',
      institution: 'Brain Research Center',
      email: 'patricia.williams@research.org',
      phone: '+1-555-0102',
      region: 'Southwest',
      product_interest: ['NeuroSync', 'BrainShield'],
      interaction_history_count: 3,
      last_interaction_date: '2024-04-20',
      overall_sentiment: 'Neutral',
      profile_notes: 'Interested in clinical trials',
    },
  ],
  interactions: [
    {
      id: 1,
      hcp_id: 1,
      interaction_type: 'Product Demo',
      interaction_date: '2024-04-25T10:30:00',
      attendees: ['Dr. Sarah Johnson', 'Sales Rep Mike'],
      topics_discussed: 'CardioFlow clinical outcomes',
      materials_shared: ['CardioFlow_Clinical_Data.pdf'],
      samples_distributed: ['CardioFlow Sample Kit'],
      hcp_sentiment: 'Positive',
      outcomes: 'Interested in trial',
      follow_up_actions: ['Send additional data', 'Schedule follow-up'],
      ai_generated_summary: 'Dr. Johnson showed strong interest in CardioFlow. Positive reception to clinical data.',
      interaction_notes: 'Very engaged discussion about cardiac outcomes',
      created_at: '2024-04-25T10:30:00',
      updated_at: '2024-04-25T10:30:00',
      created_by: 'demo_user',
    },
    {
      id: 2,
      hcp_id: 2,
      interaction_type: 'General Meeting',
      interaction_date: '2024-04-20T14:15:00',
      attendees: ['Dr. Patricia Williams', 'Sales Rep Jane'],
      topics_discussed: 'NeuroSync capabilities and applications',
      materials_shared: [],
      samples_distributed: [],
      hcp_sentiment: 'Neutral',
      outcomes: 'Requested more information',
      follow_up_actions: ['Send white paper', 'Schedule webinar'],
      ai_generated_summary: 'Initial meeting with Dr. Williams about NeuroSync. Neutral response, needs more info.',
      interaction_notes: 'Good discussion about neurology market',
      created_at: '2024-04-20T14:15:00',
      updated_at: '2024-04-20T14:15:00',
      created_by: 'demo_user',
    },
  ],
};

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'ai-crm-hcp-backend-mock' });
});

// Root
app.get('/', (req, res) => {
  res.json({
    message: 'AI-First CRM HCP Module API (Mock Server)',
    version: '1.0.0',
    docs: '/docs',
    health: '/health',
    note: 'This is a mock server. Python backend not yet configured.',
  });
});

// API Routes

// List Interactions
app.get('/api/interactions', (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const skip = parseInt(req.query.skip) || 0;
  res.json(mockData.interactions.slice(skip, skip + limit));
});

// Get Single Interaction
app.get('/api/interactions/:id', (req, res) => {
  const interaction = mockData.interactions.find(i => i.id === parseInt(req.params.id));
  if (!interaction) return res.status(404).json({ detail: 'Not found' });
  res.json(interaction);
});

// Log Interaction
app.post('/api/log-interaction', (req, res) => {
  const newInteraction = {
    id: mockData.interactions.length + 1,
    hcp_id: 1,
    ...req.body,
    interaction_date: req.body.interaction_date || new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  mockData.interactions.push(newInteraction);
  res.json({
    status: 'success',
    interaction_id: newInteraction.id,
    hcp_id: 1,
    hcp_name: 'Dr. Example',
    message: 'Interaction logged successfully',
    summary: 'Mock interaction created',
  });
});

// Edit Interaction
app.put('/api/edit-interaction/:id', (req, res) => {
  const interaction = mockData.interactions.find(i => i.id === parseInt(req.params.id));
  if (!interaction) return res.status(404).json({ detail: 'Not found' });
  
  Object.assign(interaction, req.body);
  interaction.updated_at = new Date().toISOString();
  
  res.json({
    status: 'success',
    interaction_id: interaction.id,
    message: 'Interaction updated',
    changed_fields: Object.keys(req.body),
  });
});

// HCP History
app.get('/api/hcp-history/:name', (req, res) => {
  const hcp = mockData.hcps[0]; // Return first HCP for demo
  const interactions = mockData.interactions.filter(i => i.hcp_id === hcp.id);
  
  res.json({
    status: 'success',
    hcp,
    recent_interactions: interactions.map(i => ({
      id: i.id,
      date: i.interaction_date,
      type: i.interaction_type,
      sentiment: i.hcp_sentiment,
      summary: i.ai_generated_summary,
    })),
  });
});

// Search
app.get('/api/search', (req, res) => {
  const query = req.query.q?.toLowerCase() || '';
  const searchType = req.query.search_type || 'keyword';
  
  const results = mockData.interactions.filter(i => 
    i.topics_discussed.toLowerCase().includes(query) ||
    i.outcomes?.toLowerCase().includes(query) ||
    i.interaction_notes?.toLowerCase().includes(query)
  );
  
  res.json({
    status: 'success',
    search_query: query,
    search_type: searchType,
    results_count: results.length,
    results: results.map(i => ({
      id: i.id,
      hcp_name: 'Dr. Example',
      interaction_type: i.interaction_type,
      date: i.interaction_date,
      sentiment: i.hcp_sentiment,
      summary: i.ai_generated_summary?.substring(0, 200),
    })),
  });
});

// Follow-up Recommendation
app.post('/api/followup-recommendation', (req, res) => {
  res.json({
    status: 'success',
    hcp_name: 'Dr. Example',
    hcp_id: req.body.hcp_id,
    recommendations: [
      'Schedule follow-up meeting within 2 weeks',
      'Send case study or white paper',
      'Consider product trial or demonstration',
      'Prepare product comparison analysis',
    ],
    interaction_patterns: {
      total_interactions: 2,
      average_sentiment: 'Positive',
      interaction_frequency: 'Regular',
    },
    suggested_timeline: '7-14 days',
    priority: 'High',
  });
});

// Chat - Mock LLM responses
app.post('/api/chat', (req, res) => {
  const message = req.body.message.toLowerCase();
  
  let intent = 'unknown';
  let response = 'I can help you with interactions, HCP profiles, and recommendations.';
  
  if (message.includes('log') || message.includes('record')) {
    intent = 'log_interaction';
    response = 'I found a request to log an interaction. Please provide details like HCP name, interaction type, date, and sentiment.';
  } else if (message.includes('search') || message.includes('find')) {
    intent = 'search_interaction';
    response = 'I can search for interactions. What would you like to search for?';
  } else if (message.includes('profile') || message.includes('doctor')) {
    intent = 'lookup_hcp';
    response = 'I can look up HCP profiles. Which doctor would you like to search for?';
  } else if (message.includes('recommendation') || message.includes('follow')) {
    intent = 'followup_recommendation';
    response = 'I can generate follow-up recommendations. Which HCP would you like recommendations for?';
  }
  
  res.json({
    response,
    intent,
    extracted_entities: {},
    tool_used: null,
    session_id: req.body.session_id || 'mock-session',
  });
});

// HCP Profiles
app.get('/api/hcp-profiles/:id', (req, res) => {
  const hcp = mockData.hcps.find(h => h.id === parseInt(req.params.id));
  if (!hcp) return res.status(404).json({ detail: 'Not found' });
  res.json(hcp);
});

app.post('/api/hcp-profiles', (req, res) => {
  const newHcp = {
    id: mockData.hcps.length + 1,
    ...req.body,
    interaction_history_count: 0,
    overall_sentiment: 'Neutral',
  };
  mockData.hcps.push(newHcp);
  res.json(newHcp);
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ detail: 'Endpoint not found' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ detail: 'Internal server error' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║  🚀 Mock Backend Server Running                       ║
║  📍 Local:   http://localhost:${PORT}/               ║
║  📚 API Docs: http://localhost:${PORT}/               ║
║  ✅ Status:  Ready to accept requests                ║
╚════════════════════════════════════════════════════════╝
  
Note: This is a MOCK server with sample data.
To use the full Python backend with LangGraph AI:
1. Install Python 3.11+ from python.org
2. cd backend
3. pip install -r requirements.txt
4. uvicorn main:app --reload
  `);
});

module.exports = app;
