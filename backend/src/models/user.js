
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
      minlength: [2, "El nombre debe tener al menos 2 caracteres"],
      maxlength: [80, "El nombre no puede superar los 80 caracteres"],
    },

    email: {
      type: String,
      required: [true, "El correo electrónico es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },

    password: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
      minlength: 8,
      select: false,
    },
    resetPasswordTokenHash: {
  type: String,
  select: false,
  default: undefined,
},

resetPasswordExpires: {
  type: Date,
  select: false,
  default: undefined,
},

tokenVersion: {
  type: Number,
  default: 0,
  select: false,
},

    phone: {
      type: String,
      trim: true,
      maxlength: 25,
      default: "",
    },

    role: {
      type: String,
      enum: ["client", "provider", "admin"],
      default: "client",
    },

    profileImage: {
      type: String,
      default: "",
    },

    description: {
      type: String,
      maxlength: 500,
      default: "",
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
      },
      coordinates: {
        type: [Number],
      },
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },
    workZones: {
  type: [
    {
      type: String,
      trim: true,
      maxlength: 50,
    },
  ],
  default: [],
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

// Índice para búsquedas geográficas
userSchema.index({ location: "2dsphere" });

const User = mongoose.model("User", userSchema);

export default User;
