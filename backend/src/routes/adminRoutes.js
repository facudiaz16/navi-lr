import express from "express";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import {
  getUsers,
  getUserById,
  deactivateUser,
  activateUser,
  getAdminServices,
  getAdminServiceById,
  updateAdminService,
  deactivateService,
  activateService,
} from "../controllers/adminController.js";

const router = express.Router();

// Todas las rutas requieren autenticación y rol admin
router.use(protect, authorizeRoles("admin"));

// Obtener usuarios
router.get("/users", getUsers);
router.get("/users/:userId", getUserById);
router.get("/services", getAdminServices)
router.get("/services/:serviceId", getAdminServiceById);
router.put("/services/:serviceId", updateAdminService);
router.patch("/services/:serviceId/deactivate", deactivateService);
router.patch("/services/:serviceId/activate", activateService);


// Suspender usuario
router.patch("/users/:userId/deactivate", deactivateUser);

// Reactivar usuario
router.patch("/users/:userId/activate", activateUser);

export default router;