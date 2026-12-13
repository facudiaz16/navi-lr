
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getAdminServices,
  deactivateAdminService,
  activateAdminService,
} from "../services/api";
import "../styles/pages/adminServices.css";

function AdminServices() {
  const { token } = useAuth();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

const handleToggleServiceStatus = async (service) => {
  const action = service.isActive
    ? deactivateAdminService
    : activateAdminService;

  const confirmation = window.confirm(
    service.isActive
      ? `¿Estás seguro de desactivar "${service.title}"?`
      : `¿Querés reactivar "${service.title}"?`
  );

  if (!confirmation) return;

  try {
    setActionLoading(service._id);
    setError("");

    await action(service._id, token);

    setServices((previousServices) =>
      previousServices.map((item) =>
        item._id === service._id
          ? { ...item, isActive: !item.isActive }
          : item
      )
    );
  } catch (error) {
    setError(error.message);
  } finally {
    setActionLoading(null);
  }
};
  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalServices: 0,
  });

  const [statistics, setStatistics] = useState({
  totalServices: 0,
  activeServices: 0,
  inactiveServices: 0,
  recentServices: 0,
});

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, categoryFilter, statusFilter]);

  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminServices(token, {
          search: debouncedSearch,
          category: categoryFilter,
          status: statusFilter,
          page: currentPage,
        });

        setServices(data.services);
        setPagination(data.pagination);
        setStatistics(data.statistics);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      loadServices();
    }
  }, [token, debouncedSearch, categoryFilter, statusFilter, currentPage]);

  const getCategoryName = (category) => {
    const categories = {
      plomeria: "Plomería",
      electricidad: "Electricidad",
      jardineria: "Jardinería",
      limpieza: "Limpieza",
      construccion: "Construcción",
      reparaciones: "Reparaciones",
      clases: "Clases",
      otros: "Otros",
    };

    return categories[category] || "Otros";
  };

  return (
    <main className="admin-services">
      <Link to="/admin" className="admin-services-back">
        Volver al panel
      </Link>

      <header className="admin-services-header">
        <h1>Gestión de servicios</h1>
        <p>Administrá las publicaciones de Navi LR.</p>
      </header>
      <section className="admin-services-stats">
  <article className="admin-services-stat-card">
    <span>Total de servicios</span>
    <strong>{statistics.totalServices}</strong>
  </article>

  <article className="admin-services-stat-card">
    <span>Servicios activos</span>
    <strong>{statistics.activeServices}</strong>
  </article>

  <article className="admin-services-stat-card">
    <span>Servicios desactivados</span>
    <strong>{statistics.inactiveServices}</strong>
  </article>

  <article className="admin-services-stat-card">
    <span>Publicados últimos 7 días</span>
    <strong>{statistics.recentServices}</strong>
  </article>
</section>

      <section className="admin-services-content">
        <div className="admin-services-filters">
          <input
            type="text"
            placeholder="Buscar por título..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            <option value="plomeria">Plomería</option>
            <option value="electricidad">Electricidad</option>
            <option value="jardineria">Jardinería</option>
            <option value="limpieza">Limpieza</option>
            <option value="construccion">Construcción</option>
            <option value="reparaciones">Reparaciones</option>
            <option value="clases">Clases</option>
            <option value="otros">Otros</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Desactivados</option>
          </select>
        </div>

        <div className="admin-services-section-header">
          <h2>Publicaciones registradas</h2>
          <span>{pagination.totalServices} servicios encontrados</span>
        </div>

        {loading && <p>Cargando servicios...</p>}

        {error && <p className="admin-services-error">{error}</p>}

        {!loading && !error && (
          <div className="admin-services-list">
            {services.length === 0 ? (
              <p>No hay servicios registrados.</p>
            ) : (
              services.map((service) => (
                <article className="admin-service-card" key={service._id}>
                  <div>
                    <h3>{service.title}</h3>

                    <p>{service.description}</p>

                    <span>{getCategoryName(service.category)}</span>

                    <p>
                      Proveedor: {service.provider?.name || "No disponible"}
                    </p>

                    <p>
                      Precio:{" "}
                      {service.priceType === "negotiable"
                        ? "A convenir"
                        : `$${service.price}`}
                    </p>

                    <span className={service.isActive ? "active" : "inactive"}>
                      {service.isActive ? "Activo" : "Desactivado"}
                    </span>
                    <Link
  to={`/admin/servicios/${service._id}`}
  className="admin-service-detail-link"
>
  Ver detalle completo
</Link>
                    <button
  className={`admin-service-action ${
    service.isActive ? "deactivate" : "activate"
  }`}
  onClick={() => handleToggleServiceStatus(service)}
  disabled={actionLoading === service._id}
>
  {actionLoading === service._id
    ? "Procesando..."
    : service.isActive
      ? "Desactivar publicación"
      : "Reactivar publicación"}
</button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="admin-services-pagination">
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

export default AdminServices;
