import React from 'react'
import { useNavigate } from 'react-router-dom'
import { LogInteractionForm, InteractionList } from '../components'
import '../styles/layout.css'

export function LogInteractionPage() {
  const navigate = useNavigate()
  const [showForm, setShowForm] = React.useState(true)

  return (
    <div className="container" style={{ paddingTop: '24px', paddingBottom: '24px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>
          Log Interaction
        </h1>
        <p style={{ color: 'var(--color-neutral-600)', margin: 0 }}>
          Record a new HCP interaction using our structured form
        </p>
      </div>

      <LogInteractionForm />
    </div>
  )
}

export default LogInteractionPage
