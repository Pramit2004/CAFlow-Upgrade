import React from 'react'
import ReactDOM from 'react-dom/client'

function App() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'system-ui' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>CAFlow Client Portal</h1>
        <p style={{ color: '#888' }}>Coming in Phase 3 — tokenized document upload & download for clients.</p>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
