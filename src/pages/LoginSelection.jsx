import { useState } from "react";
import { Scale, CheckCircle2 } from "lucide-react";
import api from "../services/api";

export default function LoginSelection({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("customer"); // 'customer' atau 'lawyer'

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    fullname: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: loginData.email,
        password: loginData.password,
        role: role, 
      });

      const { token, user } = response.data;

      // PERBAIKAN KRITIS: Pastikan properti role di dalam objek user terisi sesuai portal yang dipilih
      const interceptUser = {
        ...user,
        role: user.role || role // Jika backend tidak mengirim role, pakai state 'role' dari tombol portal
      };

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(interceptUser));

      onLogin(interceptUser);
    } catch (error) {
      alert(error?.response?.data?.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      // Perbaikan: Mengirimkan data role pilihan saat registrasi
      await api.post("/auth/register", {
        fullname: registerData.fullname,
        email: registerData.email,
        password: registerData.password,
        role: role, 
      });

      alert(`Registrasi sebagai ${role} berhasil. Silakan login.`);
      setMode("login");
      setRegisterData({ fullname: "", email: "", password: "" });
    } catch (error) {
      alert(error?.response?.data?.message || "Registrasi gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-hero">
        <div className="login-brand">
          <div className="brand-mark login-brand__mark">
            <Scale size={18} />
          </div>
          <div>
            <strong>MyBiro</strong>
            <span>THE DIGITAL ARCHITECT</span>
          </div>
        </div>

        <div className="login-copy">
          <span className="eyebrow">Legal Management Platform</span>
          <h1>Sistem Konsultasi dan Manajemen Hukum Digital</h1>
          <p>
            Login sebagai lawyer atau customer menggunakan akun yang tersimpan pada database MySQL.
          </p>
        </div>

        <div className="login-trust">
          {["End-to-end encrypted", "Secure login", "Verified access"].map((item) => (
            <span key={item}>
              <CheckCircle2 size={14} />
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="login-section-grid">
        <article className="login-card">
          
          {/* PERBAIKAN: Selektor Role Kamar (Lawyer / Customer) */}
          <div className="role-selector" style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <button 
              type="button"
              className={`filter-pill ${role === "customer" ? "is-active" : ""}`}
              onClick={() => setRole("customer")}
              style={{ flex: 1, padding: "10px", borderRadius: "6px", cursor: "pointer" }}
            >
              Portal Klien (Customer)
            </button>
            <button 
              type="button"
              className={`filter-pill ${role === "lawyer" ? "is-active" : ""}`}
              onClick={() => setRole("lawyer")}
              style={{ flex: 1, padding: "10px", borderRadius: "6px", cursor: "pointer" }}
            >
              Portal Advokat (Lawyer)
            </button>
          </div>

          <div className="auth-tabs">
            <button
              className={`auth-tab ${mode === "login" ? "active" : ""}`}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              className={`auth-tab ${mode === "register" ? "active" : ""}`}
              onClick={() => setMode("register")}
            >
              Register {role === "lawyer" ? "Lawyer" : "Customer"}
            </button>
          </div>

          {mode === "login" ? (
            <form className="auth-form" onSubmit={handleLoginSubmit}>
              <h2>Login ({role.toUpperCase()})</h2>

              <div className="auth-group">
                <label>Email</label>
                <input
                  type="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  required
                />
              </div>

              <div className="auth-group">
                <label>Password</label>
                <input
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="login-card__button" disabled={loading}>
                {loading ? "Loading..." : "Login"}
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleRegisterSubmit}>
              <h2>Register {role === "lawyer" ? "Lawyer" : "Customer"}</h2>

              <div className="auth-group">
                <label>Nama Lengkap</label>
                <input
                  type="text"
                  value={registerData.fullname}
                  onChange={(e) => setRegisterData({ ...registerData, fullname: e.target.value })}
                  required
                />
              </div>

              <div className="auth-group">
                <label>Email</label>
                <input
                  type="email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                  required
                />
              </div>

              <div className="auth-group">
                <label>Password</label>
                <input
                  type="password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="login-card__button" disabled={loading}>
                {loading ? "Loading..." : "Register"}
              </button>
            </form>
          )}
        </article>
      </section>
    </main>
  );
}