import User from "../models/user.js";
import Service from "../models/Service.js";

export const getUsers = async (req, res) => {
  try {
    const {
      search = "",
      role,
      status,
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page));
    const pageLimit = Math.min(50, Math.max(1, Number(limit)));

    const filters = {};

    // Buscar por nombre o correo
    if (search.trim()) {
      filters.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    // Filtrar por rol
    if (["client", "provider", "admin"].includes(role)) {
      filters.role = role;
    }

    // Filtrar por estado
    if (status === "active") {
      filters.isActive = true;
    } else if (status === "inactive") {
      filters.isActive = false;
    }
    const [
  totalRegisteredUsers,
  totalClients,
  totalProviders,
  suspendedUsers,
] = await Promise.all([
  User.countDocuments(),
  User.countDocuments({ role: "client" }),
  User.countDocuments({ role: "provider" }),
  User.countDocuments({ isActive: false }),
]);

    const [users, totalUsers] = await Promise.all([
      User.find(filters)
        .select("name email phone role isActive createdAt")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit),

      User.countDocuments(filters),
    ]);

    return res.status(200).json({
  users,

  statistics: {
    totalUsers: totalRegisteredUsers,
    totalClients,
    totalProviders,
    suspendedUsers,
  },

  pagination: {
    totalUsers,
    currentPage,
    totalPages: Math.ceil(totalUsers / pageLimit),
    pageLimit,
  },
});
  } catch (error) {
    console.error("Error al obtener usuarios:", error);

    return res.status(500).json({
      message: "No se pudieron obtener los usuarios.",
    });
  }
};


export const deactivateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select("+tokenVersion");

    if (!user) {
      return res.status(404).json({
        message: "Usuario no encontrado.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        message: "No podés suspender cuentas de administradores.",
      });
    }

    if (!user.isActive) {
      return res.status(400).json({
        message: "Esta cuenta ya está suspendida.",
      });
    }

    user.isActive = false;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    await user.save();

    return res.status(200).json({
      message: "La cuenta fue suspendida correctamente.",
    });
  } catch (error) {
    console.error("Error al suspender usuario:", error);

    return res.status(500).json({
      message: "No se pudo suspender la cuenta.",
    });
  }
};

export const activateUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select("+tokenVersion");

    if (!user) {
      return res.status(404).json({
        message: "Usuario no encontrado.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        message: "No podés modificar cuentas de administradores.",
      });
    }

    if (user.isActive) {
      return res.status(400).json({
        message: "Esta cuenta ya está activa.",
      });
    }

    user.isActive = true;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    await user.save();

    return res.status(200).json({
      message: "La cuenta fue reactivada correctamente.",
    });
  } catch (error) {
    console.error("Error al reactivar usuario:", error);

    return res.status(500).json({
      message: "No se pudo reactivar la cuenta.",
    });
  }
};

// OBTENER DETALLE DE UN USUARIO (ADMIN)
export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select(
      "name email phone role isActive createdAt profileImage description location address workZones"
    );

    if (!user) {
      return res.status(404).json({
        message: "Usuario no encontrado.",
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error("Error al obtener usuario:", error);

    return res.status(500).json({
      message: "No se pudo obtener la información del usuario.",
    });
  }
};

// OBTENER SERVICIOS (ADMIN)
export const getAdminServices = async (req, res) => {
  try {
    const {
      search = "",
      category,
      status,
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page));
    const pageLimit = Math.min(50, Math.max(1, Number(limit)));

    const filters = {};

    if (search.trim()) {
      filters.title = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    const validCategories = [
      "plomeria",
      "electricidad",
      "jardineria",
      "limpieza",
      "construccion",
      "reparaciones",
      "clases",
      "otros",
    ];

    if (validCategories.includes(category)) {
      filters.category = category;
    }

    if (status === "active") {
      filters.isActive = true;
    } else if (status === "inactive") {
      filters.isActive = false;
    }

     const sevenDaysAgo = new Date();
sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

const [
  services,
  totalServices,
  totalActiveServices,
  totalInactiveServices,
  recentServices,
] = await Promise.all([
  Service.find(filters)
    .populate("provider", "name email")
    .sort({ createdAt: -1 })
    .skip((currentPage - 1) * pageLimit)
    .limit(pageLimit),

  Service.countDocuments(filters),

  Service.countDocuments({ isActive: true }),

  Service.countDocuments({ isActive: false }),

  Service.countDocuments({
    createdAt: { $gte: sevenDaysAgo },
  }),
]);

    return res.status(200).json({
  services,
  statistics: {
    totalServices: await Service.countDocuments(),
    activeServices: totalActiveServices,
    inactiveServices: totalInactiveServices,
    recentServices,
  },
  pagination: {
    totalServices,
    currentPage,
    totalPages: Math.ceil(totalServices / pageLimit),
    pageLimit,
  },
});
  } catch (error) {
    console.error("Error al obtener servicios:", error);

    return res.status(500).json({
      message: "No se pudieron obtener los servicios.",
    });
  }
};

// Obtener un servicio individual
export const getAdminServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.serviceId)
      .populate("provider", "name email phone");

    if (!service) {
      return res.status(404).json({
        message: "No se encontró el servicio.",
      });
    }

    return res.status(200).json({ service });
  } catch (error) {
    console.error("Error al obtener servicio:", error);

    return res.status(500).json({
      message: "No se pudo obtener el servicio.",
    });
  }
};

