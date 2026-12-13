
import { useEffect, useState } from "react";
import { getServices } from "../../services/api";
import ServiceCard from "./ServiceCard";
import { Search } from "lucide-react";

function ServicesList({
  category,
  search,
  longitude,
  latitude,
  maxDistance,
  setMaxDistance,
  nearbyOnly,
  setNearbyOnly,
  sortBy,
  setSortBy,
  onClearFilters,
}) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
const [totalPages, setTotalPages] = useState(1);
const [onlyWithReviews, setOnlyWithReviews] = useState(false);
const [minPrice, setMinPrice] = useState("");
const [maxPrice, setMaxPrice] = useState("");
const [minPriceInput, setMinPriceInput] = useState("");
const [maxPriceInput, setMaxPriceInput] = useState("");
const handleClearAllFilters = () => {
  onClearFilters();

  setMinPriceInput("");
  setMaxPriceInput("");
  setMinPrice("");
  setMaxPrice("");
};

  const hasLocation =
    Number.isFinite(longitude) && Number.isFinite(latitude);

  const useNearbySearch = hasLocation && nearbyOnly;

  useEffect(() => {
  setPage(1);
}, [
  category,
  search,
  longitude,
  latitude,
  maxDistance,
  nearbyOnly,
  sortBy,
  onlyWithReviews,
  minPrice,
  maxPrice,
]);

  useEffect(() => {
    let cancelled = false;

    const loadServices = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getServices({
          category,
          search,
          onlyWithReviews,
          minPrice,
          maxPrice,
          ...(useNearbySearch && {
            longitude,
            latitude,
            maxDistance,
          }),
          sortBy:
          sortBy === "distance" && !useNearbySearch
          ? "recent"
          : sortBy, page, limit: 9,
        });

        if (!cancelled) {
          setServices(data.services || []);
          setTotalPages(data.totalPages || 1);
        }
      } catch (error) {
        if (!cancelled) {
          setError("No se pudieron cargar los servicios.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [
    category,
    search,
    longitude,
    latitude,
    maxDistance,
    useNearbySearch,
    sortBy,
    page,
    onlyWithReviews,
    minPrice,
    maxPrice,
  ]);

  return (
    <section id="servicios" className="services-section">
      <h2>
        {useNearbySearch
          ? "Servicios cerca de vos"
          : "Servicios disponibles"}
      </h2>

      <p>
        {useNearbySearch
          ? "Descubrí los servicios más cercanos a tu ubicación."
          : "Descubrí todos los servicios publicados en Navi LR."}
      </p>

      {hasLocation && (
        <div className="service-search-mode">
          <button
            type="button"
            className={nearbyOnly ? "active" : ""}
            onClick={() => setNearbyOnly(true)}
          >
            Cerca de mí
          </button>

          <button
            type="button"
            className={!nearbyOnly ? "active" : ""}
            onClick={() => setNearbyOnly(false)}
          >
            Todos los servicios
          </button>
        </div>
      )}

      {loading && services.length === 0 && (
        <p>Cargando servicios...</p>
      )}

      {loading && services.length > 0 && (
        <p className="services-updating">Actualizando servicios...</p>
      )}

      {error && <p>{error}</p>}

     
{!loading && !error && services.length === 0 && (
  <div className="empty-services">
    <div className="empty-services-icon">
      <Search size={38} />
    </div>

    <h3>No encontramos servicios</h3>

    <p>
      {useNearbySearch
        ? `No encontramos servicios en un radio de ${maxDistance / 1000} km. Podés ampliar la distancia o cambiar los filtros.`
        : "No encontramos servicios con los criterios de búsqueda seleccionados. Probá cambiando los filtros."}
    </p>

    <button type="button" onClick={handleClearAllFilters}>
      Limpiar filtros
    </button>
  </div>
)}

      
<div className="filters-panel">
  <div className="filters-header">
    <h3>Filtrar servicios</h3>
    <button type="button" onClick={onClearFilters}>
      Limpiar
    </button>
  </div>

  <div className="filters-controls">
    {useNearbySearch && (
      <div className="filter-field">
        <label htmlFor="distance-select">
          Distancia
        </label>
        <select
          id="distance-select"
          value={maxDistance}
          onChange={(e) => setMaxDistance(Number(e.target.value))}
        >
          <option value={5000}>5 km</option>
          <option value={10000}>10 km</option>
          <option value={20000}>20 km</option>
          <option value={50000}>50 km</option>
        </select>
      </div>
    )}

    <div className="filter-field">
      <label htmlFor="sort-select">Ordenar por</label>
      <select
        id="sort-select"
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
      >
        {useNearbySearch && (
          <option value="distance">Más cercanos</option>
        )}
        <option value="recent">Más recientes</option>
        <option value="rating">Mejor calificados</option>
      </select>
    </div>

    <div className="filter-field price-field">
      <label>Precio ($)</label>
      <div className="price-inputs">
        <input
          type="number"
          min="0"
          placeholder="Desde"
          value={minPriceInput}
          onChange={(e) => setMinPriceInput(e.target.value)}
        />
        <input
          type="number"
          min="0"
          placeholder="Hasta"
          value={maxPriceInput}
          onChange={(e) => setMaxPriceInput(e.target.value)}
        />
      </div>
    </div>

    <label className="reviews-checkbox">
      <input
        type="checkbox"
        checked={onlyWithReviews}
        onChange={(e) => setOnlyWithReviews(e.target.checked)}
      />
      Solo servicios con reseñas
    </label>

    <button
      type="button"
      className="apply-filters-btn"
      onClick={() => {
        setMinPrice(minPriceInput);
        setMaxPrice(maxPriceInput);
      }}
    >
      Aplicar filtros
    </button>
  </div>
</div>

      <div className="services-grid">
        {services.map((service) => (
          <ServiceCard key={service._id} service={service} />
        ))}
      </div>
      
{totalPages > 1 && (
  <div className="pagination">
    <button
      type="button"
      onClick={() => setPage((prev) => prev - 1)}
      disabled={page === 1 || loading}
    >
      Anterior
    </button>

    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
      (pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          className={page === pageNumber ? "active" : ""}
          onClick={() => setPage(pageNumber)}
          disabled={loading}
        >
          {pageNumber}
        </button>
      )
    )}

    <button
      type="button"
      onClick={() => setPage((prev) => prev + 1)}
      disabled={page === totalPages || loading}
    >
      Siguiente
    </button>
  </div>
)}

      
    </section>
  );
}

export default ServicesList;
