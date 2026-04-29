import React, { useState, useRef, useEffect } from 'react';
import API from '../../services/api';
import './DoubtSolverChat.css';

const askDoubtSolver = (question) => API.post('/doubt-solver/ask', { question });

function useAutoScroll(dep) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [dep]);
  return ref;
}

function MarkdownLite({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**')
          ? <strong key={i}>{p.slice(2, -2)}</strong>
          : p.split('\n').map((line, j, arr) => (
              <React.Fragment key={`${i}-${j}`}>
                {line}{j < arr.length - 1 && <br />}
              </React.Fragment>
            ))
      )}
    </span>
  );
}

function TypingDots() {
  return (
    <div className="ds-bot-row">
      <div className="ds-bot-avatar">🤖</div>
      <div className="ds-typing-bubble">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="ds-dot"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function DoubtSolverChat() {
  const [open, setOpen]       = useState(false);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'bot',
    text: "Hi! I'm **StudyFlow Bot** 👋\nAsk me anything about your current subjects and I'll help you understand them better!",
  }]);

  const scrollRef = useAutoScroll(messages);
  const inputRef  = useRef(null);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  const send = async () => {
    const question = input.trim();
    if (!question || loading) return;
    setMessages(prev => [...prev, { role: 'user', text: question }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await askDoubtSolver(question);
      setMessages(prev => [...prev, { role: 'bot', text: data.answer }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot',
        text: '⚠️ Could not reach the server. Please check your connection.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clear = () => setMessages([{
    role: 'bot',
    text: "Hi! I'm **StudyFlow Bot** 👋\nAsk me anything about your subjects!",
  }]);

  return (
    <>
      <button className="ds-fab" onClick={() => setOpen(o => !o)}>
        {open ? '✕' : '🤖'}
        {!open && <span className="ds-fab-label">Ask a doubt</span>}
      </button>

      {open && (
        <div className="ds-panel">
          <div className="ds-header">
            <div className="ds-header-left">
              <div className="ds-header-avatar">🤖</div>
              <div>
                <div className="ds-header-title">StudyFlow Bot</div>
                <div className="ds-header-sub">Answers based on your subjects only</div>
              </div>
            </div>
            <div className="ds-header-actions">
              <button className="ds-icon-btn" onClick={clear} title="Clear chat">🗑</button>
              <button className="ds-icon-btn" onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          <div className="ds-messages" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'ds-user-row' : 'ds-bot-row'}>
                {m.role === 'bot' && <div className="ds-bot-avatar">🤖</div>}
                <div className={m.role === 'user' ? 'ds-user-bubble' : 'ds-bot-bubble'}>
                  <MarkdownLite text={m.text} />
                </div>
              </div>
            ))}
            {loading && <TypingDots />}
          </div>

          <div className="ds-input-row">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Ask about your subjects… (Enter to send)"
              rows={1}
              className="ds-textarea"
              disabled={loading}
            />
            <button
              className="ds-send-btn"
              onClick={send}
              disabled={!input.trim() || loading}
            >➤</button>
          </div>
        </div>
      )}
    </>
  );
}