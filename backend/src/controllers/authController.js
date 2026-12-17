
import bcrypt from "bcrypt";
import User from "../models/user.js";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import RevokedToken from "../models/RevokedToken.js";
import { randomBytes, createHash } from "node:crypto";
import { sendPasswordResetEmail } from "../services/emailService.js";
import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";
import Service from "../models/Service.js";
import ServiceRequest from "../models/ServiceRequest.js";
import Review from "../models/Review.js";
import Favorite from "../models/Favorite.js";
import Notification from "../models/Notification.js";

export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    // 0. Validar código de invitación durante la beta
if (
  process.env.BETA_MODE === "true" &&
  req.body.inviteCode !== process.env.BETA_INVITE_CODE
) {
  return res.status(403).json({
    message: "El código de invitación no es válido.",
  });
}

    // 1. Comprobar los campos obligatorios
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Nombre, email y contraseña son obligatorios",
      });
    }

    // 2. Validar la seguridad de la contraseña
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

if (!passwordRegex.test(password)) {
  return res.status(400).json({
    message:
      "La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un carácter especial.",
  });
}
    // 3. Validar el rol permitido
    const selectedRole = role || "client";

    if (!["client", "provider"].includes(selectedRole)) {
      return res.status(400).json({
        message: "El rol seleccionado no es válido",
      });
    }

    // 4. Comprobar si el email ya está registrado
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Este correo electrónico ya está registrado",
      });
    }

    // 5. Encriptar la contraseña
    const hashedPassword = await bcrypt.hash(password, 12);

    // 6. Crear el usuario
    const newUser = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      role: selectedRole,
    });

    // 7. Responder sin enviar la contraseña
    return res.status(201).json({
      message: "Usuario registrado correctamente",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error("Error al registrar usuario:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Este correo electrónico ya está registrado",
      });
    }

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }

  
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email y contraseña son obligatorios",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // password no se devuelve en consultas normales porque tiene select: false
    const user = await User.findOne({
  email: normalizedEmail,
}).select("+password +tokenVersion");

    // Mensaje genérico para no revelar si el correo existe
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Email o contraseña incorrectos",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "La cuenta está desactivada",
      });
    }

    const token = jwt.sign(
  {
    sub: user._id.toString(),
    role: user.role,
    jti: randomUUID(),
    tokenVersion: user.tokenVersion ?? 0,
  },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);

    return res.status(200).json({
      message: "Inicio de sesión correcto",
      token,
      user: {
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
              phone: user.phone,
              description: user.description,
              address: user.address,
              profileImage: user.profileImage,
              location: user.location || null,
},
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};


export const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Ingresá tu correo electrónico.",
      });
    }

    const user = await User.findOne({ email });

    // No revelar si el correo está registrado.
    const genericMessage =
      "Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.";

    if (!user || !user.isActive) {
      return res.status(200).json({
        message: genericMessage,
      });
    }

    const resetToken = randomBytes(32).toString("hex");

    user.resetPasswordTokenHash = createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetUrl = new URL(
      "/reset-password",
      process.env.FRONTEND_URL
    );

    resetUrl.searchParams.set("token", resetToken);

    
try {
  await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetUrl: resetUrl.toString(),
  });
} catch (emailError) {
  if (process.env.NODE_ENV !== "production") {
    // Alternativa temporal para desarrollo local.
    console.warn(
      "\n========================================"
    );
    console.warn("ENLACE DE RECUPERACIÓN DE NAVI LR:");
    console.warn(resetUrl.toString());
    console.warn(
      "========================================\n"
    );
  } else {
    // En producción, invalidar el token si falla el correo.
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    throw emailError;
  }
}


    return res.status(200).json({
      message: genericMessage,
    });
  } catch (error) {
    console.error("Error al solicitar recuperación:", error);

    return res.status(500).json({
      message: "No se pudo procesar la solicitud.",
    });
  }
};


