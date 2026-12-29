import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { chatWithAi, isAuthenticated } from '../services/api';

const QUICK_PROMPTS = [
  'Sampah apa yang harganya paling mahal?',
  'Bank sampah mana saja yang tersedia saat ini?',
  'Bagaimana cara memilah sampah plastik yang benar?',
];

function SparkleIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M5 3v4" />
      <path d="M3 5h4" />
      <path d="M19 17v4" />
      <path d="M17 19h4" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Halo! Saya EcoWaste AI. Tanyakan apa saja tentang harga sampah, bank sampah terdekat, cara memilah sampah, atau rencana setoran Anda.',
    },
  ]);
  const listRef = useRef(null);
  const loggedIn = isAuthenticated();

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open, busy]);

  async function sendPrompt(promptText) {
    const cleaned = promptText.trim();
    if (cleaned.length < 3 || busy) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: cleaned };
    setMessages((prev) => [...prev, userMsg]);
    setText('');
    setBusy(true);

    try {
      const result = await chatWithAi(cleaned);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, sender: 'ai', text: result.reply },
      ]);
    } catch (err) {
      const needAuth =
        err.message.toLowerCase().includes('unauthorized') ||
        err.message.includes('401');
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'ai',
          error: needAuth
            ? 'Silakan login terlebih dahulu untuk menggunakan EcoWaste AI.'
            : err.message,
          needAuth,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendPrompt(text);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt(text);
    }
  }

  return (
    <div className="ai-widget">
      {open && (
        <section
          className="ai-chat-panel"
          role="dialog"
          aria-label="EcoWaste AI Assistant"
        >
          <header className="ai-chat-header">
            <div className="ai-chat-header-info">
              <span className="ai-chat-avatar" aria-hidden="true">
                <SparkleIcon />
              </span>
              <div>
                <strong>EcoWaste AI</strong>
                <span>Asisten pintar pengelolaan sampah</span>
              </div>
            </div>
            <button
              type="button"
              className="ai-chat-close"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat AI"
            >
              ×
            </button>
          </header>

          <div className="ai-chat-messages" ref={listRef} aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-msg ai-msg--${msg.sender}`}
              >
                {msg.text && <p className="ai-msg-text">{msg.text}</p>}

                {msg.error && (
                  <div className="ai-msg-error">
                    <p>{msg.error}</p>
                    {msg.needAuth && (
                      <Link
                        to="/login"
                        className="button button-small"
                        onClick={() => setOpen(false)}
                      >
                        Login sekarang →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ))}

            {busy && (
              <div className="ai-msg ai-msg--ai">
                <p className="ai-msg-text ai-typing">EcoWaste AI sedang mengetik...</p>
              </div>
            )}

            {messages.length === 1 && !busy && (
              <div className="ai-quick-prompts">
                {QUICK_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    className="ai-quick-chip"
                    onClick={() => sendPrompt(sample)}
                  >
                    {sample}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form className="ai-chat-form" onSubmit={handleSubmit}>
            {!loggedIn ? (
              <div className="ai-chat-login-bar">
                <span>Masuk untuk mulai chat dengan AI</span>
                <Link
                  to="/login"
                  className="button button-small"
                  onClick={() => setOpen(false)}
                >
                  Login
                </Link>
              </div>
            ) : (
              <>
                <div className="ai-chat-input-row">
                  <textarea
                    className="ai-chat-input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Tanya harga, bank sampah, atau cara pilah..."
                    rows="1"
                    maxLength={500}
                    disabled={busy}
                  />
                  <button
                    type="submit"
                    className="ai-chat-send"
                    disabled={busy || text.trim().length < 3}
                    aria-label="Kirim pesan ke AI"
                  >
                    <SendIcon />
                  </button>
                </div>
                <small className="ai-chat-counter">{text.length}/500 karakter</small>
              </>
            )}
          </form>
        </section>
      )}

      <button
        type="button"
        className={`ai-fab${open ? ' is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Tutup EcoWaste AI' : 'Buka EcoWaste AI'}
      >
        {open ? (
          <span className="ai-fab-close" aria-hidden="true">×</span>
        ) : (
          <>
            <SparkleIcon />
            <span>AI EcoWaste</span>
          </>
        )}
      </button>
    </div>
  );
}
