
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";
import { registerUser } from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "client",
    inviteCode: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Requisitos de contraseña en tiempo real
  const passwordChecks = [
    {
      label: "Al menos 8 caracteres",
      valid: formData.password.length >= 8,
    },
    {
      label: "Una letra mayúscula",
      valid: /[A-Z]/.test(formData.password),
    },
    {
      label: "Una letra minúscula",
      valid: /[a-z]/.test(formData.password),
    },
    {
      label: "Al menos un número",
      valid: /[0-9]/.test(formData.password),
    },
    {
      label: "Un carácter especial",
      valid: /[^A-Za-z0-9\s]/.test(formData.password),
    },
  ];

  const passwordIsValid = passwordChecks.every(
    (check) => check.valid
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    if (e.target.name === "password") {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!passwordIsValid) {
      setError("La contraseña todavía no cumple todos los requisitos.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await registerUser(formData);

      navigate("/registro-exitoso");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-container auth-register-container">

        {/* Panel de marca */}
        <div className="auth-brand-panel">
          <Link to="/" className="auth-brand-logo">
            <img src="/navi-lr1.png" alt="Navi LR" />
            <span>Navi LR</span>
          </Link>

          <div className="auth-brand-content">
            <span className="auth-brand-tag">
              FORMÁ PARTE DE NAVI LR
            </span>

            <h1>
              Tu próximo paso
              <span> empieza acá.</span>
            </h1>

            <p>
              Creá tu cuenta y empezá a conectar con personas,
              profesionales y servicios de tu comunidad.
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
              <span>UNITE A NUESTRA COMUNIDAD</span>
              <h2>Crear cuenta</h2>
              <p>Completá tus datos para comenzar.</p>
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            {/* Nombre */}
            <div className="auth-field">
              <label htmlFor="name">Nombre completo</label>

              <div className="auth-input-wrapper">
                <UserRound size={19} />
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Tu nombre"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={2}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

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
                  placeholder="Creá una contraseña segura"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  autoComplete="new-password"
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

              {/* Requisitos en tiempo real */}
              <div className="password-requirements">
                <span className="password-requirements-title">
                  Tu contraseña debe contener:
                </span>

                <div className="password-checks">
                  {passwordChecks.map((check) => (
                    <div
                      key={check.label}
                      className={`password-check ${
                        check.valid ? "valid" : ""
                      }`}
                    >
                      <span>
                        {check.valid ? "✓" : "○"}
                      </span>
                      {check.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Teléfono */}
            <div className="auth-field">
              <label htmlFor="phone">Teléfono</label>

              <div className="auth-input-wrapper">
                <Phone size={19} />
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  placeholder="Tu número de teléfono"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                />
              </div>
            </div>

            {/* Código de invitación */}
<div className="auth-field">
  <label htmlFor="inviteCode">Código de invitación</label>

  <div className="auth-input-wrapper">
    <Lock size={19} />
    <input
      id="inviteCode"
      type="text"
      name="inviteCode"
      placeholder="Ingresá tu código de invitación"
      value={formData.inviteCode}
      onChange={handleChange}
      autoComplete="off"
      required
    />
  </div>

  <small>
    Necesitás un código para registrarte durante nuestra beta.
  </small>
</div>

            {/* Tipo de cuenta */}
            <div className="auth-field">
              <label htmlFor="role">
                ¿Cómo querés usar Navi LR?
              </label>

              <div className="auth-input-wrapper auth-select-wrapper">
                <BriefcaseBusiness size={19} />

                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="client">
                    Quiero contratar servicios
                  </option>
                  <option value="provider">
                    Quiero ofrecer mis servicios
                  </option>
                </select>
              </div>
            </div>

            {/* Botón */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? (
                "Creando cuenta..."
              ) : (
                <>
                  Crear mi cuenta
                  <ArrowRight size={19} />
                </>
              )}
            </button>

            <p className="auth-switch">
              ¿Ya tenés una cuenta?
              <Link to="/login"> Iniciar sesión</Link>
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

export default Register;
