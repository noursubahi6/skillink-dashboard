import { http } from './http';
import { ENDPOINTS } from './endpoints';

export const authApi = {
  login(credentials) {
    return http.post(ENDPOINTS.AUTH.LOGIN, credentials);
  },
  logout() {
    return http.post(ENDPOINTS.AUTH.LOGOUT);
  },
  getMe() {
    return http.get(ENDPOINTS.AUTH.ME);
  },
};