
import express from "express";

import {
  createServiceRequest,
  getMyServiceRequests,
  getReceivedServiceRequests,
  updateServiceRequestStatus,
  getProviderCompletedJobs,
} from "../controllers/serviceRequestController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

const router = express.Router();


// Consultar trabajos completados de un profesional (público)
router.get(
  "/provider/:providerId/completed-jobs",
  getProviderCompletedJobs
);

// Todas las rutas requieren autenticación
router.use(protect);

// Crear solicitud (clientes)
router.post(
  "/",
  authorizeRoles("client"),
  createServiceRequest
);

// Ver mis solicitudes (clientes)
router.get(
  "/my-requests",
  authorizeRoles("client"),
  getMyServiceRequests
);

// Ver solicitudes recibidas (proveedores)
router.get(
  "/received",
  authorizeRoles("provider"),
  getReceivedServiceRequests
);

// Actualizar estado (proveedores)
router.patch(
  "/:id/status",
  authorizeRoles("provider"),
  updateServiceRequestStatus
);

export default router;
