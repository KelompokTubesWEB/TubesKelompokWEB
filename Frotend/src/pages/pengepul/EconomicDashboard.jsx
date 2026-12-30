import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyBanks,
  getMyDeposits,
  getMyPickupRequests,
  getStoredUser,
  updatePickupStatus,
} from "../../services/api";
import { LoadingMessage } from "../../components/StatusMessage";

const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n || 0);

function getStatusPillClass(status) {
  if (status === "Selesai Dijemput" || status === "Selesai") {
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

export default function EconomicDashboard() {
  const [myBanks, setMyBanks] = useState([]);
  const [items, setItems] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const user = getStoredUser();

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([getMyBanks(), getMyDeposits(), getMyPickupRequests()])
      .then(([bankList, depositList, pickupList]) => {
        setMyBanks(bankList);
        setItems(depositList);
        setPickups(pickupList);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  async function handleStatusChange(pickupId, nextStatus) {
    setUpdatingId(pickupId);
    setError("");
    try {
      const updated = await updatePickupStatus(pickupId, nextStatus);
      setPickups((prev) =>
        prev.map((item) => (item.id === pickupId ? updated : item)),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId("");
    }
  }

  const stats = useMemo(
    () => ({
      weight: items.reduce((s, x) => s + Number(x.weightKg || 0), 0),
      value: items.reduce((s, x) => s + Number(x.totalValue || 0), 0),
      count: items.length,
      pickupCount: pickups.length,
      pendingPickupCount: pickups.filter(
        (p) => p.status === "Menunggu konfirmasi",
      ).length,
    }),
    [items, pickups],
  );

  const byType = useMemo(
    () =>
      Object.values(
        items.reduce((acc, x) => {
          const key = x.wasteType || "Lainnya";
          if (!acc[key])
            acc[key] = { name: key, weight: 0, value: 0, count: 0 };
          acc[key].weight += Number(x.weightKg || 0);
          acc[key].value += Number(x.totalValue || 0);
          acc[key].count += 1;
          return acc;
        }, {}),
      ).sort((a, b) => b.weight - a.weight),
    [items],
  );

  const maxWeight = Math.max(1, ...byType.map((x) => x.weight));

  return (
    <main className="container page-main">
      <div className="page-heading dashboard-heading">
        <div>
          <span className="eyebrow">DASHBOARD PENGEPUL</span>
          <h1>
            {user?.name
              ? `Halo, ${user.name}`
              : "Dashboard operasional & ekonomi"}
          </h1>
          <p>
            Hanya menampilkan transaksi setoran dan permintaan penjemputan yang
            ditujukan ke Bank Sampah milik Anda.
          </p>
        </div>
        <div className="dashboard-heading-actions">
          <Link className="button" to="/pencatatan-setoran">
            + Catat setoran
          </Link>
          <Link className="button button-outline" to="/bank-sampah">
            Kelola Bank Sampah
          </Link>
        </div>
      </div>

      {error && (
        <div className="status-box error-box" role="alert">
          <p>{error}</p>
          <button className="button button-small button-outline" onClick={load}>
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <LoadingMessage text="Menghitung statistik Bank Sampah Anda..." />
      ) : myBanks.length === 0 ? (
        <section className="empty-state dashboard-setup-card">
          <span>⌂</span>
          <h2>Daftarkan Bank Sampah Anda terlebih dahulu</h2>
          <p>
            Agar pengguna dapat memilih lokasi Anda dan transaksi tampil di
            dashboard ini, silakan buat Bank Sampah beserta alamat lokasinya
            terlebih dahulu.
          </p>
          <Link
            className="button"
            to="/bank-sampah"
            style={{ marginTop: 16 }}
          >
            + Buat Bank Sampah Sekarang
          </Link>
        </section>
      ) : (
        <>
          <div className="dashboard-bank-bar">
            <span className="dashboard-bank-bar-label">Bank Sampah Anda:</span>
            <div className="tag-list">
              {myBanks.map((bank) => (
                <span className="tag" key={bank.id}>
                  ⌂ {bank.name} — {bank.address}
                </span>
              ))}
            </div>
          </div>

          <div className="dashboard-stats">
            <article className="metric-card">
              <span className="metric-icon">♻</span>
              <span className="metric-label">Total berat sampah</span>
              <strong>
                {stats.weight.toLocaleString("id-ID", {
                  maximumFractionDigits: 2,
                })}{" "}
                <small>kg</small>
              </strong>
              <p>Total berat setoran di bank sampah Anda</p>
            </article>
            <article className="metric-card">
              <span className="metric-icon">↗</span>
              <span className="metric-label">Nilai ekonomi</span>
              <strong>{rupiah(stats.value)}</strong>
              <p>Akumulasi nilai setoran tercatat</p>
            </article>
            <article className="metric-card">
              <span className="metric-icon">▤</span>
              <span className="metric-label">Jumlah setoran</span>
              <strong>{stats.count}</strong>
              <p>Transaksi pada bank sampah Anda</p>
            </article>
            <article className="metric-card">
              <span className="metric-icon">🚚</span>
              <span className="metric-label">Permintaan jemput</span>
              <strong>{stats.pickupCount}</strong>
              <p>
                {stats.pendingPickupCount > 0
                  ? `${stats.pendingPickupCount} menunggu konfirmasi Anda`
                  : "Semua permintaan sudah ditangani"}
              </p>
            </article>
          </div>

          <section className="card analytics-card">
            <div className="section-heading">
              <div>
                <span className="eyebrow">ANALISIS KATEGORI</span>
                <h2>Berat sampah berdasarkan jenis</h2>
                <p>
                  Perbandingan berat tiap kategori khusus dari setoran di Bank
                  Sampah Anda.
                </p>
              </div>
            </div>
            {byType.length === 0 ? (
              <div className="empty-state">
                <h2>Belum ada setoran di Bank Sampah Anda</h2>
                <p>
                  Catat setoran melalui menu Catat Setoran untuk melihat grafik
                  kategori.
                </p>
              </div>
            ) : (
              <div
                className="bar-chart"
                role="img"
                aria-label="Grafik batang berat sampah berdasarkan jenis"
              >
                {byType.map((row) => (
                  <div className="bar-row" key={row.name}>
                    <div className="bar-label">
                      <strong>{row.name}</strong>
                      <span>
                        {row.weight.toLocaleString("id-ID", {
                          maximumFractionDigits: 2,
                        })}{" "}
                        kg · {rupiah(row.value)}
                      </span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.max(4, (row.weight / maxWeight) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="dashboard-lower-grid">
            <section className="card analytics-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">HASIL SETORAN TERBARU</span>
                  <h2>Setoran di Bank Sampah Anda</h2>
                </div>
                <Link className="text-link" to="/riwayat-setoran">
                  Lihat semua →
                </Link>
              </div>
              {items.length === 0 ? (
                <div className="empty-state">
                  <h2>Belum ada setoran masuk</h2>
                  <p>
                    Setoran yang Anda catat untuk Bank Sampah Anda akan tampil
                    di sini.
                  </p>
                </div>
              ) : (
                <div className="recent-list">
                  {items.slice(0, 5).map((x) => (
                    <div className="recent-row" key={x.id}>
                      <div className="recent-avatar">
                        {x.wasteType === "Plastik"
                          ? "♻"
                          : x.wasteType === "Kertas"
                            ? "▤"
                            : "◈"}
                      </div>
                      <div className="recent-info">
                        <strong>{x.customerName}</strong>
                        <span>
                          {x.wasteType} · {x.weightKg} kg
                          {x.bankName ? ` · ${x.bankName}` : ""} ·{" "}
                          {new Date(x.date).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <strong className="money-cell">
                        {rupiah(x.totalValue)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card analytics-card">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">ANTRIAN PENGGUNA</span>
                  <h2>Penjualan / Jemput ke Lokasi Anda</h2>
                </div>
                <Link className="text-link" to="/penjemputan">
                  Kelola semua →
                </Link>
              </div>
              {pickups.length === 0 ? (
                <div className="empty-state">
                  <h2>Belum ada permintaan ke lokasi Anda</h2>
                  <p>
                    Hanya permintaan dari pengguna yang memilih Bank Sampah Anda
                    yang akan muncul di sini.
                  </p>
                </div>
              ) : (
                <div className="pickup-queue-list">
                  {pickups.slice(0, 4).map((p) => {
                    const busy = updatingId === p.id;
                    const depositParams = new URLSearchParams({
                      customerName: p.customerName || "",
                      wasteType: p.wasteTypeName || p.wasteType || "",
                      weightKg: String(p.estimatedWeight || ""),
                      ...(p.bankId ? { bankId: p.bankId } : {}),
                    }).toString();

                    return (
                      <article className="pickup-queue-item" key={p.id}>
                        <div className="pickup-queue-top">
                          <div className="pickup-queue-identity">
                            <div className="recent-avatar">🚚</div>
                            <div className="recent-info">
                              <strong>{p.customerName}</strong>
                              <span>
                                ☎ {p.phone} · Jadwal:{" "}
                                {new Date(p.pickupDate).toLocaleDateString(
                                  "id-ID",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                            </div>
                          </div>
                          <span className={getStatusPillClass(p.status)}>
                            {p.status}
                          </span>
                        </div>

                        <p className="pickup-queue-detail">
                          <strong>{p.wasteTypeName || p.wasteType}</strong> · ±
                          {p.estimatedWeight} kg · {p.address}
                          {p.note ? ` · (${p.note})` : ""}
                        </p>

                        <div className="pickup-action-row">
                          {p.status === "Menunggu konfirmasi" && (
                            <>
                              <button
                                type="button"
                                className="button button-small"
                                disabled={busy}
                                onClick={() =>
                                  handleStatusChange(p.id, "Dijadwalkan Jemput")
                                }
                              >
                                {busy
                                  ? "Memproses..."
                                  : "✓ Konfirmasi Jemput"}
                              </button>
                              <button
                                type="button"
                                className="button button-small pickup-reject-btn"
                                disabled={busy}
                                onClick={() =>
                                  handleStatusChange(p.id, "Ditolak")
                                }
                              >
                                Tolak
                              </button>
                            </>
                          )}

                          {p.status === "Dijadwalkan Jemput" && (
                            <>
                              <button
                                type="button"
                                className="button button-small"
                                disabled={busy}
                                onClick={() =>
                                  handleStatusChange(p.id, "Selesai Dijemput")
                                }
                              >
                                {busy ? "Memproses..." : "✓ Tandai Selesai"}
                              </button>
                              <Link
                                className="button button-small button-outline"
                                to={`/pencatatan-setoran?${depositParams}`}
                              >
                                Catat ke Setoran →
                              </Link>
                            </>
                          )}

                          {p.status === "Selesai Dijemput" && (
                            <Link
                              className="button button-small button-outline"
                              to={`/pencatatan-setoran?${depositParams}`}
                            >
                              Catat ke Setoran →
                            </Link>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}

      <p className="data-disclaimer">
        Data pada dashboard ini terisolasi khusus untuk Bank Sampah milik akun
        Pengepul yang sedang aktif.
      </p>
    </main>
  );
}
