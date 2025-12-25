// src/api/api.js
import axios from "axios";

const API_URL = "http://localhost:8080";

// ============================================
// GESTION TOKEN ET AUTHENTIFICATION
// ============================================

export function getToken() {
  return localStorage.getItem("token");
}

export function getRole() {
  return localStorage.getItem("role");
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "/login";
}

// Vérifie l'expiration du token (1h RG_3)
export function isTokenExpired() {
  const token = getToken();
  if (!token) return true;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp < Date.now() / 1000;
  } catch (e) {
    return true;
  }
}

// ============================================
// CONFIGURATION AXIOS
// ============================================

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepteur REQUEST → ajoute le token
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token && !isTokenExpired()) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur RESPONSE → token expiré
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      logout();
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH - LOGIN
// ============================================

export const login = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// ============================================
// CLIENTS
// ============================================

export const createClient = async (clientData) => {
  const response = await api.post("/agent/clients", clientData);
  return response.data;
};

export const getAllClients = async () => {
  const response = await api.get("/agent/clients");
  return response.data;
};

export const getClientById = async (id) => {
  const response = await api.get(`/agent/clients/${id}`);
  return response.data;
};

export const getClientByNumeroIdentite = async (numeroIdentite) => {
  const response = await api.get("/agent/clients/search", {
    params: { numeroIdentite },
  });
  return response.data;
};

export const getClientByLogin = async (login) => {
  const response = await api.get(`/agent/clients/search/login`, {
    params: { login }
  });
  return response.data;
};

export const updateClient = async (id, clientData) => {
  const response = await api.put(`/agent/clients/${id}`, clientData);
  return response.data;
};

export const deleteClient = async (id) => {
  const response = await api.delete(`/agent/clients/${id}`);
  return response.data;
};

// ============================================
// COMPTES BANCAIRES
// ============================================

export const createCompte = async (compteData) => {
  const response = await api.post("/agent/comptes", compteData);
  return response.data;
};

export const getAllComptes = async () => {
  const response = await api.get("/agent/comptes");
  return response.data;
};

export const getCompteById = async (id) => {
  const response = await api.get(`/agent/comptes/${id}`);
  return response.data;
};

export const getCompteByRib = async (rib) => {
  const response = await api.get("/agent/comptes/search", {
    params: { rib },
  });
  return response.data;
};

export const getComptesByClientId = async (clientId) => {
  const response = await api.get(`/agent/comptes/client/${clientId}`);
  return response.data;
};

export const deleteCompte = async (id) => {
  const response = await api.delete(`/agent/comptes/${id}`);
  return response.data;
};

// ============================================
// DASHBOARD CLIENT
// ============================================

/**
 * Récupère le dashboard du client connecté
 * Affiche le compte le plus récemment mouvementé par défaut
 */
export const getClientDashboard = async () => {
  const response = await api.get("/client/dashboard");
  return response.data;
};

/**
 * Récupère le dashboard pour un compte spécifique avec pagination
 */
export const getClientDashboardByRib = async (rib, page = 0, size = 10) => {
  const response = await api.get(`/client/dashboard/${rib}`, {
    params: { page, size }
  });
  return response.data;
};

// ============================================
// VIREMENTS
// ============================================

/**
 * Effectue un virement bancaire
 */
export const effectuerVirement = async (virementData) => {
  const response = await api.post("/client/virement", virementData);
  return response.data;
};

// ============================================
// MOT DE PASSE
// ============================================

/**
 * Change le mot de passe du client connecté
 */
export const ChangerMotDePasseClientAPI = async (passwordData) => {
  const response = await api.post("/client/change-password", passwordData);
  return response.data;
};

/**
 * Change le mot de passe de l'agent connecté
 */
export const ChangerMotDePasseAgentAPI = async (passwordData) => {
  const response = await api.post("/agent/change-password", passwordData);
  return response.data;
};



export const getCurrentClientInfo = async () => {
  try {
    const response = await api.get("/client/info");
    return response.data;
  } catch (error) {
    console.error("Erreur récupération infos client:", error);
    throw error;
  }
};
export const getAgentInfo = async () => {
  try {
    const response = await api.get("/agent/info");
    return response.data;
  } catch (error) {
    console.error("Erreur récupération infos agent:", error);
    throw error;
  }
};
export default api;