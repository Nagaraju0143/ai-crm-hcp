import { createSlice } from '@reduxjs/toolkit'

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [],
    isLoading: false,
    error: null,
    sessionId: null,
    extractedEntities: {},
    currentIntent: null,
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload)
    },
    setMessages: (state, action) => {
      state.messages = action.payload
    },
    setIsLoading: (state, action) => {
      state.isLoading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
    setSessionId: (state, action) => {
      state.sessionId = action.payload
    },
    setExtractedEntities: (state, action) => {
      state.extractedEntities = action.payload
    },
    setCurrentIntent: (state, action) => {
      state.currentIntent = action.payload
    },
    clearChat: (state) => {
      state.messages = []
      state.error = null
      state.extractedEntities = {}
      state.currentIntent = null
    },
  },
})

export const {
  addMessage,
  setMessages,
  setIsLoading,
  setError,
  setSessionId,
  setExtractedEntities,
  setCurrentIntent,
  clearChat,
} = chatSlice.actions

export default chatSlice.reducer
