
import express from "express";

import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../controllers/notificationController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(protect);

// Obtener notificaciones
router.get("/", getMyNotifications);

// Marcar todas como leídas
router.patch("/read-all", markAllNotificationsAsRead);

// Marcar una como leída
router.patch("/:id/read", markNotificationAsRead);

// Eliminar todas las notificaciones
router.delete("/delete-all", deleteAllNotifications);

// Eliminar una notificación individual
router.delete("/:id", deleteNotification);

export default router;
