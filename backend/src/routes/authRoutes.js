
import express from "express";

import {
  register,
  login,
  updateProfile,
  uploadProfileImage,
  deleteProfileImage,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  deleteOwnAccount,
} from "../controllers/authController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/authorizeRoles.js";
import User from "../models/user.js";
import { loginLimiter, forgotPasswordLimiter, } from "../middlewares/loginLimiter.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Rutas públicas
router.post("/register", register);
router.post("/login", loginLimiter, login);
router.post("/forgot-password",forgotPasswordLimiter ,forgotPassword);
router.post("/reset-password", resetPassword);


// Rutas privadas
router.post("/logout", protect, logout);

router.put("/profile", protect, updateProfile);

router.post(
  "/profile/image",
  protect,
  upload.single("profileImage"),
  uploadProfileImage
);

router.delete(
  "/profile/image",
  protect,
  deleteProfileImage
);

router.put("/change-password", protect, changePassword);

router.delete(
  "/account",
  protect,
  authorizeRoles("client", "provider"),
  deleteOwnAccount
);

router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "Usuario no encontrado",
      });
    }

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Error al obtener el perfil:", error);

    return res.status(500).json({
      message: "Error al obtener el perfil",
    });
  }
});

// Ruta exclusiva para proveedores
router.get(
  "/provider-area",
  protect,
  authorizeRoles("provider"),
  (req, res) => {
    res.status(200).json({
      message: "Bienvenido al área de proveedores",
      user: req.user,
    });
  }
);

export default router;
