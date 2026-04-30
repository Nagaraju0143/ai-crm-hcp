import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  updateFormField,
  resetForm,
  setIsSubmitting,
  setFormErrors,
} from '../store/formSlice'
import { addInteraction } from '../store/interactionSlice'
import { interactionAPI } from '../services/api'
import '../styles/layout.css'

export function LogInteractionForm() {
  const dispatch = useDispatch()
  const { formData, isSubmitting, formErrors } = useSelector((state) => state.form)
  const [submitStatus, setSubmitStatus] = React.useState(null)

  const handleFieldChange = (e) => {
    const { name, value } = e.target
    dispatch(updateFormField({ field: name, value }))
  }

  const handleArrayFieldChange = (field, index, value) => {
    const updatedArray = [...(formData[field] || [])]
    updatedArray[index] = value
    dispatch(updateFormField({ field, value: updatedArray }))
  }

  const addArrayItem = (field) => {
    const updatedArray = [...(formData[field] || []), '']
    dispatch(updateFormField({ field, value: updatedArray }))
  }

  const removeArrayItem = (field, index) => {
    const updatedArray = formData[field].filter((_, i) => i !== index)
    dispatch(updateFormField({ field, value: updatedArray }))
  }

  const validateForm = () => {
    const errors = {}
    if (!formData.hcp_name) errors.hcp_name = 'HCP Name is required'
    if (!formData.topics_discussed) errors.topics_discussed = 'Topics Discussed is required'
    if (!formData.interaction_date) errors.interaction_date = 'Date/Time is required'
    if (formData.attendees.length === 0) errors.attendees = 'At least one attendee is required'
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      dispatch(setFormErrors(errors))
      return
    }

    dispatch(setIsSubmitting(true))
    setSubmitStatus(null)

    try {
      const userId = localStorage.getItem('userId') || 'demo_user'
      const payload = {
        ...formData,
        created_by: userId,
      }

      const response = await interactionAPI.logInteraction(payload)
      dispatch(addInteraction(response.data))
      setSubmitStatus({
        type: 'success',
        message: 'Interaction logged successfully!',
      })
      dispatch(resetForm())
    } catch (error) {
      setSubmitStatus({
        type: 'error',
        message: error.response?.data?.detail || 'Failed to log interaction',
      })
    } finally {
      dispatch(setIsSubmitting(false))
    }
  }

  const handleReset = () => {
    dispatch(resetForm())
    setSubmitStatus(null)
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      {submitStatus && (
        <div className={`alert alert-${submitStatus.type}`}>
          {submitStatus.message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div className="form-group">
          <label>HCP Name *</label>
          <input
            type="text"
            name="hcp_name"
            value={formData.hcp_name}
            onChange={handleFieldChange}
            placeholder="e.g., Dr. John Smith"
          />
          {formErrors.hcp_name && <span style={{ color: 'var(--color-danger)', fontSize: '12px' }}>{formErrors.hcp_name}</span>}
        </div>

        <div className="form-group">
          <label>Interaction Type</label>
          <select name="interaction_type" value={formData.interaction_type} onChange={handleFieldChange}>
            <option>General Meeting</option>
            <option>Virtual Meeting</option>
            <option>In-Person Meeting</option>
            <option>Conference</option>
            <option>Email</option>
            <option>Phone Call</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div className="form-group">
          <label>Date/Time *</label>
          <input
            type="datetime-local"
            name="interaction_date"
            value={formData.interaction_date}
            onChange={handleFieldChange}
          />
          {formErrors.interaction_date && <span style={{ color: 'var(--color-danger)', fontSize: '12px' }}>{formErrors.interaction_date}</span>}
        </div>

        <div className="form-group">
          <label>HCP Sentiment</label>
          <select name="hcp_sentiment" value={formData.hcp_sentiment} onChange={handleFieldChange}>
            <option>Positive</option>
            <option>Neutral</option>
            <option>Negative</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Attendees *</label>
        {formData.attendees.map((attendee, index) => (
          <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              type="text"
              value={attendee}
              onChange={(e) => handleArrayFieldChange('attendees', index, e.target.value)}
              placeholder="Attendee name"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              onClick={() => removeArrayItem('attendees', index)}
              className="button button-danger"
              style={{ padding: '10px' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('attendees')}
          className="button button-secondary"
          style={{ marginTop: '8px' }}
        >
          Add Attendee
        </button>
        {formErrors.attendees && <span style={{ color: 'var(--color-danger)', fontSize: '12px', display: 'block', marginTop: '8px' }}>{formErrors.attendees}</span>}
      </div>

      <div className="form-group">
        <label>Topics Discussed *</label>
        <textarea
          name="topics_discussed"
          value={formData.topics_discussed}
          onChange={handleFieldChange}
          placeholder="Describe the main topics discussed..."
        />
        {formErrors.topics_discussed && <span style={{ color: 'var(--color-danger)', fontSize: '12px' }}>{formErrors.topics_discussed}</span>}
      </div>

      <div className="form-group">
        <label>Materials Shared</label>
        {formData.materials_shared.map((material, index) => (
          <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              type="text"
              value={material}
              onChange={(e) => handleArrayFieldChange('materials_shared', index, e.target.value)}
              placeholder="e.g., Brochure, White paper"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              onClick={() => removeArrayItem('materials_shared', index)}
              className="button button-danger"
              style={{ padding: '10px' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('materials_shared')}
          className="button button-secondary"
          style={{ marginTop: '8px' }}
        >
          Add Material
        </button>
      </div>

      <div className="form-group">
        <label>Samples Distributed</label>
        {formData.samples_distributed.map((sample, index) => (
          <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              type="text"
              value={sample}
              onChange={(e) => handleArrayFieldChange('samples_distributed', index, e.target.value)}
              placeholder="e.g., Product sample"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              onClick={() => removeArrayItem('samples_distributed', index)}
              className="button button-danger"
              style={{ padding: '10px' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('samples_distributed')}
          className="button button-secondary"
          style={{ marginTop: '8px' }}
        >
          Add Sample
        </button>
      </div>

      <div className="form-group">
        <label>Outcomes</label>
        <textarea
          name="outcomes"
          value={formData.outcomes}
          onChange={handleFieldChange}
          placeholder="Describe key outcomes from this interaction..."
          style={{ minHeight: '80px' }}
        />
      </div>

      <div className="form-group">
        <label>Follow-up Actions</label>
        {formData.follow_up_actions.map((action, index) => (
          <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              type="text"
              value={action}
              onChange={(e) => handleArrayFieldChange('follow_up_actions', index, e.target.value)}
              placeholder="e.g., Send additional materials"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              onClick={() => removeArrayItem('follow_up_actions', index)}
              className="button button-danger"
              style={{ padding: '10px' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => addArrayItem('follow_up_actions')}
          className="button button-secondary"
          style={{ marginTop: '8px' }}
        >
          Add Action
        </button>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
        <button
          type="submit"
          disabled={isSubmitting}
          className="button button-primary"
        >
          {isSubmitting ? 'Saving...' : 'Log Interaction'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="button button-secondary"
        >
          Clear Form
        </button>
      </div>
    </form>
  )
}

export default LogInteractionForm
