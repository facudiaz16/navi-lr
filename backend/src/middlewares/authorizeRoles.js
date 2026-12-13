
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // Comprobar que protect haya identificado al usuario
    if (!req.user) {
      return res.status(401).json({
        message: "Debés iniciar sesión primero",
      });
    }

    // Comprobar si el rol está autorizado
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "No tenés permisos para acceder a esta funcionalidad",
      });
    }

    next();
  };
};
