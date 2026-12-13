import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getAdminServiceById,
  updateAdminService,
} from "../services/api";
import "../styles/pages/adminServiceDetail.css";


function AdminServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isEditing, setIsEditing] = useState(false);
const [form, setForm] = useState({
  title: "",
  description: "",
  category: "",
  price: "",
  priceType: "fixed",
  address: "",
});

  useEffect(() => {
  const loadService = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminServiceById(id, token);
      setService(data.service);

setForm({
  title: data.service.title || "",
  description: data.service.description || "",
  category: data.service.category || "",
  price: data.service.price ?? "",
  priceType: data.service.priceType || "fixed",
  address: data.service.address || "",
});
    } catch (error) {
      setError(error.message || "No se pudo cargar el servicio.");
    } finally {
      setLoading(false);
    }
  };

  loadService();
}, [id, token]);

const handleChange = (e) => {
  const { name, value } = e.target;

  setForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const handleUpdate = async (e) => {
  e.preventDefault();

  try {
    setLoading(true);
    setError("");
    setSuccess("");

    const data = await updateAdminService(id, form, token);

    setService(data.service);
    setSuccess(data.message || "La publicación fue actualizada correctamente.");
    setIsEditing(false);
  } catch (error) {
    setError(error.message || "No se pudo actualizar la publicación.");
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="admin-service-detail">
      <button onClick={() => navigate("/admin/servicios")}>
        Volver a servicios
      </button>

      <h1>Detalle de la publicación</h1>

      {loading && <p>Cargando información...</p>}

      {error && <p>{error}</p>}
      {success && <p className="admin-success-message">{success}</p>}

      {!loading && !error && service && (
        <section>
  {isEditing ? (
  <>
    <h2>Editar publicación</h2>

    <form onSubmit={handleUpdate}>
      <label>Título</label>
      <input
        type="text"
        name="title"
        value={form.title}
        onChange={handleChange}
        required
      />

      <label>Descripción</label>
      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        required
      />

      <label>Categoría</label>
<select
  name="category"
  value={form.category}
  onChange={handleChange}
  required
>
  <option value="plomeria">Plomería</option>
  <option value="electricidad">Electricidad</option>
  <option value="jardineria">Jardinería</option>
  <option value="limpieza">Limpieza</option>
  <option value="construccion">Construcción</option>
  <option value="reparaciones">Reparaciones</option>
  <option value="clases">Clases</option>
  <option value="otros">Otros</option>
</select>

      <label>Precio</label>
      <input
        type="number"
        name="price"
        value={form.price}
        onChange={handleChange}
        min="0"
        required={form.priceType !== "negotiable"}
        disabled={form.priceType === "negotiable"}
      />

      <label>Modalidad</label>
      <select
        name="priceType"
        value={form.priceType}
        onChange={handleChange}
      >
        <option value="fixed">Precio fijo</option>
        <option value="hourly">Por hora</option>
        <option value="negotiable">A convenir</option>
      </select>

      <label>Ubicación</label>
      <input
        type="text"
        name="address"
        value={form.address}
        onChange={handleChange}
      />

      <button type="submit" disabled={loading}>
        {loading ? "Guardando..." : "Guardar cambios"}
      </button>

      <button
        type="button"
        onClick={() => setIsEditing(false)}
      >
        Cancelar
      </button>
    </form>
  </>
) : (
  <>
    <h2>{service.title}</h2>

    <button onClick={() => setIsEditing(true)}>
      Editar publicación
    </button>

    <p>{service.description}</p>

    <h3>Información del servicio</h3>

    <p>
      <strong>Categoría:</strong> {service.category}
    </p>

    <p>
      <strong>Precio:</strong>{" "}
      {service.priceType === "negotiable"
        ? "A convenir"
        : `$${Number(service.price).toLocaleString("es-AR")}`}
    </p>

    <p>
      <strong>Modalidad:</strong>{" "}
      {service.priceType === "hourly"
        ? "Por hora"
        : service.priceType === "fixed"
          ? "Precio fijo"
          : "A convenir"}
    </p>

    <p>
      <strong>Ubicación:</strong>{" "}
      {service.address || "No especificada"}
    </p>

    <h3>Información del profesional</h3>

    <p>
      <strong>Nombre:</strong>{" "}
      {service.provider?.name || "No disponible"}
    </p>

    <p>
      <strong>Email:</strong>{" "}
      {service.provider?.email || "No disponible"}
    </p>

    <p>
      <strong>Teléfono:</strong>{" "}
      {service.provider?.phone || "No disponible"}
    </p>

    <h3>Estado de la publicación</h3>

    <p>{service.isActive ? "Activa" : "Desactivada"}</p>

    <p>
      <strong>Fecha de publicación:</strong>{" "}
      {new Date(service.createdAt).toLocaleDateString("es-AR")}
    </p>
  </>
)}
</section>
      )}
    </main>
  );
}

export default AdminServiceDetail;