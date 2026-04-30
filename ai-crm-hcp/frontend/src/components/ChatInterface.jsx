import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Send, Loader } from 'lucide-react'
import {
  addMessage,
  setIsLoading,
  setError,
  setSessionId,
  setExtractedEntities,
  setCurrentIntent,
} from '../store/chatSlice'
import { chatAPI } from '../services/api'
import '../styles/layout.css'

export function ChatInterface() {
  const dispatch = useDispatch()
  const { messages, isLoading, error, sessionId, extractedEntities, currentIntent } = useSelector(
    (state) => state.chat
  )
  const [inputValue, setInputValue] = React.useState('')
  const [userId] = React.useState(() => localStorage.getItem('userId') || 'demo_user')
  const messagesEndRef = React.useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  React.useEffect(() => {
    scrollToBottom()
  }, [messages])

  React.useEffect(() => {
    if (!sessionId) {
      dispatch(setSessionId(`session_${Date.now()}`))
    }
  }, [dispatch, sessionId])

  const handleSendMessage = async (e) => {
    e.preventDefault()

    if (!inputValue.trim()) return

    const userMessage = {
      id: `${Date.now()}_user`,
      type: 'user',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString(),
    }

    dispatch(addMessage(userMessage))
    setInputValue('')
    dispatch(setIsLoading(true))
    dispatch(setError(null))

    try {
      const response = await chatAPI.sendMessage(inputValue, userId, sessionId)

      const assistantMessage = {
        id: `${Date.now()}_assistant`,
        type: 'assistant',
        content: response.data.response,
        intent: response.data.intent,
        entities: response.data.extracted_entities,
        tool: response.data.tool_used,
        timestamp: new Date().toLocaleTimeString(),
      }

      dispatch(addMessage(assistantMessage))
      dispatch(setExtractedEntities(response.data.extracted_entities))
      dispatch(setCurrentIntent(response.data.intent))
    } catch (err) {
      const errorMessage = {
        id: `${Date.now()}_error`,
        type: 'error',
        content: err.response?.data?.detail || 'Failed to process message',
        timestamp: new Date().toLocaleTimeString(),
      }
      dispatch(addMessage(errorMessage))
      dispatch(setError(errorMessage.content))
    } finally {
      dispatch(setIsLoading(false))
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div style={{ padding: '20px', borderBottom: '1px solid var(--color-neutral-200)', background: 'white' }}>
        <h2>Chat Assistant</h2>
        <p style={{ fontSize: '14px', color: 'var(--color-neutral-500)', margin: '8px 0 0 0' }}>
          Ask me to log interactions, search HCP profiles, or get recommendations
        </p>
        {currentIntent && (
          <div style={{ marginTop: '8px' }}>
            <span className="badge badge-primary">Intent: {currentIntent}</span>
          </div>
        )}
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          background: 'var(--color-neutral-50)',
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: '40px', color: 'var(--color-neutral-500)' }}>
            <p style={{ fontSize: '16px', fontWeight: '500' }}>Start a conversation</p>
            <p style={{ fontSize: '14px', marginTop: '8px' }}>
              Try: "Log interaction with Dr. Smith about Product X"
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              display: 'flex',
              justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
              marginBottom: '8px',
            }}
          >
            <div
              style={{
                maxWidth: '70%',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                background:
                  message.type === 'user'
                    ? 'var(--color-primary)'
                    : message.type === 'error'
                      ? '#fee2e2'
                      : 'white',
                color:
                  message.type === 'user'
                    ? 'white'
                    : message.type === 'error'
                      ? '#7f1d1d'
                      : 'var(--color-neutral-800)',
                boxShadow: message.type === 'user' ? 'none' : 'var(--shadow-sm)',
                border: message.type === 'error' ? '1px solid #fca5a5' : 'none',
              }}
            >
              <p style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {message.content}
              </p>
              <p
                style={{
                  fontSize: '12px',
                  margin: '8px 0 0 0',
                  opacity: 0.7,
                }}
              >
                {message.timestamp}
              </p>
              {message.intent && (
                <div style={{ marginTop: '8px' }}>
                  <span className="badge" style={{ fontSize: '11px', background: 'rgba(0,0,0,0.1)', color: 'inherit' }}>
                    {message.intent}
                  </span>
                  {message.tool && (
                    <span className="badge" style={{ fontSize: '11px', marginLeft: '4px', background: 'rgba(0,0,0,0.1)', color: 'inherit' }}>
                      Tool: {message.tool}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-neutral-500)' }}>
            <Loader size={16} className="spinner" />
            Processing...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={handleSendMessage}
        style={{
          padding: '20px',
          borderTop: '1px solid var(--color-neutral-200)',
          background: 'white',
          display: 'flex',
          gap: '12px',
        }}
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
          style={{
            flex: 1,
            padding: '12px 16px',
            border: '1px solid var(--color-neutral-300)',
            borderRadius: 'var(--radius-md)',
            fontSize: '14px',
          }}
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="button button-primary"
          style={{ padding: '12px 16px' }}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}

export default ChatInterface
