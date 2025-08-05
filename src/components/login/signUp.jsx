import React, { useState } from "react";
import "./SignUp.css";
import { FaGoogle } from "react-icons/fa";
import {
  signInWithPopup,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
} from "firebase/auth";
import { auth } from "../../firebase";
import { useNavigate } from "react-router-dom";

const SignUp = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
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

  const googleSignup = async () => {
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

  const emailSignUp = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirm) return setError("Please fill in all fields");
    if (password !== confirm) return setError("Passwords do not match");
    if (password.length < 6) return setError("Password should be at least 6 characters");

    try {
      setLoading(true); setError(""); setInfo("");
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });

      try {
        await sendEmailVerification(cred.user);
        setInfo("Verification email sent. Please verify, then log in.");
      } catch (ve) {
        console.warn("Verification email failed:", ve);
        setInfo("Account created. If verification email did not arrive, you can log in and verify later.");
      }

      navigate("/login", { state: { verificationSent: true, email } });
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
        <h2 className="auth-title">Create your account</h2>

        {error && <div className="alert error">{error}</div>}
        {info && <div className="alert info">{info}</div>}

        <button className="btn btn-google" onClick={googleSignup} disabled={loading}>
          <FaGoogle style={{ marginRight: 8 }} />
          {loading ? "Processing..." : "Sign up with Google"}
        </button>

        <form onSubmit={emailSignUp} className="form">
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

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
            <label>Password (min 6)</label>
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
