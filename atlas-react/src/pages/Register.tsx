import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = `http://${window.location.hostname}:5000`;

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setError("Бүх талбарыг бөглөнө үү.");
      return;
    }
    if (password.length < 6) {
      setError("Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      let data: any = {};
      try {
        data = await res.json();
      } catch {}

      if (!res.ok) {
        setError(data.message || "Бүртгүүлэхэд алдаа гарлаа.");
        return;
      }

      // Backend token буцаавал шууд нэвтэрнэ, үгүй бол Login руу шилжинэ
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("auth", "true");
        navigate("/");
      } else {
        navigate("/login");
      }
    } catch {
      setError("Server-тэй холбогдож чадсангүй.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "80px auto" }}>
      <div className="card">
        <h1>Register</h1>
        <p className="muted">Name</p>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <p className="muted">Email</p>
        <input value={email} onChange={(e) => setEmail(e.target.value)} />
        <p className="muted">Password (6+ тэмдэгт)</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        {error ? <p style={{ color: "#dc2626" }}>{error}</p> : null}
        <p>
          <button className="btn primary" onClick={submit} disabled={loading}>
            {loading ? "Бүртгэж байна..." : "Register"}
          </button>
        </p>
        <p className="muted">
          Бүртгэлтэй юу? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}