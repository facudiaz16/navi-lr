
import Service from "../models/Service.js";
import { categories } from "../constants/categories.js";
import User from "../models/user.js";
import mongoose from "mongoose";
import Review from "../models/Review.js";

// AGREGAR CALIFICACIONES A LOS SERVICIOS


const addProviderRatings = async (services) => {
  if (!services.length) return services;

  const providerIds = [
    ...new Set(
      services
        .map((service) => service.provider?._id?.toString())
        .filter(Boolean)
    ),
  ];

  const ratings = await Review.aggregate([
    {
      $match: {
        provider: {
          $in: providerIds.map(
            (id) => new mongoose.Types.ObjectId(id)
          ),
        },
      },
    },
    {
      $group: {
        _id: "$provider",
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const ratingsMap = new Map(
    ratings.map((rating) => [
      rating._id.toString(),
      {
        averageRating: Number(rating.averageRating.toFixed(1)),
        totalReviews: rating.totalReviews,
      },
    ])
  );

  return services.map((service) => {
    const plainService =
      typeof service.toObject === "function"
        ? service.toObject()
        : service;

    const providerId = plainService.provider?._id?.toString();

    return {
      ...plainService,
      providerRating: ratingsMap.get(providerId) || {
        averageRating: 0,
        totalReviews: 0,
      },
    };
  });
};


// CREAR SERVICIO
export const createService = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      priceType,
      images,
      location,
      address,
    } = req.body;

    // Validar campos obligatorios
    if (
      !title ||
      !description ||
      !category ||
      !location ||
      !Array.isArray(location.coordinates) ||
      location.coordinates.length !== 2
    ) {
      return res.status(400).json({
        message: "Completá todos los campos obligatorios",
      });
    }

    // Validar coordenadas
    const [longitude, latitude] = location.coordinates;

    if (
      !Number.isFinite(Number(longitude)) ||
      !Number.isFinite(Number(latitude)) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      return res.status(400).json({
        message: "La ubicación no es válida",
      });
    }

    // Validar categoría
    const normalizedCategory = category.toLowerCase();

    if (!categories.some((item) => item.value === normalizedCategory)) {
      return res.status(400).json({
        message: "La categoría no es válida",
      });
    }

    // Validar tipo de precio
    const validPriceTypes = ["fixed", "hourly", "negotiable"];
    const selectedPriceType = priceType || "negotiable";

    if (!validPriceTypes.includes(selectedPriceType)) {
      return res.status(400).json({
        message: "El tipo de precio no es válido",
      });
    }

    const numericPrice = Number(price ?? 0);

    if (
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      return res.status(400).json({
        message: "El precio no es válido",
      });
    }

    const service = await Service.create({
      title,
      description,
      category: normalizedCategory,
      price: numericPrice,
      priceType: selectedPriceType,
      images: Array.isArray(images) ? images : [],
      location: {
        type: "Point",
        coordinates: [Number(longitude), Number(latitude)],
      },
      address: address || "",
      provider: req.user.id,
    });

    const populatedService = await service.populate(
      "provider",
      "name phone"
    );

    return res.status(201).json({
      message: "Servicio publicado correctamente",
      service: populatedService,
    });
  } catch (error) {
    console.error("Error al crear servicio:", error);

    return res.status(400).json({
      message: "No se pudo crear el servicio",
      error: error.message,
    });
  }
};



// OBTENER TODOS LOS SERVICIOS




export const getServices = async (req, res) => {
  try {
    const {
      category,
      search,
      longitude,
      latitude,
      maxDistance,
      minPrice,
      maxPrice,
      page = 1,
      limit = 10,
      sortBy,
    } = req.query;

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 50
    ) {
      return res.status(400).json({
        message: "La página o el límite no son válidos",
      });
    }

    const skip = (currentPage - 1) * pageLimit;

    const filters = { isActive: true };
    // Filtro por rango de precios
const hasMinPrice = minPrice !== undefined;
const hasMaxPrice = maxPrice !== undefined;

if (hasMinPrice || hasMaxPrice) {
  const min = hasMinPrice ? Number(minPrice) : 0;
  const max = hasMaxPrice ? Number(maxPrice) : Infinity;

  if (
    !Number.isFinite(min) ||
    min < 0 ||
    (hasMaxPrice && (!Number.isFinite(max) || max < 0)) ||
    min > max
  ) {
    return res.status(400).json({
      message: "El rango de precios no es válido",
    });
  }

  filters.priceType = { $in: ["fixed", "hourly"] };
  filters.price = {};

  if (hasMinPrice) {
    filters.price.$gte = min;
  }

  if (hasMaxPrice) {
    filters.price.$lte = max;
  }
}

    if (category) {
      filters.category = category.toLowerCase();
    }

    if (search) {
      filters.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const hasLongitude = longitude !== undefined;
    const hasLatitude = latitude !== undefined;
    const hasLocation = hasLongitude && hasLatitude;

    if (hasLongitude !== hasLatitude) {
      return res.status(400).json({
        message: "Debés proporcionar ambas coordenadas",
      });
    }

    const order = sortBy || (hasLocation ? "distance" : "recent");

    if (!["distance", "recent", "rating"].includes(order)) {
      return res.status(400).json({
        message: "El criterio de orden no es válido",
      });
    }

    if (order === "distance" && !hasLocation) {
      return res.status(400).json({
        message: "Necesitás proporcionar una ubicación para ordenar por cercanía",
      });
    }

    // Calcular calificaciones antes de ordenar y paginar
    const ratingStages = [
      {
        $lookup: {
          from: Review.collection.name,
          let: { providerId: "$provider" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$provider", "$$providerId"],
                },
              },
            },
            {
              $group: {
                _id: null,
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 },
              },
            },
          ],
          as: "providerRatings",
        },
      },
      {
        $addFields: {
          providerRating: {
            $ifNull: [
              { $arrayElemAt: ["$providerRatings", 0] },
              {
                averageRating: 0,
                totalReviews: 0,
              },
            ],
          },
        },
      },
      {
        $project: {
          providerRatings: 0,
        },
      },
    ];
    if (req.query.onlyWithReviews === "true") {
  ratingStages.push({
    $match: {
      "providerRating.totalReviews": { $gt: 0 },
    },
  });
}

    let pipeline = [];

    // Búsqueda por ubicación
    if (hasLocation) {
      const lng = Number(longitude);
      const lat = Number(latitude);
      const distance =
        maxDistance === undefined ? 10000 : Number(maxDistance);

      if (
        !Number.isFinite(lng) ||
        !Number.isFinite(lat) ||
        lng < -180 ||
        lng > 180 ||
        lat < -90 ||
        lat > 90 ||
        !Number.isFinite(distance) ||
        distance <= 0 ||
        distance > 50000
      ) {
        return res.status(400).json({
          message: "Las coordenadas o la distancia no son válidas",
        });
      }

      pipeline.push({
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [lng, lat],
          },
          distanceField: "distance",
          maxDistance: distance,
          spherical: true,
          query: filters,
        },
      });
    } else {
      pipeline.push({ $match: filters });
    }

    pipeline.push(...ratingStages);

    let sortCriteria = {};

    if (order === "distance") {
      sortCriteria = { distance: 1 };
    } else if (order === "rating") {
      sortCriteria = {
        "providerRating.averageRating": -1,
        "providerRating.totalReviews": -1,
        createdAt: -1,
      };
    } else {
      sortCriteria = { createdAt: -1 };
    }

    pipeline.push({
      $facet: {
        metadata: [{ $count: "total" }],
        services: [
          { $sort: sortCriteria },
          { $skip: skip },
          { $limit: pageLimit },
        ],
      },
    });

    const result = await Service.aggregate(pipeline);

    const total = result[0].metadata[0]?.total || 0;
    const services = result[0].services;

    await Service.populate(services, {
      path: "provider",
      select: "name phone",
    });

    return res.status(200).json({
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
      services,
    });
  } catch (error) {
    console.error("Error al buscar servicios:", error);

    return res.status(500).json({
      message: "Error al buscar servicios",
    });
  }
};





