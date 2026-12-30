import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getStoredUser,
  getUserDeposits,
  getUserPickupRequests,
  isAuthenticated,
} from "../../services/api";
import { LoadingMessage } from "../../components/StatusMessage";

const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n || 0);

function getStatusPillClass(status) {
  if (status === "Selesai" || status === "Selesai Dijemput") {
    return "status-pill status-done";
  }
  if (status === "Dijadwalkan Jemput") {
    return "status-pill status-scheduled";
  }
  if (status === "Ditolak") {
    return "status-pill status-rejected";
  }
  return "status-pill status-pending";
}

export default function UserHistory() {
  const loggedIn = isAuthenticated();
  const user = getStoredUser();
  const [deposits, setDeposits] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(loggedIn);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("semua");
  const [query, setQuery] = useState("");

  const load = () => {
    if (!loggedIn) return;
    setLoading(true);
    setError("");
    Promise.all([getUserDeposits(), getUserPickupRequests()])
      .then(([depositList, pickupList]) => {
        setDeposits(depositList);
        setPickups(pickupList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [loggedIn]);

  const stats = useMemo(() => {
    const totalWeight = deposits.reduce(
      (sum, item) => sum + Number(item.weightKg || 0),
      0,
    );
    const totalValue = deposits.reduce(
      (sum, item) => sum + Number(item.totalValue || 0),
      0,
    );
    const uniqueBanks = new Set([
      ...deposits.map((d) => d.bankName).filter(Boolean),
      ...pickups.map((p) => p.bankName).filter(Boolean),
    ]);
    return {
      depositCount: deposits.length,
      pickupCount: pickups.length,
      totalWeight,
      totalValue,
      bankCount: uniqueBanks.size,
    };
  }, [deposits, pickups]);

  const q = query.trim().toLowerCase();

  const filteredDeposits = useMemo(
    () =>
      deposits.filter((item) =>
        `${item.wasteType} ${item.bankName || ""} ${item.status}`
          .toLowerCase()
          .includes(q),
      ),
    [deposits, q],
  );

  const filteredPickups = useMemo(
    () =>
      pickups.filter((item) =>
        `${item.wasteTypeName || item.wasteType} ${item.bankName || ""} ${item.address} ${item.status}`
          .toLowerCase()
          .includes(q),
      ),
    [pickups, q],
  );

  if (!loggedIn) {
    return (
      <main className="container page-main">
        <div className="empty-state">
          <span>🔒</span>
          <h2>Masuk untuk melihat riwayat Anda</h2>
          <p>
            Login terlebih dahulu untuk melihat daftar sampah yang pernah Anda
            setor beserta bank sampah tujuannya.
          </p>
          <Link className="button" to="/login" style={{ marginTop: 16 }}>
            Masuk sekarang
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container page-main">
      <div className="page-heading">
        <span className="eyebrow">RIWAYAT PENGGUNA</span>
        <h1>
          {user?.name ? `Riwayat aktivitas ${user.name}` : "Riwayat setoran Anda"}
        </h1>
        <p>
          Pantau seluruh sampah yang pernah Anda setor atau ajukan penjemputan
          beserta bank sampah tujuan, berat, nilai ekonomi, dan statusnya.
        </p>
      </div>

      {error && (
        <div className="status-box error-box" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="button button-small button-outline"
            onClick={load}
          >
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <LoadingMessage text="Memuat riwayat setoran dan penjemputan Anda..." />
      ) : (
        <>
          <div className="deposit-kpi-strip" style={{ marginBottom: 22 }}>
            <div>
              <span>Setoran tercatat</span>
              <strong>
                {stats.depositCount} kali ·{" "}
                {stats.totalWeight.toLocaleString("id-ID", {
                  maximumFractionDigits: 2,
                })}{" "}
                kg
              </strong>
            </div>
            <div>
              <span>Total nilai diperoleh</span>
              <strong className="money-cell">{rupiah(stats.totalValue)}</strong>
            </div>
            <div>
              <span>Bank sampah dikunjungi</span>
              <strong>
                {stats.bankCount} bank · {stats.pickupCount} jemput
              </strong>
            </div>
          </div>

          <div className="history-toolbar">
            <label className="search-field">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Cari riwayat</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari jenis sampah, bank sampah, atau status..."
              />
            </label>
            <label className="filter-select">
              Tampilkan
              <select value={tab} onChange={(e) => setTab(e.target.value)}>
                <option value="semua">Semua aktivitas</option>
                <option value="setoran">Setoran tercatat</option>
                <option value="penjemputan">Permintaan penjemputan</option>
              </select>
            </label>
            <Link className="button" to="/penjemputan">
              + Minta Penjemputan
            </Link>
          </div>

          {(tab === "semua" || tab === "setoran") && (
            <section className="card" style={{ marginBottom: 22 }}>
              <div className="section-heading" style={{ marginBottom: 16 }}>
                <div>
                  <span className="eyebrow">SETORAN TERCATAT PENGEPUL</span>
                  <h2>Riwayat setor sampah ({filteredDeposits.length})</h2>
                </div>
              </div>

              {filteredDeposits.length === 0 ? (
                <div className="empty-state">
                  <span>♻</span>
                  <h2>Belum ada setoran tercatat</h2>
                  <p>
                    Setoran yang telah ditimbang dan dicatat oleh Pengepul atas
                    nama akun Anda akan muncul di sini.
                  </p>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tanggal</th>
                        <th>Bank Sampah</th>
                        <th>Jenis Sampah</th>
                        <th>Berat Aktual</th>
                        <th>Nilai Ekonomi</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDeposits.map((item) => (
                        <tr key={item.id}>
                          <td>
                            {new Date(item.date).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td>
                            <strong>{item.bankName || "Bank Sampah EcoWaste"}</strong>
                          </td>
                          <td>{item.wasteType}</td>
                          <td>
                            {Number(item.weightKg).toLocaleString("id-ID")} kg
                          </td>
                          <td className="money-cell">
                            {rupiah(item.totalValue)}
                          </td>
                          <td>
                            <span className={getStatusPillClass(item.status)}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {(tab === "semua" || tab === "penjemputan") && (
            <section className="card">
              <div className="section-heading" style={{ marginBottom: 16 }}>
                <div>
                  <span className="eyebrow">PENGAJUAN PENJEMPUTAN</span>
                  <h2>Riwayat penjemputan ({filteredPickups.length})</h2>
                </div>
              </div>

              {filteredPickups.length === 0 ? (
                <div className="empty-state">
                  <span>🚚</span>
                  <h2>Belum ada permintaan penjemputan</h2>
                  <p>
                    Ajukan penjemputan ke bank sampah pilihan Anda untuk mulai
                    memantau jadwal dan status konfirmasinya.
                  </p>
                  <Link
                    className="button"
                    to="/penjemputan"
                    style={{ marginTop: 12 }}
                  >
                    Minta Penjemputan
                  </Link>
                </div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tanggal Jemput</th>
                        <th>Bank Sampah Tujuan</th>
                        <th>Jenis Sampah</th>
                        <th>Perkiraan Berat</th>
                        <th>Alamat</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPickups.map((item) => (
                        <tr key={item.id}>
                          <td>
                            {new Date(item.pickupDate).toLocaleDateString(
                              "id-ID",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </td>
                          <td>
                            <strong>{item.bankName || "-"}</strong>
                          </td>
                          <td>{item.wasteTypeName || item.wasteType}</td>
                          <td>
                            ±{Number(item.estimatedWeight).toLocaleString("id-ID")}{" "}
                            kg
                          </td>
                          <td>{item.address}</td>
                          <td>
                            <span className={getStatusPillClass(item.status)}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}

      <p className="data-disclaimer">
        Riwayat menampilkan transaksi setoran yang tercatat atas nama akun Anda
        serta pengajuan penjemputan yang Anda kirim.
      </p>
    </main>
  );
}
