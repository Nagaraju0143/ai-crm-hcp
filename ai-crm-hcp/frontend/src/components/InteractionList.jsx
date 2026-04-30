import React from 'react'

export function InteractionList({ interactions, onSelect }) {
  if (!interactions || interactions.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <p style={{ color: 'var(--color-neutral-500)' }}>No interactions found</p>
      </div>
    )
  }

  return (
    <div className="card">
      <table className="table">
        <thead>
          <tr>
            <th>HCP Name</th>
            <th>Type</th>
            <th>Date</th>
            <th>Sentiment</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {interactions.map((interaction) => (
            <tr key={interaction.id}>
              <td style={{ fontWeight: '500' }}>Unknown</td>
              <td>{interaction.interaction_type}</td>
              <td>{new Date(interaction.interaction_date).toLocaleDateString()}</td>
              <td>
                <span
                  className={`badge badge-${
                    interaction.hcp_sentiment === 'Positive'
                      ? 'success'
                      : interaction.hcp_sentiment === 'Negative'
                        ? 'danger'
                        : 'primary'
                  }`}
                >
                  {interaction.hcp_sentiment}
                </span>
              </td>
              <td>
                <span className="badge badge-primary">Logged</span>
              </td>
              <td>
                <button
                  onClick={() => onSelect(interaction)}
                  className="button button-secondary"
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default InteractionList
