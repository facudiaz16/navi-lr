
import mongoose from "mongoose";

const serviceRequestSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "El cliente es obligatorio"],
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "El proveedor es obligatorio"],
    },

    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: [true, "El servicio es obligatorio"],
    },

    message: {
      type: String,
      required: [true, "El mensaje es obligatorio"],
      trim: true,
      minlength: [10, "El mensaje debe tener al menos 10 caracteres"],
      maxlength: [1000, "El mensaje no puede superar los 1000 caracteres"],
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
      default: "pending",
    },
    archivedByClient: {
  type: Boolean,
  default: false,
},

archivedByProvider: {
  type: Boolean,
  default: false,
},
  },
  {
    timestamps: true,
  }
);

// Consultas rápidas para clientes y proveedores
serviceRequestSchema.index({ client: 1, createdAt: -1 });
serviceRequestSchema.index({ provider: 1, status: 1, createdAt: -1 });

const ServiceRequest = mongoose.model(
  "ServiceRequest",
  serviceRequestSchema
);

export default ServiceRequest;
