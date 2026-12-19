export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

let accessToken = null;
let refreshPromise = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token || null;
}

export function clearAuthStorage() {
  accessToken = null;
  localStorage.removeItem("user");
}

/**
 * Refreshes the access token using the HttpOnly refresh_token cookie.
 * Uses a single-flight promise lock so concurrent 401s or StrictMode mounts
 * only trigger one refresh request and don't collide on token rotation.
 */
export async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        let message = "Session expired";
        try {
          const errData = await response.json();
          if (errData?.message) message = errData.message;
        } catch {
          // ignore non-JSON error body
        }
        clearAuthStorage();
        throw new Error(message);
      }

      const result = await response.json();
      const newToken = result?.data?.access_token;

      if (!newToken) {
        clearAuthStorage();
        throw new Error("No access token returned from refresh");
      }

      setAccessToken(newToken);
      return newToken;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Wrapper around fetch for protected endpoints.
 * Automatically attaches Bearer token and retries once after refreshing on 401.
 */
export async function authFetch(url, options = {}) {
  const fullUrl = url.startsWith("http") ? url : `${API_BASE_URL}${url}`;

  const buildHeaders = (token) => {
    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  };

  let response = await fetch(fullUrl, {
    ...options,
    headers: buildHeaders(accessToken),
    credentials: "include",
  });

  if (response.status === 401) {
    try {
      const newToken = await refreshAccessToken();
      response = await fetch(fullUrl, {
        ...options,
        headers: buildHeaders(newToken),
        credentials: "include",
      });
    } catch {
      clearAuthStorage();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
      throw new Error("Session expired. Please login again.");
    }
  }

  return response;
}

export async function logoutRequest() {
  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Ignore network errors on logout; still clear local session
  } finally {
    clearAuthStorage();
  }
}
