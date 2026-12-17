
const API_URL = import.meta.env.VITE_API_URL;

export const getServices = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.category) {
    params.append("category", filters.category);
  }

  if (filters.search) {
    params.append("search", filters.search);
  }

  // Búsqueda por ubicación
  if (
    filters.longitude !== undefined &&
    filters.latitude !== undefined
  ) {
    params.append("longitude", filters.longitude);
    params.append("latitude", filters.latitude);
  }

  if (filters.maxDistance !== undefined) {
    params.append("maxDistance", filters.maxDistance);
  }
  // Filtrar servicios con reseñas
if (filters.onlyWithReviews) {
  params.append("onlyWithReviews", "true");
}
// Filtro por precio mínimo
if (filters.minPrice !== undefined && filters.minPrice !== "") {
  params.append("minPrice", filters.minPrice);
}

// Filtro por precio máximo
if (filters.maxPrice !== undefined && filters.maxPrice !== "") {
  params.append("maxPrice", filters.maxPrice);
}

  // Orden de los resultados
  if (filters.sortBy) {
    params.append("sortBy", filters.sortBy);
  }


  // Paginación
  if (filters.page !== undefined) {
    params.append("page", filters.page);
  }

  if (filters.limit !== undefined) {
    params.append("limit", filters.limit);
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/services${query ? `?${query}` : ""}`
  );

  if (!response.ok) {
    throw new Error("No se pudieron cargar los servicios");
  }

  return response.json();
};

export const getCategories = async () => {
  const response = await fetch(`${API_URL}/services/categories`);

  if (!response.ok) {
    throw new Error("No se pudieron cargar las categorías");
  }

  return response.json();
};

export const getServiceById = async (id) => {
  const response = await fetch(`${API_URL}/services/${id}`);

  if (!response.ok) {
    throw new Error("No se pudo obtener el servicio");
  }

  return response.json();
};


export const getProviderProfile = async (id) => {
  const response = await fetch(`${API_URL}/services/providers/${id}`);

  if (!response.ok) {
    throw new Error("No se pudo obtener el perfil del proveedor");
  }

  return response.json();
};

export const registerUser = async (userData) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo registrar el usuario");
  }

  return data;
};


export const loginUser = async (credentials) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo iniciar sesión");
  }

  return data;
};


export const getMyServices = async (token) => {
  const response = await fetch(`${API_URL}/services/my-services`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudieron obtener tus servicios");
  }

  return data;
};


export const createService = async (serviceData, token) => {
  const response = await fetch(`${API_URL}/services`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(serviceData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo publicar el servicio");
  }

  return data;
};

export const updateService = async (id, serviceData, token) => {
  const response = await fetch(`${API_URL}/services/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(serviceData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo actualizar el servicio");
  }

  return data;
};


export const deleteService = async (id, token) => {
  const response = await fetch(`${API_URL}/services/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo desactivar el servicio");
  }

  return data;
};

export const reactivateService = async (id, token) => {
  const response = await fetch(`${API_URL}/services/${id}/reactivate`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo reactivar el servicio");
  }

  return data;
};

export async function updateProfile(profileData, token) {
  const response = await fetch(`${API_URL}/auth/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo actualizar el perfil");
  }

  return data;
}

export async function uploadProfileImage(image, token) {
  const formData = new FormData();

  formData.append("profileImage", image);

  const response = await fetch(`${API_URL}/auth/profile/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo subir la foto de perfil");
  }

  return data;
}

export async function deleteProfileImage(token) {
  const response = await fetch(`${API_URL}/auth/profile/image`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo eliminar la foto de perfil");
  }

  return data;
}

export async function deleteOwnAccount(password, token) {
  const response = await fetch(`${API_URL}/auth/account`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo dar de baja la cuenta");
  }

  return data;
}

export async function changePassword(passwordData, token) {
  const response = await fetch(`${API_URL}/auth/change-password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(passwordData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo cambiar la contraseña");
  }

  return data;
}

export const getFavorites = async (token) => {
  const response = await fetch(`${API_URL}/favorites`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudieron obtener los favoritos");
  }

  return data;
};

export const addFavorite = async (serviceId, token) => {
  const response = await fetch(`${API_URL}/favorites/${serviceId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo agregar el favorito");
  }

  return data;
};

export const removeFavorite = async (serviceId, token) => {
  const response = await fetch(`${API_URL}/favorites/${serviceId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo quitar el favorito");
  }

  return data;
};


export const logoutUser = async (token) => {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo cerrar la sesión");
  }

  return data;
};

export const getProviderReviews = async (providerId) => {
  const response = await fetch(
    `${API_URL}/reviews/provider/${providerId}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudieron obtener las reseñas");
  }

  return data;
};

export const createReview = async (reviewData, token) => {
  const response = await fetch(`${API_URL}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(reviewData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo publicar la reseña");
  }

  return data;
};


export const respondToReview = async (reviewId, providerResponse, token) => {
  const response = await fetch(
    `${API_URL}/reviews/${reviewId}/respond`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ providerResponse }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo responder la reseña");
  }

  return data;
};


// ==============================
// SOLICITUDES DE SERVICIOS
// ==============================

// Crear solicitud (cliente)
export const createServiceRequest = async (requestData, token) => {
  const response = await fetch(`${API_URL}/requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo enviar la solicitud");
  }

  return data;
};

// Obtener mis solicitudes (cliente)
export const getMyServiceRequests = async (token) => {
  const response = await fetch(`${API_URL}/requests/my-requests`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudieron obtener tus solicitudes");
  }

  return data;
};

// Obtener solicitudes recibidas (proveedor)
export const getReceivedServiceRequests = async (token) => {
  const response = await fetch(`${API_URL}/requests/received`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudieron obtener las solicitudes recibidas");
  }

  return data;
};

// OBTENER TRABAJOS COMPLETADOS DEL PROFESIONAL
export const getProviderCompletedJobs = async (providerId) => {
  const response = await fetch(
    `${API_URL}/requests/provider/${providerId}/completed-jobs`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Error al obtener trabajos completados"
    );
  }

  return data.completedJobs;
};

// Actualizar estado de una solicitud (proveedor)
export const updateServiceRequestStatus = async (id, status, token) => {
  const response = await fetch(`${API_URL}/requests/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo actualizar la solicitud");
  }

  return data;
};


// OBTENER MIS NOTIFICACIONES
export const getMyNotifications = async (token) => {
  const response = await fetch(`${API_URL}/notifications`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudieron obtener las notificaciones"
    );
  }

  return data;
};

