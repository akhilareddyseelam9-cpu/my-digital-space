import { useState } from 'react'
import './Welcome.css'

const quotes = [
  'Every great system starts with one small step.',
  'Debug today. Deploy tomorrow.',
  'Learn it, build it, then improve it.',
  'Small progress every day builds strong engineers.'
]

function Welcome({ onExplore }) {
  const [quote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)])

  return (
    <div className="welcome">
      <div className="welcome-card">
        <img src="/card-folder.png" alt="" />
        <p className="welcome-tag">BUILD • LEARN • INNOVATE</p>
        <h1>Welcome, Builder!</h1>
        <p className="welcome-quote">"{quote}"</p>
        <p>Your knowledge is organized. What will you build today?</p>
        <button onClick={onExplore}>Start Building →</button>
      </div>
    </div>
  )
}

export default Welcome