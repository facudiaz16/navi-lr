
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import RevokedToken from "../models/RevokedToken.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "No estás autenticado. Debés iniciar sesión.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "No se proporcionó un token de acceso.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET no está configurado.");

      return res.status(500).json({
        message: "Error de configuración del servidor.",
      });
    }

    // Verificar el JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Exigir que el token tenga identificador único
    if (!decoded.jti) {
      return res.status(401).json({
        message: "Sesión no válida. Volvé a iniciar sesión.",
        code: "INVALID_TOKEN",
      });
    }

    // Comprobar si el token fue revocado
    const revokedToken = await RevokedToken.findOne({
      jti: decoded.jti,
    });

    if (revokedToken) {
      return res.status(401).json({
        message: "Tu sesión fue cerrada. Volvé a iniciar sesión.",
        code: "TOKEN_REVOKED",
      });
    }

    // Comprobar que el usuario exista y siga activo
    const user = await User.findById(decoded.sub).select(
  "_id role isActive +tokenVersion"
);

    if (!user) {
      return res.status(401).json({
        message: "La cuenta asociada a esta sesión no existe.",
      });
    }
    if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
  return res.status(401).json({
    message: "Tu sesión ya no es válida. Volvé a iniciar sesión.",
    code: "SESSION_INVALIDATED",
  });
}

    if (!user.isActive) {
      return res.status(403).json({
        message: "Tu cuenta está desactivada.",
        code: "ACCOUNT_DISABLED",
      });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    // Guardar identificador para utilizarlo al cerrar sesión
    req.tokenJti = decoded.jti;
    req.tokenExpiresAt = decoded.exp;

    next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Tu sesión ha expirado. Volvé a iniciar sesión.",
        code: "TOKEN_EXPIRED",
      });
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "CastError"
    ) {
      return res.status(401).json({
        message: "El token de acceso no es válido.",
        code: "INVALID_TOKEN",
      });
    }

    console.error("Error en autenticación:", error);

    return res.status(500).json({
      message: "Error al verificar la autenticación.",
    });
  }
};
