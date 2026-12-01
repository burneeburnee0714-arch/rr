import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// Хөтөчийн хаягаас автоматаар авна (localhost эсвэл 192.168.x.x аль нь ч ажиллана)
const API_URL = `http://${window.location.hostname}:5000`;

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      setError("Email болон нууц үгээ оруулна уу.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      let data: any = {};
      try {
        data = await res.json();
      } catch {
        // JSON биш хариу ирсэн бол хоосон үлдээнэ
      }

      if (!res.ok) {
        setError(data.message || "Нэвтрэхэд алдаа гарлаа.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("auth", "true");
      navigate("/");
    } catch {
      setError("Server-тэй холбогдож чадсангүй.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "80px auto" }}>
      <div className="card">
        <h1>Login</h1>
        <p className="muted">Email</p>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <p className="muted">Password</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        {error ? <p style={{ color: "#dc2626" }}>{error}</p> : null}
        <p>
          <button className="btn primary" onClick={submit} disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </p>
        <p className="muted">
          Бүртгэлгүй юу? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}