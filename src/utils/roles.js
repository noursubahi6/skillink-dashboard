export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  COMPANY: 'company',
  USER: 'user',
};

export const ROLE_HOME_PATH = {
  [ROLES.SUPER_ADMIN]: '/admin',
  [ROLES.COMPANY]: '/company',
  [ROLES.USER]: '/client',
};

export function getHomePathByRole(role) {
  return ROLE_HOME_PATH[role] || '/login';
}