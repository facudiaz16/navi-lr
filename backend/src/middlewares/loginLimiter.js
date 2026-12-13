
import rateLimit from "express-rate-limit";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    message:
      "Demasiados intentos de inicio de sesión. Intentá nuevamente en 15 minutos.",
    code: "TOO_MANY_LOGIN_ATTEMPTS",
  },
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    message:
      "Demasiadas solicitudes de recuperación. Intentá nuevamente en 15 minutos.",
    code: "TOO_MANY_RECOVERY_ATTEMPTS",
  },
});

export { loginLimiter, forgotPasswordLimiter };
