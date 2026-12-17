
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
} from "lucide-react";
import "../styles/components/providerProfileEdit.css";
import "../styles/components/workZones.css";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { updateProfile, uploadProfileImage, deleteProfileImage, deleteOwnAccount } from "../services/api";
import LocationPicker from "../components/maps/LocationPicker";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ChangePassword from "../components/auth/ChangePassword";

const DEFAULT_LOCATION = {
  type: "Point",
  coordinates: [-66.85, -29.41],
};

const AVAILABLE_WORK_ZONES = [
  "Centro",
  "Zona Norte",
  "Zona Sur",
  "Zona Este",
  "Zona Oeste",
  "Alrededores de La Rioja",
];

function ProviderProfileEdit() {
  const { user, token, updateUser, logout } = useAuth();
  const navigate = useNavigate();


  const [form, setForm] = useState({
    name: "",
    phone: "",
    description: "",
    address: "",
    location: DEFAULT_LOCATION,
    workZones: [],
  });

  const [hasLocation, setHasLocation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(user?.profileImage || "");
  const [imageLoading, setImageLoading] = useState(false);
  const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const coordinates = user?.location?.coordinates;

    const validLocation =
      Array.isArray(coordinates) &&
      coordinates.length === 2 &&
      coordinates.every(Number.isFinite);

    setForm({
      name: user?.name || "",
      phone: user?.phone || "",
      description: user?.description || "",
      address: user?.address || "",
      location: validLocation ? user.location : DEFAULT_LOCATION,
      workZones: user?.workZones || [],
    });

    setHasLocation(validLocation);
    setImagePreview(user?.profileImage || "");
    setSelectedImage(null);
  }, [user]);

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

    setMessage("");
    setError("");
  };

  const handleImageChange = (event) => {
  const file = event.target.files[0];

  if (!file) return;

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    setError("Seleccioná una imagen JPG, PNG o WEBP.");
    event.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("La imagen no puede superar los 5 MB.");
    event.target.value = "";
    return;
  }

  setSelectedImage(file);
  setImagePreview(URL.createObjectURL(file));
  setMessage("");
  setError("");
};

const handleImageUpload = async () => {
  if (!selectedImage) {
    setError("Primero seleccioná una imagen.");
    return;
  }

  setImageLoading(true);
  setMessage("");
  setError("");

  try {
    const data = await uploadProfileImage(selectedImage, token);

    updateUser({
      ...user,
      profileImage: data.profileImage,
    });

    setSelectedImage(null);
    setMessage("Foto de perfil actualizada correctamente.");
  } catch (error) {
    setError(error.message || "No se pudo subir la foto.");
  } finally {
    setImageLoading(false);
  }
};

