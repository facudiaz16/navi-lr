
import { Link } from "react-router-dom";
import {
  Heart,
  ArrowUpRight,
  MapPin,
  UserRound,
  Eye,
  Star,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useFavorites } from "../../context/FavoritesContext";

function ServiceCard({ service }) {
  const { user } = useAuth();
  const { favorites, toggleFavorite } = useFavorites();

  const isFavorite = favorites.includes(service._id);
  

  const handleFavorite = async () => {
    try {
      await toggleFavorite(service._id);
    } catch (error) {
      console.error("Error al actualizar favorito:", error);
      alert(error.message || "No se pudo actualizar el favorito");
    }
  };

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

  const distance = Number(service.distance);

  const distanceLabel =
    Number.isFinite(distance) && distance >= 0
      ? distance < 1000
        ? `${Math.round(distance)} m de vos`
        : `${(distance / 1000).toLocaleString("es-AR", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })} km de vos`
      : null;

  return (
    <article className="service-card">
      {user?.role === "client" && (
        <button
          type="button"
          className={`favorite-button ${isFavorite ? "active" : ""}`}
          onClick={handleFavorite}
          aria-label={
            isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"
          }
          title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
        >
          <Heart
            size={20}
            fill={isFavorite ? "currentColor" : "none"}
          />
        </button>
      )}

      <span className="service-category">
        {categoryLabels[service.category] || service.category}
      </span>

      <h3>{service.title}</h3>

      <p className="service-description">
        {service.description}
      </p>

      <div className="service-price">
        {service.priceType === "negotiable"
          ? "Precio a convenir"
          : `$${Number(service.price).toLocaleString("es-AR")}${
              service.priceType === "hourly" ? " / hora" : ""
            }`}
      </div>

      <div className="service-provider">
        <UserRound size={16} />
        <span>{service.provider?.name || "Proveedor"}</span>
      </div>
      {service.providerRating && (
  <div className="service-rating">
    <Star
      size={16}
      fill={
        service.providerRating.totalReviews > 0
          ? "currentColor"
          : "none"
      }
    />

    {service.providerRating.totalReviews > 0 ? (
      <span>
        {service.providerRating.averageRating.toFixed(1)}
        {" · "}
        {service.providerRating.totalReviews}{" "}
        {service.providerRating.totalReviews === 1
          ? "reseña"
          : "reseñas"}
      </span>
    ) : (
      <span>Sin reseñas todavía</span>
    )}
  </div>
)}

      {distanceLabel && (
        <div className="service-distance">
          <MapPin size={15} />
          <span>{distanceLabel}</span>
        </div>
      )}

      <div className="service-card-actions">
        <Link
          to={`/servicio/${service._id}`}
          className="service-detail-link"
        >
          <Eye size={17} />
          Ver detalle
        </Link>

        <Link
          to={`/proveedor/${service.provider?._id}`}
          className="provider-link"
        >
          Ver proveedor
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
}


export default ServiceCard;
