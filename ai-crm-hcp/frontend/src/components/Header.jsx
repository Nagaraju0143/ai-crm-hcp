import React from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, LogOut } from 'lucide-react'
import '../styles/layout.css'

export function Header() {
  const [menuOpen, setMenuOpen] = React.useState(false)

  const toggleMenu = () => {
    setMenuOpen(!menuOpen)
  }

  const handleLogout = () => {
    localStorage.removeItem('userId')
    window.location.href = '/'
  }

  return (
    <header className="header">
      <div className="container flex-between">
        <div className="flex" style={{ alignItems: 'center', gap: '24px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <h1 style={{ fontSize: '24px', margin: 0 }}>
              <span style={{ color: 'var(--color-primary)' }}>AI-CRM</span> HCP
            </h1>
          </Link>
        </div>

        <nav style={{ display: 'none' }} className="nav-desktop">
          <Link to="/" style={{ textDecoration: 'none', color: 'var(--color-neutral-700)', marginRight: '24px' }}>
            Dashboard
          </Link>
          <Link to="/log-interaction" style={{ textDecoration: 'none', color: 'var(--color-neutral-700)', marginRight: '24px' }}>
            Log Interaction
          </Link>
          <Link to="/chat" style={{ textDecoration: 'none', color: 'var(--color-neutral-700)' }}>
            Chat
          </Link>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-neutral-600)',
              fontSize: '14px',
              fontWeight: '500',
            }}
          >
            <LogOut size={18} />
            Logout
          </button>

          <button onClick={toggleMenu} className="menu-toggle">
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav style={{ padding: '16px', borderTop: '1px solid var(--color-neutral-200)' }}>
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            style={{
              display: 'block',
              padding: '12px 0',
              textDecoration: 'none',
              color: 'var(--color-neutral-700)',
            }}
          >
            Dashboard
          </Link>
          <Link
            to="/log-interaction"
            onClick={() => setMenuOpen(false)}
            style={{
              display: 'block',
              padding: '12px 0',
              textDecoration: 'none',
              color: 'var(--color-neutral-700)',
            }}
          >
            Log Interaction
          </Link>
          <Link
            to="/chat"
            onClick={() => setMenuOpen(false)}
            style={{
              display: 'block',
              padding: '12px 0',
              textDecoration: 'none',
              color: 'var(--color-neutral-700)',
            }}
          >
            Chat
          </Link>
        </nav>
      )}
    </header>
  )
}

export default Header
