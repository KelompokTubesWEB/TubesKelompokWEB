import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { AUTH_CHANGE_EVENT, clearToken, getStoredUser, isAuthenticated } from '../services/api';

const USER_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/jenis-sampah', label: 'Jenis Sampah' },
  { to: '/bank-sampah', label: 'Bank Sampah' },
  { to: '/kalkulator-setoran', label: 'Kalkulator Harga' },
  { to: '/riwayat-saya', label: 'Riwayat', authOnly: true },
];

const PENGEPUL_LINKS = [
  { to: '/dashboard-ekonomi', label: 'Dashboard' },
  { to: '/penjemputan', label: 'Penjemputan' },
  { to: '/pencatatan-setoran', label: 'Catat Setoran' },
  { to: '/riwayat-setoran', label: 'Riwayat Setoran' },
  { to: '/bank-sampah', label: 'Bank Sampah' },
];

export default function Navbar() {
  const [loggedIn, setLoggedIn] = useState(() => isAuthenticated());
  const [user, setUser] = useState(() => getStoredUser());
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => {
      setLoggedIn(isAuthenticated());
      setUser(getStoredUser());
    };
    syncAuth();
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, [pathname]);

  const isPengepul = loggedIn && user?.role === 'pengepul';
  const navLinks = isPengepul
    ? PENGEPUL_LINKS
    : USER_LINKS.filter((link) => !link.authOnly || loggedIn);
  const homePath = isPengepul ? '/dashboard-ekonomi' : '/';

  const handleLogout = () => {
    clearToken();
    navigate('/login', { replace: true });
  };

  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link to={homePath} className="brand" aria-label="EcoWaste, kembali ke halaman utama">
          <img src="/ecowaste-mark.png" alt="" className="brand-logo-img" aria-hidden="true" />
          <span>
            Eco<span className="brand-accent">Waste</span>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Navigasi utama">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {link.label}
            </NavLink>
          ))}

          {!isPengepul && (
            <Link className="button button-small" to="/penjemputan">
              Minta Penjemputan
            </Link>
          )}

          {loggedIn && (
            <div className="nav-account-group">
              <span className={`nav-role-badge${isPengepul ? ' is-pengepul' : ''}`}>
                {isPengepul ? 'Pengepul' : 'Pengguna'}
              </span>
              <button
                type="button"
                className="button button-small button-outline nav-logout-btn"
                onClick={handleLogout}
                title={user?.email ? `Masuk sebagai ${user.name || user.email}` : 'Keluar dari akun'}
              >
                Keluar
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
