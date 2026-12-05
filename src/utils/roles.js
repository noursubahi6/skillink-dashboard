export const ROLES = {
  ADMIN: "ADMIN"
};

export function normalizeRole(role) {
  const value = String(role || "").toUpperCase();
  if (value === "SUPER_ADMIN" || value === "ADMIN") {
    return ROLES.ADMIN;
  }
  return value || ROLES.ADMIN;
}

export function homeFor(role) {
  if (normalizeRole(role) === ROLES.ADMIN) {
    return "/admin";
  }
  return "/login";
}

export const getHomePathByRole = homeFor;

export function roleLabel(role) {
  if (normalizeRole(role) === ROLES.ADMIN) {
    return "مدير النظام";
  }
  return "حساب نظام";
}