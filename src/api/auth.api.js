import { ENDPOINTS } from "./endpoints.js";
import { apiGet, apiPost, clearTokens, getTokens, setTokens } from "./http.js";

export const authApi = {
  async login(credentials) {
    const result = await apiPost(ENDPOINTS.auth.login, credentials);

    const tokenContainer =
      result?.tokens || result?.data?.tokens || result?.data || result;

    const accessToken =
      tokenContainer?.accessToken ||
      tokenContainer?.access_token ||
      tokenContainer?.token;

    const refreshToken =
      tokenContainer?.refreshToken || tokenContainer?.refresh_token || null;

    if (accessToken) {
      setTokens({ accessToken, refreshToken });
    }

    return result;
  },

  async refresh() {
    const tokens = getTokens();
    const result = await apiPost(ENDPOINTS.auth.refresh, {
      refreshToken: tokens?.refreshToken
    });

    const tokenContainer =
      result?.tokens || result?.data?.tokens || result?.data || result;

    const accessToken =
      tokenContainer?.accessToken ||
      tokenContainer?.access_token ||
      tokenContainer?.token;

    if (accessToken) {
      setTokens({
        accessToken,
        refreshToken:
          tokenContainer?.refreshToken ||
          tokenContainer?.refresh_token ||
          tokens?.refreshToken ||
          null
      });
    }

    return result;
  },

  async logout() {
    const tokens = getTokens();
    try {
      return await apiPost(
        ENDPOINTS.auth.logout,
        tokens?.refreshToken ? { refreshToken: tokens.refreshToken } : {}
      );
    } finally {
      clearTokens();
    }
  },

  async me() {
    return apiGet(ENDPOINTS.auth.me);
  }
};