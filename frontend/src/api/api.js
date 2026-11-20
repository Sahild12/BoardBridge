// ==========================================
// CENTRAL API CLIENT
// Base URL + auth header + error handling
// in one place, so no component ever calls
// fetch() directly.
// ==========================================

const BASE_URL = "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("boardbridgeToken");
}

function setToken(token) {
  if (token) {
    localStorage.setItem("boardbridgeToken", token);
  } else {
    localStorage.removeItem("boardbridgeToken");
  }
}

// ==========================================
// CORE REQUEST FUNCTION
// Handles JSON bodies AND multipart/form-data
// (when body is already a FormData instance).
// ==========================================

async function request(endpoint, { method = "GET", body, isFormData = false } = {}) {
  const headers = {};

  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let finalBody = body;

  if (body && !isFormData) {
    headers["Content-Type"] = "application/json";
    finalBody = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: finalBody,
    });
  } catch (networkErr) {
    // Server unreachable (backend not running, CORS, network down, etc.)
    throw new Error(
      "Could not reach the BoardBridge server. Please check your connection and try again.",
      { cause: networkErr }
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = (data && data.message) || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  get: (endpoint) => request(endpoint, { method: "GET" }),
  post: (endpoint, body, isFormData = false) => request(endpoint, { method: "POST", body, isFormData }),
  put: (endpoint, body, isFormData = false) => request(endpoint, { method: "PUT", body, isFormData }),
  patch: (endpoint, body) => request(endpoint, { method: "PATCH", body }),
  delete: (endpoint) => request(endpoint, { method: "DELETE" }),
};

export { getToken, setToken, BASE_URL };