const handleImageDelete = async () => {
  setImageLoading(true);
  setMessage("");
  setError("");

  try {
    const data = await deleteProfileImage(token);

    updateUser({
      ...user,
      profileImage: data.profileImage,
    });

    setSelectedImage(null);
    setImagePreview("");

    setMessage("Foto de perfil eliminada correctamente.");
  } catch (error) {
    setError(error.message || "No se pudo eliminar la foto.");
  } finally {
    setImageLoading(false);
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

  const [selectedZone, setSelectedZone] = useState("");

const handleAddZone = () => {
  if (!selectedZone) {
    setError("Seleccioná una zona de trabajo.");
    return;
  }

  if (form.workZones.includes(selectedZone)) {
    setError("Esa zona ya está agregada.");
    return;
  }

  if (form.workZones.length >= 15) {
    setError("Podés agregar hasta 15 zonas de trabajo.");
    return;
  }

  setForm((current) => ({
    ...current,
    workZones: [...current.workZones, selectedZone],
  }));

  setSelectedZone("");
  setError("");
  setMessage("");
};

const handleRemoveZone = (zoneToRemove) => {
  setForm((current) => ({
    ...current,
    workZones: current.workZones.filter(
      (zone) => zone !== zoneToRemove
    ),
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

  const name = form.name.trim();

  if (name.length < 2) {
    setNameError("El nombre debe tener al menos 2 caracteres.");
    document.getElementById("name")?.focus();
    return;
  }

  setNameError("");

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
    setMessage("Tu perfil profesional se actualizó correctamente.");
  } catch (error) {
    setError(error.message || "No se pudo actualizar el perfil.");
  } finally {
    setLoading(false);
  }
};

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <div className="profile-container">
          <Link to="/proveedor/panel" className="profile-back">
            <ArrowLeft size={18} />
            Volver al panel
          </Link>

          <div className="profile-header">
            <div className="profile-header-icon">
              <UserRound size={26} />
            </div>

            <div>
              <h1>Mi perfil profesional</h1>
              <p>
                Hola, {user?.name}. Mantené actualizada tu información
                para que tus clientes puedan conocerte.
              </p>
            </div>
          </div>

          <section className="profile-card">
            <div className="profile-card-heading">
              <div>
                <h2>Editar mi perfil</h2>
                <p>Actualizá tus datos profesionales.</p>
              </div>
              <span className="profile-role">Proveedor</span>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>
              <section className="profile-section">
                <div className="profile-section-heading">
                  <User size={20} />
                  <div>
                    <h3>Información personal</h3>
                    <p>Datos que verán tus potenciales clientes.</p>
                  </div>

                  <div className="profile-image-section">
  <div className="profile-image-preview">
    {imagePreview ? (
      <img src={imagePreview} alt="Foto de perfil" />
    ) : (
      <UserRound size={45} />
    )}
  </div>

  <div className="profile-image-controls">
    <h4>Foto de perfil</h4>
    <p>Elegí una imagen para que tus clientes puedan reconocerte.</p>

    <input
      type="file"
      id="profileImage"
      accept="image/jpeg,image/png,image/webp"
      onChange={handleImageChange}
      hidden
    />

    <label htmlFor="profileImage" className="profile-image-select">
      Elegir fotografía
    </label>

    <button
      type="button"
      onClick={handleImageUpload}
      disabled={!selectedImage || imageLoading}
    >
      {imageLoading ? "Subiendo..." : "Guardar fotografía"}
    </button>
    {imagePreview && (
  <button
    type="button"
    className="profile-image-delete"
    onClick={handleImageDelete}
    disabled={imageLoading}
  >
    {imageLoading ? "Procesando..." : "Eliminar fotografía"}
  </button>
)}
  </div>
</div>

                </div>

                <div className="profile-field">
  <label htmlFor="name">Nombre completo</label>

  <input
    id="name"
    name="name"
    value={form.name}
    onChange={(event) => {
      handleChange(event);
      setNameError("");
    }}
    maxLength={80}
    placeholder="Tu nombre"
    required
    aria-invalid={!!nameError}
  />

  {nameError && (
    <span className="profile-field-error">
      {nameError}
    </span>
  )}
</div>

                <div className="profile-field">
                  <label htmlFor="phone">Teléfono</label>
                  <div className="profile-input-icon work-zone-selector">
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
                  <label htmlFor="description">
                    Presentación profesional
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    maxLength={500}
                    rows={4}
                    placeholder="Contá qué hacés, tu experiencia y qué servicios ofrecés."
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
                      Indicá dónde trabajás para que puedan encontrarte
                      clientes cercanos.
                    </p>
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="address">Dirección o zona de trabajo</label>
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
                      Todavía no seleccionaste una ubicación.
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
              <section className="profile-section">
  <div className="profile-section-heading">
    <MapPin size={20} />
    <div>
      <h3>Zonas de trabajo</h3>
      <p>
        Indicá los barrios o sectores donde ofrecés tus servicios.
      </p>
    </div>
  </div>

  <div className="profile-field">
  <label htmlFor="selectedZone">Seleccionar zona de trabajo</label>

  <div className="profile-input-icon">
    <select
      id="selectedZone"
      value={selectedZone}
      onChange={(event) => setSelectedZone(event.target.value)}
    >
      <option value="">Seleccioná una zona</option>

      {AVAILABLE_WORK_ZONES
        .filter((zone) => !form.workZones.includes(zone))
        .map((zone) => (
          <option key={zone} value={zone}>
            {zone}
          </option>
        ))}
    </select>

    <button type="button" onClick={handleAddZone}>
      Agregar
    </button>
  </div>
</div>

  <div className="work-zones-list">
    {form.workZones.length > 0 ? (
      form.workZones.map((zone) => (
        <div className="work-zone-item" key={zone}>
          <span>{zone}</span>
          <button
            type="button"
            onClick={() => handleRemoveZone(zone)}
            aria-label={`Eliminar ${zone}`}
          >
            ×
          </button>
        </div>
      ))
    ) : (
      <p>Todavía no agregaste zonas de trabajo.</p>
    )}
  </div>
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
            <ChangePassword />
            <section className="profile-section">
  <div className="profile-section-heading">
    <AlertCircle size={20} />
    <div>
      <h3>Dar de baja mi cuenta</h3>
      <p>
        Esta acción es permanente. Tus servicios dejarán de estar publicados
        y tus solicitudes pendientes o aceptadas serán canceladas.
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
    </button>
  ) : (
    <div>
      <p>
        Para confirmar la baja, ingresá tu contraseña actual.
      </p>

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
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProviderProfileEdit;
