import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getWasteTypes } from "../../services/api";
import { LoadingMessage } from "../../components/StatusMessage";

const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n || 0);

const QUICK_WEIGHTS = [0.5, 1, 2, 5, 10];

export default function DepositCalculator() {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedName, setSelectedName] = useState("");
  const [weightInput, setWeightInput] = useState("1");
  const [items, setItems] = useState([]);

  const loadTypes = () => {
    setLoading(true);
    setError("");
    getWasteTypes()
      .then((data) => {
        setTypes(data);
        if (data.length) setSelectedName(data[0].name);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTypes();
  }, []);

  const selected = useMemo(
    () => types.find((t) => t.name === selectedName) || types[0],
    [types, selectedName],
  );

  const weight = Math.max(0, Number(weightInput) || 0);
  const currentTotal = Math.round(weight * (selected?.pricePerKg || 0));

  const listTotals = useMemo(
    () => ({
      weight: items.reduce((sum, item) => sum + item.weightKg, 0),
      value: items.reduce((sum, item) => sum + item.totalValue, 0),
    }),
    [items],
  );

  const handleAddToSimulation = () => {
    if (!selected || weight <= 0) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.wasteType === selected.name);
      if (existing) {
        return prev.map((i) =>
          i.wasteType === selected.name
            ? {
                ...i,
                weightKg: Number((i.weightKg + weight).toFixed(2)),
                totalValue: Math.round((i.weightKg + weight) * selected.pricePerKg),
              }
            : i,
        );
      }
      return [
        ...prev,
        {
          id: `${selected.id}-${Date.now()}`,
          wasteType: selected.name,
          icon: selected.icon || "♻️",
          pricePerKg: selected.pricePerKg,
          weightKg: Number(weight.toFixed(2)),
          totalValue: currentTotal,
        },
      ];
    });
  };

  const handleRemoveItem = (wasteType) => {
    setItems((prev) => prev.filter((item) => item.wasteType !== wasteType));
  };

  const handleReset = () => {
    setWeightInput("1");
    setItems([]);
  };

  return (
    <main className="container page-main calculator-page">
      <div className="page-heading">
        <span className="eyebrow">KALKULATOR PENGGUNA</span>
        <h1>Kalkulator estimasi harga setoran</h1>
        <p>
          Hitung perkiraan nilai rupiah dari sampah terpilah Anda sebelum
          disetorkan atau dijemput. Halaman ini hanya menampilkan estimasi harga
          dan tidak mencatat transaksi.
        </p>
      </div>

      {error && (
        <div className="status-box error-box" role="alert">
          <p>{error}</p>
          <button
            className="button button-small button-outline"
            type="button"
            onClick={loadTypes}
          >
            Coba lagi
          </button>
        </div>
      )}

      {loading ? (
        <LoadingMessage text="Memuat daftar harga sampah..." />
      ) : (
        <div className="calc-layout">
          <section className="form-card calc-card">
            <div className="form-section-heading">
              <span>01</span>
              <div>
                <h2>Hitung estimasi nilai sampah</h2>
                <p>Pilih kategori sampah dan masukkan perkiraan berat dalam kilogram.</p>
              </div>
            </div>

            <div className="calc-type-grid" role="radiogroup" aria-label="Pilih jenis sampah">
              {types.map((t) => {
                const active = selected?.name === t.name;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`calc-type-chip${active ? " is-active" : ""}`}
                    onClick={() => setSelectedName(t.name)}
                  >
                    <span className="calc-type-icon" aria-hidden="true">
                      {t.icon || "♻️"}
                    </span>
                    <span className="calc-type-meta">
                      <strong>{t.name}</strong>
                      <span>{rupiah(t.pricePerKg)} / kg</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="calc-weight-section">
              <div className="form-field">
                <label htmlFor="calc-weight">Perkiraan berat (kg)</label>
                <input
                  id="calc-weight"
                  type="number"
                  min="0"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="Contoh: 2.5"
                />
              </div>

              <div className="calc-presets" aria-label="Pilih berat cepat">
                {QUICK_WEIGHTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`calc-preset-btn${Number(weightInput) === preset ? " is-active" : ""}`}
                    onClick={() => setWeightInput(String(preset))}
                  >
                    {preset} kg
                  </button>
                ))}
              </div>
            </div>

            <div className="deposit-summary calc-result-box">
              <div>
                <span>Harga simulasi ({selected?.name || "-"})</span>
                <strong>{rupiah(selected?.pricePerKg || 0)} / kg</strong>
              </div>
              <div>
                <span>Estimasi nilai ({weight.toLocaleString("id-ID")} kg)</span>
                <strong className="summary-total">{rupiah(currentTotal)}</strong>
              </div>
            </div>

            <div className="calc-actions">
              <button
                type="button"
                className="button"
                onClick={handleAddToSimulation}
                disabled={!selected || weight <= 0}
              >
                + Tambah ke daftar hitung
              </button>
              <button
                type="button"
                className="button button-outline"
                onClick={handleReset}
              >
                Reset
              </button>
            </div>

            {items.length > 0 && (
              <div className="calc-tray">
                <div className="calc-tray-head">
                  <h3>Simulasi gabungan ({items.length} kategori)</h3>
                  <strong className="money-cell">{rupiah(listTotals.value)}</strong>
                </div>
                <ul className="calc-tray-list">
                  {items.map((item) => (
                    <li key={item.id} className="calc-tray-row">
                      <span>
                        {item.icon} <strong>{item.wasteType}</strong> ·{" "}
                        {item.weightKg.toLocaleString("id-ID")} kg ×{" "}
                        {rupiah(item.pricePerKg)}
                      </span>
                      <div className="calc-tray-right">
                        <strong className="money-cell">
                          {rupiah(item.totalValue)}
                        </strong>
                        <button
                          type="button"
                          className="calc-remove-btn"
                          onClick={() => handleRemoveItem(item.wasteType)}
                          aria-label={`Hapus ${item.wasteType}`}
                        >
                          ×
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="calc-tray-footer">
                  <span>
                    Total estimasi berat:{" "}
                    <strong>
                      {listTotals.weight.toLocaleString("id-ID", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      kg
                    </strong>
                  </span>
                  <span>
                    Grand total:{" "}
                    <strong className="money-cell">
                      {rupiah(listTotals.value)}
                    </strong>
                  </span>
                </div>
              </div>
            )}
          </section>

          <aside className="calc-sidebar">
            <div className="card calc-price-card">
              <span className="eyebrow">DAFTAR HARGA SIMULASI</span>
              <h3>Harga per kilogram</h3>
              <ul className="calc-price-list">
                {types.map((t) => (
                  <li key={t.id}>
                    <div>
                      <strong>
                        {t.icon || "♻️"} {t.name}
                      </strong>
                      <span>{t.tips || t.description}</span>
                    </div>
                    <strong className="money-cell">{rupiah(t.pricePerKg)}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card calc-cta-card">
              <span className="eyebrow">SIAP MENYETOR?</span>
              <h3>Ajukan penjemputan sampah</h3>
              <p>
                Sudah selesai menghitung estimasi? Jadwalkan penjemputan agar
                pengepul dapat menimbang dan mencatat setoran aktual Anda.
              </p>
              <Link className="button" to="/penjemputan">
                Minta Penjemputan →
              </Link>
            </div>
          </aside>
        </div>
      )}

      <p className="form-footnote">
        Kalkulator ini hanya menampilkan estimasi harga berdasarkan harga
        simulasi. Berat dan nilai aktual akan dicatat oleh Pengepul saat
        penimbangan.
      </p>
    </main>
  );
}
