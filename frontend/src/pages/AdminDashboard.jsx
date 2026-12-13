import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getAdminUsers,
  deactivateAdminUser,
  activateAdminUser,
} from "../services/api";
import "../styles/pages/adminDashboard.css";
import { Link } from "react-router-dom";


function AdminDashboard() {
  const { user, token } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
const [roleFilter, setRoleFilter] = useState("");
const [statusFilter, setStatusFilter] = useState("");


const [pagination, setPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  totalUsers: 0,
});
const [statistics, setStatistics] = useState({
  totalUsers: 0,
  totalClients: 0,
  totalProviders: 0,
  suspendedUsers: 0,
});
const [currentPage, setCurrentPage] = useState(1);

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(search);
  }, 400);

  return () => clearTimeout(timer);
}, [search]);

useEffect(() => {
  setCurrentPage(1);
}, [debouncedSearch, roleFilter, statusFilter]);

  useEffect(() => {
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminUsers(token, {
  search: debouncedSearch,
  role: roleFilter,
  status: statusFilter,
  page: currentPage,
});

setUsers(data.users);
setPagination(data.pagination);
setStatistics(data.statistics);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    loadUsers();
  }
}, [token, debouncedSearch, roleFilter, statusFilter, currentPage]);

const handleToggleUserStatus = async (item) => {
  const action = item.isActive
    ? deactivateAdminUser
    : activateAdminUser;

  const confirmation = window.confirm(
    item.isActive
      ? `¿Estás seguro de suspender a ${item.name}?`
      : `¿Querés reactivar la cuenta de ${item.name}?`
  );

  if (!confirmation) return;

  try {
    setError("");

    await action(item._id, token);

    setUsers((previousUsers) =>
      previousUsers.map((user) =>
        user._id === item._id
          ? { ...user, isActive: !user.isActive }
          : user
      )
    );
  } catch (error) {
    setError(error.message);
  }
};

  return (
  <main className="admin-dashboard">
    <header className="admin-header">
      <div>
        <Link to="/" className="admin-back-home">
  Volver a Navi LR
</Link>
        <h1>Panel de administración</h1>
        <p>Bienvenido, {user?.name}</p>
        
      </div>
    </header>
    <section className="admin-stats">
  <article className="admin-stat-card">
    <span>Total de usuarios</span>
    <strong>{statistics.totalUsers}</strong>
  </article>

  <article className="admin-stat-card">
    <span>Clientes</span>
    <strong>{statistics.totalClients}</strong>
  </article>

  <article className="admin-stat-card">
    <span>Proveedores</span>
    <strong>{statistics.totalProviders}</strong>
  </article>

  <article className="admin-stat-card">
    <span>Cuentas suspendidas</span>
    <strong>{statistics.suspendedUsers}</strong>
  </article>
</section>
    <section className="admin-users">
        <div className="admin-filters">
  <input
    type="text"
    placeholder="Buscar por nombre o correo..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />

  <select
    value={roleFilter}
    onChange={(e) => setRoleFilter(e.target.value)}
  >
    <option value="">Todos los roles</option>
    <option value="client">Clientes</option>
    <option value="provider">Proveedores</option>
    <option value="admin">Administradores</option>
  </select>

  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option value="">Todos los estados</option>
    <option value="active">Activos</option>
    <option value="inactive">Suspendidos</option>
  </select>
</div>
      <div className="admin-section-header">
        <h2>Usuarios registrados</h2>
        <span>{pagination.totalUsers} usuarios encontrados</span>
      </div>

      {loading && <p>Cargando usuarios...</p>}

      {error && <p className="admin-error">{error}</p>}

      {!loading && !error && (
        <div className="admin-users-list">
          {users.length === 0 ? (
            <p>No hay usuarios registrados.</p>
          ) : (
            users.map((item) => (
              <article className="admin-user-card" key={item._id}>
                <div className="admin-user-info">
                  <h3>{item.name}</h3>

<p>{item.email}</p>

<p>
  Teléfono: {item.phone || "No especificado"}
</p>

<p>
  Rol: {
    item.role === "client"
      ? "Cliente"
      : item.role === "provider"
        ? "Proveedor"
        : "Administrador"
  }
</p>

<p>
  Registrado: {
    new Date(item.createdAt).toLocaleDateString("es-AR")
  }
</p>

<span className={item.isActive ? "active" : "inactive"}>
  {item.isActive ? "Activo" : "Suspendido"}
</span>
<Link
  to={`/admin/usuarios/${item._id}`}
  className="admin-user-detail-link"
>
  Ver perfil completo
</Link>
                </div>

                {item.role !== "admin" && (
                  <button
                    className="admin-user-action"
                    onClick={() => handleToggleUserStatus(item)}
                  >
                    {item.isActive ? "Suspender cuenta" : "Reactivar cuenta"}
                  </button>
                )}
              </article>
            ))
          )}
        </div>
      )}
      {!loading && pagination.totalPages > 1 && (
  <div className="admin-pagination">
    <button
      onClick={() => setCurrentPage((page) => page - 1)}
      disabled={currentPage === 1}
    >
      Anterior
    </button>

    <span>
      Página {pagination.currentPage} de {pagination.totalPages}
    </span>

    <button
      onClick={() => setCurrentPage((page) => page + 1)}
      disabled={currentPage === pagination.totalPages}
    >
      Siguiente
    </button>
  </div>
)}
    </section>
  </main>
);
}

export default AdminDashboard;