// EDITAR SERVICIO (ADMIN)
export const updateAdminService = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const {
      title,
      description,
      category,
      price,
      priceType,
      address,
    } = req.body;

    const service = await Service.findById(serviceId);

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado.",
      });
    }

    if (
  typeof title !== "string" ||
  title.trim().length < 3 ||
  title.trim().length > 100
) {
  return res.status(400).json({
    message: "El título debe tener entre 3 y 100 caracteres.",
  });
}

if (
  typeof description !== "string" ||
  description.trim().length < 10 ||
  description.trim().length > 2000
) {
  return res.status(400).json({
    message: "La descripción debe tener entre 10 y 2000 caracteres.",
  });
}

const validCategories = [
  "plomeria",
  "electricidad",
  "jardineria",
  "limpieza",
  "construccion",
  "reparaciones",
  "clases",
  "otros",
];

if (!validCategories.includes(category)) {
  return res.status(400).json({
    message: "La categoría seleccionada no es válida.",
  });
}

if (!["fixed", "hourly", "negotiable"].includes(priceType)) {
  return res.status(400).json({
    message: "La modalidad de precio no es válida.",
  });
}

const numericPrice = Number(price);

if (
  priceType !== "negotiable" &&
  (!Number.isFinite(numericPrice) || numericPrice < 0)
) {
  return res.status(400).json({
    message: "El precio debe ser un número válido mayor o igual a cero.",
  });
}

service.title = title.trim();
service.description = description.trim();
service.category = category;
service.price = priceType === "negotiable" ? 0 : numericPrice;
service.priceType = priceType;
service.address = typeof address === "string" ? address.trim() : "";

    await service.save();

await service.populate("provider", "name email phone");

    return res.status(200).json({
      message: "La publicación fue actualizada correctamente.",
      service,
    });
  } catch (error) {
    console.error("Error al actualizar servicio:", error);

    return res.status(500).json({
      message: "No se pudo actualizar la publicación.",
    });
  }
};

// DESACTIVAR SERVICIO (ADMIN)
export const deactivateService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findById(serviceId);

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado.",
      });
    }

    if (!service.isActive) {
      return res.status(400).json({
        message: "Este servicio ya está desactivado.",
      });
    }

    service.isActive = false;
    await service.save();

    return res.status(200).json({
      message: "El servicio fue desactivado correctamente.",
    });
  } catch (error) {
    console.error("Error al desactivar servicio:", error);

    return res.status(500).json({
      message: "No se pudo desactivar el servicio.",
    });
  }
};

// REACTIVAR SERVICIO (ADMIN)
export const activateService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findById(serviceId);

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado.",
      });
    }

    if (service.isActive) {
      return res.status(400).json({
        message: "Este servicio ya está activo.",
      });
    }

    service.isActive = true;
    await service.save();

    return res.status(200).json({
      message: "El servicio fue reactivado correctamente.",
    });
  } catch (error) {
    console.error("Error al reactivar servicio:", error);

    return res.status(500).json({
      message: "No se pudo reactivar el servicio.",
    });
  }
};
