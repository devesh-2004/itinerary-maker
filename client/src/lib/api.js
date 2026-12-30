const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5001/api").replace(/\/+$/, "");

let inMemoryAuthToken = null;

/**
 * Store or clear an in-memory JWT fallback for the current SPA session.
 */
export function setAuthToken(token) {
  inMemoryAuthToken = token || null;
}

/**
 * Send an HTTP request to the backend API with credentials and readable errors.
 */
export async function apiRequest(path, options = {}) {
  const { headers = {}, body, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders = {
    ...(body && !isFormData ? { "Content-Type": "application/json" } : {}),
    ...(inMemoryAuthToken && !headers.Authorization
      ? { Authorization: `Bearer ${inMemoryAuthToken}` }
      : {}),
    ...headers,
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      headers: requestHeaders,
      body: body && !isFormData && typeof body !== "string" ? JSON.stringify(body) : body,
      ...rest,
    });
  } catch {
    const networkError = new Error("Unable to reach the server. Please check your connection.");
    networkError.status = 0;
    throw networkError;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message = data?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
