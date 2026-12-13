
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";

function RegisterSuccess() {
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
            ¡BIENVENIDO A NAVI LR!
          </span>

          <h1>¡Tu cuenta fue creada!</h1>

          <p>
            Ya formás parte de nuestra comunidad.
            Ahora podés iniciar sesión y comenzar a
            descubrir todo lo que Navi LR tiene para ofrecerte.
          </p>

          <Link to="/login" className="auth-submit success-button">
            Iniciar sesión
            <ArrowRight size={19} />
          </Link>

          <Link to="/" className="auth-back-home">
            Volver al inicio
          </Link>
        </div>
      </section>
    </main>
  );
}

export default RegisterSuccess;
