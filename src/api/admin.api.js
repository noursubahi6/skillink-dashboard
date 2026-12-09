
import { ENDPOINTS } from "./endpoints.js";

import {
  apiGet,
  apiPost,
  apiPatch,
  apiPut,
  apiDelete,
  apiUpload,
} from "./http.js";

const MAX_LIST_LIMIT = 50;

function cleanQuery(params = {}, excludeKeys = []) {
  const result = {};

  for (const [key, value] of Object.entries(params || {})) {
    if (
      !excludeKeys.includes(key) &&
      value !== undefined &&
      value !== null &&
      String(value).trim() !== "" &&
      value !== "ALL"
    ) {
      if (key === "limit") {
        const numericLimit = Number(value);

        if (!Number.isNaN(numericLimit)) {
          result[key] = Math.min(
            MAX_LIST_LIMIT,
            Math.max(1, numericLimit)
          );
          continue;
        }
      }

      result[key] = value;
    }
  }

  return result;
}

export const adminApi = {
  getStats() {
    return apiGet(ENDPOINTS.admin.stats);
  },

  getAnalyticsOverview() {
    return apiGet(ENDPOINTS.admin.analytics.overview);
  },

  async getAnalyticsTimeseries(days = 30) {
    const clampedDays = Math.min(
      90,
      Math.max(7, Number(days) || 30)
    );

    const paths = [
      ENDPOINTS.admin.analytics?.timeseries,
      "/admin/analytics/time-series",
      "/admin/stats/timeseries"
    ].filter(Boolean);

    let lastError;

    for (const path of paths) {
      try {
        return await apiGet(path, {
          params: { days: clampedDays }
        });
      } catch (err) {
        lastError = err;

        const status =
          err?.response?.status ?? err?.status;

        if (status && status !== 404) {
          throw err;
        }
      }
    }

    throw lastError;
  },

  getAnalyticsCategories() {
    return apiGet(ENDPOINTS.admin.analytics.categories);
  },

  getAnalyticsDistributions() {
    return apiGet(ENDPOINTS.admin.analytics.distributions);
  },

  runTasks(payload = {}) {
    return apiPost(ENDPOINTS.admin.tasksRun, payload);
  },

  getCompanies(params = {}) {
    return apiGet(ENDPOINTS.admin.companies, {
      params: cleanQuery(params)
    });
  },

  approveCompany(id, payload = {}) {
    return apiPost(
      ENDPOINTS.admin.companyApprove(id),
      payload
    );
  },

  rejectCompany(id, payload = {}) {
    return apiPost(
      ENDPOINTS.admin.companyReject(id),
      payload
    );
  },

  updateCompany(id, payload) {
    return apiPatch(
      `${ENDPOINTS.admin.companies}/${id}`,
      payload
    );
  },

  getUsers(params = {}) {
    return apiGet(ENDPOINTS.admin.users, {
      params: cleanQuery(params, ["status"])
    });
  },

  disableUser(id) {
    return apiPost(ENDPOINTS.admin.userDisable(id));
  },

  enableUser(id) {
    return apiPost(ENDPOINTS.admin.userEnable(id));
  },

  async toggleUserStatus(id, currentActive) {
    const nextActive = !Boolean(currentActive);

    return nextActive
      ? this.enableUser(id)
      : this.disableUser(id);
  },

  getDisputes(params = {}) {
    return apiGet(ENDPOINTS.admin.disputes, {
      params: cleanQuery(params)
    });
  },

  decideDispute(id, payload = {}) {
    return apiPost(
      ENDPOINTS.admin.disputeDecide(id),
      payload
    );
  },

  getSettings() {
    return apiGet(ENDPOINTS.admin.settings);
  },

  async updateSetting(key, value) {
    const endpoint = ENDPOINTS.admin.settingByKey(key);

    try {
      return await apiPatch(endpoint, { value });
    } catch (err) {
      if (
        err?.response?.status === 404 ||
        err?.response?.status === 405
      ) {
        return apiPut(endpoint, { value });
      }

      throw err;
    }
  },

  async getCategories(params = {}) {
    const paths = [
      ENDPOINTS.categories?.all,
      ENDPOINTS.categories?.list,
      ENDPOINTS.admin?.categories
    ].filter(Boolean);

    let lastError;

    for (const path of paths) {
      try {
        return await apiGet(path, {
          params: cleanQuery(params)
        });
      } catch (err) {
        lastError = err;

        const status =
          err?.response?.status ?? err?.status;

        if (status && status !== 404 && status !== 403) {
          throw err;
        }
      }
    }

    throw lastError;
  },

  createCategory(payload) {
    return apiPost(
      ENDPOINTS.categories.create,
      payload
    );
  },

  createSubSkill(payload) {
    return apiPost(
      ENDPOINTS.subSkills.create,
      payload
    );
  },

  updateSubSkill(id, payload) {
    return apiPatch(
      ENDPOINTS.subSkills.byId(id),
      payload
    );
  },

  // رفع صورة المهارة باستخدام FormData
  uploadSubSkillImage(id, formData) {
    return apiUpload(
      ENDPOINTS.subSkills.image(id),
      formData
    );
  },

  // حذف صورة المهارة فقط
  removeSubSkillImage(id) {
    return apiDelete(
      ENDPOINTS.subSkills.image(id)
    );
  },

  updateCategory(id, payload) {
    return apiPatch(
      ENDPOINTS.categories.byId(id),
      payload
    );
  },

  deleteCategory(id) {
    return apiDelete(
      ENDPOINTS.categories.byId(id)
    );
  }
};
