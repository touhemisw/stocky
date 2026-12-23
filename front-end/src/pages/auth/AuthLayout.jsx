import { Package, ShieldCheck, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import "./auth.css";

export default function AuthLayout({ children, mode }) {
  return (
    <main className="auth-page">
      <section className="auth-showcase">
        <Link to="/login" className="auth-brand"><span className="auth-brand-icon"><Package size={20} /></span><span>Stocky</span></Link>
        <div className="auth-showcase-copy">
          <h1>Stock by size, sales in one place</h1>
          <p>Products, sizes, sales and reports for your shop, all in one view.</p>
          <div className="auth-feature"><span><TrendingUp size={19} /></span><div><strong>Know your numbers</strong><small>Track stock and sales in one place</small></div></div>
          <div className="auth-feature"><span><ShieldCheck size={19} /></span><div><strong>Your workspace stays yours</strong><small>Your account data is private and protected</small></div></div>
        </div>
        <div className="auth-showcase-footer">© {new Date().getFullYear()} Stocky. Inventory management.</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-mobile-brand"><Package size={20} /> Stocky</div>
        <div className="auth-form-wrap">
          <div className="auth-form-heading"><h2>{mode === "register" ? "Create your account" : "Sign in to Stocky"}</h2><p>{mode === "register" ? "Set up your workspace in a few moments." : "Enter your details to access your workspace."}</p></div>
          {children}
        </div>
        <p className="auth-legal">By continuing, you agree to use Stocky responsibly and keep your account credentials secure.</p>
      </section>
    </main>
  );
}
