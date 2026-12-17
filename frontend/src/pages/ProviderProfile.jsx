
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Star, Send, Reply } from "lucide-react";
import "../styles/components/providerStats.css";
import "../styles/components/providerWorkZones.css";
import "../styles/components/providerReviews.css";
import "../styles/components/providerProfile.css";

import {
  getProviderProfile,
  getProviderReviews,
  getMyServiceRequests,
  createReview,
  respondToReview,
  getProviderCompletedJobs,
} from "../services/api";

import { useAuth } from "../context/AuthContext";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ServiceCard from "../components/home/ServiceCard";

function ProviderProfile() {
  const { id } = useParams();
  const { user, token, isAuthenticated } = useAuth();

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);

  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [completedRequests, setCompletedRequests] = useState([]);
const [selectedRequestId, setSelectedRequestId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const [responseTexts, setResponseTexts] = useState({});
  const [responding, setResponding] = useState(null);
  const [responseErrors, setResponseErrors] = useState({});
  const [responseMessages, setResponseMessages] = useState({});
  const [completedJobs, setCompletedJobs] = useState(0);

  const hasReviewed = reviews.some(
    (review) =>
      review.client?._id === user?.id ||
      review.client?._id === user?._id
  );

  const isOwnProfile =
    user?.id === id || user?._id === id;

  const canReview =
  isAuthenticated &&
  user?.role === "client" &&
  !isOwnProfile &&
  completedRequests.length > 0;

  const isOwnProviderProfile =
    isAuthenticated &&
    user?.role === "provider" &&
    isOwnProfile;

  const loadReviews = async () => {
    const data = await getProviderReviews(id);

    setReviews(data.reviews || []);
    setAverageRating(data.averageRating || 0);
    setTotalReviews(data.totalReviews || 0);
  };

  useEffect(() => {
  const loadCompletedRequests = async () => {
    if (!isAuthenticated || user?.role !== "client" || !token) {
      setCompletedRequests([]);
      return;
    }

    try {
      const data = await getMyServiceRequests(token);

      const availableRequests = (Array.isArray(data) ? data : [])
        .filter(
          (request) =>
            request.status === "completed" &&
            !request.reviewed &&
            request.provider?._id === id
        );

      setCompletedRequests(availableRequests);
    } catch (error) {
      console.error("Error al cargar solicitudes completadas:", error);
    }
  };

  loadCompletedRequests();
}, [id, isAuthenticated, user, token]);

  
useEffect(() => {
  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const [
  profileData,
  reviewsData,
  completedJobsData,
] = await Promise.all([
  getProviderProfile(id),
  getProviderReviews(id),
  getProviderCompletedJobs(id),
]);

      setProvider(profileData.provider);
      setServices(profileData.services || []);

      setReviews(reviewsData.reviews || []);
      setAverageRating(reviewsData.averageRating || 0);
      setTotalReviews(reviewsData.totalReviews || 0);

      setCompletedJobs(completedJobsData);
    } catch (error) {
      setError("No se pudo cargar el perfil del proveedor.");
    } finally {
      setLoading(false);
    }
  };

  loadProfile();
}, [id, token]);


  
const handleSubmitReview = async (e) => {
  e.preventDefault();

  setReviewError("");
  setReviewMessage("");

  if (!selectedRequestId) {
    setReviewError("Seleccioná la solicitud que querés calificar.");
    return;
  }

  if (comment.trim().length < 5) {
    setReviewError("El comentario debe tener al menos 5 caracteres.");
    return;
  }

  try {
    setSubmitting(true);

    await createReview(
      {
        providerId: id,
        serviceRequestId: selectedRequestId,
        rating: Number(rating),
        comment: comment.trim(),
      },
      token
    );

    setComment("");
    setRating(5);
    setSelectedRequestId("");
    setReviewMessage("¡Tu reseña se publicó correctamente!");

    await loadReviews();

    const data = await getMyServiceRequests(token);
    const availableRequests = (Array.isArray(data) ? data : []).filter(
      (request) =>
        request.status === "completed" &&
        !request.reviewed &&
        request.provider?._id === id
    );

    setCompletedRequests(availableRequests);
  } catch (error) {
    setReviewError(error.message || "No se pudo publicar la reseña.");
  } finally {
    setSubmitting(false);
  }
};


  const handleRespond = async (reviewId) => {
    const responseText = responseTexts[reviewId]?.trim() || "";

    setResponseErrors((prev) => ({
      ...prev,
      [reviewId]: "",
    }));

    setResponseMessages((prev) => ({
      ...prev,
      [reviewId]: "",
    }));

    if (responseText.length < 5 || responseText.length > 500) {
      setResponseErrors((prev) => ({
        ...prev,
        [reviewId]: "La respuesta debe tener entre 5 y 500 caracteres.",
      }));
      return;
    }

    try {
      setResponding(reviewId);

      await respondToReview(reviewId, responseText, token);

      setResponseTexts((prev) => ({
        ...prev,
        [reviewId]: "",
      }));

      await loadReviews();

      setResponseMessages((prev) => ({
        ...prev,
        [reviewId]: "Respuesta publicada correctamente.",
      }));
    } catch (error) {
      setResponseErrors((prev) => ({
        ...prev,
        [reviewId]: error.message || "No se pudo publicar la respuesta.",
      }));
    } finally {
      setResponding(null);
    }
  };

  const renderStars = (value, interactive = false) => {
    return (
      <div className="review-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`review-star ${
              star <= value ? "active" : ""
            }`}
            disabled={!interactive}
            onClick={() => interactive && setRating(star)}
            aria-label={`${star} estrellas`}
          >
            <Star
              size={interactive ? 27 : 18}
              fill={star <= value ? "currentColor" : "none"}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <>
      <Navbar />

      <main className="provider-page">
        <Link to="/" className="back-link">
          ← Volver al inicio
        </Link>

        {loading && <p>Cargando perfil...</p>}

        {error && <p>{error}</p>}

        {!loading && provider && (
          <>
            <section className="provider-card">
              {provider.profileImage ? (
                <img
                  src={provider.profileImage}
                  alt={provider.name}
                  className="provider-avatar"
                />
              ) : (
                <div className="provider-avatar-placeholder">
                  {provider.name.charAt(0).toUpperCase()}
                </div>
              )}

              <h1>{provider.name}</h1>

              <p>
                {provider.description ||
                  "Este proveedor todavía no agregó una descripción."}
              </p>
              {provider.workZones?.length > 0 && (
  <div className="provider-work-zones">
    <h3>Zonas de trabajo</h3>

    <div className="provider-work-zones-list">
      {provider.workZones.map((zone) => (
        <span key={zone}>{zone}</span>
      ))}
    </div>
  </div>
)}

              {provider.phone && (
                <a
                  href={`https://wa.me/${provider.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whatsapp-button"
                >
                  Contactar por WhatsApp
                </a>
              )}

