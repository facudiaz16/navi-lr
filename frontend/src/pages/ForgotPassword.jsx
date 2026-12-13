
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { forgotPassword } from "../services/api";
import "../styles/components/forgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await forgotPassword(email);

      setMessage(
        response.message ||
          "Si existe una cuenta con ese correo, recibirás instrucciones para recuperar tu contraseña."
      );

      setEmail("");
    } catch (err) {
      setError(
        err.message || "No se pudo procesar la solicitud."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="forgot-password-page">
      <section className="forgot-password-card">
        <div className="forgot-password-icon">
          <Mail size={28} />
        </div>

        <h1>Recuperar contraseña</h1>

        <p>
          Ingresá el correo electrónico asociado a tu cuenta
          y te enviaremos las instrucciones para recuperar el acceso.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="forgot-email">
            Correo electrónico
          </label>

          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ejemplo@correo.com"
            autoComplete="email"
            required
          />

          {error && (
            <div className="forgot-password-feedback error">
              {error}
            </div>
          )}

          {message && (
            <div className="forgot-password-feedback success">
              <CheckCircle2 size={18} />
              <span>{message}</span>
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Enviando..." : "Enviar instrucciones"}
          </button>
        </form>

        <Link to="/login" className="forgot-password-back">
          <ArrowLeft size={17} />
          Volver al inicio de sesión
        </Link>
      </section>
    </main>
  );
}

export default ForgotPassword;
