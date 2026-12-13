
import Notification from "../models/Notification.js";

// Obtener las notificaciones del usuario autenticado
export const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user.id,
    })
      .populate("serviceRequest", "status")
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      isRead: false,
    });

    res.json({
      notifications,
      unreadCount,
    });
  } catch (error) {
    console.error("Error al obtener notificaciones:", error);

    res.status(500).json({
      message: "Error al obtener las notificaciones",
    });
  }
};

// Marcar una notificación como leída
export const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user.id,
      },
      {
        isRead: true,
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notificación no encontrada",
      });
    }

    res.json({
      message: "Notificación marcada como leída",
      notification,
    });
  } catch (error) {
    console.error("Error al marcar notificación:", error);

    res.status(500).json({
      message: "Error al actualizar la notificación",
    });
  }
};

// Marcar todas las notificaciones como leídas
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user.id,
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    res.json({
      message: "Todas las notificaciones fueron marcadas como leídas",
    });
  } catch (error) {
    console.error("Error al marcar todas las notificaciones:", error);

    res.status(500).json({
      message: "Error al actualizar las notificaciones",
    });
  }
};

// Eliminar una notificación
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user.id,
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notificación no encontrada",
      });
    }

    res.json({
      message: "Notificación eliminada correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar notificación:", error);

    res.status(500).json({
      message: "Error al eliminar la notificación",
    });
  }
};

// Eliminar todas las notificaciones del usuario
export const deleteAllNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({
      recipient: req.user.id,
    });

    res.json({
      message: "Todas las notificaciones fueron eliminadas",
    });
  } catch (error) {
    console.error("Error al eliminar notificaciones:", error);

    res.status(500).json({
      message: "Error al eliminar las notificaciones",
    });
  }
};