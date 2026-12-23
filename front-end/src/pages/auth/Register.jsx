import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import { useAuth } from "../../context/authContext";
import AuthLayout from "./AuthLayout";

export default function Register() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault(); setError("");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    setSubmitting(true);
    try { await signUp({ name: form.name, email: form.email, password: form.password }); navigate("/", { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setSubmitting(false); }
  };

  return <AuthLayout mode="register"><form className="auth-form" onSubmit={handleSubmit}>
    {error && <div className="auth-error" role="alert">{error}</div>}
    <label htmlFor="register-name">Full name</label>
    <div className="auth-input-wrap"><UserRound size={18} /><input id="register-name" autoComplete="name" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} minLength={2} maxLength={120} required /></div>
    <label htmlFor="register-email">Email address</label>
    <div className="auth-input-wrap"><Mail size={18} /><input id="register-email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
    <label htmlFor="register-password">Password</label>
    <div className="auth-input-wrap"><LockKeyhole size={18} /><input id="register-password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} maxLength={72} required /><button type="button" className="auth-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
    <label htmlFor="register-confirm">Confirm password</label>
    <div className="auth-input-wrap"><LockKeyhole size={18} /><input id="register-confirm" type="password" autoComplete="new-password" placeholder="Repeat your password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required /></div>
    <button className="auth-submit" disabled={submitting}>{submitting ? "Creating account..." : "Create account"}<ArrowRight size={18} /></button>
    <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
  </form></AuthLayout>;
}
