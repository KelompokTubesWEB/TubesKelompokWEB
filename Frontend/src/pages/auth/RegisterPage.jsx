import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register, saveToken } from '../../services/api';
import AuthBrandPanel from '../../components/AuthBrandPanel';
import '../../styles/Pages/auth.css';

function UserIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

function CollectorIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

const ROLES = [
  {
    value: 'member',
    label: 'Pengguna',
    desc: 'Setor sampah & ajukan jemput',
    Icon: UserIcon,
  },
  {
    value: 'pengepul',
    label: 'Pengepul',
    desc: 'Catat setoran, timbangan & laporan',
    Icon: CollectorIcon,
  },
];

export default function RegisterPage() {
  const [role, setRole] = useState('member');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const activeRole = ROLES.find((item) => item.value === role) || ROLES[0];

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Nama lengkap minimal terdiri dari 2 karakter.');
      return;
    }
    if (!form.email.trim()) {
      setError('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password minimal terdiri dari 8 karakter.');
      return;
    }
    if (!acceptTerms) {
      setError('Anda harus menyetujui Syarat & Ketentuan serta Kebijakan Privasi EcoWaste.');
      return;
    }

    setBusy(true);
    try {
      const result = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
      });
      if (result.accessToken) {
        saveToken(result.accessToken, false, result.user);
      }
      navigate(role === 'pengepul' ? '/bank-sampah' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <AuthBrandPanel />

      <section className="auth-form-panel">
        <div className="auth-form-inner">
          <span className="auth-eyebrow">ECOWASTE DIGITAL PLATFORM</span>
          <h1 className="auth-heading">Buat akun baru</h1>
          <p className="auth-subtitle">
            Pilih peran Anda dan mulai setor atau kelola sampah dalam hitungan
            detik.
          </p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <span className="auth-label" id="reg-role-label">
                Daftar sebagai
              </span>
              <div
                className="auth-role-grid"
                role="radiogroup"
                aria-labelledby="reg-role-label"
              >
                {ROLES.map(({ value, label, desc, Icon }) => {
                  const active = role === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`auth-role-card${active ? ' is-active' : ''}`}
                      onClick={() => {
                        setRole(value);
                        setError('');
                      }}
                    >
                      <span className="auth-role-card-top">
                        <span className="auth-role-avatar" aria-hidden="true">
                          <Icon />
                        </span>
                        <span className="auth-role-radio" aria-hidden="true" />
                      </span>
                      <span className="auth-role-card-body">
                        <span className="auth-role-card-title">{label}</span>
                        <span className="auth-role-card-desc">{desc}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="reg-name">
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                className="auth-input"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Contoh: Budi Santoso"
                autoComplete="name"
                minLength={2}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="reg-email">
                Alamat Email
              </label>
              <input
                id="reg-email"
                className="auth-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="reg-password">
                Password
              </label>
              <div className="auth-input-wrap">
                <input
                  id="reg-password"
                  className="auth-input auth-input--password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Masukkan password Anda"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
              <p className="auth-helper">Minimal 8 karakter</p>
            </div>

            <label className="auth-checkbox">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => {
                  setAcceptTerms(e.target.checked);
                  setError('');
                }}
              />
              <span>
                Saya menyetujui{' '}
                <span className="auth-inline-accent">Syarat & Ketentuan</span>{' '}
                serta{' '}
                <span className="auth-inline-accent">Kebijakan Privasi</span>{' '}
                EcoWaste.
              </span>
            </label>

            {error && (
              <p role="alert" className="auth-alert auth-alert--error">
                {error}
              </p>
            )}

            <button className="button auth-submit-btn" type="submit" disabled={busy}>
              {busy ? 'Memproses...' : `Daftar sebagai ${activeRole.label} →`}
            </button>
          </form>

          <p className="auth-switch-footer">
            Sudah punya akun?
            <Link to="/login">Masuk di sini</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
