
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getAdminUserById,
  deactivateAdminUser,
  activateAdminUser,
} from "../services/api";
import "../styles/pages/adminUserDetail.css";

function AdminUserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);

const handleToggleStatus = async () => {
  const action = user.isActive ? deactivateAdminUser : activateAdminUser;

  const confirmation = window.confirm(
    user.isActive
      ? `¿Estás seguro de suspender a ${user.name}?`
      : `¿Querés reactivar la cuenta de ${user.name}?`
  );

  if (!confirmation) return;

  try {
    setActionLoading(true);
    setError("");

    await action(user._id, token);

    setUser((previousUser) => ({
      ...previousUser,
      isActive: !previousUser.isActive,
    }));
  } catch (error) {
    setError(error.message);
  } finally {
    setActionLoading(false);
  }
};

  useEffect(() => {
    const loadUser = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminUserById(id, token);
        setUser(data.user);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (token && id) {
      loadUser();
    }
  }, [id, token]);

  const getRoleName = (role) => {
    const roles = {
      client: "Cliente",
      provider: "Proveedor",
      admin: "Administrador",
    };

    return roles[role] || "Sin especificar";
  };

  return (
    <main className="admin-user-detail">
      <button
        className="admin-detail-back"
        onClick={() => navigate("/admin")}
      >
        Volver al panel
      </button>

      <header className="admin-detail-header">
        <div>
          <h1>Detalle del usuario</h1>
          <p>Información y datos de la cuenta registrada.</p>
        </div>
      </header>

      {loading && <p>Cargando información...</p>}

      {error && <p className="admin-detail-error">{error}</p>}

      {!loading && !error && user && (
        <section className="admin-detail-card">
          <div className="admin-detail-profile">
            <div className="admin-detail-avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>{user.name}</h2>
              <p>{user.email}</p>
            </div>

            <span className={user.isActive ? "active" : "inactive"}>
              {user.isActive ? "Activo" : "Suspendido"}
            </span>
            {user.role !== "admin" && (
  <button
    className={`admin-detail-action ${
      user.isActive ? "suspend" : "reactivate"
    }`}
    onClick={handleToggleStatus}
    disabled={actionLoading}
  >
    {actionLoading
      ? "Procesando..."
      : user.isActive
        ? "Suspender cuenta"
        : "Reactivar cuenta"}
  </button>
)}
          </div>

          <div className="admin-detail-information">
            <h3>Información general</h3>

            <div className="admin-detail-grid">
              <div>
                <span>Nombre completo</span>
                <p>{user.name || "No especificado"}</p>
              </div>

              <div>
                <span>Correo electrónico</span>
                <p>{user.email || "No especificado"}</p>
              </div>

              <div>
                <span>Teléfono</span>
                <p>{user.phone || "No especificado"}</p>
              </div>

              <div>
                <span>Rol de usuario</span>
                <p>{getRoleName(user.role)}</p>
              </div>

              <div>
                <span>Fecha de registro</span>
                <p>
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("es-AR")
                    : "No disponible"}
                </p>
              </div>

              <div>
                <span>Dirección</span>
                <p>{user.address || "No especificada"}</p>
              </div>
            </div>
          </div>

          {user.description && (
            <div className="admin-detail-description">
              <h3>Descripción del perfil</h3>
              <p>{user.description}</p>
            </div>
          )}

          {user.workZones?.length > 0 && (
            <div className="admin-detail-description">
              <h3>Zonas de trabajo</h3>
              <p>{user.workZones.join(", ")}</p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default AdminUserDetail;
