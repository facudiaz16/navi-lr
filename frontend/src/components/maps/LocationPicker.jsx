
import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Corregir las imágenes del marcador de Leaflet
const markerIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Detecta cuando el usuario selecciona un punto del mapa
function LocationMarker({ position, onLocationChange }) {
  useMapEvents({
    click(event) {
      onLocationChange([
        event.latlng.lng,
        event.latlng.lat,
      ]);
    },
  });

  return position ? (
    <Marker
      position={[position[1], position[0]]}
      icon={markerIcon}
    />
  ) : null;
}

// Permite centrar el mapa cuando cambia la ubicación
function MapCenter({ position }) {
  const map = useMap();

  if (position) {
    map.setView([position[1], position[0]], 15);
  }

  return null;
}

function LocationPicker({ location, onChange }) {
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  const coordinates = location?.coordinates || [
    -66.85,
    -29.41,
  ];

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Tu navegador no admite la geolocalización.");
      return;
    }

    setLocating(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coordinates = [
          position.coords.longitude,
          position.coords.latitude,
        ];

        onChange(coordinates);
        setLocating(false);
      },
      () => {
        setError(
          "No pudimos obtener tu ubicación. Revisá los permisos del navegador."
        );
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  return (
    <div className="location-picker">
      <p>
        Seleccioná en el mapa dónde ofrecés este servicio.
      </p>

      <button
        type="button"
        onClick={handleCurrentLocation}
        disabled={locating}
      >
        {locating
          ? "Obteniendo ubicación..."
          : "Usar mi ubicación actual"}
      </button>

      {error && <p className="error-message">{error}</p>}

      <MapContainer
        center={[coordinates[1], coordinates[0]]}
        zoom={13}
        scrollWheelZoom
        style={{
          height: "350px",
          width: "100%",
          borderRadius: "12px",
          marginTop: "15px",
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapCenter
          position={coordinates}
        />

        <LocationMarker
          position={coordinates}
          onLocationChange={onChange}
        />
      </MapContainer>

      <small>
        Podés hacer clic en el mapa para seleccionar tu ubicación.
      </small>
    </div>
  );
}

export default LocationPicker;
