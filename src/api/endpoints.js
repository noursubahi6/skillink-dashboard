
export const ENDPOINTS = {
  auth: {
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },

  categories: {
    list: "/categories",
    all: "/categories/all",
    create: "/categories",
    byId: (id) => `/categories/${id}`,
  },

  subSkills: {
    create: "/sub-skills",
    byId: (id) => `/sub-skills/${id}`,
    image: (id) => `/sub-skills/${id}/image`,
  },

  admin: {
    stats: "/admin/stats",
    tasksRun: "/admin/tasks/run",
    companies: "/admin/companies",
    companyApprove: (id) => `/admin/companies/${id}/approve`,
    companyReject: (id) => `/admin/companies/${id}/reject`,
    users: "/admin/users",
    userDisable: (id) => `/admin/users/${id}/disable`,
    userEnable: (id) => `/admin/users/${id}/enable`,
    disputes: "/admin/disputes",
    disputeDecide: (id) => `/admin/disputes/${id}/decide`,
    settings: "/admin/settings",
    settingByKey: (key) => `/admin/settings/${key}`,

    analytics: {
      overview: "/admin/analytics/overview",
      timeseries: "/admin/analytics/timeseries",
      categories: "/admin/analytics/categories",
      distributions: "/admin/analytics/distributions",
    },
  },
};
