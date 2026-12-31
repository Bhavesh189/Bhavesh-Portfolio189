import { useEffect, useRef, useState } from 'react'
import Navbar from './Navbar'
import Background from './Background'
import './PortfolioAI.css'

const suggestions = [
  'Give me a quick introduction to Bhavesh.',
  'Which projects showcase his backend skills?',
  'Tell me about his internship experience.',
  'How can I contact him for an interview?'
]

export default function PortfolioAI() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const inFlight = useRef(false)
  const controller = useRef(null)
  useEffect(() => { endRef.current?.scrollIntoView({block:'nearest', behavior:'smooth'}) }, [messages,pending])
  useEffect(() => () => controller.current?.abort(), [])
  async function send(value) {
    const content = value.trim().slice(0,1600)
    if (!content || inFlight.current) return
    inFlight.current = true
    const next = [...messages,{role:'user',content}]
    setMessages(next); setInput(''); setError(''); setPending(true)
    const aborter = new AbortController()
    controller.current = aborter
    try {
      // Only a bounded recent context is sent. Earlier turns stay visible in this tab.
      const history = []
      let length = 0
      for (const item of next.slice(-9).reverse()) {
        const clipped = {...item,content:item.content.slice(0,1600)}
        if (length + clipped.content.length > 6000) break
        history.unshift(clipped); length += clipped.content.length
      }
      const response = await fetch('/api/portfolio-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history}),signal:aborter.signal})
      const data = await response.json()
      if (!response.ok || typeof data.answer !== 'string') throw new Error(data.error || 'Unable to answer right now.')
      setMessages([...next,{role:'assistant',content:data.answer}])
    } catch (err) {
      if (!aborter.signal.aborted) setError(err.message || 'Unable to connect. Please try again.')
    } finally {
      inFlight.current = false; setPending(false)
    }
  }

  function reset() {
    if (inFlight.current) return
    setMessages([]); setInput(''); setError('')
  }

  return <Background><Navbar/><main className="pai-page">
    <section className="pai-shell" aria-label="Portfolio AI assistant">
      <aside className="pai-aside">
        <div className="pai-brand"><span className="pai-mark" aria-hidden="true">∞</span><span>INFINITY / AI</span></div>
        <p className="pai-kicker">MEET BHAVESH</p>
        <h1>Ask the portfolio.</h1>
        <p>Get to know my experience, projects, technical skills and open-source journey before we connect.</p>
        <div className="pai-links">
          <a href="/projects">Projects <span>›</span></a>
          <a href="/exp">Experience <span>›</span></a>
          <a href="/opensource">Open source <span>›</span></a>
          <a href="/contact">Contact <span>›</span></a>
        </div>
        <small>Answers are generated from published portfolio information. Please verify important details with Bhavesh.</small>
      </aside>
      <div className="pai-chat">
        <header className="pai-header"><div><span className="pai-dot" aria-hidden="true"/> Portfolio assistant <small>AI · About Bhavesh Sharma</small></div><button type="button" onClick={reset} disabled={pending}>New chat</button></header>
        <div className="pai-messages" role="log" aria-live="polite">
          {messages.length === 0 && <div className="pai-welcome"><div className="pai-orb" aria-hidden="true">∞</div><h2>Hi, I’m Infinity.</h2><p>Ask me about Bhavesh’s work, skills and experience.</p><div className="pai-suggestions">{suggestions.map(s=><button key={s} onClick={()=>send(s)} disabled={pending}>{s}<span aria-hidden="true">›</span></button>)}</div></div>}
          {messages.map((m,i)=><div key={i} className={'pai-message pai-'+m.role}><span>{m.role==='user'?'You':'Infinity'}</span><p>{m.content}</p></div>)}
          {pending && <p className="pai-loading" role="status">Thinking…</p>}
          {error && <div className="pai-error" role="alert">{error} <a href="/contact">Contact Bhavesh</a></div>}
          <div ref={endRef}/>
        </div>
        <form className="pai-composer" onSubmit={e=>{e.preventDefault();send(input)}}>
          <label className="pai-sr" htmlFor="pai-question">Ask about Bhavesh</label>
          <textarea id="pai-question" value={input} onChange={e=>setInput(e.target.value)} maxLength={1600} rows={2} placeholder="Ask about Bhavesh…" onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send(input)}}}/>
          <button type="submit" disabled={pending||!input.trim()} aria-label="Send question">Send</button>
        </form>
        <p className="pai-disclaimer">AI-generated answers may be inaccurate. Questions are sent to the AI provider; do not enter private information.</p>
      </div>
    </section>
  </main></Background>
}
