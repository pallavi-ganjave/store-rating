import Icon from './Icon';

// Two-panel layout for login and signup: a welcome panel on the left, the form on the right.
// On phones only the form is shown.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <span className="brand brand-light">
          <span className="brand-logo"><Icon name="star" size={16} /></span>
          Store Ratings
        </span>

        <div>
          <h2>Find great stores. Share honest ratings.</h2>
          <p>Rate the stores you visit from 1 to 5 stars and see what everyone else thinks.</p>
        </div>

        <ul className="auth-points">
          <li><Icon name="store" size={18} /> Browse every registered store</li>
          <li><Icon name="star" size={18} /> Give and update your ratings anytime</li>
          <li><Icon name="users" size={18} /> Store owners see who rated them</li>
        </ul>
      </aside>

      <section className="auth-main">
        <div className="auth-card">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}
