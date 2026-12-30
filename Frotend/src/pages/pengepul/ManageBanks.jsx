import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  createBank,
  deleteBank,
  getMyBanks,
  getWasteTypes,
} from "../../services/api";
import { LoadingMessage } from "../../components/StatusMessage";

const DEFAULT_TYPES = ["Plastik", "Kertas", "Logam", "Kaca"];

export default function ManageBanks() {
  const [banks, setBanks] = useState([]);
  const [availableTypes, setAvailableTypes] = useState(DEFAULT_TYPES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [form, setForm] = useState({
    name: "",
    address: "",
    hours: "Senin–Sabtu, 08.00–16.00",
    phone: "",
    description: "",
    acceptedTypes: ["Plastik", "Kertas", "Logam"],
  });

  const loadData = () => {
    setLoading(true);
    setError("");
    Promise.all([getMyBanks(), getWasteTypes().catch(() => [])])
      .then(([myBankList, wasteTypes]) => {
        setBanks(myBankList);
        if (wasteTypes.length) {
          setAvailableTypes(wasteTypes.map((w) => w.name));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const toggleAcceptedType = (typeName) => {
    setForm((prev) => {
      const exists = prev.acceptedTypes.includes(typeName);
      return {
        ...prev,
        acceptedTypes: exists
          ? prev.acceptedTypes.filter((item) => item !== typeName)
          : [...prev.acceptedTypes, typeName],
      };
    });
    setError("");
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess(null);

    if (form.name.trim().length < 3) {
      setError("Nama bank sampah minimal 3 karakter.");
      return;
    }
    if (form.address.trim().length < 5) {
      setError("Lokasi / alamat bank sampah minimal 5 karakter.");
      return;
    }
    if (form.hours.trim().length < 3) {
      setError("Jam operasional wajib diisi.");
      return;
    }
    if (form.acceptedTypes.length === 0) {
      setError("Pilih minimal 1 jenis sampah yang diterima.");
      return;
    }
    if (form.description.trim().length < 5) {
      setError("Deskripsi singkat minimal 5 karakter.");
      return;
    }

    setSaving(true);
    try {
      const created = await createBank({
        name: form.name.trim(),
        address: form.address.trim(),
        hours: form.hours.trim(),
        phone: form.phone.trim() || undefined,
        acceptedTypes: form.acceptedTypes,
        description: form.description.trim(),
      });
      setBanks((prev) => [created, ...prev]);
      setSuccess(created);
      setForm({
        name: "",
        address: "",
        hours: "Senin–Sabtu, 08.00–16.00",
        phone: "",
        description: "",
        acceptedTypes: ["Plastik", "Kertas", "Logam"],
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(bank) {
    if (!window.confirm(`Hapus "${bank.name}" dari daftar bank sampah Anda?`)) {
      return;
    }
    setDeletingId(bank.id);
    setError("");
    try {
      await deleteBank(bank.id);
      setBanks((prev) => prev.filter((item) => item.id !== bank.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId("");
    }
  }

  return (
    <main className="container page-main manage-banks-page">
      <div className="page-heading">
        <span className="eyebrow">KELOLA BANK SAMPAH</span>
        <h1>Bank sampah milik Anda</h1>
        <p>
          Daftarkan nama dan lokasi bank sampah Anda agar pengguna dapat
          menjual atau mengajukan penjemputan ke tempat Anda. Dashboard Anda
          hanya menampilkan transaksi untuk bank sampah milik Anda sendiri.
        </p>
      </div>

      {!loading && banks.length === 0 && (
        <div className="bank-onboarding-banner" role="status">
          <div>
            <strong>Langkah awal akun Pengepul</strong>
            <p>
              Anda belum memiliki Bank Sampah. Tambahkan nama dan lokasi Bank
              Sampah Anda di bawah ini terlebih dahulu supaya dapat mencatat
              setoran dan menerima permintaan penjemputan di Dashboard.
            </p>
          </div>
        </div>
      )}

      {success && (
        <div className="success-box" role="status">
          <strong>✓ Bank sampah "{success.name}" berhasil ditambahkan!</strong>
          <p>
            Lokasi: {success.address}. Bank sampah Anda sekarang tampil di
            direktori Pengguna dan siap menerima transaksi.
          </p>
          <div className="bank-success-actions">
            <Link className="button button-small" to="/dashboard-ekonomi">
              Buka Dashboard →
            </Link>
            <Link
              className="button button-small button-outline"
              to="/pencatatan-setoran"
            >
              Catat Setoran
            </Link>
          </div>
        </div>
      )}

      {error && (
        <div className="status-box error-box" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="button button-small button-outline"
            onClick={() => setError("")}
          >
            Tutup
          </button>
        </div>
      )}

      {!loading && banks.length > 0 && (
        <div className="bank-onboarding-banner" role="status">
          <div>
            <strong>1 Akun = 1 Bank Sampah</strong>
            <p>
              Akun Anda sudah memiliki Bank Sampah terdaftar. Anda tidak dapat
              menambahkan Bank Sampah lagi dengan akun ini — gunakan akun
              Pengepul lain untuk mendaftarkan lokasi berbeda.
            </p>
            <div className="bank-success-actions">
              <Link className="button button-small" to="/dashboard-ekonomi">
                Buka Dashboard →
              </Link>
              <Link
                className="button button-small button-outline"
                to="/pencatatan-setoran"
              >
                Catat Setoran
              </Link>
            </div>
          </div>
        </div>
      )}

      {!loading && banks.length === 0 && (
      <form className="form-card bank-create-form" onSubmit={handleSubmit} noValidate>
        <div className="form-section-heading">
          <span>01</span>
          <div>
            <h2>Tambah bank sampah baru</h2>
            <p>Isi nama, lokasi, jam buka, dan jenis sampah yang Anda terima.</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="bank-name">
              Nama bank sampah <span>*</span>
            </label>
            <input
              id="bank-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: Bank Sampah Bojong Santos"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="bank-phone">Nomor telepon / WhatsApp</label>
            <input
              id="bank-phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Contoh: 0812-3456-7890"
            />
          </div>

          <div className="form-field full-field">
            <label htmlFor="bank-address">
              Lokasi / alamat lengkap <span>*</span>
            </label>
            <input
              id="bank-address"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Jl. Raya Bojongsoang No. 15, Kabupaten Bandung"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="bank-hours">
              Jam operasional <span>*</span>
            </label>
            <input
              id="bank-hours"
              name="hours"
              value={form.hours}
              onChange={handleChange}
              placeholder="Senin–Sabtu, 08.00–16.00"
              required
            />
          </div>

          <div className="form-field">
            <label>
              Jenis sampah yang diterima <span>*</span>
            </label>
            <div className="bank-type-picker">
              {availableTypes.map((typeName) => {
                const active = form.acceptedTypes.includes(typeName);
                return (
                  <button
                    key={typeName}
                    type="button"
                    className={`bank-type-toggle${active ? " is-active" : ""}`}
                    onClick={() => toggleAcceptedType(typeName)}
                    aria-pressed={active}
                  >
                    {active ? "✓ " : "+ "}
                    {typeName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-field full-field">
            <label htmlFor="bank-desc">
              Deskripsi singkat <span>*</span>
            </label>
            <textarea
              id="bank-desc"
              name="description"
              rows="2"
              value={form.description}
              onChange={handleChange}
              placeholder="Contoh: Menerima sampah terpilah yang bersih dan kering untuk warga sekitar."
              required
            />
          </div>
        </div>

        <div className="form-actions">
          <p>Setiap akun Pengepul hanya dapat mendaftarkan 1 Bank Sampah.</p>
          <button className="button" type="submit" disabled={saving}>
            {saving ? "Menyimpan..." : "+ Tambah Bank Sampah"}
          </button>
        </div>
      </form>
      )}

      <section className="my-banks-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">TERDAFTAR DI AKUN ANDA</span>
            <h2>Daftar bank sampah Anda ({banks.length})</h2>
          </div>
        </div>

        {loading ? (
          <LoadingMessage text="Memuat bank sampah milik Anda..." />
        ) : banks.length === 0 ? (
          <div className="empty-state">
            <span>⌂</span>
            <h2>Belum ada bank sampah terdaftar</h2>
            <p>Isi formulir di atas untuk mendaftarkan lokasi bank sampah Anda.</p>
          </div>
        ) : (
          <div className="bank-grid">
            {banks.map((bank) => (
              <article className="card bank-card" key={bank.id}>
                <div className="bank-card-top">
                  <span className="bank-icon" aria-hidden="true">
                    ⌂
                  </span>
                  <span className="tag">Milik Anda</span>
                </div>
                <h2>{bank.name}</h2>
                <p className="bank-address">
                  <span aria-hidden="true">⌖</span> {bank.address}
                </p>
                <p className="bank-hours">
                  <span aria-hidden="true">◷</span> {bank.hours}
                  {bank.phone ? ` · ☎ ${bank.phone}` : ""}
                </p>
                <div className="accepted-list">
                  <span className="field-caption">Menerima</span>
                  <div className="tag-list">
                    {bank.acceptedTypes.map((item) => (
                      <span className="tag tag-neutral" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="bank-card-actions">
                  <Link
                    className="button button-small button-outline"
                    to={`/bank-sampah/${bank.id}`}
                  >
                    Lihat detail
                  </Link>
                  <button
                    type="button"
                    className="button button-small bank-delete-btn"
                    disabled={deletingId === bank.id}
                    onClick={() => handleDelete(bank)}
                  >
                    {deletingId === bank.id ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
