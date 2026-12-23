import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../../context/authContext";
import AuthLayout from "./AuthLayout";

export default function Login() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault(); setError(""); setSubmitting(true);
    try { await signIn(form); navigate("/", { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  };

  return <AuthLayout mode="login"><form className="auth-form" onSubmit={handleSubmit}>
    {error && <div className="auth-error" role="alert">{error}</div>}
    <label htmlFor="login-email">Email address</label>
    <div className="auth-input-wrap"><Mail size={18} /><input id="login-email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
    <div className="auth-label-row"><label htmlFor="login-password">Password</label></div>
    <div className="auth-input-wrap"><LockKeyhole size={18} /><input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /><button type="button" className="auth-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    <button className="auth-submit" disabled={submitting}>{submitting ? "Signing in..." : "Sign in"}<ArrowRight size={18} /></button>
    <p className="auth-switch">New to Stocky? <Link to="/register">Create an account</Link></p>
  </form></AuthLayout>;
}
