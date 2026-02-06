import { useState, useEffect, useRef } from 'react'
import { useProject } from '../App'
import {
  MessageSquare,
  Send,
  Loader,
  User,
  Bot,
  Sparkles
} from 'lucide-react'
import { API_BASE } from '../config/api'

export default function Chat() {
  const { selectedProject } = useProject()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (selectedProject) {
      startNewSession()
    }
  }, [selectedProject])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const startNewSession = async () => {
    try {
      const res = await fetch(`${API_BASE}/chat/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: selectedProject.id })
      })
      const data = await res.json()
      setSessionId(data.id)
      setMessages([{
        role: 'assistant',
        content: `👋 Hi! I'm your InsureAI development assistant for **${selectedProject.name}**.\n\nI have full context of:\n- InsureAI Bible (master documentation)\n- All project documents\n- n8n workflow patterns\n- Insurance domain knowledge\n\nHow can I help you today?`
      }])
    } catch (error) {
      console.error('Failed to start session:', error)
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          project_id: selectedProject.id,
          message: userMessage,
          history: messages.map(m => ({ role: m.role, content: m.content }))
        })
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }])
    } catch (error) {
      console.error('Failed to send message:', error)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ Sorry, I encountered an error. Please try again.'
      }])
    } finally {
      setLoading(false)
    }
  }

  const suggestedQuestions = [
    "How should I structure the system prompt for this project?",
    "What edge cases should I test for lead qualification?",
    "How do I implement conversation memory in n8n?",
    "What's the best way to handle off-topic questions?"
  ]

  if (!selectedProject) {
    return (
      <div className="empty-state">
        <MessageSquare />
        <h3>No Project Selected</h3>
        <p>Please select a project from the sidebar</p>
      </div>
    )
  }

  return (
    <div className="chat-page">
      <header className="page-header">
        <h1>Developer Chat</h1>
        <p>Ask anything about {selectedProject.name}</p>
      </header>

      <div className="chat-container">
        {/* Messages */}
        <div className="messages-container">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === 'user' ? <User size={18} /> : <Sparkles size={18} />}
              </div>
              <div className="message-content">
                <div className="message-text" dangerouslySetInnerHTML={{
                  __html: formatMessage(msg.content)
                }} />
              </div>
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="message-avatar">
                <Sparkles size={18} />
              </div>
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length <= 1 && (
          <div className="suggestions">
            <p>Try asking:</p>
            <div className="suggestion-chips">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  className="suggestion-chip"
                  onClick={() => setInput(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <form className="chat-input-form" onSubmit={sendMessage}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask about implementation, testing, debugging..."
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
            {loading ? <Loader size={18} className="spin" /> : <Send size={18} />}
          </button>
        </form>
      </div>

      <style>{`
        .chat-page {
          height: calc(100vh - 64px);
          display: flex;
          flex-direction: column;
        }
        .chat-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          overflow: hidden;
        }
        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .message {
          display: flex;
          gap: 12px;
          max-width: 80%;
        }
        .message.user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }
        .message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--bg-tertiary);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .message.user .message-avatar {
          background: var(--accent);
        }
        .message-content {
          background: var(--bg-tertiary);
          padding: 12px 16px;
          border-radius: 16px;
        }
        .message.user .message-content {
          background: var(--accent);
        }
        .message-text {
          font-size: 14px;
          line-height: 1.6;
        }
        .message-text p {
          margin-bottom: 8px;
        }
        .message-text p:last-child {
          margin-bottom: 0;
        }
        .message-text code {
          background: var(--bg-primary);
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 13px;
        }
        .message-text pre {
          background: var(--bg-primary);
          padding: 12px;
          border-radius: 8px;
          overflow-x: auto;
          margin: 8px 0;
        }
        .typing-indicator {
          display: flex;
          gap: 4px;
        }
        .typing-indicator span {
          width: 8px;
          height: 8px;
          background: var(--text-muted);
          border-radius: 50%;
          animation: bounce 1.4s infinite ease-in-out;
        }
        .typing-indicator span:nth-child(1) { animation-delay: 0s; }
        .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
        .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
        .suggestions {
          padding: 16px 24px;
          border-top: 1px solid var(--border);
        }
        .suggestions p {
          font-size: 12px;
          color: var(--text-muted);
          margin-bottom: 12px;
        }
        .suggestion-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .suggestion-chip {
          padding: 8px 14px;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: 20px;
          font-size: 13px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s;
        }
        .suggestion-chip:hover {
          background: var(--bg-hover);
          border-color: var(--accent);
          color: var(--text-primary);
        }
        .chat-input-form {
          display: flex;
          gap: 12px;
          padding: 16px 24px;
          border-top: 1px solid var(--border);
        }
        .chat-input-form input {
          flex: 1;
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

function formatMessage(content) {
  // Simple markdown formatting
  return content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/```([\s\S]*?)```/g, '<pre>$1</pre>')
    .replace(/\n/g, '<br>')
}
