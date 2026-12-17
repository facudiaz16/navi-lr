
import mongoose from "mongoose";
import ServiceRequest from "../models/ServiceRequest.js";
import Service from "../models/Service.js";
import User from "../models/user.js";
import Review from "../models/Review.js";
import Notification from "../models/Notification.js";

// CREAR SOLICITUD (solo clientes)
export const createServiceRequest = async (req, res) => {
  try {
    const { serviceId, message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        message: "El servicio seleccionado no es válido",
      });
    }

    if (
      typeof message !== "string" ||
      message.trim().length < 10 ||
      message.trim().length > 1000
    ) {
      return res.status(400).json({
        message: "El mensaje debe tener entre 10 y 1000 caracteres",
      });
    }

    const client = await User.findById(req.user.id);

    if (!client || !client.isActive) {
      return res.status(404).json({
        message: "No se encontró el cliente",
      });
    }

    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    });

    if (!service) {
      return res.status(404).json({
        message: "El servicio no existe o no está disponible",
      });
    }

    if (service.provider.toString() === req.user.id) {
      return res.status(403).json({
        message: "No podés solicitar tu propio servicio",
      });
    }

    const provider = await User.findOne({
      _id: service.provider,
      role: "provider",
      isActive: true,
    });

    if (!provider) {
      return res.status(404).json({
        message: "El proveedor no está disponible",
      });
    }

    const serviceRequest = await ServiceRequest.create({
      client: client._id,
      provider: provider._id,
      service: service._id,
      message: message.trim(),
    });
    // Notificar al profesional sobre la nueva solicitud
try {
  await Notification.create({
    recipient: provider._id,
    type: "new_request",
    message: `Recibiste una nueva solicitud para el servicio "${service.title}".`,
    serviceRequest: serviceRequest._id,
  });
} catch (notificationError) {
  console.error(
    "Error al crear notificación:",
    notificationError
  );
}

    return res.status(201).json({
      message: "Solicitud enviada correctamente",
      request: serviceRequest,
    });
  } catch (error) {
    console.error("Error al crear solicitud:", error);

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

// OBTENER MIS SOLICITUDES (clientes)

export const getMyServiceRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({
      client: req.user.id,
      archivedByClient: { $ne: true },
    })
      .populate("service", "title category price priceType")
      .populate("provider", "name profileImage phone")
      .sort({ createdAt: -1 });

    // Buscar las reseñas asociadas a estas solicitudes
    const reviews = await Review.find({
      client: req.user.id,
      serviceRequest: {
        $in: requests.map((request) => request._id),
      },
    }).select("serviceRequest");

    // Crear una lista de IDs de solicitudes ya calificadas
    const reviewedRequests = new Set(
      reviews.map((review) => review.serviceRequest.toString())
    );

    // Agregar reviewed a cada solicitud
    const requestsWithReviews = requests.map((request) => ({
      ...request.toObject(),
      reviewed: reviewedRequests.has(request._id.toString()),
    }));

    return res.status(200).json(requestsWithReviews);
  } catch (error) {
    console.error("Error al obtener solicitudes del cliente:", error);

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};


// OBTENER SOLICITUDES RECIBIDAS (proveedores)
export const getReceivedServiceRequests = async (req, res) => {
  try {
    const requests = await ServiceRequest.find({
      provider: req.user.id,
      archivedByProvider: { $ne: true },
    })
      .populate("service", "title category price priceType")
      .populate("client", "name  phone profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json(requests);
  } catch (error) {
    console.error("Error al obtener solicitudes del proveedor:", error);

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};

// ACTUALIZAR ESTADO DE SOLICITUD (proveedores)
export const updateServiceRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["accepted", "rejected", "completed"];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "El identificador de la solicitud no es válido",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "El estado solicitado no es válido",
      });
    }

    const serviceRequest = await ServiceRequest.findOne({
      _id: id,
      provider: req.user.id,
    });

    if (!serviceRequest) {
      return res.status(404).json({
        message: "No se encontró la solicitud",
      });
    }

    if (serviceRequest.status === "rejected") {
      return res.status(400).json({
        message: "No se puede modificar una solicitud rechazada",
      });
    }

    if (serviceRequest.status === "completed") {
      return res.status(400).json({
        message: "La solicitud ya está completada",
      });
    }

    if (
      status === "completed" &&
      serviceRequest.status !== "accepted"
    ) {
      return res.status(400).json({
        message: "Solo podés completar una solicitud aceptada",
      });
    }

    if (
  serviceRequest.status === "accepted" &&
  status === "rejected"
) {
  return res.status(400).json({
    message: "No se puede rechazar una solicitud que ya fue aceptada",
  });
}

    serviceRequest.status = status;

    await serviceRequest.save();
    // Notificar al cliente sobre el cambio de estado
