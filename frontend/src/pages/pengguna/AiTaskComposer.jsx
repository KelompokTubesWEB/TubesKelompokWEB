import { useState } from 'react';
import { Link } from 'react-router-dom';
import { parseAiTask } from '../../services/api';

export default function AiTaskComposer() {
  const [text, setText] = useState('Besok saya ingin memilah sampah plastik dan menyetorkannya ke bank sampah. Prioritas tinggi.');
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { setDraft(await parseAiTask(text)); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="container page-main"><div className="page-heading"><div><span className="eyebrow">FITUR BERBASIS AI</span><h1>AI Task Composer</h1><p>Ubah instruksi singkat menjadi draf aktivitas pengelolaan sampah.</p></div></div>
    <section className="card form-card"><form onSubmit={submit} className="form-grid"><label className="form-field">Ceritakan aktivitas yang ingin dilakukan<textarea value={text} onChange={e => setText(e.target.value)} rows="5" maxLength="500" minLength="3" required /><small>{text.length}/500 karakter</small></label><button className="button" disabled={busy}>{busy ? 'AI sedang memproses...' : 'Buat draf dengan AI'}</button></form>
    {error && <div className="status-box error-box" role="alert"><p>{error}</p>{error.includes('401') && <Link to="/login">Login terlebih dahulu</Link>}</div>}
    {draft && <div className="ai-draft" aria-live="polite"><span className="eyebrow">DRAF HASIL AI — PERIKSA SEBELUM DIGUNAKAN</span><h2>{draft.title}</h2><p>{draft.description}</p><p><strong>Prioritas:</strong> {draft.priority}</p><p><strong>Tenggat:</strong> {draft.dueDate || 'Belum ditentukan'}</p><p className="muted">Hasil AI hanya saran. Periksa dan edit secara manual sebelum mengambil tindakan.</p></div>}</section>
  </main>;
}
