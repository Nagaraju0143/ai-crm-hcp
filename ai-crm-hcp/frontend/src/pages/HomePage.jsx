import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setInteractions, setLoading, setError } from '../store/interactionSlice'
import { InteractionList } from '../components'
import { interactionAPI } from '../services/api'
import '../styles/layout.css'

export function HomePage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { interactions, loading } = useSelector((state) => state.interaction)

  React.useEffect(() => {
    const loadInteractions = async () => {
      dispatch(setLoading(true))
      try {
        const response = await interactionAPI.listInteractions({ limit: 20 })
        dispatch(setInteractions(response.data))
      } catch (error) {
        dispatch(setError(error.message))
      } finally {
        dispatch(setLoading(false))
      }
    }

    loadInteractions()
  }, [dispatch])

  const handleSelectInteraction = (interaction) => {
    console.log('Selected interaction:', interaction)
  }

  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--color-neutral-600)', margin: 0 }}>
            Welcome back! Here are your recent interactions
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => navigate('/log-interaction')}
            className="button button-primary"
          >
            Log Interaction
          </button>
          <button
            onClick={() => navigate('/chat')}
            className="button button-secondary"
          >
            Chat
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card">
          <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' }}>
            Total Interactions
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--color-primary)' }}>
            {interactions.length}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' }}>
            This Month
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--color-success)' }}>
            {interactions.filter(i => {
              const date = new Date(i.interaction_date)
              const now = new Date()
              return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
            }).length}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '12px', color: 'var(--color-neutral-500)', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' }}>
            Positive Sentiment
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--color-success)' }}>
            {interactions.filter(i => i.hcp_sentiment === 'Positive').length}
          </div>
        </div>
      </div>

      <div>
        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px' }}>
          Recent Interactions
        </h2>
        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <div className="loading">
              <div className="spinner"></div>
              Loading interactions...
            </div>
          </div>
        ) : (
          <InteractionList interactions={interactions} onSelect={handleSelectInteraction} />
        )}
      </div>
    </div>
  )
}

export default HomePage
