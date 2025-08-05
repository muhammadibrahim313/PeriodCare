import React, { useState } from "react";
import "./Login.css";
import { FaGoogle } from "react-icons/fa";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../../firebase";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const msg = (err) => {
    if (!err) return "";
    if (err.code === "auth/configuration-not-found") {
      return "Auth is not fully configured. Check providers and authorized domains in Firebase.";
    }
    return err.message || "Request failed";
  };

  const googleLogin = async () => {
    try {
      setLoading(true); setError(""); setInfo("");
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate("/dashboard");
    } catch (err) {
      setError(msg(err));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const emailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return setError("Please fill in email and password");
    try {
      setLoading(true); setError(""); setInfo("");
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(msg(err));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email) return setError("Enter your email above, then click Forgot Password");
    try {
      setLoading(true); setError("");
      await sendPasswordResetEmail(auth, email);
      setInfo("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError(msg(err));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Login</h2>

        {error && <div className="alert error">{error}</div>}
        {info && <div className="alert info">{info}</div>}

        <button className="btn btn-google" onClick={googleLogin} disabled={loading}>
          <FaGoogle style={{ marginRight: 8 }} />
          {loading ? "Processing..." : "Sign in with Google"}
        </button>

        <form onSubmit={emailLogin} className="form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="right">
            <a href="#forgot" onClick={handleResetPassword}>Forgot Password?</a>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
