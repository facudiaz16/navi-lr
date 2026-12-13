
import mongoose from "mongoose";
import Review from "../models/Review.js";
import User from "../models/user.js";
import ServiceRequest from "../models/ServiceRequest.js";

// CREAR UNA RESEÑA
export const createReview = async (req, res) => {
  try {
    const { providerId, serviceRequestId, rating, comment } = req.body;

    // Validar IDs
    if (
      !mongoose.Types.ObjectId.isValid(providerId) ||
      !mongoose.Types.ObjectId.isValid(serviceRequestId)
    ) {
      return res.status(400).json({
        message: "El profesional o la solicitud no son válidos",
      });
    }

    // Validar calificación
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "La calificación debe ser un número entero entre 1 y 5",
      });
    }

    // Validar comentario
    if (
      typeof comment !== "string" ||
      comment.trim().length < 5 ||
      comment.trim().length > 500
    ) {
      return res.status(400).json({
        message: "El comentario debe tener entre 5 y 500 caracteres",
      });
    }

    // Evitar que un profesional se califique a sí mismo
    if (providerId === req.user.id) {
      return res.status(400).json({
        message: "No podés calificarte a vos mismo",
      });
    }

    // Verificar que el profesional exista y esté activo
    const provider = await User.findOne({
      _id: providerId,
      role: "provider",
      isActive: true,
    });

    if (!provider) {
      return res.status(404).json({
        message: "El profesional no existe o no está disponible",
      });
    }

    // Verificar que la solicitud pertenezca al cliente,
    // corresponda al profesional y esté completada
    const serviceRequest = await ServiceRequest.findOne({
      _id: serviceRequestId,
      client: req.user.id,
      provider: providerId,
      status: "completed",
    });

    if (!serviceRequest) {
      return res.status(400).json({
        message: "Solo podés calificar solicitudes completadas que te pertenecen",
      });
    }

    // Comprobar si ya existe una reseña para esta solicitud
    const existingReview = await Review.findOne({
      serviceRequest: serviceRequestId,
    });

    if (existingReview) {
      return res.status(409).json({
        message: "Ya calificaste esta solicitud",
      });
    }

    const review = await Review.create({
      client: req.user.id,
      provider: providerId,
      serviceRequest: serviceRequestId,
      rating,
      comment: comment.trim(),
    });

    return res.status(201).json({
      message: "Reseña creada correctamente",
      review,
    });
  } catch (error) {
    // Protección adicional ante solicitudes duplicadas simultáneas
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Ya calificaste esta solicitud",
      });
    }

    console.error("Error al crear reseña:", error);

    return res.status(500).json({
      message: "Error al crear la reseña",
    });
  }
};

// OBTENER LAS RESEÑAS DE UN PROFESIONAL
export const getProviderReviews = async (req, res) => {
  try {
    const { providerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        message: "El ID del profesional no es válido",
      });
    }

    const provider = await User.findOne({
      _id: providerId,
      role: "provider",
      isActive: true,
    });

    if (!provider) {
      return res.status(404).json({
        message: "Profesional no encontrado",
      });
    }

    // Obtener reseñas con información del cliente
    const reviews = await Review.find({
      provider: providerId,
    })
      .populate("client", "name profileImage")
      .sort({ createdAt: -1 });

    // Calcular promedio y cantidad de reseñas
    const statistics = await Review.aggregate([
      {
        $match: {
          provider: new mongoose.Types.ObjectId(providerId),
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const averageRating = statistics[0]?.averageRating || 0;
    const totalReviews = statistics[0]?.totalReviews || 0;

    return res.status(200).json({
      averageRating: Number(averageRating.toFixed(1)),
      totalReviews,
      reviews,
    });
  } catch (error) {
    console.error("Error al obtener reseñas:", error);

    return res.status(500).json({
      message: "No se pudieron obtener las reseñas",
    });
  }
};


// RESPONDER UNA RESEÑA
export const respondToReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { providerResponse } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "El identificador de la reseña no es válido",
      });
    }

    if (
      typeof providerResponse !== "string" ||
      providerResponse.trim().length < 5 ||
      providerResponse.trim().length > 500
    ) {
      return res.status(400).json({
        message: "La respuesta debe tener entre 5 y 500 caracteres",
      });
    }

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        message: "No se encontró la reseña",
      });
    }

    // Comprobar que la reseña pertenece al proveedor autenticado
    if (review.provider.toString() !== req.user.id) {
      return res.status(403).json({
        message: "No tenés permiso para responder esta reseña",
      });
    }

    // Evitar que el proveedor responda más de una vez
    if (review.providerResponse) {
      return res.status(409).json({
        message: "Esta reseña ya tiene una respuesta",
      });
    }

    review.providerResponse = providerResponse.trim();
    review.respondedAt = new Date();

    await review.save();

    return res.status(200).json({
      message: "Respuesta publicada correctamente",
      review,
    });
  } catch (error) {
    console.error("Error al responder reseña:", error);

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};
