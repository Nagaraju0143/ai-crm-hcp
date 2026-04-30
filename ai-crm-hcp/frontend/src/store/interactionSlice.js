import { createSlice } from '@reduxjs/toolkit'

const interactionSlice = createSlice({
  name: 'interaction',
  initialState: {
    interactions: [],
    currentInteraction: null,
    loading: false,
    error: null,
  },
  reducers: {
    setInteractions: (state, action) => {
      state.interactions = action.payload
    },
    addInteraction: (state, action) => {
      state.interactions.unshift(action.payload)
    },
    updateInteraction: (state, action) => {
      const index = state.interactions.findIndex(i => i.id === action.payload.id)
      if (index !== -1) {
        state.interactions[index] = action.payload
      }
    },
    deleteInteraction: (state, action) => {
      state.interactions = state.interactions.filter(i => i.id !== action.payload)
    },
    setCurrentInteraction: (state, action) => {
      state.currentInteraction = action.payload
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setError: (state, action) => {
      state.error = action.payload
    },
  },
})

export const {
  setInteractions,
  addInteraction,
  updateInteraction,
  deleteInteraction,
  setCurrentInteraction,
  setLoading,
  setError,
} = interactionSlice.actions

export default interactionSlice.reducer
