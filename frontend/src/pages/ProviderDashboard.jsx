
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Plus,
  BriefcaseBusiness,
  CheckCircle2,
  PauseCircle,
  Pencil,
  Power,
  MapPin,
  Wallet,
  AlertCircle,
  Search,
  CalendarDays,
  UserRound,
  MessageSquare,
  Check,
  X,
  UserSearch,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getMyServices,
  deleteService,
  reactivateService,
  getReceivedServiceRequests,
  updateServiceRequestStatus,
  getArchivedServiceRequests,
  archiveServiceRequest,
} from "../services/api";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/components/request-highlight.css";
import "../styles/components/archived-requests.css";

const categoryLabels = {
  plomeria: "Plomería",
  electricidad: "Electricidad",
  jardineria: "Jardinería",
  limpieza: "Limpieza",
  construccion: "Construcción",
  reparaciones: "Reparaciones",
  clases: "Clases particulares",
  otros: "Otros servicios",
};

function ProviderDashboard() {
  const { user, token } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [requestActionLoading, setRequestActionLoading] = useState("");
  const [archivedRequests, setArchivedRequests] = useState([]);
const [showArchived, setShowArchived] = useState(false);
const [loadingArchived, setLoadingArchived] = useState(false);
const [archivedPage, setArchivedPage] = useState(1);
const [archivedTotalPages, setArchivedTotalPages] = useState(1);
const [archivedTotalRequests, setArchivedTotalRequests] = useState(0);

  const [searchParams] = useSearchParams();
const highlightedRequestId = searchParams.get("solicitud");

  useEffect(() => {
    let cancelled = false;

    const loadServices = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyServices(token);

        if (!cancelled) {
          setServices(data.services || []);
        }
      } catch (error) {
        if (!cancelled) {
          setError(error.message || "No se pudieron cargar tus servicios.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (token) {
      loadServices();
    }

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
  let cancelled = false;

  const loadRequests = async () => {
    try {
      setRequestsLoading(true);
      setRequestsError("");

      const data = await getReceivedServiceRequests(token);

      if (!cancelled) {
        setRequests(
          Array.isArray(data) ? data : data.requests || []
        );
      }
    } catch (error) {
      if (!cancelled) {
        setRequestsError(
          error.message || "No se pudieron cargar las solicitudes."
        );
      }
    } finally {
      if (!cancelled) {
        setRequestsLoading(false);
      }
    }
  };

  if (token) {
    loadRequests();
  }

  return () => {
    cancelled = true;
  };
}, [token]);

useEffect(() => {
  if (!highlightedRequestId || requests.length === 0) return;

  const element = document.getElementById(
    `solicitud-${highlightedRequestId}`
  );

  element?.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}, [highlightedRequestId, requests]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "¿Estás seguro de que querés desactivar este servicio?"
    );

    if (!confirmDelete) return;

    try {
      setActionLoading(id);
      setError("");

      await deleteService(id, token);

      setServices((prev) =>
        prev.map((service) =>
          service._id === id
            ? { ...service, isActive: false }
            : service
        )
      );
    } catch (error) {
      setError(error.message || "No se pudo desactivar el servicio.");
    } finally {
      setActionLoading("");
    }
  };

  const handleReactivate = async (id) => {
    try {
      setActionLoading(id);
      setError("");

      await reactivateService(id, token);

      setServices((prev) =>
        prev.map((service) =>
          service._id === id
            ? { ...service, isActive: true }
            : service
        )
      );
    } catch (error) {
      setError(error.message || "No se pudo reactivar el servicio.");
    } finally {
      setActionLoading("");
    }
  };

  const handleRequestStatus = async (id, status) => {
  try {
    setRequestActionLoading(id);
    setRequestsError("");

    await updateServiceRequestStatus(id, status, token);

    setRequests((prev) =>
      prev.map((request) =>
        request._id === id
          ? { ...request, status }
          : request
      )
    );
  } catch (error) {
    setRequestsError(
      error.message || "No se pudo actualizar la solicitud."
    );
  } finally {
    setRequestActionLoading("");
  }
};

  const activeServices = services.filter(
    (service) => service.isActive
  ).length;

  const inactiveServices = services.length - activeServices;

  const getPriceLabel = (service) => {
    if (service.priceType === "negotiable") {
      return "Precio a convenir";
    }

    const price = `$${Number(service.price).toLocaleString("es-AR")}`;

    return service.priceType === "hourly"
      ? `${price} / hora`
      : price;
  };

  const loadArchivedRequests = async (page = 1) => {
  try {
    const data = await getArchivedServiceRequests(token, page);

    setArchivedRequests(data.requests);
    setArchivedPage(data.currentPage);
    setArchivedTotalPages(Math.max(1, data.totalPages));
    setArchivedTotalRequests(data.totalRequests);
  } catch (error) {
    console.error("Error al cargar solicitudes archivadas:", error);
  }
};

const handleShowArchived = async () => {
  if (showArchived) {
    setShowArchived(false);
    return;
  }

  setShowArchived(true);
  await loadArchivedRequests(1);
};

const handleArchiveRequest = async (requestId) => {
  try {
    await archiveServiceRequest(requestId, token);

    setRequests((prev) =>
      prev.filter((request) => request._id !== requestId)
    );

    if (showArchived) {
      await loadArchivedRequests();
    }
  } catch (error) {
    console.error("Error al archivar solicitud:", error);
  }
};

  return (
    <>
      <Navbar />

      <main className="provider-dashboard-page">
        <div className="provider-dashboard-container">
          <header className="provider-welcome">
            <div>
              <span className="provider-eyebrow">
                ESPACIO DEL PROFESIONAL
              </span>

              <h1>¡Hola, {user?.name}!</h1>

              <p>
                Administrá tus publicaciones y mantené tus servicios
                actualizados.
              </p>
            </div>
            <Link
  to="/proveedor/perfil"
  className="provider-edit-button"
>
  <Pencil size={18} />
  Editar mi perfil
</Link>

            <Link
              to="/proveedor/nuevo-servicio"
              className="provider-create-button"
            >
              <Plus size={19} />
              Publicar servicio
            </Link>
          </header>

          <section className="provider-stats">
            <article className="provider-stat-card">
              <div className="provider-stat-icon">
                <BriefcaseBusiness size={21} />
              </div>

              <div>
                <span>Total de servicios</span>
                <strong>{services.length}</strong>
              </div>
            </article>

            <article className="provider-stat-card">
              <div className="provider-stat-icon provider-stat-active">
                <CheckCircle2 size={21} />
              </div>

              <div>
                <span>Servicios activos</span>
                <strong>{activeServices}</strong>
              </div>
            </article>

            <article className="provider-stat-card">
              <div className="provider-stat-icon provider-stat-inactive">
                <PauseCircle size={21} />
              </div>

              <div>
                <span>Servicios inactivos</span>
                <strong>{inactiveServices}</strong>
              </div>
            </article>
          </section>
          <section className="provider-requests-section">
  <div className="provider-section-header">
    <div>
      <h2>Solicitudes recibidas</h2>
      <button
  type="button"
  onClick={handleShowArchived}
  disabled={loadingArchived}
>
  {loadingArchived
    ? "Cargando..."
    : showArchived
      ? "Ocultar archivadas"
      : "Ver solicitudes archivadas"}
</button>
      <p>Gestioná los pedidos de tus clientes.</p>
    </div>

    <span className="provider-services-count">
      {requests.length}{" "}
      {requests.length === 1 ? "solicitud" : "solicitudes"}
    </span>
  </div>

  {requestsError && (
    <div className="provider-dashboard-error">
      <AlertCircle size={19} />
      <span>{requestsError}</span>
    </div>
  )}

  {requestsLoading && (
    <div className="provider-dashboard-message">
      Cargando solicitudes...
    </div>
  )}

  {!requestsLoading && requests.length === 0 && !requestsError && (
    <div className="provider-requests-empty">
      <MessageSquare size={28} />
      <h3>Todavía no recibiste solicitudes</h3>
      <p>Cuando un cliente solicite uno de tus servicios, aparecerá acá.</p>
    </div>
  )}

  {!requestsLoading && requests.length > 0 && (
    <div className="provider-requests-list">
      {requests.map((request) => (
        <article
  className={`provider-request-card ${
    highlightedRequestId === request._id ? "highlighted" : ""
  }`}
  key={request._id}
  id={`solicitud-${request._id}`}
>
          <div className="provider-request-header">
            <div>
              <span className="provider-request-category">
                {categoryLabels[request.service?.category] ||
                  request.service?.category}
              </span>

              <h3>{request.service?.title || "Servicio no disponible"}</h3>
            </div>

            <span className={`request-status status-${request.status}`}>
              {request.status === "pending" && "Pendiente"}
              {request.status === "accepted" && "Aceptada"}
              {request.status === "rejected" && "Rechazada"}
              {request.status === "completed" && "Completada"}
              {request.status === "cancelled" && "Cancelada"}
            </span>
          </div>

          <div className="provider-request-details">
            <div>
              <UserRound size={17} />
              <span>
                {request.client?.name || "Cliente"}
              </span>
            </div>

            <div>
              <CalendarDays size={17} />
              <span>
                {new Date(request.createdAt).toLocaleDateString("es-AR")}
              </span>
            </div>
          </div>

          <div className="provider-request-message">
            <strong>Mensaje del cliente</strong>
            <p>{request.message}</p>
          </div>

          {request.status === "pending" && (
            <div className="provider-request-actions">
              <button
                type="button"
                className="request-accept-button"
                onClick={() =>
                  handleRequestStatus(request._id, "accepted")
                }
                disabled={requestActionLoading === request._id}
              >
                <Check size={17} />
                Aceptar
              </button>

              <button
                type="button"
                className="request-reject-button"
                onClick={() =>
                  handleRequestStatus(request._id, "rejected")
                }
                disabled={requestActionLoading === request._id}
              >
                <X size={17} />
                Rechazar
              </button>
            </div>
          )}

          {request.status === "accepted" && (
            <div className="provider-request-actions">
              <button
                type="button"
                className="request-complete-button"
                onClick={() =>
                  handleRequestStatus(request._id, "completed")
                }
                disabled={requestActionLoading === request._id}
              >
                <CheckCircle2 size={17} />
                Marcar como completada
              </button>
            </div>
          )}

          {requestActionLoading === request._id && (
            <p className="request-processing">Actualizando solicitud...</p>
          )}
          {["rejected", "completed"].includes(request.status) && (
  <button
    type="button"
    className="archive-request-button"
    onClick={() => handleArchiveRequest(request._id)}
  >
    Archivar solicitud
  </button>
)}
        </article>
      ))}
        </div>
  )}

  {showArchived && (
    <div className="archived-requests">
      <h3>Solicitudes archivadas</h3>

      {archivedRequests.length === 0 ? (
        <p>No tenés solicitudes archivadas.</p>
      ) : (
        archivedRequests.map((request) => (
          <article key={request._id} className="archived-request-card">
            <h4>{request.service?.title || "Servicio no disponible"}</h4>

            <p>
              Estado: {request.status === "rejected" ? "Rechazada" : "Completada"}
            </p>

            <p>
              Cliente: {request.client?.name || "No disponible"}
            </p>

            <p>
              Fecha: {new Date(request.createdAt).toLocaleDateString("es-AR")}
            </p>
          </article>
        ))
      )}
      {archivedTotalPages > 1 && (
  <div className="archived-pagination">
    <button
      type="button"
      onClick={() => loadArchivedRequests(archivedPage - 1)}
      disabled={archivedPage === 1 || loadingArchived}
    >
      Anterior
    </button>

    <span>
      Página {archivedPage} de {archivedTotalPages}
    </span>

    <button
      type="button"
      onClick={() => loadArchivedRequests(archivedPage + 1)}
      disabled={
        archivedPage === archivedTotalPages || loadingArchived
      }
    >
      Siguiente
    </button>
  </div>
)}
    </div>
  )}
</section>

          <section className="provider-services-section">
            <div className="provider-section-header">
              <div>
                <h2>Mis servicios</h2>
                <p>Gestioná todas tus publicaciones.</p>
              </div>

              <span className="provider-services-count">
                {services.length}{" "}
                {services.length === 1 ? "publicación" : "publicaciones"}
              </span>
            </div>

            {error && (
              <div className="provider-dashboard-error">
                <AlertCircle size={19} />
                <span>{error}</span>
              </div>
            )}

            {loading && (
              <div className="provider-dashboard-message">
                Cargando tus servicios...
              </div>
            )}

            {!loading && !error && services.length === 0 && (
              <div className="provider-empty-state">
                <div className="provider-empty-icon">
                  <Search size={27} />
                </div>

                <h3>Todavía no tenés publicaciones</h3>

                <p>
                  Cuando publiques tu primer servicio, aparecerá en esta
                  sección.
                </p>

                <Link
                  to="/proveedor/nuevo-servicio"
                  className="provider-create-button"
                >
                  <Plus size={18} />
                  Publicar mi primer servicio
                </Link>
              </div>
            )}

            {!loading && services.length > 0 && (
              <div className="provider-services-grid">
                {services.map((service) => (
                  <article
                    className="provider-service-card"
                    key={service._id}
                  >
                    <div className="provider-service-top">
                      <span className="provider-service-category">
                        {categoryLabels[service.category] ||
                          service.category}
                      </span>

                      <span
                        className={`provider-service-status ${
                          service.isActive
                            ? "status-active"
                            : "status-inactive"
                        }`}
                      >
                        {service.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </div>

                    <h3>{service.title}</h3>

                    <p className="provider-service-description">
                      {service.description}
                    </p>

                    <div className="provider-service-details">
                      <div>
                        <Wallet size={17} />
                        <span>{getPriceLabel(service)}</span>
                      </div>

                      {service.address && (
                        <div>
                          <MapPin size={17} />
                          <span>{service.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="provider-service-actions">
                      <Link
                        to={`/proveedor/editar-servicio/${service._id}`}
                        className="provider-edit-button"
                      >
                        <Pencil size={16} />
                        Editar
                      </Link>

                      {service.isActive ? (
                        <button
                          type="button"
                          className="provider-deactivate-button"
                          onClick={() => handleDelete(service._id)}
                          disabled={actionLoading === service._id}
                        >
                          <Power size={16} />
                          {actionLoading === service._id
                            ? "Procesando..."
                            : "Desactivar"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="provider-reactivate-button"
                          onClick={() => handleReactivate(service._id)}
                          disabled={actionLoading === service._id}
                        >
                          <CheckCircle2 size={16} />
                          {actionLoading === service._id
                            ? "Procesando..."
                            : "Reactivar"}
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProviderDashboard;
