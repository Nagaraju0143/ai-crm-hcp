import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import store from './store'
import { Header } from './components'
import { HomePage, LogInteractionPage, ChatPage } from './pages'
import './styles/global.css'
import './styles/layout.css'

export function App() {
  React.useEffect(() => {
    const userId = localStorage.getItem('userId')
    if (!userId) {
      localStorage.setItem('userId', `user_${Date.now()}`)
    }
  }, [])

  return (
    <Provider store={store}>
      <BrowserRouter>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/log-interaction" element={<LogInteractionPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </Provider>
  )
}

export default App
