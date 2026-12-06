export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getImageUrl(filename) {
  if (!filename || filename === "store_default.png") {
    return null;
  }
  if (filename.startsWith("http://") || filename.startsWith("https://")) {
    return filename;
  }
  return `${API_URL}/images/${filename}`;
}

export function getVehicleImages(vehicle) {
  if (!vehicle) return [];
  return [vehicle.image1, vehicle.image2, vehicle.image3, vehicle.image4, vehicle.image5]
    .map(getImageUrl)
    .filter(Boolean);
}

export function parsePriceNumber(rawPrice) {
  if (typeof rawPrice === "number") return rawPrice;
  if (!rawPrice) return 0;
  const str = String(rawPrice).trim();
  if (/^\d+(\.\d+)?$/.test(str)) {
    return Number(str);
  }
  const cleaned = str.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const parsed = Number(cleaned);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatCurrencyBRL(rawPrice) {
  const num = parsePriceNumber(rawPrice);
  if (!num) return String(rawPrice || "Sob consulta");
  return num.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

async function request(path, { method = "GET", body, token, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || `Erro ${response.status} na requisição`);
  }
  return data;
}

export const api = {
  // Veículos
  getVehicles: () => request("/vehicle"),
  getVehiclesByCategory: (type) => request(`/vehicle/category/${encodeURIComponent(type)}`),
  searchVehicles: (name) => request(`/vehicle/search/${encodeURIComponent(name)}`),
  getStoreVehicles: (storeId) => request(`/vehicle/store/${storeId}`),
  createVehicle: (type, storeId, formData, token) =>
    request(`/vehicle/${encodeURIComponent(type)}/store/${storeId}`, {
      method: "POST",
      body: formData,
      token,
      isFormData: true,
    }),
  updateVehicle: (vehicleId, storeId, formData, token) =>
    request(`/vehicle/${vehicleId}/store/${storeId}`, {
      method: "PUT",
      body: formData,
      token,
      isFormData: true,
    }),
  deleteVehicle: (vehicleId, storeId, token) =>
    request(`/vehicle/${vehicleId}/store/${storeId}`, {
      method: "DELETE",
      token,
    }),

  // Lojas
  getStores: () => request("/store"),
  getStore: (id) => request(`/store/${id}`),
  registerStore: (payload) =>
    request("/store/register", {
      method: "POST",
      body: payload,
    }),
  loginStore: (payload) =>
    request("/store/login", {
      method: "POST",
      body: payload,
    }),
  updateStore: (id, formData, token) =>
    request(`/store/${id}`, {
      method: "PUT",
      body: formData,
      token,
      isFormData: true,
    }),

  // Clientes
  registerClient: (payload) =>
    request("/client/register", {
      method: "POST",
      body: payload,
    }),
  loginClient: (payload) =>
    request("/client/login", {
      method: "POST",
      body: payload,
    }),
  getClient: (id, token) =>
    request(`/client/${id}`, {
      method: "GET",
      token,
    }),
  updateClient: (id, payload, token) =>
    request(`/client/${id}`, {
      method: "PUT",
      body: payload,
      token,
    }),
};
