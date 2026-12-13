
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { getFavorites } from "../services/api";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { Heart, Trash2, MapPin, ArrowRight } from "lucide-react";

function Favorites() {
  const { token } = useAuth();
  const { favorites: favoriteIds, toggleFavorite } = useFavorites();

  const [favoriteServices, setFavoriteServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setError("");
        setLoading(true);

        const data = await getFavorites(token);

        setFavoriteServices(
          (data.favorites || [])
            .filter((favorite) => favorite.service)
            .map((favorite) => favorite.service)
        );
      } catch (error) {
        setError(error.message || "No se pudieron cargar tus favoritos");
      } finally {
        setLoading(false);
      }
    };

    if (token) loadFavorites();
  }, [token]);

  const handleRemove = async (serviceId) => {
    try {
      setRemovingId(serviceId);
      setError("");

      await toggleFavorite(serviceId);

      setFavoriteServices((current) =>
        current.filter((service) => service._id !== serviceId)
      );
    } catch (error) {
      setError(error.message || "No se pudo quitar el favorito");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <>
      <Navbar />

      <main className="favorites-page">
        <div className="favorites-header">
          <div>
            <span className="favorites-eyebrow">TU COLECCIÓN</span>
            <h1>
              <Heart size={26} /> Mis favoritos
            </h1>
            <p>Guardá los servicios que te interesan para encontrarlos fácilmente.</p>
          </div>
        </div>

        {loading && <p>Cargando favoritos...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && favoriteServices.length === 0 && !error && (
          <div className="favorites-empty">
            <Heart size={34} />
            <h2>Todavía no tenés favoritos</h2>
            <p>Cuando encuentres un servicio que te interese, guardalo acá.</p>
            <Link to="/">Explorar servicios</Link>
          </div>
        )}

        <div className="favorites-list">
          {favoriteServices
            .filter((service) => favoriteIds.includes(service._id))
            .map((service) => (
              <article className="favorite-card" key={service._id}>
                <div className="favorite-card-info">
                  <h2>{service.title}</h2>
                  <p>{service.description}</p>

                  {service.address && (
                    <p className="favorite-address">
                      <MapPin size={15} />
                      {service.address}
                    </p>
                  )}

                  <p className="favorite-price">
                    {service.priceType === "negotiable"
                      ? "Precio a convenir"
                      : `$${service.price}`}
                    {service.priceType === "hourly" && " / hora"}
                  </p>

                  <Link
                    to={`/servicio/${service._id}`}
                    className="favorite-view-link"
                  >
                    Ver servicio <ArrowRight size={16} />
                  </Link>
                </div>

                <button
                  type="button"
                  className="favorite-remove-button"
                  onClick={() => handleRemove(service._id)}
                  disabled={removingId === service._id}
                >
                  <Trash2 size={17} />
                  {removingId === service._id
                    ? "Quitando..."
                    : "Quitar de favoritos"}
                </button>
              </article>
            ))}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Favorites;
