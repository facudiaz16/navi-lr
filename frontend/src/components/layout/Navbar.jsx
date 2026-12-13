
import { useState } from "react";
import {
  UserRound,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Notifications from "./Notifications";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" onClick={closeMenu}>
        <img src="/navi-lr1.png" alt="Navi LR" />
      </Link>

      {/* Navegación de escritorio */}
      <nav className="navbar-links">
        <Link to="/">Inicio</Link>
        <a href="/#categorias">Categorías</a>
        <a href="/#servicios">Servicios</a>
      </nav>

      <div className="navbar-actions">
        {isAuthenticated ? (
          <>
            <span className="navbar-user">
              Hola, {user?.name}
            </span>
            <Notifications />
            {user?.role === "admin" && (
  <>
    <Link to="/admin" className="login-button">
      <LayoutDashboard size={18} />
      Panel admin
    </Link>

    <Link to="/admin/servicios" className="login-button">
      Servicios
    </Link>
  </>
)}
            {user?.role === "provider" && (
              <Link to="/proveedor/panel" className="login-button">
                <LayoutDashboard size={18} />
                Mi panel
              </Link>
            )}

            {user?.role === "client" && (
              <>
                <Link to="/cliente/panel" className="login-button">
                  <LayoutDashboard size={18} />
                  Mi cuenta
                </Link>

                <Link to="/cliente/favoritos" className="login-button">
                  Mis favoritos
                </Link>
              </>
            )}

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Salir
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-button">
              <UserRound size={18} />
              Iniciar sesión
            </Link>

            <Link to="/registro" className="register-button">
              Registrarse
            </Link>
          </>
        )}
      </div>

      {/* Botón hamburguesa */}
      <button
        type="button"
        className="menu-button"
        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Menú móvil */}
      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          <nav className="mobile-nav">
            <Link to="/" onClick={closeMenu}>
              Inicio
            </Link>

            <a href="/#categorias" onClick={closeMenu}>
              Categorías
            </a>

            <a href="/#servicios" onClick={closeMenu}>
              Servicios
            </a>
          </nav>

          <div className="mobile-actions">
            {isAuthenticated ? (
              <>
                <span className="navbar-user">
                  Hola, {user?.name}
                </span>
                {user?.role === "admin" && (
  <>
    <Link to="/admin" onClick={closeMenu}>
      <LayoutDashboard size={18} />
      Panel de administración
    </Link>

    <Link to="/admin/servicios" onClick={closeMenu}>
      Servicios
    </Link>
  </>
)}

                {user?.role === "provider" && (
                  <Link to="/proveedor/panel" onClick={closeMenu}>
                    <LayoutDashboard size={18} />
                    Mi panel
                  </Link>
                )}

                {user?.role === "client" && (
                  <>
                    <Link to="/cliente/panel" onClick={closeMenu}>
                      <LayoutDashboard size={18} />
                      Mi cuenta
                    </Link>

                    <Link to="/cliente/favoritos" onClick={closeMenu}>
                      Mis favoritos
                    </Link>
                  </>
                )}

                <button type="button" onClick={handleLogout}>
                  <LogOut size={18} />
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu}>
                  <UserRound size={18} />
                  Iniciar sesión
                </Link>

                <Link to="/registro" onClick={closeMenu}>
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
