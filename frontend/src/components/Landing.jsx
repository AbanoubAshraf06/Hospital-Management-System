import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Landing.css";

const SERVICES = [
  [<><path d="M8 2v4M16 2v4M3 10h18" /><rect x="3" y="4" width="18" height="18" rx="3" /><path d="m9 16 2 2 4-4" /></>, "Clinic appointments", "Browse doctors’ sessions across our departments and book the time that suits you."],
  [<><path d="M19 14c1.5-1.5 3-3.200 3-5.500A5.500 5.500 0 0 0 12 5.300 5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4 3 5.500l7 7z" /><path d="M3.500 12h5l1.500-3 3 6 1.500-3h6" /></>, "Intensive care", "ICU rooms with continuous follow-up from supervising doctors and nurses."],
  [<><path d="m10.500 20.500 10-10a4.950 4.950 0 0 0-7-7l-10 10a4.950 4.950 0 0 0 7 7z" /><path d="m8.500 8.500 7 7" /></>, "Pharmacy", "Order your medicines online and keep track of everything you’ve ordered."],
  [<><rect x="5" y="4" width="14" height="18" rx="2" /><path d="M9 2h6v4H9zM12 10v6M9 13h6" /></>, "Health packages", "Bundled check-ups and care plans you can request in a few clicks."],
  [<><path d="M12 22a7 7 0 0 0 7-7c0-5-7-13-7-13S5 10 5 15a7 7 0 0 0 7 7z" /><path d="M9 15a3 3 0 0 0 3 3" /></>, "Blood bank", "Blood requests are managed by our nursing team for admitted patients."],
  [<><path d="M12 22s8-3.500 8-10V5l-8-3-8 3v7c0 6.500 8 10 8 10z" /><path d="m8.500 12 2.500 2.500 4.500-5" /></>, "Insurance and discounts", "See your discounts and payments clearly, all in one place."],
];
const STEPS = [
  ["Create your account", "Register as a patient with your basic details."],
  ["Choose your care", "Book a session, pick a health package or order medicine."],
  ["Follow up online", "Review your bookings, orders and payments any time."],
];
const PULSE = "M0 60H150l20-34 28 78 30-96 26 66 14-14H420l20-34 28 78 30-96 26 66 14-14H700";

export default function Landing() {
  const { user, isAuthenticated } = useAuth();
  const signedIn = isAuthenticated && user;
  const actions = signedIn ? (
    <Link className="lp-btn lp-btn--solid" to={`/${user.role}`}>Open my dashboard</Link>
  ) : (
    <>
      <Link className="lp-btn lp-btn--ghost" to="/login">Sign in</Link>
      <Link className="lp-btn lp-btn--solid" to="/register">Sign up</Link>
    </>
  );

  return (
    <div className="lp">
      <header className="lp-top">
        <span className="lp-brand">✚ City Care Hospital</span>
        <nav className="lp-actions">{actions}</nav>
      </header>

      <section className="lp-hero">
        <h1>Your health, looked after at every beat.</h1>
        <p>Appointments, pharmacy, health packages and critical care, connected through one secure patient portal.</p>
        <div className="lp-actions">
          {actions}
          <a className="lp-btn lp-btn--ghost" href="#services">Our services</a>
        </div>
        <svg className="lp-pulse" viewBox="0 0 700 120" preserveAspectRatio="none" aria-hidden="true">
          <path d={PULSE} pathLength="1" />
        </svg>
      </section>

      <section className="lp-section" id="services">
        <h2>What we offer</h2>
        <div className="lp-grid">
          {SERVICES.map(([icon, title, text]) => (
            <article className="lp-service" key={title}>
              <svg className="lp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section">
        <h2>How it works</h2>
        <ol className="lp-grid lp-steps">
          {STEPS.map(([title, text]) => (
            <li key={title}><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ol>
      </section>

      <section className="lp-cta">
        <h2>Ready when you are</h2>
        <div className="lp-actions">{actions}</div>
      </section>
      <footer className="lp-foot">© {new Date().getFullYear()} City Care Hospital</footer>
    </div>
  );
}
