import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../api/admin.api.js";

const STATS_LIST_LIMIT = 50;

function extractList(res, keys = []) {
  if (Array.isArray(res)) return res;
  if (!res || typeof res !== "object") return [];
  for (const k of [...keys, "items", "results", "data"]) {
    if (Array.isArray(res[k])) return res[k];
  }
  return [];
}

function buildLast15DaysSeries(users = [], companies = [], disputes = []) {
  const days = [];
  const map = new Map();
  const now = new Date();

  for (let i = 14; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, "0")}`;
    const entry = {
      date: iso,
      label,
      count: 0,
      users: 0,
      companies: 0,
      disputes: 0
    };
    days.push(entry);
    map.set(iso, entry);
  }

  const addItems = (list, field) => {
    for (const item of list) {
      const rawDate = item?.createdAt || item?.created_at || item?.date;
      if (!rawDate) continue;
      const parsed = new Date(rawDate);
      if (Number.isNaN(parsed.getTime())) continue;
      const iso = parsed.toISOString().slice(0, 10);
      const target = map.get(iso);
      if (target) {
        target[field] += 1;
        target.count += 1;
      }
    }
  };

  addItems(users, "users");
  addItems(companies, "companies");
  addItems(disputes, "disputes");

  return days;
}

export function useAdminStats({ autoRefreshMs = 30000 } = {}) {
  const [stats, setStats] = useState(null);
  const [activitySeries, setActivitySeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async ({ silent = false } = {}) => {
    try {
      setError("");
      if (!silent) setLoading(true);

      const [statsRes, usersRes, companiesRes, disputesRes] =
        await Promise.allSettled([
          adminApi.getStats(),
          adminApi.getUsers({ page: 1, limit: STATS_LIST_LIMIT }),
          adminApi.getCompanies({ page: 1, limit: STATS_LIST_LIMIT }),
          adminApi.getDisputes({ page: 1, limit: STATS_LIST_LIMIT })
        ]);

      if (statsRes.status === "fulfilled") {
        const result = statsRes.value;
        setStats(result?.stats || result || null);
      } else {
        throw statsRes.reason;
      }

      const usersList =
        usersRes.status === "fulfilled"
          ? extractList(usersRes.value, ["users"])
          : [];
      const companiesList =
        companiesRes.status === "fulfilled"
          ? extractList(companiesRes.value, ["companies"])
          : [];
      const disputesList =
        disputesRes.status === "fulfilled"
          ? extractList(disputesRes.value, ["disputes"])
          : [];

      setActivitySeries(
        buildLast15DaysSeries(usersList, companiesList, disputesList)
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "تعذر تحميل إحصائيات الإدارة"
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (!autoRefreshMs) return;
    const timer = setInterval(() => {
      reload({ silent: true });
    }, autoRefreshMs);
    return () => clearInterval(timer);
  }, [autoRefreshMs, reload]);

  return { stats, activitySeries, loading, error, reload };
}