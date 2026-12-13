
import mongoose from "mongoose";

const revokedTokenSchema = new mongoose.Schema(
  {
    jti: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// MongoDB elimina automáticamente los tokens vencidos
revokedTokenSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const RevokedToken = mongoose.model(
  "RevokedToken",
  revokedTokenSchema
);

export default RevokedToken;
