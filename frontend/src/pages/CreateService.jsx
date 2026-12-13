
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  Wallet,
  FileText,
  Tag,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { createService } from "../services/api";
import LocationPicker from "../components/maps/LocationPicker";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

function CreateService() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "plomeria",
    price: 0,
    priceType: "negotiable",
    address: "",
    location: {
      type: "Point",
      coordinates: [-66.85, -29.41],
    },
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLocationChange = (coordinates) => {
    setFormData((current) => ({
      ...current,
      location: {
        type: "Point",
        coordinates,
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const serviceData = {
        ...formData,
        price: Number(formData.price),
      };

      await createService(serviceData, token);
      navigate("/proveedor/panel");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="publish-page">
        <div className="publish-container">
          <Link to="/proveedor/panel" className="publish-back">
            <ArrowLeft size={18} />
            Volver al panel
          </Link>

          <div className="publish-header">
            <div className="publish-header-icon">
              <BriefcaseBusiness size={25} />
            </div>

            <div>
              <h1>Publicar un servicio</h1>
              <p>
                Compartí lo que hacés y conectá con personas que necesitan
                tu servicio.
              </p>
            </div>
          </div>

          <form className="publish-form" onSubmit={handleSubmit}>
            {error && (
              <div className="publish-error">
                <AlertCircle size={19} />
                <span>{error}</span>
              </div>
            )}

            <section className="publish-section">
              <div className="publish-section-heading">
                <FileText size={20} />
                <div>
                  <h2>Información del servicio</h2>
                  <p>Contales a los clientes qué ofrecés.</p>
                </div>
              </div>

              <div className="publish-field">
                <label htmlFor="title">Nombre del servicio</label>
                <input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  minLength={3}
                  maxLength={100}
                  placeholder="Ej: Instalación y reparación de grifos"
                  required
                />
              </div>

              <div className="publish-field">
                <label htmlFor="description">Descripción</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  minLength={10}
                  maxLength={2000}
                  placeholder="Describí tu servicio, tu experiencia y qué trabajos realizás..."
                  rows={5}
                  required
                />
                <span className="publish-hint">
                  Máximo 2000 caracteres.
                </span>
              </div>

              <div className="publish-field">
                <label htmlFor="category">Categoría</label>
                <div className="publish-select-wrapper">
                  <Tag size={18} />
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="plomeria">Plomería</option>
                    <option value="electricidad">Electricidad</option>
                    <option value="jardineria">Jardinería</option>
                    <option value="limpieza">Limpieza</option>
                    <option value="construccion">Construcción</option>
                    <option value="reparaciones">Reparaciones</option>
                    <option value="clases">Clases particulares</option>
                    <option value="otros">Otros</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="publish-section">
              <div className="publish-section-heading">
                <Wallet size={20} />
                <div>
                  <h2>Precio del servicio</h2>
                  <p>Indicá cómo cobrás por tu trabajo.</p>
                </div>
              </div>

              <div className="publish-field">
                <label htmlFor="priceType">Modalidad de precio</label>
                <select
                  id="priceType"
                  name="priceType"
                  value={formData.priceType}
                  onChange={handleChange}
                >
                  <option value="negotiable">A convenir</option>
                  <option value="fixed">Precio fijo</option>
                  <option value="hourly">Por hora</option>
                </select>
              </div>

              {formData.priceType !== "negotiable" && (
                <div className="publish-field">
                  <label htmlFor="price">Precio (ARS)</label>
                  <div className="publish-price-input">
                    <span>$</span>
                    <input
                      id="price"
                      type="number"
                      name="price"
                      min="0"
                      value={formData.price}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              )}

              {formData.priceType === "negotiable" && (
                <p className="publish-price-note">
                  El precio se coordinará directamente con el cliente.
                </p>
              )}
            </section>

            <section className="publish-section">
              <div className="publish-section-heading">
                <MapPin size={20} />
                <div>
                  <h2>Ubicación</h2>
                  <p>Indicá dónde ofrecés tus servicios.</p>
                </div>
              </div>

              <div className="publish-field">
                <label htmlFor="address">Dirección o zona</label>
                <input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Ej: Centro, La Rioja"
                />
                <span className="publish-hint">
                  Podés indicar un barrio, zona o dirección aproximada.
                </span>
              </div>

              <div className="publish-map">
                <label>Seleccioná la ubicación en el mapa</label>
                <LocationPicker
                  location={formData.location}
                  onChange={handleLocationChange}
                />
              </div>
            </section>

            <div className="publish-actions">
              <Link to="/proveedor/panel" className="publish-cancel">
                Cancelar
              </Link>

              <button type="submit" disabled={loading}>
                {loading ? "Publicando..." : "Publicar servicio"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default CreateService;
