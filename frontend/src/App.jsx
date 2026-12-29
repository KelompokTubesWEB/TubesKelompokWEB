import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/pengguna/Home';
import WasteTypes from './pages/pengguna/WasteTypes';
import BankList from './pages/pengguna/BankList';
import BankDetail from './pages/pengguna/BankDetail';
import PickupRequest from './pages/pengguna/PickupRequest';
import DepositCalculator from './pages/pengguna/DepositCalculator';
import UserHistory from './pages/pengguna/UserHistory';
import EconomicDashboard from './pages/pengepul/EconomicDashboard';
import ManageBanks from './pages/pengepul/ManageBanks';
import PengepulPickups from './pages/pengepul/PengepulPickups';
import DepositForm from './pages/pengepul/DepositForm';
import DepositHistory from './pages/pengepul/DepositHistory';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import { AUTH_CHANGE_EVENT, getStoredUser, isAuthenticated } from './services/api';

const AiTaskComposer = lazy(() => import('./pages/pengguna/AiTaskComposer'));
const AiChatWidget = lazy(() => import('./components/AiChatWidget'));

function PengepulOnlyNotice() {
  return (
    <main className="container page-main">
      <div className="empty-state">
        <span>🔒</span>
        <h2>Halaman khusus Pengepul</h2>
        <p>
          Dashboard operasional dan pencatatan/riwayat setoran hanya dapat
          diakses menggunakan akun Pengepul. Untuk melihat estimasi harga
          sampah, silakan gunakan Kalkulator Harga.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 18 }}>
          <Link className="button" to="/kalkulator-setoran">
            Buka Kalkulator Harga
          </Link>
          <Link className="button button-outline" to="/login">
            Masuk sebagai Pengepul
          </Link>
        </div>
      </div>
    </main>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const isAuthRoute = pathname === '/login' || pathname === '/register';
  const [auth, setAuth] = useState(() => ({
    loggedIn: isAuthenticated(),
    user: getStoredUser(),
  }));

  useEffect(() => {
    const sync = () =>
      setAuth({
        loggedIn: isAuthenticated(),
        user: getStoredUser(),
      });
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [pathname]);

  const isPengepul = auth.loggedIn && auth.user?.role === 'pengepul';

  if (!auth.loggedIn && !isAuthRoute) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-shell">
      {!isAuthRoute && <Navbar />}
      <Routes>
        <Route path="/" element={isPengepul ? <Navigate to="/dashboard-ekonomi" replace /> : <Home />} />
        <Route path="/jenis-sampah" element={isPengepul ? <Navigate to="/dashboard-ekonomi" replace /> : <WasteTypes />} />
        <Route path="/bank-sampah" element={isPengepul ? <ManageBanks /> : <BankList />} />
        <Route path="/bank-sampah/:id" element={<BankDetail />} />
        <Route
          path="/penjemputan"
          element={isPengepul ? <PengepulPickups /> : <PickupRequest />}
        />
        <Route path="/kalkulator-setoran" element={<DepositCalculator />} />
        <Route
          path="/riwayat-saya"
          element={isPengepul ? <Navigate to="/riwayat-setoran" replace /> : <UserHistory />}
        />
        <Route
          path="/pencatatan-setoran"
          element={isPengepul ? <DepositForm /> : <DepositCalculator />}
        />
        <Route
          path="/riwayat-setoran"
          element={isPengepul ? <DepositHistory /> : <PengepulOnlyNotice />}
        />
        <Route
          path="/dashboard-ekonomi"
          element={isPengepul ? <EconomicDashboard /> : <PengepulOnlyNotice />}
        />
        <Route
          path="/login"
          element={auth.loggedIn ? <Navigate to={isPengepul ? '/dashboard-ekonomi' : '/'} replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={auth.loggedIn ? <Navigate to={isPengepul ? '/dashboard-ekonomi' : '/'} replace /> : <RegisterPage />}
        />
        <Route
          path="/ai-composer"
          element={
            isPengepul ? (
              <Navigate to="/dashboard-ekonomi" replace />
            ) : (
              <Suspense fallback={<main className="container page-main">Memuat AI Task Composer...</main>}>
                <AiTaskComposer />
              </Suspense>
            )
          }
        />
        <Route path="*" element={<Navigate to={isPengepul ? '/dashboard-ekonomi' : '/'} replace />} />
      </Routes>
      {!isAuthRoute && <Footer />}
      {!isAuthRoute && !isPengepul && (
        <Suspense fallback={null}>
          <AiChatWidget />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