<div className="provider-stats">
  <div className="provider-stat">
    <strong>{services.length}</strong>
    <span>Servicios publicados</span>
  </div>

  <div className="provider-stat">
    <strong>{completedJobs}</strong>
    <span>Trabajos completados</span>
  </div>

  <div className="provider-stat">
    <strong>{averageRating.toFixed(1)}</strong>
    <span>Calificación promedio</span>
  </div>
</div>

            </section>

            <section className="services-section">
              <h2>Servicios de {provider.name}</h2>

              {services.length === 0 ? (
                <p>Este proveedor todavía no tiene servicios publicados.</p>
              ) : (
                <div className="services-grid">
                  {services.map((service) => (
                    <ServiceCard key={service._id} service={service} />
                  ))}
                </div>
              )}
            </section>

            <section className="reviews-section">
              <div className="reviews-heading">
                <div>
                  <h2>Opiniones de clientes</h2>
                  <p>Conocé las experiencias de otras personas.</p>
                </div>

                <div className="reviews-summary">
                  <strong>{averageRating.toFixed(1)}</strong>

                  <div>
                    {renderStars(Math.round(averageRating))}
                    <span>
                      {totalReviews}{" "}
                      {totalReviews === 1 ? "reseña" : "reseñas"}
                    </span>
                  </div>
                </div>
              </div>

              {canReview && (
                <form className="review-form" onSubmit={handleSubmitReview}>
                  <h3>Dejá tu opinión</h3>
                  <label htmlFor="review-request">
  ¿Qué servicio querés calificar?
</label>

<select
  id="review-request"
  value={selectedRequestId}
  onChange={(e) => setSelectedRequestId(e.target.value)}
  required
>
  <option value="">Seleccioná una solicitud</option>

  {completedRequests.map((request) => (
    <option key={request._id} value={request._id}>
      {request.service?.title || "Servicio"} -{" "}
      {new Date(request.createdAt).toLocaleDateString("es-AR")}
    </option>
  ))}
</select>

                  <label>Tu calificación</label>
                  {renderStars(rating, true)}

                  <label htmlFor="review-comment">Tu comentario</label>

                  <textarea
                    id="review-comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Contanos cómo fue tu experiencia..."
                    maxLength={500}
                    minLength={5}
                    rows={4}
                    required
                  />

                  <span className="review-char-count">
                    {comment.length}/500 caracteres
                  </span>

                  {reviewError && (
                    <p className="review-error">{reviewError}</p>
                  )}

                  {reviewMessage && (
                    <p className="review-success">{reviewMessage}</p>
                  )}

                  <button
                    type="submit"
                    className="review-submit"
                    disabled={submitting}
                  >
                    <Send size={17} />
                    {submitting ? "Publicando..." : "Publicar reseña"}
                  </button>
                </form>
              )}

              
              {!isAuthenticated && (
                <p className="review-notice">
                  <Link to="/login">Iniciá sesión</Link> como cliente
                  para dejar una reseña.
                </p>
              )}

              <div className="reviews-list">
                {reviews.length === 0 ? (
                  <p className="reviews-empty">
                    Todavía no hay reseñas. ¡Sé la primera persona en
                    compartir su experiencia!
                  </p>
                ) : (
                  reviews.map((review) => (
                    <article key={review._id} className="review-card">
                      <div className="review-card-header">
                        <div className="review-client">
                          {review.client?.profileImage ? (
                            <img
                              src={review.client.profileImage}
                              alt={review.client.name}
                            />
                          ) : (
                            <div className="review-client-placeholder">
                              {review.client?.name?.charAt(0).toUpperCase() || "C"}
                            </div>
                          )}

                          <div>
                            <strong>
                              {review.client?.name || "Cliente"}
                            </strong>

                            <span>
                              {new Date(review.createdAt).toLocaleDateString("es-AR")}
                            </span>
                          </div>
                        </div>

                        {renderStars(review.rating)}
                      </div>

                      <p className="review-comment">{review.comment}</p>

                      {review.providerResponse ? (
                        <div className="provider-response">
                          <div className="provider-response-heading">
                            <Reply size={17} />
                            <strong>Respuesta de {provider.name}</strong>
                          </div>

                          <p>{review.providerResponse}</p>

                          {review.respondedAt && (
                            <span>
                              {new Date(review.respondedAt).toLocaleDateString("es-AR")}
                            </span>
                          )}
                        </div>
                      ) : isOwnProviderProfile ? (
                        <div className="provider-response-form">
                          <label htmlFor={`response-${review._id}`}>
                            Responder a esta reseña
                          </label>

                          <textarea
                            id={`response-${review._id}`}
                            value={responseTexts[review._id] || ""}
                            onChange={(e) =>
                              setResponseTexts((prev) => ({
                                ...prev,
                                [review._id]: e.target.value,
                              }))
                            }
                            placeholder="Escribí tu respuesta..."
                            maxLength={500}
                            rows={3}
                          />

                          <span className="review-char-count">
                            {(responseTexts[review._id] || "").length}/500 caracteres
                          </span>

                          {responseErrors[review._id] && (
                            <p className="review-error">
                              {responseErrors[review._id]}
                            </p>
                          )}

                          {responseMessages[review._id] && (
                            <p className="review-success">
                              {responseMessages[review._id]}
                            </p>
                          )}

                          <button
                            type="button"
                            className="review-submit"
                            disabled={responding === review._id}
                            onClick={() => handleRespond(review._id)}
                          >
                            <Reply size={17} />
                            {responding === review._id
                              ? "Publicando..."
                              : "Responder"}
                          </button>
                        </div>
                      ) : null}
                    </article>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}

export default ProviderProfile;