let notificationType = "";
let notificationMessage = "";

if (status === "accepted") {
  notificationType = "request_accepted";
  notificationMessage = "El profesional aceptó tu solicitud.";
}

if (status === "rejected") {
  notificationType = "request_rejected";
  notificationMessage = "El profesional rechazó tu solicitud.";
}

if (status === "completed") {
  notificationType = "request_completed";
  notificationMessage = "El profesional marcó tu servicio como completado.";
}

try {
  await Notification.create({
    recipient: serviceRequest.client,
    type: notificationType,
    message: notificationMessage,
    serviceRequest: serviceRequest._id,
  });
} catch (notificationError) {
  console.error(
    "Error al crear notificación:",
    notificationError
  );
}

    return res.status(200).json({
      message: "Estado actualizado correctamente",
      request: serviceRequest,
    });
  } catch (error) {
    console.error("Error al actualizar solicitud:", error);

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};


// OBTENER CANTIDAD DE TRABAJOS COMPLETADOS
// OBTENER TRABAJOS COMPLETADOS DE UN PROFESIONAL
export const getProviderCompletedJobs = async (req, res) => {
  try {
    const { providerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      return res.status(400).json({
        message: "El identificador del profesional no es válido",
      });
    }

    const completedJobs = await ServiceRequest.countDocuments({
      provider: providerId,
      status: "completed",
    });

    return res.status(200).json({
      completedJobs,
    });
  } catch (error) {
    console.error("Error al obtener trabajos completados:", error);

    return res.status(500).json({
      message: "Error interno del servidor",
    });
  }
};


// ARCHIVAR SOLICITUD
export const archiveServiceRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await ServiceRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        message: "Solicitud no encontrada",
      });
    }

    const isClient = request.client.toString() === req.user.id;
    const isProvider = request.provider.toString() === req.user.id;

    if (!isClient && !isProvider) {
      return res.status(403).json({
        message: "No tenés permiso para archivar esta solicitud",
      });
    }

    if (!["rejected", "completed"].includes(request.status)) {
      return res.status(400).json({
        message: "Solo podés archivar solicitudes rechazadas o completadas",
      });
    }

    if (isClient) {
      request.archivedByClient = true;
    }

    if (isProvider) {
      request.archivedByProvider = true;
    }

    await request.save();

    return res.status(200).json({
      message: "Solicitud archivada correctamente",
      request,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error al archivar la solicitud",
      error: error.message,
    });
  }
};

// OBTENER SOLICITUDES ARCHIVADAS
export const getArchivedServiceRequests = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 5;
    const skip = (page - 1) * limit;

    const filter =
      req.user.role === "client"
        ? {
            client: req.user.id,
            archivedByClient: true,
          }
        : {
            provider: req.user.id,
            archivedByProvider: true,
          };

    const totalRequests = await ServiceRequest.countDocuments(filter);

    const requests = await ServiceRequest.find(filter)
      .populate("service", "title category price priceType")
      .populate("client", "name profileImage")
      .populate("provider", "name profileImage phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      requests,
      currentPage: page,
      totalPages: Math.ceil(totalRequests / limit),
      totalRequests,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error al obtener las solicitudes archivadas",
      error: error.message,
    });
  }
};