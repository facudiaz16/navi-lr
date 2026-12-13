import express from "express";

import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from "../controllers/favoriteController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

const router = express.Router();

// Todas las rutas requieren autenticación y rol de cliente.
router.use(protect, authorizeRoles("client"));

// Obtener favoritos del cliente.
router.get("/", getFavorites);

// Agregar un servicio a favoritos.
router.post("/:serviceId", addFavorite);

// Eliminar un servicio de favoritos.
router.delete("/:serviceId", removeFavorite);

export default router;