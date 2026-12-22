import { Link } from 'react-router-dom';

function SparklineChart() {
  return (
    <svg
      width="58"
      height="26"
      viewBox="0 0 58 26"
      fill="none"
      aria-hidden="true"
      className="auth-sparkline"
    >
      <defs>
        <linearGradient id="ecoSparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M2 22L14 16L24 19L37 9L46 12L56 3V25H2V22Z"
        fill="url(#ecoSparkFill)"
      />
      <path
        d="M2 22L14 16L24 19L37 9L46 12L56 3"
        stroke="#4ade80"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MiniTruckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
      <path d="M15 18H9" />
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
      <circle cx="17" cy="18" r="2" />
      <circle cx="7" cy="18" r="2" />
    </svg>
  );
}

export default function AuthBrandPanel() {
  return (
    <section className="auth-showcase" aria-label="Ringkasan platform EcoWaste">
      {/* Aksen garis organik daun di latar belakang */}
      <svg
        className="auth-showcase-art"
        viewBox="0 0 560 720"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M410 110C250 110 155 215 155 375C155 470 205 555 295 595C370 545 415 445 415 310C415 230 412 160 410 110Z"
          fill="url(#leafFill)"
          stroke="rgba(126, 226, 176, 0.22)"
          strokeWidth="1.5"
        />
        <path
          d="M60 470C155 430 270 345 410 115"
          stroke="rgba(126, 226, 176, 0.16)"
          strokeWidth="1.2"
        />
        <path
          d="M170 280C220 315 268 320 335 288"
          stroke="rgba(126, 226, 176, 0.12)"
          strokeWidth="1.2"
        />
        <path
          d="M-30 340C105 270 215 160 270 -20"
          stroke="rgba(126, 226, 176, 0.12)"
          strokeWidth="1.2"
        />
        <defs>
          <linearGradient id="leafFill" x1="155" y1="110" x2="415" y2="595" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1fa36b" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0a3b2a" stopOpacity="0.03" />
          </linearGradient>
        </defs>
      </svg>

      <header className="auth-showcase-top">
        <Link to="/" className="auth-brand-link" aria-label="EcoWaste, kembali ke beranda">
          <span className="auth-brand-badge" aria-hidden="true">
            <img src="/ecowaste-mark.png" alt="" className="auth-brand-logo-img" />
          </span>
          <span className="auth-brand-name">
            Eco<span>Waste</span>
          </span>
        </Link>
      </header>

      <div className="auth-glass-stage" aria-hidden="true">
        <div className="auth-glass-card auth-glass-card--price">
          <span className="auth-glass-label">Harga Plastik PET</span>
          <div className="auth-glass-price-row">
            <div>
              <strong className="auth-glass-value">
                Rp 2.500 <span>/ kg</span>
              </strong>
              <span className="auth-glass-delta">+12% minggu ini</span>
            </div>
            <SparklineChart />
          </div>
        </div>

        <div className="auth-glass-card auth-glass-card--total">
          <div className="auth-glass-head">
            <span className="auth-glass-label">Total Daur Ulang</span>
            <span className="auth-live-pill">• Live</span>
          </div>
          <strong className="auth-glass-value">12,4 Ton</strong>
        </div>

        <div className="auth-glass-card auth-glass-card--pickup">
          <div className="auth-glass-head">
            <span className="auth-glass-label">Jadwal Jemput Aktif</span>
            <span className="auth-glass-mini-icon">
              <MiniTruckIcon />
            </span>
          </div>
          <strong className="auth-glass-value auth-glass-value--sm">
            Hari ini • 14:00 WIB
          </strong>
        </div>

        <div className="auth-glass-card auth-glass-card--reward">
          <span className="auth-glass-label">Nilai Ekonomi Setoran</span>
          <strong className="auth-glass-value auth-glass-value--sm">
            + Rp 450.000
          </strong>
        </div>
      </div>

      <footer className="auth-showcase-bottom">
        <h2 className="auth-showcase-title">
          Setor sampah,
          <br />
          pantau nilai daur ulang.
        </h2>
        <p className="auth-showcase-desc">
          Menghubungkan pengguna, pengepul, dan bank sampah dalam satu ekosistem
          digital yang transparan dan terpercaya.
        </p>
        <p className="auth-showcase-copy">
          © 2026 EcoWaste • Sistem Pengelolaan Sampah Terintegrasi
        </p>
      </footer>
    </section>
  );
}
