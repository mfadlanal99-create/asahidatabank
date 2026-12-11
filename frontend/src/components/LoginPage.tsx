import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2, Moon, Sun } from "lucide-react";
import { api } from "../api";
import type { LoginResponse } from "../types";
import { AntigravityCanvas } from "./AntigravityCanvas";

interface LoginPageProps {
  dark: boolean;
  onToggleDark: () => void;
  onSuccess: (res: LoginResponse) => void;
}

export function LoginPage({ dark, onToggleDark, onSuccess }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.login(username.trim(), password);
      onSuccess(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      style={{
        minHeight: "100vh",
        background: dark ? "#090B10" : "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <AntigravityCanvas dark={dark} variant="hero" />

      <button
        type="button"
        className="gm-btn gm-btn-tonal gm-btn-sm"
        onClick={onToggleDark}
        style={{ position: "fixed", top: 20, right: 20, zIndex: 10 }}
        aria-label="Toggle Theme"
      >
        {dark ? <Sun size={15} /> : <Moon size={15} />}
        <span>{dark ? "Light" : "Dark"}</span>
      </button>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: 720,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 24,
        }}
      >
        {/* Top Antigravity-style Brand Lockup */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: "inline-flex", alignItems: "center", gap: 9 }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id="agChev" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4285F4" />
                <stop offset="55%" stopColor="#9B72CB" />
                <stop offset="100%" stopColor="#E11D48" />
              </linearGradient>
            </defs>
            <path
              d="M12 3L3.5 20h4.1l4.4-9.2L16.4 20h4.1L12 3z"
              fill="url(#agChev)"
            />
          </svg>
          <span style={{ fontSize: 16, fontWeight: 500, letterSpacing: "-0.015em" }}>
            Asahimas Data Bank
          </span>
        </motion.div>

        {/* Display Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          style={{
            margin: 0,
            fontSize: "clamp(32px, 4.4vw, 52px)",
            fontWeight: 500,
            letterSpacing: "-0.03em",
            lineHeight: 1.12,
            color: dark ? "#F9FAFB" : "#131314",
            maxWidth: 660,
          }}
        >
          Experience liftoff with Asahimas Maintenance OS
        </motion.h1>

        {/* Compact Translucent Sign-In Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          style={{
            width: "100%",
            maxWidth: 400,
            textAlign: "left",
            background: dark ? "rgba(17, 24, 39, 0.82)" : "rgba(255, 255, 255, 0.84)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            borderRadius: 22,
            padding: "26px 26px 22px",
            boxShadow: "var(--shadow-float)",
            border: "1px solid var(--border-card)",
          }}
        >
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
            <div className="field">
              <label htmlFor="login-username">Username</label>
              <input
                id="login-username"
                className="gm-input"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  id="login-password"
                  type={showPw ? "text" : "password"}
                  className="gm-input"
                  style={{ paddingRight: 40 }}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  style={{
                    position: "absolute",
                    right: 8,
                    top: "50%",
                    transform: "translateY(-50%)",
                    border: "none",
                    background: "transparent",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    display: "flex",
                    padding: 4,
                  }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                key={error}
                role="alert"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: [0, -5, 5, -3, 0] }}
                transition={{ duration: 0.3 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "9px 12px",
                  borderRadius: 10,
                  background: "var(--pill-err-bg)",
                  color: "var(--pill-err-fg)",
                  fontSize: 12.5,
                  fontWeight: 500,
                }}
              >
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </motion.div>
            )}

            <button
              type="submit"
              className="gm-btn gm-btn-aurora"
              style={{ width: "100%", padding: "11px 16px", marginTop: 4 }}
              disabled={loading}
            >
              {loading && <Loader2 size={15} className="spin" />}
              <span>{loading ? "Signing in..." : "Sign in"}</span>
            </button>
          </form>
        </motion.div>

        <div
          style={{
            marginTop: 20,
            textAlign: "center",
            fontSize: 11.5,
            color: "var(--text-muted)",
          }}
        >
          © {new Date().getFullYear()} PT Asahimas Flat Glass Tbk — M. Fadlan Alamsyah - Maintenance Float RMBP Engineering. All rights reserved.
        </div>
      </div>
    </motion.div>
  );
}