// OBTENER UN SERVICIO POR ID
export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      isActive: true,
    }).populate("provider", "name email phone");

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado",
      });
    }

    return res.status(200).json({ service });
  } catch (error) {
    return res.status(400).json({
      message: "ID de servicio inválido",
    });
  }
};

// EDITAR SERVICIO PROPIO
export const updateService = async (req, res) => {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      provider: req.user.id,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado o no tenés permiso para editarlo",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "price",
      "priceType",
      "images",
      "location",
      "address",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        service.set(field, req.body[field]);
      }
    }

    await service.save();

    return res.status(200).json({
      message: "Servicio actualizado correctamente",
      service,
    });
  } catch (error) {
    console.error("Error al actualizar servicio:", error);

    return res.status(400).json({
  message: "No se pudo actualizar el servicio",
});
  }
};

// ELIMINAR SERVICIO PROPIO (BAJA LÓGICA)
export const deleteService = async (req, res) => {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      provider: req.user.id,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado o no tenés permiso para eliminarlo",
      });
    }

    service.isActive = false;
    await service.save();

    return res.status(200).json({
      message: "Servicio eliminado correctamente",
    });
  } catch (error) {
    return res.status(400).json({
      message: "No se pudo eliminar el servicio",
    });
  }
};

export const getCategories = (req, res) => {
  return res.status(200).json({
    total: categories.length,
    categories,
  });
};


export const getMyServices = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "La página o el límite no son válidos",
      });
    }

    const skip = (page - 1) * limit;

    // Buscar únicamente los servicios del proveedor autenticado
    const filter = {
      provider: req.user.id,
    };

    // Incluimos también los servicios desactivados
    const total = await Service.countDocuments(filter);

    const services = await Service.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      services,
    });
  } catch (error) {
    console.error("Error al obtener mis servicios:", error);

    return res.status(500).json({
      message: "Error al obtener tus servicios",
    });
  }
};


export const reactivateService = async (req, res) => {
  try {
    const service = await Service.findOne({
      _id: req.params.id,
      provider: req.user.id,
    });

    if (!service) {
      return res.status(404).json({
        message: "Servicio no encontrado",
      });
    }

    if (service.isActive) {
      return res.status(400).json({
        message: "El servicio ya está activo",
      });
    }

    service.isActive = true;
    await service.save();

    return res.status(200).json({
      message: "Servicio reactivado correctamente",
      service,
    });
  } catch (error) {
    console.error("Error al reactivar servicio:", error);

    return res.status(500).json({
      message: "Error al reactivar el servicio",
    });
  }
};

export const getProviderProfile = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "El ID del proveedor no es válido",
      });
    }

    const provider = await User.findOne({
      _id: id,
      role: "provider",
      isActive: true,
    }).select("name description profileImage phone workZones");

    if (!provider) {
      return res.status(404).json({
        message: "Proveedor no encontrado",
      });
    }

    const services = await Service.find({
      provider: provider._id,
      isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      provider,
      totalServices: services.length,
      services,
    });
  } catch (error) {
    console.error("Error al obtener el perfil del proveedor:", error);

    return res.status(500).json({
      message: "Error al obtener el perfil del proveedor",
    });
  }
};