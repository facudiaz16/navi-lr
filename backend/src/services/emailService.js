
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendPasswordResetEmail = async ({ to, resetUrl }) => {
  const { data, error } = await resend.emails.send({
    from:
      process.env.RESEND_FROM_EMAIL ||
      "Navi LR <onboarding@resend.dev>",
    to,
    subject: "Recuperá tu contraseña - Navi LR",
    text: `Recibimos una solicitud para cambiar tu contraseña. Ingresá al siguiente enlace: ${resetUrl}. El enlace vence en 15 minutos.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
        <h2 style="color: #16845b;">Navi LR</h2>
        <h3>Recuperación de contraseña</h3>
        <p>Recibimos una solicitud para cambiar la contraseña de tu cuenta.</p>
        <p>Hacé clic en el siguiente botón para elegir una nueva contraseña:</p>
        <a href="${resetUrl}"
           style="display: inline-block; padding: 12px 22px; background: #16845b; color: white; text-decoration: none; border-radius: 6px;">
          Cambiar contraseña
        </a>
        <p>Este enlace vence en 15 minutos.</p>
        <p>Si no solicitaste este cambio, podés ignorar este correo.</p>
        <hr />
        <small>Conectando La Rioja, un servicio a la vez.</small>
      </div>
    `,
  });

  if (error) {
    console.error("Error de Resend:", error);
    throw new Error("No se pudo enviar el correo.");
  }

  return data;
};
