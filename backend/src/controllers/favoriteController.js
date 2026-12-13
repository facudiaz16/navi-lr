
import Favorite from "../models/Favorite.js";
import Service from "../models/Service.js";
import mongoose from "mongoose";

// Agregar un servicio a favoritos
export const addFavorite = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        message: "El ID del servicio no es válido",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado",
      });
    }

    const existingFavorite = await Favorite.findOne({
      user: userId,
      service: serviceId,
    });

    if (existingFavorite) {
      return res.status(409).json({
        message: "Este servicio ya está en tus favoritos",
      });
    }

    const favorite = await Favorite.create({
      user: userId,
      service: serviceId,
    });

    return res.status(201).json({
      message: "Servicio agregado a favoritos",
      favorite,
    });
  } catch (error) {
    console.error("Error al agregar favorito:", error);

    return res.status(500).json({
      message: "Error al agregar el favorito",
    });
  }
};

// Obtener los favoritos del cliente
export const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({
      user: req.user.id,
    })
      .populate({
        path: "service",
        match: { isActive: true },
        populate: {
          path: "provider",
          select: "name phone profileImage",
        },
      })
      .sort({ createdAt: -1 });

    const activeFavorites = favorites.filter(
      (favorite) => favorite.service !== null
    );

    return res.status(200).json({
      favorites: activeFavorites,
    });
  } catch (error) {
    console.error("Error al obtener favoritos:", error);

    return res.status(500).json({
      message: "Error al obtener los favoritos",
    });
  }
};

// Quitar un servicio de favoritos
export const removeFavorite = async (req, res) => {
  try {
    const { serviceId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        message: "El ID del servicio no es válido",
      });
    }

    const favorite = await Favorite.findOneAndDelete({
      user: req.user.id,
      service: serviceId,
    });

    if (!favorite) {
      return res.status(404).json({
        message: "El servicio no estaba en tus favoritos",
      });
    }

    return res.status(200).json({
      message: "Servicio eliminado de favoritos",
    });
  } catch (error) {
    console.error("Error al quitar favorito:", error);

    return res.status(500).json({
      message: "Error al quitar el favorito",
    });
  }
};
