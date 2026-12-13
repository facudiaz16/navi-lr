
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  UserRound,
  Phone,
  Wallet,
  MessageCircle,
  Send,
} from "lucide-react";

import {
  getServiceById,
  createServiceRequest,
} from "../services/api";

import { useAuth } from "../context/AuthContext";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function ServiceDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [requestMessage, setRequestMessage] = useState("");
  const [sendingRequest, setSendingRequest] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestSuccess, setRequestSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadService = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getServiceById(id);

        if (!cancelled) {
          setService(data.service);
        }
      } catch (error) {
        if (!cancelled) {
          setError("No se pudo encontrar el servicio.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadService();

    return () => {
      cancelled = true;
    };
  }, [id]);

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

  const whatsappNumber = service?.provider?.phone?.replace(/\D/g, "");

  const priceLabel =
    service?.priceType === "negotiable"
      ? "Precio a convenir"
      : service?.priceType === "hourly"
        ? "Precio por hora"
        : "Precio fijo";

  const whatsappMessage = service
    ? encodeURIComponent(
        `Hola, estoy interesado/a en tu servicio: ${service.title}`
      )
    : "";

  const handleRequestSubmit = async (e) => {
    e.preventDefault();

    try {
      setSendingRequest(true);
      setRequestError("");
      setRequestSuccess("");

      await createServiceRequest(
        {
          serviceId: id,
          message: requestMessage.trim(),
        },
        token
      );

      setRequestSuccess("¡Tu solicitud fue enviada correctamente!");
      setRequestMessage("");
    } catch (error) {
      setRequestError(
        error.message || "No se pudo enviar la solicitud."
      );
    } finally {
      setSendingRequest(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="detail-page">
        <Link to="/" className="detail-back-link">
          <ArrowLeft size={18} />
          Volver al inicio
        </Link>

        {loading && (
          <p className="detail-status">Cargando servicio...</p>
        )}

        {error && (
          <div className="detail-error">
            <p>{error}</p>
            <Link to="/">Volver al inicio</Link>
          </div>
        )}

        {!loading && service && (
          <article className="detail-card">
            <header className="detail-header">
              <span className="detail-category">
                {categoryLabels[service.category] || service.category}
              </span>

              <h1>{service.title}</h1>

              <p className="detail-description">
                {service.description}
              </p>
            </header>

            <div className="detail-price">
              <div className="detail-icon">
                <Wallet size={21} />
              </div>

              <div>
                <span>{priceLabel}</span>

                <strong>
                  {service.priceType === "negotiable"
                    ? "A convenir"
                    : `$${Number(service.price).toLocaleString("es-AR")}${
                        service.priceType === "hourly" ? " / hora" : ""
                      }`}
                </strong>
              </div>
            </div>

            <div className="detail-sections">
              <section className="detail-information">
                <h2>Información del servicio</h2>

                <div className="detail-info-item">
                  <MapPin size={19} />
                  <div>
                    <span>Ubicación</span>
                    <p>{service.address || "No especificada"}</p>
                  </div>
                </div>
              </section>

              <section className="provider-information">
                <h2>Información del profesional</h2>

                <div className="detail-info-item">
                  <UserRound size={19} />
                  <div>
                    <span>Nombre</span>
                    <p>{service.provider?.name || "No disponible"}</p>
                  </div>
                </div>

                <div className="detail-info-item">
                  <Phone size={19} />
                  <div>
                    <span>Teléfono</span>
                    <p>{service.provider?.phone || "No disponible"}</p>
                  </div>
                </div>
              </section>
            </div>

            {user?.role === "client" && (
              <section className="service-request-section">
                <h2>Solicitar este servicio</h2>
                <p>
                  Contale al profesional qué necesitás y enviá tu solicitud.
                </p>

                <form onSubmit={handleRequestSubmit}>
                  <label htmlFor="requestMessage">
                    Mensaje para el profesional
                  </label>

                  <textarea
                    id="requestMessage"
                    value={requestMessage}
                    onChange={(e) => {
                      setRequestMessage(e.target.value);
                      setRequestError("");
                      setRequestSuccess("");
                    }}
                    placeholder="Hola, necesito este servicio para..."
                    minLength={10}
                    maxLength={1000}
                    rows={5}
                    required
                  />

                  <span className="request-character-count">
                    {requestMessage.length}/1000 caracteres
                  </span>

                  {requestError && (
                    <p className="request-error">{requestError}</p>
                  )}

                  {requestSuccess && (
                    <p className="request-success">{requestSuccess}</p>
                  )}

                  <button
                    type="submit"
                    className="request-submit-button"
                    disabled={
                      sendingRequest || requestMessage.trim().length < 10
                    }
                  >
                    <Send size={18} />
                    {sendingRequest
                      ? "Enviando solicitud..."
                      : "Enviar solicitud"}
                  </button>
                </form>
              </section>
            )}

            {!user && (
              <div className="request-login-notice">
                <p>¿Querés contratar este servicio?</p>
                <Link to="/login">Iniciá sesión como cliente</Link>
              </div>
            )}

            {whatsappNumber && (
              <a
                className="detail-whatsapp-button"
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={20} />
                Contactar por WhatsApp
              </a>
            )}
          </article>
        )}
      </main>

      <Footer />
    </>
  );
}

export default ServiceDetail;
