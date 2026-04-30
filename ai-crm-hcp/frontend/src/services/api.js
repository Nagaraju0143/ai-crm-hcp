import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const interactionAPI = {
  logInteraction: (data) =>
    apiClient.post('/log-interaction', data),

  editInteraction: (id, data) =>
    apiClient.put(`/edit-interaction/${id}`, data),

  getInteraction: (id) =>
    apiClient.get(`/interactions/${id}`),

  listInteractions: (params) =>
    apiClient.get('/interactions', { params }),

  getHCPHistory: (doctorName) =>
    apiClient.get(`/hcp-history/${doctorName}`),

  searchInteractions: (query, searchType = 'keyword') =>
    apiClient.get('/search', { params: { q: query, search_type: searchType } }),

  getFollowupRecommendation: (hcpId, sentiment = 'Neutral', topics = []) =>
    apiClient.post('/followup-recommendation', {
      hcp_id: hcpId,
      recent_sentiment: sentiment,
      topics,
    }),
}

export const chatAPI = {
  sendMessage: (message, userId, sessionId = null) =>
    apiClient.post('/chat', {
      message,
      user_id: userId,
      session_id: sessionId,
    }),
}

export default apiClient