export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "El token y la nueva contraseña son obligatorios.",
      });
    }

    // Validar seguridad de la contraseña.
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un carácter especial.",
      });
    }

    // Calcular el hash del token recibido.
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    // Buscar un token válido y no vencido.
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+resetPasswordTokenHash +resetPasswordExpires +tokenVersion");

    if (!user || !user.isActive) {
      return res.status(400).json({
        message: "El enlace de recuperación es inválido o venció.",
      });
    }

    // Guardar la nueva contraseña.
    user.password = await bcrypt.hash(password, 12);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;


    // Invalidar el token para que no pueda reutilizarse.
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Tu contraseña se actualizó correctamente.",
    });
  } catch (error) {
    console.error("Error al restablecer contraseña:", error);

    return res.status(500).json({
      message: "No se pudo restablecer la contraseña.",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        message: "Usuario no encontrado",
      });
    }

    const allowedFields = [
      "name",
      "phone",
      "description",
      "address",
      "profileImage",
      "location",
      "workZones",
    ];

    const receivedFields = Object.keys(req.body);

    const invalidFields = receivedFields.filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: "Intentaste modificar campos no permitidos.",
        fields: invalidFields,
      });
    }

    // Validar nombre
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();

      if (name.length < 2 || name.length > 80) {
        return res.status(400).json({
          message: "El nombre debe tener entre 2 y 80 caracteres.",
        });
      }

      user.name = name;
    }

    // Validar teléfono
    if (req.body.phone !== undefined) {
      const phone = String(req.body.phone).trim();

      if (phone.length > 25) {
        return res.status(400).json({
          message: "El teléfono no puede superar los 25 caracteres.",
        });
      }

      user.phone = phone;
    }

    // Validar descripción
    if (req.body.description !== undefined) {
      const description = String(req.body.description).trim();

      if (description.length > 500) {
        return res.status(400).json({
          message: "La descripción no puede superar los 500 caracteres.",
        });
      }

      user.description = description;
    }

    // Validar dirección
    if (req.body.address !== undefined) {
      const address = String(req.body.address).trim();

      if (address.length > 200) {
        return res.status(400).json({
          message: "La dirección no puede superar los 200 caracteres.",
        });
      }

      user.address = address;
    }

    // Validar zonas de trabajo
if (req.body.workZones !== undefined) {
  const workZones = req.body.workZones;

  if (
    !Array.isArray(workZones) ||
    workZones.length > 15 ||
    workZones.some(
      (zone) =>
        typeof zone !== "string" ||
        zone.trim().length < 2 ||
        zone.trim().length > 50
    )
  ) {
    return res.status(400).json({
      message: "Las zonas de trabajo no son válidas.",
    });
  }

  user.workZones = [
    ...new Set(workZones.map((zone) => zone.trim())),
  ];
}

    // Validar imagen de perfil
    if (req.body.profileImage !== undefined) {
      const profileImage = String(req.body.profileImage).trim();

      if (profileImage.length > 2048) {
        return res.status(400).json({
          message: "La URL de imagen es demasiado larga.",
        });
      }

      user.profileImage = profileImage;
    }

    // Validar ubicación geográfica
    if (req.body.location !== undefined) {
      const { type, coordinates } = req.body.location || {};

      if (
        type !== "Point" ||
        !Array.isArray(coordinates) ||
        coordinates.length !== 2
      ) {
        return res.status(400).json({
          message: "La ubicación geográfica no es válida.",
        });
      }

      const [longitude, latitude] = coordinates;

      if (
        typeof longitude !== "number" ||
        typeof latitude !== "number" ||
        !Number.isFinite(longitude) ||
        !Number.isFinite(latitude) ||
        longitude < -180 ||
        longitude > 180 ||
        latitude < -90 ||
        latitude > 90
      ) {
        return res.status(400).json({
          message: "Las coordenadas geográficas no son válidas.",
        });
      }

      user.location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
    }

    await user.save();

    return res.status(200).json({
      message: "Perfil actualizado correctamente",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        description: user.description,
        address: user.address,
        profileImage: user.profileImage,
        location: user.location,
        workZones: user.workZones,
      },
    });
  } catch (error) {
    console.error("Error al actualizar el perfil:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Los datos del perfil no son válidos.",
      });
    }

    return res.status(500).json({
      message: "Error al actualizar el perfil",
    });
  }
};

