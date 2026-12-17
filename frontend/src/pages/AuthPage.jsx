import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function AuthPage({ mode = "login", onLogin }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (isSignup && form.password !== form.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      if (isSignup) {
        const result = await apiRequest("/auth/signup", {
          method: "POST",
          body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
        });
        setSuccess(result.message || "Account created. Please log in.");
        setTimeout(() => navigate("/login", { replace: true }), 900);
      } else {
        const result = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: form.email, password: form.password }),
        });
        localStorage.setItem("taskflow_token", result.token);
        localStorage.setItem("taskflow_user", JSON.stringify(result.user));
        onLogin(result.user);
        navigate("/", { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <section className="auth-card">
        <Link to="/login" className="auth-brand"><span className="brand-mark">✓</span> TaskFlow</Link>
        <div className="auth-heading">
          <span className="eyebrow">YOUR DAY, IN FLOW</span>
          <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
          <p>{isSignup ? "Start organizing your day, one task at a time." : "Log in to pick up right where you left off."}</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && <label>Full name<input name="name" value={form.name} onChange={update} placeholder="e.g. Alex Morgan" autoComplete="name" minLength={2} required /></label>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required /></label>
          <label>Password
            <div className="auth-password-wrap">
              <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} placeholder="At least 8 characters" autoComplete={isSignup ? "new-password" : "current-password"} minLength={8} required />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)}>{showPassword ? "Hide" : "Show"}</button>
            </div>
          </label>
          {isSignup && <label>Confirm password<input name="confirmPassword" type={showPassword ? "text" : "password"} value={form.confirmPassword} onChange={update} placeholder="Enter your password again" minLength={8} autoComplete="new-password" required /></label>}
          {error && <div className="auth-alert error" role="alert">{error}</div>}
          {success && <div className="auth-alert success" role="status">{success}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Please wait…" : isSignup ? "Create account" : "Log in"}<span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-switch">{isSignup ? "Already have an account?" : "New to TaskFlow?"} <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
        <p className="auth-footnote">By continuing, you agree to use TaskFlow responsibly.</p>
      </section>
      <p className="auth-copyright">© {new Date().getFullYear()} TaskFlow · Make space for what matters.</p>
    </main>
  );
}