// MARCAR UNA NOTIFICACIÓN COMO LEÍDA
export const markNotificationAsRead = async (id, token) => {
  const response = await fetch(
    `${API_URL}/notifications/${id}/read`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudo marcar la notificación"
    );
  }

  return data;
};

// MARCAR TODAS COMO LEÍDAS
export const markAllNotificationsAsRead = async (token) => {
  const response = await fetch(
    `${API_URL}/notifications/read-all`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudieron actualizar las notificaciones"
    );
  }

  return data;
};


// Eliminar una notificación
export const deleteNotification = async (id, token) => {
  const response = await fetch(`${API_URL}/notifications/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo eliminar la notificación");
  }

  return data;
};

// Eliminar todas las notificaciones
export const deleteAllNotifications = async (token) => {
  const response = await fetch(`${API_URL}/notifications/delete-all`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudieron eliminar las notificaciones");
  }

  return data;
};



export const resetPassword = async ({ token, password }) => {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo restablecer la contraseña");
  }

  return data;
};

export async function forgotPassword(email) {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo solicitar la recuperación");
  }

  return data;
}

// OBTENER USUARIOS (ADMIN)
export const getAdminUsers = async (token, filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      params.append(key, value);
    }
  });

  const response = await fetch(
    `${API_URL}/admin/users?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudieron obtener los usuarios");
  }

  return data;
};

// SUSPENDER USUARIO (ADMIN)
export const deactivateAdminUser = async (userId, token) => {
  const response = await fetch(
    `${API_URL}/admin/users/${userId}/deactivate`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo suspender el usuario");
  }

  return data;
};

// REACTIVAR USUARIO (ADMIN)
export const activateAdminUser = async (userId, token) => {
  const response = await fetch(
    `${API_URL}/admin/users/${userId}/activate`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo reactivar el usuario");
  }

  return data;
};

// OBTENER DETALLE DE USUARIO (ADMIN)
export const getAdminUserById = async (userId, token) => {
  const response = await fetch(
    `${API_URL}/admin/users/${userId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudo obtener el usuario"
    );
  }

  return data;
};

// OBTENER SERVICIOS (ADMIN)
export const getAdminServices = async (token, filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null) {
      params.append(key, value);
    }
  });

  const response = await fetch(
    `${API_URL}/admin/services?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudieron obtener los servicios"
    );
  }

  return data;
};

export const getAdminServiceById = async (serviceId, token) => {
  const response = await fetch(
    `${API_URL}/admin/services/${serviceId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudo obtener el servicio"
    );
  }

  return data;
};

// EDITAR SERVICIO (ADMIN)
export const updateAdminService = async (serviceId, serviceData, token) => {
  const response = await fetch(
    `${API_URL}/admin/services/${serviceId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(serviceData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudo actualizar el servicio"
    );
  }

  return data;
};

// DESACTIVAR SERVICIO (ADMIN)
export const deactivateAdminService = async (serviceId, token) => {
  const response = await fetch(
    `${API_URL}/admin/services/${serviceId}/deactivate`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo desactivar el servicio");
  }

  return data;
};

// REACTIVAR SERVICIO (ADMIN)
export const activateAdminService = async (serviceId, token) => {
  const response = await fetch(
    `${API_URL}/admin/services/${serviceId}/activate`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "No se pudo reactivar el servicio");
  }

  return data;
};


export const getArchivedServiceRequests = async (token, page = 1) => {
  const response = await fetch(
    `${API_URL}/requests/archived?page=${page}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Error al obtener solicitudes archivadas"
    );
  }

  return data;
};

export const archiveServiceRequest = async (requestId, token) => {
  const response = await fetch(
    `${API_URL}/requests/${requestId}/archive`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Error al archivar la solicitud"
    );
  }

  return data;
};