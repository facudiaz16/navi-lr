
import { useState } from "react";
import { LockKeyhole, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { changePassword } from "../../services/api";
import "../../styles/components/changePassword.css";

function ChangePassword() {
  const { token, logout } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const data = await changePassword(
        { currentPassword, newPassword },
        token
      );

      setMessage(data.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        logout();
      }, 2000);
    } catch (error) {
      setError(error.message || "No se pudo cambiar la contraseña.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="change-password-card">
      <div className="change-password-heading">
        <LockKeyhole size={21} />
        <div>
          <h3>Cambiar contraseña</h3>
          <p>Actualizá tu contraseña para proteger tu cuenta.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="change-password-field">
          <label htmlFor="currentPassword">Contraseña actual</label>
          <input
            id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <div className="change-password-field">
          <label htmlFor="newPassword">Nueva contraseña</label>
          <input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <div className="change-password-field">
          <label htmlFor="confirmPassword">Confirmar nueva contraseña</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        {message && (
          <div className="change-password-feedback success">
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="change-password-feedback error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Actualizando..." : "Cambiar contraseña"}
        </button>
      </form>
    </section>
  );
}

export default ChangePassword;
