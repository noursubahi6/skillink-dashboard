
import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://skillink-backend-production.up.railway.app/api"
).replace(/\/$/, "");

const TOKEN_KEY = "skillink.tokens";
export const LOGOUT_EVENT = "skillink:logout";

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json"
  },
  timeout: 45000
});

export function getTokens() {
  try {
    const value = localStorage.getItem(TOKEN_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function setTokens(tokens) {
  const accessToken =
    tokens?.accessToken ||
    tokens?.access_token ||
    tokens?.token;

  const refreshToken =
    tokens?.refreshToken ||
    tokens?.refresh_token ||
    null;

  if (!accessToken) return;

  localStorage.setItem(
    TOKEN_KEY,
    JSON.stringify({
      accessToken,
      refreshToken: refreshToken ?? getTokens()?.refreshToken ?? null
    })
  );
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY);
}

function getAccessToken() {
  return getTokens()?.accessToken || null;
}

let isRefreshing = false;
let refreshSubscribers = [];

function onTokenRefreshed(nextToken) {
  refreshSubscribers.forEach((cb) => cb(nextToken));
  refreshSubscribers = [];
}

function onTokenRefreshFailed(shouldLogout) {
  refreshSubscribers.forEach((cb) => cb(null));
  refreshSubscribers = [];

  if (shouldLogout) {
    clearTokens();
    window.dispatchEvent(new Event(LOGOUT_EVENT));
  }
}

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

async function performRefresh() {
  const tokens = getTokens();

  if (!tokens?.refreshToken) {
    return { token: null, shouldLogout: true };
  }

  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken: tokens.refreshToken },
      { timeout: 30000 }
    );

    const payload =
      response.data?.data?.tokens ||
      response.data?.data ||
      response.data?.tokens ||
      response.data;

    const nextAccess =
      payload?.accessToken ||
      payload?.access_token ||
      payload?.token;

    if (!nextAccess) {
      return { token: null, shouldLogout: false };
    }

    const nextRefresh =
      payload?.refreshToken ||
      payload?.refresh_token ||
      tokens.refreshToken;

    setTokens({
      accessToken: nextAccess,
      refreshToken: nextRefresh
    });

    return { token: nextAccess, shouldLogout: false };
  } catch (err) {
    const status = err?.response?.status;

    return {
      token: null,
      shouldLogout: status === 401 || status === 403
    };
  }
}

// إضافة التوكن تلقائياً لكل الطلبات
http.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// معالجة انتهاء صلاحية التوكن
http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh") &&
      !originalRequest.url?.includes("/auth/login")
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh((newToken) => {
            if (!newToken) {
              reject(error);
              return;
            }

            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;

            resolve(http(originalRequest));
          });
        });
      }

      isRefreshing = true;

      try {
        const { token: newToken, shouldLogout } =
          await performRefresh();

        if (newToken) {
          onTokenRefreshed(newToken);

          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newToken}`;

          return http(originalRequest);
        }

        onTokenRefreshFailed(shouldLogout);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// معالجة الاستجابة
export function unwrapResponse(response) {
  const payload = response?.data;

  if (payload?.success === false) {
    throw new Error(
      Array.isArray(payload.message)
        ? payload.message.join(" — ")
        : payload.message || "تعذر تنفيذ الطلب"
    );
  }

  return payload?.data !== undefined ? payload.data : payload;
}

export function getErrorMessage(error) {
  const message = error?.response?.data?.message;

  if (Array.isArray(message)) return message.join(" — ");

  if (typeof message === "string" && message) return message;

  return error?.message || "حدث خطأ غير متوقع";
}

// GET
export async function apiGet(url, config = {}) {
  const response = await http.get(url, config);
  return unwrapResponse(response);
}

// POST
export async function apiPost(url, body = {}, config = {}) {
  const response = await http.post(url, body, config);
  return unwrapResponse(response);
}

// PATCH
export async function apiPatch(url, body = {}, config = {}) {
  const response = await http.patch(url, body, config);
  return unwrapResponse(response);
}

// PUT
export async function apiPut(url, body = {}, config = {}) {
  const response = await http.put(url, body, config);
  return unwrapResponse(response);
}

// DELETE
export async function apiDelete(url, config = {}) {
  const response = await http.delete(url, config);
  return unwrapResponse(response);
}

// رفع الصور والملفات
// نترك Axios والمتصفح يحددان Content-Type والـ boundary تلقائياً.
export async function apiUpload(url, formData, config = {}) {
  const response = await http.post(url, formData, {
    ...config,
    headers: {
      ...config.headers,
      Accept: "application/json"
    }
  });

  return unwrapResponse(response);
}
