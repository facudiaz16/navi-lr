
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "El cliente es obligatorio"],
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "El profesional es obligatorio"],
    },

    serviceRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceRequest",
      required: [true, "La solicitud es obligatoria"],
    },

    rating: {
      type: Number,
      required: [true, "La calificación es obligatoria"],
      min: [1, "La calificación mínima es 1 estrella"],
      max: [5, "La calificación máxima es 5 estrellas"],
    },

    comment: {
      type: String,
      trim: true,
      required: [true, "El comentario es obligatorio"],
      minlength: [5, "El comentario debe tener al menos 5 caracteres"],
      maxlength: [500, "El comentario no puede superar los 500 caracteres"],
    },

    providerResponse: {
      type: String,
      trim: true,
      maxlength: [500, "La respuesta no puede superar los 500 caracteres"],
      default: "",
    },

    respondedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Una sola reseña por solicitud
reviewSchema.index(
  { serviceRequest: 1 },
  {
    unique: true,
    partialFilterExpression: {
      serviceRequest: { $type: "objectId" },
    },
  }
);

reviewSchema.index({ provider: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
