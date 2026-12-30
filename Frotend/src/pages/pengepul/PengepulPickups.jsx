import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyBanks,
  getMyPickupRequests,
  updatePickupStatus,
} from "../../services/api";
import { LoadingMessage } from "../../components/StatusMessage";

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

export default function PengepulPickups() {
  const [myBanks, setMyBanks] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");

  const load = () => {
    setLoading(true);
    setError("");
    Promise.all([getMyBanks(), getMyPickupRequests()])
      .then(([banks, reqs]) => {
        setMyBanks(banks);
        setPickups(reqs);
      })
      .catch((err) => setError(err.message))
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

  const counts = useMemo(
    () => ({
      total: pickups.length,
      pending: pickups.filter((p) => p.status === "Menunggu konfirmasi").length,
      scheduled: pickups.filter((p) => p.status === "Dijadwalkan Jemput").length,
      done: pickups.filter((p) => p.status === "Selesai Dijemput").length,
    }),
    [pickups],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pickups.filter((p) => {
      const matchStatus =
        statusFilter === "Semua" || p.status === statusFilter;
      const matchQuery = `${p.customerName} ${p.phone} ${p.address} ${p.wasteTypeName || p.wasteType} ${p.note || ""}`
        .toLowerCase()
        .includes(q);
      return matchStatus && matchQuery;
    });
  }, [pickups, query, statusFilter]);

  return (
    <main className="container page-main">
      <div className="page-heading">
        <span className="eyebrow">AREA PENGEPUL</span>
        <h1>Kelola permintaan penjemputan</h1>
        <p>
          Konfirmasi jadwal penjemputan dari pengguna yang memilih Bank Sampah
          Anda, lalu lanjutkan ke pencatatan setoran setelah sampah ditimbang.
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
        <LoadingMessage text="Memuat daftar permintaan penjemputan..." />
      ) : myBanks.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 24 }}>
          <span>⌂</span>
          <h2>Belum ada Bank Sampah terdaftar</h2>
          <p>
            Daftarkan Bank Sampah dan lokasi Anda terlebih dahulu agar pengguna
            dapat mengajukan penjemputan ke tempat Anda.
          </p>
          <Link className="button" to="/bank-sampah" style={{ marginTop: 16 }}>
            + Tambah Bank Sampah
          </Link>
        </div>
      ) : (
        <>
          <div className="dashboard-stats">
            <article className="metric-card">
              <span className="metric-icon">🚚</span>
              <span className="metric-label">Total permintaan</span>
              <strong>{counts.total}</strong>
              <p>Semua permintaan ke lokasi Anda</p>
            </article>
            <article className="metric-card">
              <span className="metric-icon">◷</span>
              <span className="metric-label">Menunggu konfirmasi</span>
              <strong>{counts.pending}</strong>
              <p>Perlu segera dikonfirmasi</p>
            </article>
            <article className="metric-card">
              <span className="metric-icon">✓</span>
              <span className="metric-label">Dijadwalkan jemput</span>
              <strong>{counts.scheduled}</strong>
              <p>Sudah disetujui untuk dijemput</p>
            </article>
            <article className="metric-card">
              <span className="metric-icon">♻</span>
              <span className="metric-label">Selesai dijemput</span>
              <strong>{counts.done}</strong>
              <p>Penjemputan telah diselesaikan</p>
            </article>
          </div>

          <div className="history-toolbar">
            <label className="search-field">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Cari permintaan penjemputan</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama pengguna, alamat, atau jenis sampah..."
              />
            </label>
            <label className="filter-select">
              Status
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="Semua">Semua status</option>
                <option value="Menunggu konfirmasi">Menunggu konfirmasi</option>
                <option value="Dijadwalkan Jemput">Dijadwalkan Jemput</option>
                <option value="Selesai Dijemput">Selesai Dijemput</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <span>🚚</span>
              <h2>Tidak ada permintaan penjemputan yang cocok</h2>
              <p>
                Permintaan penjemputan dari pengguna yang memilih Bank Sampah
                Anda akan otomatis muncul di sini.
              </p>
            </div>
          ) : (
            <div className="pickup-queue-list">
              {filtered.map((p) => {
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
                                month: "long",
                                year: "numeric",
                              },
                            )}
                            {p.bankName ? ` · Tujuan: ${p.bankName}` : ""}
                          </span>
                        </div>
                      </div>
                      <span className={getStatusPillClass(p.status)}>
                        {p.status}
                      </span>
                    </div>

                    <p className="pickup-queue-detail">
                      <strong>{p.wasteTypeName || p.wasteType}</strong> · ±
                      {p.estimatedWeight} kg · Alamat: {p.address}
                      {p.note ? ` · Catatan: ${p.note}` : ""}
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
                            {busy ? "Memproses..." : "✓ Konfirmasi Jemput"}
                          </button>
                          <button
                            type="button"
                            className="button button-small pickup-reject-btn"
                            disabled={busy}
                            onClick={() => handleStatusChange(p.id, "Ditolak")}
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
        </>
      )}

      <p className="data-disclaimer">
        Hanya menampilkan permintaan penjemputan yang ditujukan ke Bank Sampah
        milik akun Pengepul Anda.
      </p>
    </main>
  );
}
