import { createSlice } from '@reduxjs/toolkit'

const formSlice = createSlice({
  name: 'form',
  initialState: {
    formData: {
      hcp_name: '',
      interaction_type: 'General Meeting',
      interaction_date: new Date().toISOString().split('T')[0],
      attendees: [],
      topics_discussed: '',
      materials_shared: [],
      samples_distributed: [],
      hcp_sentiment: 'Neutral',
      outcomes: '',
      follow_up_actions: [],
    },
    formErrors: {},
    isSubmitting: false,
  },
  reducers: {
    updateFormField: (state, action) => {
      const { field, value } = action.payload
      state.formData[field] = value
      if (state.formErrors[field]) {
        delete state.formErrors[field]
      }
    },
    updateFormData: (state, action) => {
      state.formData = { ...state.formData, ...action.payload }
    },
    setFormErrors: (state, action) => {
      state.formErrors = action.payload
    },
    clearFormErrors: (state) => {
      state.formErrors = {}
    },
    setIsSubmitting: (state, action) => {
      state.isSubmitting = action.payload
    },
    resetForm: (state) => {
      state.formData = {
        hcp_name: '',
        interaction_type: 'General Meeting',
        interaction_date: new Date().toISOString().split('T')[0],
        attendees: [],
        topics_discussed: '',
        materials_shared: [],
        samples_distributed: [],
        hcp_sentiment: 'Neutral',
        outcomes: '',
        follow_up_actions: [],
      }
      state.formErrors = {}
      state.isSubmitting = false
    },
  },
})

export const {
  updateFormField,
  updateFormData,
  setFormErrors,
  clearFormErrors,
  setIsSubmitting,
  resetForm,
} = formSlice.actions

export default formSlice.reducer
