
import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "El título es obligatorio"],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "La descripción es obligatoria"],
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    category: {
      type: String,
      required: [true, "La categoría es obligatoria"],
      enum: [
        "plomeria",
        "electricidad",
        "jardineria",
        "limpieza",
        "construccion",
        "reparaciones",
        "clases",
        "otros",
      ],
    },

    price: {
      type: Number,
      min: 0,
      default: 0,
    },

    priceType: {
      type: String,
      enum: ["fixed", "hourly", "negotiable"],
      default: "negotiable",
    },

    images: {
      type: [String],
      default: [],
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (coordinates) =>
            coordinates.length === 2 &&
            coordinates[0] >= -180 &&
            coordinates[0] <= 180 &&
            coordinates[1] >= -90 &&
            coordinates[1] <= 90,
          message: "Las coordenadas geográficas no son válidas",
        },
      },
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Índices para búsquedas geográficas y por categoría
serviceSchema.index({ location: "2dsphere" });
serviceSchema.index({ category: 1, isActive: 1 });

const Service = mongoose.model("Service", serviceSchema);

export default Service;
