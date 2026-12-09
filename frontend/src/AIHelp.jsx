import { useState } from 'react'
import { supabase } from './supabaseClient'

function AIHelp({ onBack }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hi! What homework subject are we working on today?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSend(e) {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = input
    setMessages((prev) => [...prev, { role: 'user', text: userMessage }])
    setInput('')
    setLoading(true)

    // Calls a Supabase Edge Function named 'homework-ai'
    const { data, error } = await supabase.functions.invoke('homework-ai', {
      body: { prompt: userMessage }
    })

    if (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Sorry, something went wrong. Try again!' }
      ])
    } else {
      setMessages((prev) => [...prev, { role: 'ai', text: data.reply }])
    }

    setLoading(false)
  }

  return (
    <div className="page">
      <button onClick={onBack}>← Back to Find a Tutor</button>
      <h2>AI Help</h2>
      <p>Ask any question about your homework below!</p>

      <div
        style={{
          border: '1px solid #ccc',
          borderRadius: '8px',
          padding: '15px',
          height: '350px',
          overflowY: 'auto',
          marginBottom: '10px'
        }}
      >
        {messages.map((msg, index) => (
          <p key={index}>
            <strong>{msg.role === 'ai' ? 'AI Tutor:' : 'You:'}</strong> {msg.text}
          </p>
        ))}
        {loading && <p><em>AI Tutor is thinking...</em></p>}
      </div>

      <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          placeholder="Type your homework question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={{ flex: 1 }}
        />
        <button type="submit" disabled={loading}>Ask</button>
      </form>
    </div>
  )
}

export default AIHelp
