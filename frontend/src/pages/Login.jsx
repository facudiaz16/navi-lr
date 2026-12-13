
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { loginUser } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  // Redirigir después de mostrar la confirmación
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      navigate("/");
    }, 1800);

    return () => clearTimeout(timer);
  }, [success, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const data = await loginUser(formData);

      login(data.user, data.token);

if (data.user.role === "provider") {
  navigate("/proveedor/panel", { replace: true });
} else {
  navigate("/cliente/panel", { replace: true });
}
    } catch (error) {
      const message = error.message?.toLowerCase() || "";

      if (
        message.includes("contraseña") ||
        message.includes("password")
      ) {
        setError("La contraseña ingresada es incorrecta.");
      } else if (
        message.includes("usuario") ||
        message.includes("correo") ||
        message.includes("email") ||
        message.includes("no encontrado")
      ) {
        setError("No encontramos una cuenta con ese correo electrónico.");
      } else {
        setError(
          error.message || "No se pudo iniciar sesión. Intentá nuevamente."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Pantalla de bienvenida
  if (success) {
    return (
      <main className="auth-page">
        <section className="success-container">
          <Link to="/" className="auth-brand-logo">
            <img src="/navi-lr1.png" alt="Navi LR" />
            <span>Navi LR</span>
          </Link>

          <div className="success-content">
            <div className="success-icon">
              <CheckCircle2 size={54} />
            </div>

            <span className="auth-brand-tag">
              ¡QUÉ BUENO TENERTE DE VUELTA!
            </span>

            <h1>¡Sesión iniciada!</h1>

            <p>
              Accediste correctamente a tu cuenta.
              Estamos preparando todo para vos.
            </p>

            <span className="login-redirect-message">
              Redirigiendo...
            </span>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-container">

        {/* Panel de marca */}
        <div className="auth-brand-panel">
          <Link to="/" className="auth-brand-logo">
            <img src="/navi-lr1.png" alt="Navi LR" />
            <span>Navi LR</span>
          </Link>

          <div className="auth-brand-content">
            <span className="auth-brand-tag">
              TU COMUNIDAD LOCAL
            </span>

            <h1>
              Encontrá lo que necesitás.
              <span> Conectá con tu comunidad.</span>
            </h1>

            <p>
              Descubrí profesionales y servicios cerca tuyo.
              En Navi LR, encontrar soluciones locales es más fácil.
            </p>

            <div className="auth-brand-illustration">
              <img src="/navi-lr1.png" alt="Navi LR" />
            </div>
          </div>

          <span className="auth-brand-footer">
            Conectando La Rioja, un servicio a la vez.
          </span>
        </div>

        {/* Formulario */}
        <div className="auth-form-panel">
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-heading">
              <span>BIENVENIDO DE NUEVO</span>
              <h2>Iniciar sesión</h2>
              <p>Ingresá tus datos para acceder a tu cuenta.</p>
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            {/* Correo */}
            <div className="auth-field">
              <label htmlFor="email">Correo electrónico</label>

              <div className="auth-input-wrapper">
                <Mail size={19} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="ejemplo@correo.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Contraseña */}
            <div className="auth-field">
              <label htmlFor="password">Contraseña</label>

              <div className="auth-input-wrapper">
                <Lock size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Ingresá tu contraseña"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>
             <div className="login-forgot-password">
              <Link to="/recuperar-password">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>


            {/* Botón */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? (
                "Verificando tus datos..."
              ) : (
                <>
                  Ingresar a mi cuenta
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <p className="auth-switch">
              ¿Todavía no tenés cuenta?
              <Link to="/registro"> Registrate gratis</Link>
            </p>

            <Link to="/" className="auth-back-home">
              Volver al inicio
            </Link>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Login;
