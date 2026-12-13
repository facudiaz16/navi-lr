
import express from "express";

import {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
  getCategories,
  getMyServices,
  reactivateService,
  getProviderProfile,
} from "../controllers/serviceController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";

const router = express.Router();

// Consultar servicios: acceso público
router.get("/", getServices);
router.get("/categories", getCategories);
router.get("/my-services", protect, authorizeRoles("provider"), getMyServices);
router.get("/providers/:id", getProviderProfile);
router.get("/:id", getServiceById);


// Publicar: solamente proveedores
router.post(
  "/",
  protect,
  authorizeRoles("provider"),
  createService
);

// Editar: solamente el proveedor autenticado
router.put(
  "/:id",
  protect,
  authorizeRoles("provider"),
  updateService
);

// Eliminar: solamente el proveedor autenticado
router.delete(
  "/:id",
  protect,
  authorizeRoles("provider"),
  deleteService
);
router.patch(
  "/:id/reactivate",
  protect,
  authorizeRoles("provider"),
  reactivateService
);

export default router;
