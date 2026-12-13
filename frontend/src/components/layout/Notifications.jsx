
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  X,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../../services/api";
import "../../styles/components/notifications.css";

function Notifications() {
  const { token, user }= useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const loadNotifications = async () => {
    try {
      const data = await getMyNotifications(token);
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (error) {
      console.error("Error al cargar notificaciones:", error);
    }
  };

  useEffect(() => {
    if (!token) return;

    loadNotifications();

    const interval = setInterval(loadNotifications, 30000);

    return () => clearInterval(interval);
  }, [token]);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id, token);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead(token);

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error(error);
    }
  };
  // Eliminar una notificación
const handleDeleteNotification = async (id) => {
  try {
    const notification = notifications.find(
      (item) => item._id === id
    );

    await deleteNotification(id, token);

    setNotifications((prev) =>
      prev.filter((item) => item._id !== id)
    );

    if (notification && !notification.isRead) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  } catch (error) {
    console.error("Error al eliminar notificación:", error);
  }
};

// Eliminar todas las notificaciones
const handleDeleteAllNotifications = async () => {
  if (!window.confirm("¿Querés eliminar todas las notificaciones?")) {
    return;
  }

  try {
    await deleteAllNotifications(token);

    setNotifications([]);
    setUnreadCount(0);
  } catch (error) {
    console.error("Error al eliminar notificaciones:", error);
  }
};
  const handleOpenNotification = async (notification) => {
  if (!notification.isRead) {
    await handleMarkAsRead(notification._id);
  }

  const requestId = notification.serviceRequest?._id;

  const dashboard =
    user?.role === "provider"
      ? "/proveedor/panel"
      : "/cliente/panel";

  navigate(
    requestId
      ? `${dashboard}?solicitud=${requestId}`
      : dashboard
  );

  setIsOpen(false);
};

  const formatDate = (date) => {
    return new Date(date).toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="notifications-container">
      <button
        type="button"
        className="notifications-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notificaciones"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notifications-badge">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="notifications-dropdown">
          <div className="notifications-header">
            <h3>Notificaciones</h3>
            {notifications.length > 0 && (
  <button
    type="button"
    className="delete-all-notifications"
    onClick={handleDeleteAllNotifications}
  >
    <Trash2 size={15} />
    Eliminar todas
  </button>
)}

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar notificaciones"
            >
              <X size={18} />
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="mark-all-read"
              onClick={handleMarkAllAsRead}
            >
              <CheckCheck size={16} />
              Marcar todas como leídas
            </button>
          )}

          <div className="notifications-list">
            {notifications.length === 0 ? (
              <p className="no-notifications">
                No tenés notificaciones todavía.
              </p>
            ) : (
              notifications.map((notification) => (
                <div
  key={notification._id}
  className={`notification-item ${
    !notification.isRead ? "unread" : ""
  }`}
  onClick={() => handleOpenNotification(notification)}
  role="button"
  tabIndex={0}
>
                  <div className="notification-content">
                    <p>{notification.message}</p>
                    <span>{formatDate(notification.createdAt)}</span>
                  </div>
                  <button
  type="button"
  className="notification-delete-button"
  onClick={(e) => {
    e.stopPropagation();
    handleDeleteNotification(notification._id);
  }}
  title="Eliminar notificación"
  aria-label="Eliminar notificación"
>
  <Trash2 size={17} />
</button>
                  {!notification.isRead && (
                    <button
                      type="button"
                      className="notification-read-button"
                      onClick={(e) => {
  e.stopPropagation();
  handleOpenNotification(notification);
}}
                      title="Marcar como leída"
                    >
                      <Check size={17} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Notifications;