export const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No se recibió ninguna imagen.",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        message: "Usuario no encontrado.",
      });
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "navi-lr/profiles",
          public_id: `profile_${user._id}`,
          overwrite: true,
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
    });

    user.profileImage = result.secure_url;

    await user.save();

    return res.status(200).json({
      message: "Foto de perfil actualizada correctamente.",
      profileImage: user.profileImage,
    });
  } catch (error) {
    console.error("Error al subir la foto de perfil:", error);

    return res.status(500).json({
      message: "Error al subir la foto de perfil.",
    });
  }
};

export const deleteProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        message: "Usuario no encontrado.",
      });
    }

    if (user.profileImage) {
      await cloudinary.uploader.destroy(
        `navi-lr/profiles/profile_${user._id}`,
        { resource_type: "image" }
      );
    }

    user.profileImage = "";
    await user.save();

    return res.status(200).json({
      message: "Foto de perfil eliminada correctamente.",
      profileImage: "",
    });
  } catch (error) {
    console.error("Error al eliminar la foto de perfil:", error);

    return res.status(500).json({
      message: "Error al eliminar la foto de perfil.",
    });
  }
};

export const logout = async (req, res) => {
  try {
    // Obtener el vencimiento del token actual
    const expiresAt = new Date(req.tokenExpiresAt * 1000);

    // Registrar el token como revocado
    await RevokedToken.findOneAndUpdate(
      { jti: req.tokenJti },
      { jti: req.tokenJti, expiresAt },
      { upsert: true, returnDocument: "after" }
    );

    return res.status(200).json({
      message: "Sesión cerrada correctamente.",
    });

  } catch (error) {
    console.error("Error al cerrar sesión:", error);

    return res.status(500).json({
      message: "No se pudo cerrar la sesión.",
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

if (!currentPassword || !newPassword) {
  return res.status(400).json({
    message: "Debés ingresar tu contraseña actual y la nueva.",
  });
}

const user = await User.findById(req.user.id).select("+password +tokenVersion");

if (!user || !user.isActive) {
  return res.status(404).json({
    message: "Usuario no encontrado.",
  });
}

// Comprobar contraseña actual
const isPasswordValid = await bcrypt.compare(
  currentPassword,
  user.password
);

if (!isPasswordValid) {
  return res.status(400).json({
    message: "La contraseña actual es incorrecta.",
  });
}

// Evitar reutilizar la misma contraseña
const isSamePassword = await bcrypt.compare(
  newPassword,
  user.password
);

if (isSamePassword) {
  return res.status(400).json({
    message: "La nueva contraseña debe ser diferente a la actual.",
  });
}

// Validar nueva contraseña
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

if (!passwordRegex.test(newPassword)) {
  return res.status(400).json({
    message:
      "La contraseña debe tener al menos 8 caracteres e incluir una mayúscula, una minúscula, un número y un carácter especial.",
  });
}
user.password = await bcrypt.hash(newPassword, 12);

// Invalidar todas las sesiones anteriores
user.tokenVersion = (user.tokenVersion ?? 0) + 1;

await user.save();

return res.status(200).json({
  message: "Tu contraseña se cambió correctamente. Volvé a iniciar sesión.",
});

  } catch (error) {
    console.error("Error al cambiar la contraseña:", error);

    return res.status(500).json({
      message: "No se pudo cambiar la contraseña.",
    });
  }
};



export const deleteOwnAccount = async (req, res) => {
  let session;

  let profileImageExists = false;
  let userId = req.user.id;

  try {
    session = await User.startSession();
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Debés ingresar tu contraseña para confirmar la baja.",
      });
    }

    await session.withTransaction(async () => {
      const user = await User.findById(userId)
        .select("+password +tokenVersion")
        .session(session);

      if (!user) {
        throw new Error("USER_NOT_FOUND");
      }

      if (user.role === "admin") {
        throw new Error("ADMIN_ACCOUNT");
      }

      const passwordIsValid = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordIsValid) {
        throw new Error("INVALID_PASSWORD");
      }

      profileImageExists = Boolean(user.profileImage);

      // Buscar solicitudes pendientes y aceptadas.
      const requests = await ServiceRequest.find({
        $or: [
          { client: user._id },
          { provider: user._id },
        ],
        status: { $in: ["pending", "accepted"] },
      }).session(session);

      // Cancelar solicitudes y notificar a la otra parte.
      for (const request of requests) {
        const isProvider = user.role === "provider";

        const recipient = isProvider
          ? request.client
          : request.provider;

        request.status = "cancelled";
        await request.save({ session });

        await Notification.create(
          [
            {
              recipient,
              type: "request_cancelled",
              message: isProvider
                ? "El profesional cerró su cuenta y tu solicitud fue cancelada."
                : "El cliente cerró su cuenta y la solicitud fue cancelada.",
              serviceRequest: request._id,
            },
          ],
          { session }
        );
      }

      // Desactivar servicios del proveedor.
      if (user.role === "provider") {
        const services = await Service.find({
          provider: user._id,
        })
          .select("_id")
          .session(session);

        const serviceIds = services.map((service) => service._id);

        await Service.updateMany(
          { provider: user._id },
          { $set: { isActive: false } },
          { session }
        );

        // Eliminar favoritos de esos servicios.
        await Favorite.deleteMany(
          { service: { $in: serviceIds } },
          { session }
        );
      }

      // Eliminar favoritos propios.
      await Favorite.deleteMany(
        { user: user._id },
        { session }
      );

      // Eliminar notificaciones recibidas por la cuenta.
      await Notification.deleteMany(
        { recipient: user._id },
        { session }
      );

      // Anonimizar datos personales e invalidar sesiones.
      user.name = "Cuenta eliminada";
      user.email = `deleted-${user._id}-${randomUUID()}@deleted.invalid`;
      user.password = await bcrypt.hash(
        randomBytes(32).toString("hex"),
        10
      );

      user.phone = "";
      user.profileImage = "";
      user.description = "";
      user.address = "";
      user.workZones = [];

     user.location = undefined;

      user.isActive = false;
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;

      user.resetPasswordTokenHash = undefined;
      user.resetPasswordExpires = undefined;

      await user.save({ session });
    });

    // Eliminar foto de Cloudinary después de confirmar la transacción.
    if (profileImageExists) {
      try {
        await cloudinary.uploader.destroy(
          `navi-lr/profiles/profile_${userId}`
        );
      } catch (cloudinaryError) {
        console.error(
          "No se pudo eliminar la foto de Cloudinary:",
          cloudinaryError
        );
      }
    }

    return res.status(200).json({
      message: "Tu cuenta fue dada de baja correctamente.",
    });

  } catch (error) {
    console.error("Error al dar de baja la cuenta:", error);

    if (error.message === "USER_NOT_FOUND") {
      return res.status(404).json({
        message: "Usuario no encontrado.",
      });
    }

    if (error.message === "ADMIN_ACCOUNT") {
      return res.status(403).json({
        message: "No podés dar de baja una cuenta de administrador.",
      });
    }

    if (error.message === "INVALID_PASSWORD") {
      return res.status(400).json({
        message: "La contraseña ingresada es incorrecta.",
      });
    }

    return res.status(500).json({
      message: "No se pudo procesar la baja de tu cuenta.",
    });

  } finally {
    if (session) {
  await session.endSession();
}
  }
};
