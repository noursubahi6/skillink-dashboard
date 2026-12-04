import { useCallback, useEffect, useState } from "react";
import { adminApi } from "../../api/admin.api.js";
import { getErrorMessage } from "../../api/http.js";

function unwrapPayload(res) {
  const raw = res?.data !== undefined ? res.data : res;
  if (raw && typeof raw === "object" && !Array.isArray(raw) && raw.data && typeof raw.data === "object") {
    return raw.data;
  }
  return raw;
}

function extractArray(raw, keys = []) {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== "object") return [];

  for (const key of [...keys, "items", "series", "points", "data", "categories", "results", "rows"]) {
    if (Array.isArray(raw[key])) return raw[key];
  }
  return [];
}

function formatShortDateLabel(rawDate) {
  if (!rawDate) return "";
  const str = String(rawDate);
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function normalizeTimeseries(raw) {
  const list = extractArray(raw, ["timeseries", "timeSeries", "points", "series"]);
  return list.map((item, index) => {
    const dateVal = item?.date ?? item?.day ?? item?.label ?? `#${index + 1}`;
    return {
      ...item,
      date: dateVal,
      label: item?.label ?? formatShortDateLabel(dateVal),
      newUsers: Number(item?.newUsers ?? item?.new_users ?? item?.users ?? 0),
      requests: Number(item?.requests ?? item?.skillRequests ?? item?.requestsCount ?? 0),
      completedAgreements: Number(
        item?.completedAgreements ?? item?.completed_agreements ?? item?.agreementsCompleted ?? 0
      ),
      hoursTransferred: Number(
        item?.hoursTransferred ?? item?.hours_transferred ?? item?.hours ?? 0
      ),
      revenue: Number(item?.revenue ?? item?.simulatedRevenue ?? item?.totalRevenue ?? 0)
    };
  });
}

function normalizeCategories(raw) {
  const list = extractArray(raw, ["categories", "items", "breakdown"]);
  return list.map((cat, idx) => {
    const name = cat?.name ?? cat?.categoryName ?? cat?.title ?? `تصنيف ${idx + 1}`;
    const offers = Number(cat?.offers ?? cat?.providers ?? cat?.providersCount ?? cat?.offersCount ?? 0);
    const wants = Number(cat?.wants ?? cat?.learners ?? cat?.learnersCount ?? cat?.wantsCount ?? 0);
    const gap = cat?.gap !== undefined && cat?.gap !== null ? Number(cat.gap) : wants - offers;

    return {
      ...cat,
      id: cat?.id ?? cat?._id ?? cat?.categoryId ?? idx,
      name,
      offers,
      wants,
      gap,
      completedAgreements: Number(
        cat?.completedAgreements ?? cat?.completed_agreements ?? cat?.agreements ?? 0
      ),
      hoursTraded: Number(cat?.hoursTraded ?? cat?.hours_traded ?? cat?.hours ?? 0)
    };
  });
}

function toChartItems(source, labelMap = {}) {
  if (!source) return [];

  if (Array.isArray(source)) {
    return source.map((entry, idx) => {
      const rawKey = entry?.name ?? entry?.label ?? entry?.status ?? entry?.type ?? entry?.key ?? `#${idx + 1}`;
      const mappedName = labelMap[String(rawKey).toUpperCase()] ?? labelMap[rawKey] ?? rawKey;
      return {
        name: String(mappedName),
        value: Number(entry?.value ?? entry?.count ?? entry?.total ?? entry?.amount ?? 0)
      };
    });
  }

  if (typeof source === "object") {
    return Object.entries(source).map(([key, val]) => {
      const mappedName = labelMap[String(key).toUpperCase()] ?? labelMap[key] ?? key;
      const numericVal =
        typeof val === "object" && val !== null
          ? Number(val.value ?? val.count ?? val.total ?? val.amount ?? 0)
          : Number(val ?? 0);
      return {
        name: String(mappedName),
        value: Number.isNaN(numericVal) ? 0 : numericVal
      };
    });
  }

  return [];
}

function normalizeDistributions(raw) {
  if (!raw || typeof raw !== "object") return null;

  const revenueSource =
    raw.revenueByType ?? raw.revenue_by_type ?? raw.revenue ?? null;
  const requestsSource =
    raw.requestsByStatus ?? raw.requests_by_status ?? raw.requests ?? null;
  const agreementsSource =
    raw.agreementsByStatus ?? raw.agreements_by_status ?? raw.agreements ?? null;
  const ratingsSource =
    raw.ratingsByStars ?? raw.ratings_by_stars ?? raw.ratings ?? null;
  const sessionPrefSource =
    raw.usersBySessionPreference ??
    raw.users_by_session_preference ??
    raw.sessionPreferences ??
    null;
  const disputesDecisionSource =
    raw.disputesByDecision ?? raw.disputes_by_decision ?? raw.disputes ?? null;

  return {
    revenueByType: toChartItems(revenueSource, {
      COMPANY_PACKAGE: "باقة شركة",
      PACKAGE: "باقة شركة",
      HOURS_PURCHASE: "شراء ساعات",
      HOURS: "شراء ساعات",
      PREMIUM: "العضوية المميزة",
      MEMBERSHIP: "العضوية المميزة"
    }),
    requestsByStatus: toChartItems(requestsSource, {
      OPEN: "مفتوح",
      PENDING: "قيد الانتظار",
      ACCEPTED: "مقبول",
      REJECTED: "مرفوض",
      OFFERED: "عرض مقدّم",
      CANCELLED: "ملغى",
      EXPIRED: "منتهي"
    }),
    agreementsByStatus: toChartItems(agreementsSource, {
      ACTIVE: "نشطة",
      IN_PROGRESS: "نشطة",
      COMPLETED: "مكتملة",
      DELIVERED: "تم التسليم",
      CANCELLED: "ملغاة",
      DISPUTED: "متنازع عليها"
    }),
    ratingsByStars: toChartItems(ratingsSource, {
      1: "1 ★",
      2: "2 ★",
      3: "3 ★",
      4: "4 ★",
      5: "5 ★"
    }),
    usersBySessionPreference: toChartItems(sessionPrefSource, {
      REMOTE: "أونلاين",
      ONLINE: "أونلاين",
      BOTH: "الاثنان معاً",
      IN_PERSON: "وجهاً لوجه"
    }),
    disputesByDecision: toChartItems(disputesDecisionSource, {
      FOR_PROVIDER: "لصالح المقدّم",
      PROVIDER: "لصالح المقدّم",
      FOR_STUDENT: "لصالح الطالب",
      FOR_CLIENT: "لصالح الطالب",
      STUDENT: "لصالح الطالب",
      SPLIT: "تقسيم"
    })
  };
}

export function useAdminAnalytics(initialDays = 30) {
  const [days, setDays] = useState(initialDays);
  const [overview, setOverview] = useState(null);
  const [timeseries, setTimeseries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [distributions, setDistributions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(
    async (targetDays = days) => {
      try {
        setLoading(true);
        setError("");

        const [ovSettled, tsSettled, catsSettled, distSettled] =
          await Promise.allSettled([
            adminApi.getAnalyticsOverview(),
            adminApi.getAnalyticsTimeseries(targetDays),
            adminApi.getAnalyticsCategories(),
            adminApi.getAnalyticsDistributions()
          ]);

        const errors = [];

        if (ovSettled.status === "fulfilled") {
          const ov = unwrapPayload(ovSettled.value);
          setOverview(ov && typeof ov === "object" ? ov : null);
        } else {
          errors.push(getErrorMessage(ovSettled.reason));
        }

        if (tsSettled.status === "fulfilled") {
          const ts = unwrapPayload(tsSettled.value);
          setTimeseries(normalizeTimeseries(ts));
        } else {
          setTimeseries([]);
        }

        if (catsSettled.status === "fulfilled") {
          const cats = unwrapPayload(catsSettled.value);
          setCategories(normalizeCategories(cats));
        } else {
          errors.push(getErrorMessage(catsSettled.reason));
        }

        if (distSettled.status === "fulfilled") {
          const dist = unwrapPayload(distSettled.value);
          setDistributions(normalizeDistributions(dist));
        } else {
          errors.push(getErrorMessage(distSettled.reason));
        }

        if (
          ovSettled.status === "rejected" &&
          catsSettled.status === "rejected" &&
          distSettled.status === "rejected"
        ) {
          setError(errors[0] || "تعذر تحميل بيانات الإحصائيات والتحليلات");
        }
      } finally {
        setLoading(false);
      }
    },
    [days]
  );

  useEffect(() => {
    reload(days);
  }, [days, reload]);

  return {
    days,
    setDays,
    overview,
    timeseries,
    categories,
    distributions,
    loading,
    error,
    reload: () => reload(days)
  };
}