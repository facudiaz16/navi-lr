
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LockKeyhole, Eye, EyeOff } from "lucide-react";
import { resetPassword } from "../services/api";
import "../styles/components/resetPassword.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!token) {
      setError("El enlace de recuperación no es válido.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

    if (!passwordRegex.test(password)) {
      setError(
        "La contraseña debe tener al menos 8 caracteres e incluir mayúscula, minúscula, número y carácter especial."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await resetPassword({
        token,
        password,
      });

      setMessage(
        response.message || "Tu contraseña se actualizó correctamente."
      );

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/login");
      }, 2500);
    } catch (err) {
      setError(
        err.message || "No se pudo restablecer la contraseña."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="reset-password-page">
      <div className="reset-password-card">
        <div className="reset-password-icon">
          <LockKeyhole size={28} />
        </div>

        <h1>Crear nueva contraseña</h1>

        <p>
          Elegí una nueva contraseña para recuperar el acceso a tu cuenta.
        </p>

        {!token ? (
          <div className="reset-password-error">
            El enlace de recuperación no es válido o está incompleto.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="reset-password">
              Nueva contraseña
            </label>

            <div className="reset-password-input">
              <input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresá tu nueva contraseña"
                required
                maxLength={128}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <label htmlFor="confirm-password">
              Confirmar contraseña
            </label>

            <div className="reset-password-input">
              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repetí tu nueva contraseña"
                required
                maxLength={128}
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword
                    ? "Ocultar contraseña"
                    : "Mostrar contraseña"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {error && (
              <div className="reset-password-error">{error}</div>
            )}

            {message && (
              <div className="reset-password-success">{message}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="reset-password-submit"
            >
              {loading ? "Actualizando..." : "Restablecer contraseña"}
            </button>
          </form>
        )}

        <Link to="/login" className="reset-password-back">
          Volver al inicio de sesión
        </Link>
      </div>
    </main>
  );
}

export default ResetPassword;
