
import express from "express";

import {
  createReview,
  getProviderReviews,
  respondToReview,
} from "../controllers/reviewController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

const router = express.Router();

// Obtener reseñas de un profesional (público)
router.get("/provider/:providerId", getProviderReviews);

// Crear reseña (solo clientes autenticados)
router.post(
  "/",
  protect,
  authorizeRoles("client"),
  createReview
);

// Responder reseña (solo proveedores autenticados)
router.patch(
  "/:id/respond",
  protect,
  authorizeRoles("provider"),
  respondToReview
);

export default router;
