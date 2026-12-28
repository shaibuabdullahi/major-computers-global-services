
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useAdminAuth } from "../../context/AdminAuthContext";

import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();
  const { signIn } = useAdminAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    setLoading(true);

    try {
      const result = await signIn(email.trim(), password);

      if (result.error) {
        setError(result.error);
        return;
      }

      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError("Unable to sign in. Please try again.");
      console.error("Admin login error:", err);
    } finally {
      setLoading(false);
    }
  }

  // Send a secure password recovery email through Supabase.
  async function handleForgotPassword() {
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Enter your administrator email address first.");
      return;
    }

    setResetLoading(true);

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/admin/reset-password`,
        });

      if (resetError) {
        setError(resetError.message);
        return;
      }

      setSuccess(
        "Password reset instructions have been sent. Check your email inbox."
      );
    } catch (err) {
      setError("Unable to send the password reset email. Please try again.");
      console.error("Password recovery error:", err);
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-container">

        {/* Brand and welcome section */}
        <div className="admin-login-brand">
          <Link to="/" className="admin-login-logo">
            <img
              src="/images/major-computers-logo.png"
              alt="Major Computers Global Services"
            />
          </Link>

          <span className="admin-login-badge">
            <ShieldCheck size={15} />
            Secure Administrator Access
          </span>

          <h1>Welcome Back</h1>

          <p>
            Sign in to manage your website content, services,
            training programmes and announcements.
          </p>
        </div>

        {/* Login form */}
        <div className="admin-login-card">
          <div className="admin-login-card-heading">
            <div className="admin-login-icon">
              <LockKeyhole size={23} />
            </div>

            <h2>Administrator Sign In</h2>

            <p>Enter your administrator credentials to continue.</p>
          </div>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-login-success" role="status">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="admin-login-field">
              <label htmlFor="admin-email">Email Address</label>

              <div className="admin-login-input-wrapper">
                <Mail size={18} />

                <input
                  id="admin-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  required
                  disabled={loading || resetLoading}
                />
              </div>
            </div>

            <div className="admin-login-field">
              <label htmlFor="admin-password">Password</label>

              <div className="admin-login-input-wrapper">
                <LockKeyhole size={18} />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading || resetLoading}
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={loading || resetLoading}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              <button
                type="button"
                className="admin-forgot-password"
                onClick={handleForgotPassword}
                disabled={loading || resetLoading}
              >
                {resetLoading ? "Sending instructions..." : "Forgot password?"}
              </button>
            </div>

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading || resetLoading}
            >
              {loading ? (
                <>
                  <LoaderCircle className="admin-login-spinner" size={19} />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="admin-login-security">
            <ShieldCheck size={17} />

            <span>
              Protected administrator access. Only authorised
              accounts can enter the dashboard.
            </span>
          </div>
        </div>

        <Link to="/" className="admin-login-back">
          ← Back to Main Website
        </Link>

        <p className="admin-login-copyright">
          © {new Date().getFullYear()} Major Computers Global Services.
          All rights reserved.
        </p>
      </div>
    </main>
  );
}

export default AdminLogin;
