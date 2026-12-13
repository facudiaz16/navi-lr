
import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
} from "../services/api";

const FavoritesContext = createContext();

export function FavoritesProvider({ children }) {
  const { token, user } = useAuth();

  const [favorites, setFavorites] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const loadFavorites = async () => {
    if (!token || user?.role !== "client") {
      setFavorites([]);
      return;
    }

    try {
      setLoadingFavorites(true);

      const data = await getFavorites(token);
      setFavorites(
        (data.favorites || [])
          .filter((favorite) => favorite.service)
          .map((favorite) => favorite.service._id)
      );
    } catch (error) {
      console.error("Error al cargar favoritos:", error);
    } finally {
      setLoadingFavorites(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, [token, user?.role]);

  const toggleFavorite = async (serviceId) => {
    if (!token || user?.role !== "client") return;

    const alreadyFavorite = favorites.includes(serviceId);

    if (alreadyFavorite) {
      await removeFavorite(serviceId, token);
      setFavorites((current) =>
        current.filter((id) => id !== serviceId)
      );
    } else {
      await addFavorite(serviceId, token);
      setFavorites((current) => [...current, serviceId]);
    }
  };

  const value = {
    favorites,
    loadingFavorites,
    toggleFavorite,
    loadFavorites,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
