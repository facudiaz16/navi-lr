
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  UserRound,
  User,
  Phone,
  MapPin,
  FileText,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  MessageSquare,
  ClipboardList,
  MessageCircle,
} from "lucide-react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { updateProfile,
  getMyServiceRequests,
  getArchivedServiceRequests,
  archiveServiceRequest,
  createReview,
  deleteOwnAccount,
} from "../services/api";import LocationPicker from "../components/maps/LocationPicker";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import "../styles/components/request-highlight.css";
import ChangePassword from "../components/auth/ChangePassword";
import "../styles/components/clientDashboard.css";
import "../styles/components/archived-requests.css";

const DEFAULT_LOCATION = {
  type: "Point",
  coordinates: [-66.85, -29.41],
};

function ClientDashboard() {
  const { user, token, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    description: "",
    address: "",
    location: DEFAULT_LOCATION,
  });

  const [hasLocation, setHasLocation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [reviewingRequest, setReviewingRequest] = useState(null);
const [reviewRating, setReviewRating] = useState(5);
const [reviewComment, setReviewComment] = useState("");
const [reviewLoading, setReviewLoading] = useState(false);
const [searchParams] = useSearchParams();
const [archivedRequests, setArchivedRequests] = useState([]);
const [showArchived, setShowArchived] = useState(false);
const [loadingArchived, setLoadingArchived] = useState(false);
const [archivedPage, setArchivedPage] = useState(1);
const [archivedTotalPages, setArchivedTotalPages] = useState(1);
const [archivedTotalRequests, setArchivedTotalRequests] = useState(0);

const [showDeleteAccount, setShowDeleteAccount] = useState(false);
const [deletePassword, setDeletePassword] = useState("");
const [deleteLoading, setDeleteLoading] = useState(false);
const [deleteError, setDeleteError] = useState("");

const highlightedRequestId = searchParams.get("solicitud");

  useEffect(() => {
    const savedLocation = user?.location;
    const coordinates = savedLocation?.coordinates;

    const validLocation =
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      coordinates.every(Number.isFinite);

    setForm({
      name: user?.name || "",
      phone: user?.phone || "",
      description: user?.description || "",
      address: user?.address || "",
      location: validLocation ? savedLocation : DEFAULT_LOCATION,
    });

    setHasLocation(validLocation);
  }, [user]);

  useEffect(() => {
  let cancelled = false;

  const loadRequests = async () => {
    try {
      setRequestsLoading(true);
      setRequestsError("");

      const data = await getMyServiceRequests(token);


      if (!cancelled) {
        setRequests(
          Array.isArray(data) ? data : data.requests || []
        );
      }
    } catch (error) {
      if (!cancelled) {
        setRequestsError(
          error.message || "No se pudieron cargar tus solicitudes."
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

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

    setMessage("");
    setError("");
  };

  const handleLocationChange = (coordinates) => {
    setForm((current) => ({
      ...current,
      location: {
        type: "Point",
        coordinates,
      },
    }));

    setHasLocation(true);
    setMessage("");
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!hasLocation) {
      setError("Seleccioná tu ubicación en el mapa antes de guardar.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const data = await updateProfile(form, token);
      updateUser(data.user || data);
      setMessage("Tu perfil se actualizó correctamente.");
    } catch (error) {
      setError(error.message || "No se pudo actualizar el perfil.");
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppLink = (request) => {
  const phone = request.provider?.phone?.replace(/\D/g, "");

  if (!phone) return null;

  const message = encodeURIComponent(
    `Hola ${request.provider?.name || ""}! Te contacto por el servicio "${request.service?.title || ""}" que solicitamos en Navi LR. Quería coordinar los detalles.`
  );

  return `https://wa.me/${phone}?text=${message}`;
};
  
const handleCreateReview = async (e) => {
  e.preventDefault();

  if (!reviewingRequest) return;

  try {
    setReviewLoading(true);

    await createReview(
      {
        providerId: reviewingRequest.provider._id,
        serviceRequestId: reviewingRequest._id,
        rating: Number(reviewRating),
        comment: reviewComment,
      },
      token
    );

    // Marcar la solicitud como calificada sin recargar la página
    setRequests((current) =>
      current.map((request) =>
        request._id === reviewingRequest._id
          ? { ...request, reviewed: true }
          : request
      )
    );

    setReviewingRequest(null);
    setReviewRating(5);
    setReviewComment("");

    alert("¡Tu reseña se publicó correctamente!");

  } catch (error) {
    console.error("Error al crear reseña:", error);
    alert(error.message || "No se pudo enviar la reseña");
  } finally {
    setReviewLoading(false);
  }
};

const loadArchivedRequests = async (page = 1) => {
  try {
    const data = await getArchivedServiceRequests(token, page);

    setArchivedRequests(data.requests);
    setArchivedPage(data.currentPage);
    setArchivedTotalPages(data.totalPages);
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

  setLoadingArchived(true);

  await loadArchivedRequests(1);

  setLoadingArchived(false);
  setShowArchived(true);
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

const handleDeleteAccount = async (event) => {
  event.preventDefault();

  if (!deletePassword) {
    setDeleteError("Ingresá tu contraseña para continuar.");
    return;
  }

  const confirmed = window.confirm(
    "¿Estás seguro de que querés dar de baja tu cuenta? Esta acción es irreversible."
  );

  if (!confirmed) return;

  setDeleteLoading(true);
  setDeleteError("");

  try {
    await deleteOwnAccount(deletePassword, token);

    logout();
    navigate("/", { replace: true });
  } catch (error) {
    setDeleteError(
      error.message || "No se pudo dar de baja la cuenta."
    );
  } finally {
    setDeleteLoading(false);
  }
};

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <div className="profile-container">
          <Link to="/" className="profile-back">
            <ArrowLeft size={18} />
            Volver al inicio
          </Link>

          <div className="profile-header">
            <div className="profile-header-icon">
              <UserRound size={26} />
            </div>

            <div>
              <h1>Mi cuenta</h1>
              <p>
                Hola, {user?.name}. Administrá tus datos y tu ubicación
                en Navi LR.
              </p>
            </div>
          </div>

          <section className="profile-card">
            <div className="profile-card-heading">
              <div>
                <h2>Editar mi perfil</h2>
                <p>Mantené tus datos actualizados.</p>
              </div>
              <span className="profile-role">Cliente</span>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>
              <section className="profile-section">
                <div className="profile-section-heading">
                  <User size={20} />
                  <div>
                    <h3>Información personal</h3>
                    <p>Datos básicos de tu cuenta.</p>
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="name">Nombre completo</label>
                  <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={80}
                    placeholder="Tu nombre"
                    required
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="phone">Teléfono</label>
                  <div className="profile-input-icon">
                    <Phone size={18} />
                    <input
                      id="phone"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Tu número de teléfono"
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="description">Sobre mí</label>
                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    maxLength={500}
                    rows={4}
                    placeholder="Contanos algo sobre vos (opcional)"
                  />
                  <span className="profile-hint">
                    Máximo 500 caracteres.
                  </span>
                </div>
              </section>

              <section className="profile-section">
                <div className="profile-section-heading">
                  <MapPin size={20} />
                  <div>
                    <h3>Mi ubicación</h3>
                    <p>
                      Ayudanos a encontrar proveedores cerca de tu zona.
                    </p>
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="address">Dirección o zona</label>
                  <input
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Ej. Centro, La Rioja"
                  />
                </div>

                <div className="profile-map">
                  <label>Seleccioná tu ubicación en el mapa</label>
                  <LocationPicker
                    location={form.location}
                    onChange={handleLocationChange}
                  />
                </div>

                {!hasLocation && (
                  <div className="profile-location-warning">
                    <AlertCircle size={18} />
                    <span>
                      Todavía no seleccionaste una ubicación real.
                    </span>
                  </div>
                )}

                {hasLocation && (
                  <div className="profile-location-success">
                    <CheckCircle2 size={18} />
                    <span>Tu ubicación está seleccionada.</span>
                  </div>
                )}
              </section>

              {message && (
                <div className="profile-feedback profile-feedback-success">
                  <CheckCircle2 size={19} />
                  <span>{message}</span>
                </div>
              )}

              {error && (
                <div className="profile-feedback profile-feedback-error">
                  <AlertCircle size={19} />
                  <span>{error}</span>
                </div>
              )}

              <div className="profile-actions">
                <button type="submit" disabled={loading}>
                  {loading ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </section>
          <ChangePassword />
          <section className="profile-section">
  <div className="profile-section-heading">
    <AlertCircle size={20} />
    <div>
      <h3>Dar de baja mi cuenta</h3>
      <p>
        Esta acción es permanente. Tus solicitudes pendientes o aceptadas
        serán canceladas. Tu historial de solicitudes y reseñas se conservará
        de forma anonimizada.
      </p>
    </div>
  </div>

  {!showDeleteAccount ? (
    <button
      type="button"
      className="delete-account-button"
      onClick={() => setShowDeleteAccount(true)}
    >
      Dar de baja mi cuenta
    </button >
  ) : (
    <div>
      <p>Para confirmar la baja, ingresá tu contraseña actual.</p>

      <input
      className="delete-account-input"
        type="password"
        value={deletePassword}
        onChange={(event) => setDeletePassword(event.target.value)}
        placeholder="Tu contraseña"
        autoComplete="current-password"
      />

      {deleteError && (
        <div className="profile-feedback profile-feedback-error">
          <AlertCircle size={19} />
          <span>{deleteError}</span>
        </div>
      )}

      <button
      className="delete-account-button"
        type="button"
        onClick={handleDeleteAccount}
        disabled={deleteLoading}
      >
        {deleteLoading ? "Procesando baja..." : "Confirmar baja definitiva"}
      </button>

      <button
      className="delete-account-cancel"
        type="button"
        onClick={() => {
          setShowDeleteAccount(false);
          setDeletePassword("");
          setDeleteError("");
        }}
        disabled={deleteLoading}
      >
        Cancelar
      </button>
    </div>
  )}
</section>
          <section className="profile-card client-requests-section">
  <div className="profile-card-heading">
    <div>
      <h2>Mis solicitudes</h2>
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
      <p>Consultá el estado de los servicios que solicitaste.</p>
    </div>

    <span className="profile-role">
      {requests.length} solicitudes
    </span>
  </div>

  {requestsError && (
    <div className="profile-feedback profile-feedback-error">
      <AlertCircle size={19} />
      <span>{requestsError}</span>
    </div>
  )}

  {requestsLoading && (
    <p className="profile-hint">Cargando tus solicitudes...</p>
  )}

  {!requestsLoading && !requestsError && requests.length === 0 && (
    <div className="client-requests-empty">
      <ClipboardList size={30} />
      <h3>Todavía no realizaste solicitudes</h3>
      <p>Cuando solicites un servicio, aparecerá acá.</p>
      <Link to="/" className="profile-back">
        Explorar servicios
      </Link>
    </div>
  )}

  {!requestsLoading && requests.length > 0 && (
    <div className="client-requests-list">
      {requests.map((request) => (
        <article
  className={`client-request-card ${
    highlightedRequestId === request._id ? "highlighted" : ""
  }`}
  key={request._id}
  id={`solicitud-${request._id}`}
>
          <div className="client-request-header">
            <div>
              <h3>
                {request.service?.title || "Servicio no disponible"}
              </h3>
              <p>
                Proveedor: {request.provider?.name || "No disponible"}
              </p>
            </div>

            <span className={`client-request-status status-${request.status}`}>
              {request.status === "pending" && "Pendiente"}
              {request.status === "accepted" && "Aceptada"}
              {request.status === "rejected" && "Rechazada"}
              {request.status === "completed" && "Completada"}
              {request.status === "cancelled" && "Cancelada"}
            </span>
          </div>

          
          <div className="client-request-details">
            <div>
              <CalendarDays size={17} />
              <span>
                {new Date(request.createdAt).toLocaleDateString("es-AR")}
              </span>
            </div>
            <div>
              <MessageSquare size={17} />
              <span>{request.message}</span>
            </div>
          </div>
          {request.status === "accepted" && getWhatsAppLink(request) && (
  <a
    href={getWhatsAppLink(request)}
    target="_blank"
    rel="noopener noreferrer"
    className="client-request-whatsapp"
  >
    <MessageCircle size={18} />
    Contactar por WhatsApp
  </a>
)}

          {request.status === "completed" && !request.reviewed && (
            <div className="client-request-review">
              {reviewingRequest?._id === request._id ? (
                <form onSubmit={handleCreateReview}>
                  <h4>Calificar servicio</h4>

                  <label>Calificación</label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(e.target.value)}
                  >
                    <option value={5}>5 estrellas</option>
                    <option value={4}>4 estrellas</option>
                    <option value={3}>3 estrellas</option>
                    <option value={2}>2 estrellas</option>
                    <option value={1}>1 estrella</option>
                  </select>

                  <label>Tu experiencia</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Contanos cómo fue el servicio..."
                    minLength={5}
                    maxLength={500}
                    required
                  />

                  <button type="submit" disabled={reviewLoading}>
                    {reviewLoading ? "Enviando..." : "Enviar reseña"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReviewingRequest(null)}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setReviewingRequest(request)}
                >
                  Calificar servicio
                </button>
              )}
            </div>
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
              Proveedor: {request.provider?.name || "No disponible"}
            </p>

            <p>
              Fecha: {new Date(request.createdAt).toLocaleDateString("es-AR")}
            </p>
          </article>
        ))
      )}
    </div>
  )}
</section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ClientDashboard;
