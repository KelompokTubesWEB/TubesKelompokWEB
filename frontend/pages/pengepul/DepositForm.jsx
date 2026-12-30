import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  createDeposit,
  getMyBanks,
  getMyDeposits,
  getWasteTypes,
} from "../../services/api";
import { LoadingMessage } from "../../components/StatusMessage";

const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n || 0);

export default function DepositForm() {
  const [searchParams] = useSearchParams();
  const [types, setTypes] = useState([]);
  const [myBanks, setMyBanks] = useState([]);
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [latestResult, setLatestResult] = useState(null);
  const [form, setForm] = useState({
    bankId: searchParams.get("bankId") || "",
    customerName: searchParams.get("customerName") || "",
    wasteType: searchParams.get("wasteType") || "",
    weightKg: searchParams.get("weightKg") || "",
    date: new Date().toISOString().slice(0, 10),
  });

  const loadInitial = () => {
    setLoading(true);
    setError("");
    Promise.all([getWasteTypes(), getMyBanks(), getMyDeposits()])
      .then(([wasteData, bankData, depositData]) => {
        setTypes(wasteData);
        setMyBanks(bankData);
        setDeposits(depositData);
        setForm((f) => ({
          ...f,
          wasteType: f.wasteType || wasteData[0]?.name || "",
          bankId: f.bankId || bankData[0]?.id || "",
        }));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const selected = types.find((t) => t.name === form.wasteType);
  const weight = Number(form.weightKg) || 0;
  const total = Math.round(weight * (selected?.pricePerKg || 0));

  const totals = useMemo(
    () => ({
      count: deposits.length,
      weight: deposits.reduce((sum, item) => sum + Number(item.weightKg || 0), 0),
      value: deposits.reduce((sum, item) => sum + Number(item.totalValue || 0), 0),
    }),
    [deposits],
  );

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (
      !form.bankId ||
      !form.customerName.trim() ||
      !form.wasteType ||
      !form.date ||
      weight <= 0 ||
      !Number.isFinite(weight)
    ) {
      setError("Lengkapi semua data dan pastikan berat lebih dari 0 kg.");
      return;
    }
    setSaving(true);
    try {
      const result = await createDeposit({
        bankId: form.bankId,
        customerName: form.customerName.trim(),
        wasteType: form.wasteType,
        weightKg: weight,
        pricePerKg: selected?.pricePerKg || 0,
        totalValue: total,
        date: form.date,
      });
      setLatestResult(result);
      setDeposits((prev) => [result, ...prev]);
      setForm((prev) => ({
        ...prev,
        customerName: "",
        weightKg: "",
        date: new Date().toISOString().slice(0, 10),
      }));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="container page-main pickup-page">
      <div className="page-heading">
        <span className="eyebrow">AREA PENGEPUL</span>
        <h1>Pencatatan setoran sampah</h1>
        <p>
          Catat berat aktual sampah yang diterima di Bank Sampah milik Anda.
          Setelah disimpan, hasil setoran dan daftar transaksi langsung tampil
          di bawah.
        </p>
      </div>

      {latestResult && (
        <section className="receipt-card" role="status" aria-live="polite">
          <div className="receipt-header">
            <div>
              <span className="receipt-badge">✓ Setoran berhasil dicatat</span>
              <h2>Hasil Pencatatan Setoran</h2>
            </div>
            <span className="status-pill status-done">
              {latestResult.status || "Selesai"}
            </span>
          </div>

          <div className="receipt-grid">
            <div>
              <span>Bank sampah</span>
              <strong>{latestResult.bankName || "-"}</strong>
            </div>
            <div>
              <span>Nama penyetor</span>
              <strong>{latestResult.customerName}</strong>
            </div>
            <div>
              <span>Tanggal setoran</span>
              <strong>
                {new Date(latestResult.date).toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </strong>
            </div>
            <div>
              <span>Jenis sampah</span>
              <strong>{latestResult.wasteType}</strong>
            </div>
            <div>
              <span>Berat aktual</span>
              <strong>
                {Number(latestResult.weightKg).toLocaleString("id-ID")} kg (
                {rupiah(latestResult.pricePerKg)}/kg)
              </strong>
            </div>
            <div className="receipt-total-cell">
              <span>Total nilai setoran</span>
              <strong className="money-cell">
                {rupiah(latestResult.totalValue)}
              </strong>
            </div>
          </div>

          <div className="receipt-actions">
            <Link className="button button-small" to="/dashboard-ekonomi">
              Lihat di Dashboard
            </Link>
            <Link
              className="button button-small button-outline"
              to="/riwayat-setoran"
            >
              Lihat semua riwayat
            </Link>
            <button
              type="button"
              className="button button-small button-outline"
              onClick={() => setLatestResult(null)}
            >
              Tutup ringkasan
            </button>
          </div>
        </section>
      )}

      {error && (
        <div className="status-box error-box" role="alert">
          <p>{error}</p>
          <button
            className="button button-small button-outline"
            type="button"
            onClick={() => {
              setError("");
              if (!types.length) loadInitial();
            }}
          >
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <LoadingMessage text="Memuat data Bank Sampah dan setoran..." />
      ) : myBanks.length === 0 ? (
        <div className="empty-state">
          <span>⌂</span>
          <h2>Belum ada Bank Sampah terdaftar</h2>
          <p>
            Anda harus mendaftarkan nama dan lokasi Bank Sampah milik Anda
            terlebih dahulu sebelum dapat mencatat setoran.
          </p>
          <Link className="button" to="/bank-sampah" style={{ marginTop: 16 }}>
            + Tambah Bank Sampah
          </Link>
        </div>
      ) : (
        <>
          <form className="form-card" onSubmit={submit} noValidate>
            <div className="form-section-heading">
              <span>01</span>
              <div>
                <h2>Informasi setoran</h2>
                <p>Isi bank sampah tujuan milik Anda, nama penyetor, dan berat aktual.</p>
              </div>
            </div>
            <div className="form-grid">
              <div className="form-field full-field">
                <label htmlFor="bankId">
                  Bank sampah milik Anda <span>*</span>
                </label>
                <select
                  id="bankId"
                  name="bankId"
                  value={form.bankId}
                  onChange={change}
                  required
                >
                  {myBanks.map((bank) => (
                    <option key={bank.id} value={bank.id}>
                      {bank.name} — {bank.address}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="customerName">
                  Nama penyetor <span>*</span>
                </label>
                <input
                  id="customerName"
                  name="customerName"
                  value={form.customerName}
                  onChange={change}
                  placeholder="Nama lengkap"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="depositDate">
                  Tanggal setoran <span>*</span>
                </label>
                <input
                  id="depositDate"
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={change}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="wasteType">
                  Jenis sampah <span>*</span>
                </label>
                <select
                  id="wasteType"
                  name="wasteType"
                  value={form.wasteType}
                  onChange={change}
                  required
                >
                  {types.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="weightKg">
                  Berat aktual (kg) <span>*</span>
                </label>
                <input
                  id="weightKg"
                  type="number"
                  min="0.1"
                  step="0.1"
                  name="weightKg"
                  value={form.weightKg}
                  onChange={change}
                  placeholder="Contoh: 2.5"
                  required
                />
              </div>
            </div>
            <div className="deposit-summary">
              <div>
                <span>Harga simulasi per kg</span>
                <strong>{rupiah(selected?.pricePerKg || 0)}</strong>
              </div>
              <div>
                <span>Total nilai setoran</span>
                <strong className="summary-total">{rupiah(total)}</strong>
              </div>
            </div>
            <div className="form-actions">
              <p>Pastikan berat sudah ditimbang sebelum menyimpan data.</p>
              <button
                className="button"
                type="submit"
                disabled={saving || loading}
              >
                {saving ? "Menyimpan..." : "Simpan setoran →"}
              </button>
            </div>
          </form>

          <section className="card deposit-results-card">
            <div className="section-heading">
              <div>
                <span className="eyebrow">HASIL SETORAN BANK SAMPAH ANDA</span>
                <h2>Daftar hasil setoran terbaru</h2>
                <p>
                  Hanya menampilkan setoran yang tercatat pada Bank Sampah milik
                  Anda.
                </p>
              </div>
              <Link className="text-link" to="/riwayat-setoran">
                Lihat semua →
              </Link>
            </div>

            <div className="deposit-kpi-strip">
              <div>
                <span>Total transaksi</span>
                <strong>{totals.count} setoran</strong>
              </div>
              <div>
                <span>Akumulasi berat</span>
                <strong>
                  {totals.weight.toLocaleString("id-ID", {
                    maximumFractionDigits: 2,
                  })}{" "}
                  kg
                </strong>
              </div>
              <div>
                <span>Akumulasi nilai</span>
                <strong className="money-cell">{rupiah(totals.value)}</strong>
              </div>
            </div>

            {deposits.length === 0 ? (
              <div className="empty-state">
                <span>♻</span>
                <h2>Belum ada hasil setoran</h2>
                <p>Simpan setoran pertama Anda melalui formulir di atas.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Bank Sampah</th>
                      <th>Penyetor</th>
                      <th>Jenis</th>
                      <th>Berat</th>
                      <th>Total nilai</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deposits.slice(0, 6).map((item) => (
                      <tr
                        key={item.id}
                        className={
                          latestResult?.id === item.id ? "deposit-row-new" : ""
                        }
                      >
                        <td>
                          {new Date(item.date).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td>{item.bankName || "-"}</td>
                        <td>
                          <strong>{item.customerName}</strong>
                        </td>
                        <td>{item.wasteType}</td>
                        <td>
                          {Number(item.weightKg).toLocaleString("id-ID")} kg
                        </td>
                        <td className="money-cell">
                          {rupiah(item.totalValue)}
                        </td>
                        <td>
                          <span
                            className={`status-pill ${item.status === "Selesai" ? "status-done" : "status-pending"}`}
                          >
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
        </>
      )}

      <p className="form-footnote">
        Data setoran tersimpan ke database PostgreSQL dan terisolasi per Bank
        Sampah milik Pengepul.
      </p>
    </main>
  );
}
