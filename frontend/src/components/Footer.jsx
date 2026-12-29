export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="footer-brand">
          <img src="/ecowaste-mark.png" alt="" className="footer-logo-img" aria-hidden="true" />
          <span>
            <strong>EcoWaste</strong> — mulai dari memilah, lanjutkan dengan mendaur ulang.
          </span>
        </p>
        <p className="muted">Data bank sampah dan harga pada demo ini adalah data simulasi.</p>
      </div>
    </footer>
  );
}
