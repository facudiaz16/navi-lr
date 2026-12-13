import mongoose from "mongoose";
import bcrypt from "bcrypt";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import "dotenv/config";

import User from "../src/models/user.js";

const rl = readline.createInterface({ input, output });

const createAdmin = async () => {
  try {
    const name = (await rl.question("Nombre del administrador: ")).trim();
    const email = (await rl.question("Correo electrónico: "))
      .trim()
      .toLowerCase();

    const password = await rl.question("Contraseña: ");

    if (!name || !email || !password) {
      throw new Error("Todos los campos son obligatorios.");
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

    if (!passwordRegex.test(password)) {
      throw new Error(
        "La contraseña debe tener 8 caracteres, mayúscula, minúscula, número y carácter especial."
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("Ese correo electrónico ya está registrado.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    console.log("\nAdministrador creado correctamente.");
  } catch (error) {
    console.error("\nError:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect().catch(() => {});
  }
};

createAdmin();