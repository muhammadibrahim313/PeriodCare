import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
// Keep your other component imports if they exist
// import DashboardBlogCard from "../Sections/DashboardBlogCard";
// import Modal from "../Modal/Modal";

const Dashboard = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [size, setSize] = useState(0);
  const [openModel, setOpenModel] = useState(false);

  // Watch auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      setCurrentUser(user);
    });
    return () => unsub();
  }, [navigate]);

  // Watch blogs of the current user
  useEffect(() => {
    if (!currentUser?.uid) return;
    const colRef = collection(db, "blogs", currentUser.uid, "blog");
    const unsub = onSnapshot(
      colRef,
      (snap) => {
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setBlogs(rows);
        setSize(rows.length);
      },
      (err) => {
        console.error("blogs onSnapshot error:", err);
      }
    );
    return () => unsub();
  }, [currentUser]);

  if (!currentUser) {
    // small guard to avoid flashing empty screen
    return (
      <div className="auth-page">
        <div className="auth-card"><p>Loading dashboard...</p></div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`Period Care | ${currentUser.displayName || "User"} Dashboard`}</title>
      </Helmet>

      <div className="d-flex flex-column flex-lg-row h-lg-full bg-surface-secondary">
        {/* Sidebar */}
        <nav className="navbar show navbar-vertical h-lg-screen navbar-expand-lg px-0 py-3 navbar-light bg-white border-bottom border-bottom-lg-0 border-end-lg">
          <div className="container-fluid">
            <div style={{ marginLeft: 10 }}>
              <img
                width={70}
                height={70}
                style={{ borderRadius: "100%" }}
                src={
                  currentUser.photoURL ||
                  "https://user-images.githubusercontent.com/86917304/189530487-4f2eba29-9268-4801-9f4f-b2a9b03948a1.png"
                }
                alt="avatar"
              />
              <span
                style={{
                  fontSize: "1.2rem",
                  fontWeight: 700,
                  paddingLeft: 16,
                  color: "#F65AA8",
                }}
              >
                {currentUser.displayName || "User"}
              </span>
            </div>

            <div className="collapse navbar-collapse" id="sidebarCollapse">
              <ul className="navbar-nav">
                <li className="nav-item">
                  <Link className="nav-link" to={"/dashboard"}>
                    <i className="bi bi-house"></i> Home
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to={"/track"}>
                    <i className="bi bi-bookmarks"></i> Period Tracker
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to={"/nearclinic"}>
                    <i className="bi bi-cart-plus"></i> Nearest Pharmacy
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to={"/nearhospital"}>
                    <i className="bi bi-file-medical"></i> Nearest Hospital
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to={"/moodybot"}>
                    <i className="bi bi-emoji-smile"></i> Moody Bot
                  </Link>
                </li>
              </ul>
              <hr className="navbar-divider my-5 opacity-20" />
              <ul className="navbar-nav">
                <li className="nav-item" style={{ cursor: "pointer" }}>
                  <a className="nav-link" href="#logout" onClick={() => signOut(auth)}>
                    <i className="bi bi-box-arrow-left"></i> Logout
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {/* Main */}
        <div className="h-screen flex-grow-1 overflow-y-lg-auto">
          <header className="bg-surface-primary border-bottom pt-6">
            <div className="container-fluid">
              <div className="row align-items-center">
                <div className="col-sm-6 col-12 mb-4 mb-sm-0">
                  <h1 className="h2 mb-0 ls-tight" style={{ color: "#5C60F5" }}>
                    {`Hello, ${currentUser.displayName || "there"}`}
                  </h1>
                </div>
              </div>
            </div>
          </header>

          <main className="py-6 bg-surface-secondary">
            <div className="container-fluid">
              <div className="row g-6 mb-6">
                <div className="col-xl-3 col-sm-6 col-12">
                  <div className="card shadow border-0">
                    <div className="card-body">
                      <span className="h6 text-muted d-block mb-2">Blog Published</span>
                      <span className="h3 font-bold mb-0">{size}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Render blogs quickly so the page is not blank */}
              <div className="card shadow border-0">
                <div className="card-body">
                  <h5 className="mb-3">Your latest posts</h5>
                  {blogs.length === 0 ? (
                    <p className="text-muted">No posts yet.</p>
                  ) : (
                    <ul style={{ paddingLeft: 16 }}>
                      {blogs.slice(0, 5).map((b) => (
                        <li key={b.id}>{b.title || "Untitled post"}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
