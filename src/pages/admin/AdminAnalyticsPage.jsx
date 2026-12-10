
import {
  RefreshCw, Users, UserPlus, Handshake, CheckCircle2, Clock3, Wallet,
  Percent, Gavel, TrendingUp, Star, BadgeCheck, Building2, Activity
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import { useAdminAnalytics } from "../../hooks/admin/useAdminAnalytics.js";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import StatCard from "../../components/shared/ui/StatCard.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import EmptyState from "../../components/shared/ui/EmptyState.jsx";
import BrandLoader from "../../components/shared/ui/BrandLoader.jsx";

const PERIOD_OPTIONS = [7, 30, 90];

const PIE_COLORS = [
  "#F5A623",
  "#2563EB",
  "#10B981",
  "#EF4444",
  "#8B5CF6",
  "#0EA5E9"
];

function formatNumber(value, fallback = "-") {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    Number.isNaN(Number(value))
  ) {
    return fallback;
  }

  return Number(value).toLocaleString("en-US", {
    maximumFractionDigits: 2
  });
}

function formatPercent(value, fallback = "-") {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    Number.isNaN(Number(value))
  ) {
    return fallback;
  }

  const num = Number(value);
  const pct = num <= 1 && num >= 0 ? num * 100 : num;

  return `${pct.toFixed(1)}%`;
}

function DistributionDonutCard({ title, data = [] }) {
  const items = Array.isArray(data)
    ? data.filter((d) => Number(d?.value) > 0)
    : [];

  return (
    <section className="card">
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="لا توجد بيانات"
          description="لا توجد قيم مسجلة حالياً"
        />
      ) : (
        <>
          <div style={{ width: "100%", height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={2}
                >
                  {items.map((entry, idx) => (
                    <Cell
                      key={`${entry.name}-${idx}`}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div
            style={{
              marginTop: 12,
              display: "flex",
              flexDirection: "column",
              gap: 8
            }}
          >
            {items.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  fontSize: 13
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8
                  }}
                >
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      background: PIE_COLORS[idx % PIE_COLORS.length],
                      display: "inline-block",
                      flexShrink: 0
                    }}
                  />
                  <span>{item.name}</span>
                </div>

                <strong>{formatNumber(item.value)}</strong>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default function AdminAnalyticsPage({
  pageTitle = "لوحة التحليلات"
}) {
  const {
    days,
    setDays,
    overview,
    timeseries,
    categories,
    distributions,
    loading,
    refreshing,
    error,
    timeseriesError,
    reload
  } = useAdminAnalytics(30);

  const revenueValue =
    overview?.simulatedRevenue ??
    overview?.revenue ??
    overview?.totalRevenue;

  const ratingAvg =
    overview?.ratingAverage ??
    overview?.averageRating ??
    overview?.avgRating;

  const ratingCount =
    overview?.ratingCount ??
    overview?.ratingsCount ??
    overview?.totalRatings;

  const ratingsBarData = Array.isArray(distributions?.ratingsByStars)
    ? distributions.ratingsByStars
    : [];

  // التحميل الأولي فقط.
  if (loading) {
    return (
      <div className="page-container">
        <BrandLoader text="جاري تحميل لوحة التحليلات..." />
      </div>
    );
  }

  if (error && !overview && categories.length === 0) {
    return (
      <div className="page-container">
        <PageHeader
          title={pageTitle}
          subtitle="نظرة شاملة على أداء Skillink."
          action={
            <Button
              variant="outline"
              loading={refreshing}
              onClick={reload}
            >
              <RefreshCw size={15} />
              إعادة المحاولة
            </Button>
          }
        />

        <div className="admin-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <PageHeader
        title={pageTitle}
        subtitle="نظرة شاملة على أداء Skillink والمستخدمين والطلبات والاتفاقيات خلال الفترة المحددة."
        action={
          <Button
            variant="outline"
            loading={refreshing}
            onClick={reload}
          >
            <RefreshCw
              size={15}
              className={refreshing ? "spin" : ""}
            />
            تحديث
          </Button>
        }
      />

      {error && (
        <div className="admin-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* الإحصائيات الرئيسية */}
      <div className="stats-grid analytics-stats-grid">
        <StatCard
          title="إجمالي المستخدمين"
          value={formatNumber(overview?.totalUsers)}
          icon={Users}
          tone="brand"
        />

        <StatCard
          title="مستخدمون جدد (7 أيام)"
          value={formatNumber(overview?.newUsers7d ?? overview?.newUsers)}
          icon={UserPlus}
          tone="success"
        />

        <StatCard
          title="اتفاقيات نشطة"
          value={formatNumber(overview?.activeAgreements)}
          icon={Handshake}
          tone="brand"
        />

        <StatCard
          title="اتفاقيات مكتملة"
          value={formatNumber(overview?.completedAgreements)}
          icon={CheckCircle2}
          tone="success"
        />

        <StatCard
          title="ساعات منقولة"
          value={formatNumber(overview?.hoursTransferred ?? overview?.transferredHours)}
          icon={Clock3}
          tone="accent"
        />

        <StatCard
          title="متوسط الساعات للاتفاقية"
          value={formatNumber(overview?.avgHoursPerAgreement)}
          icon={Activity}
          tone="brand"
        />

        <StatCard
          title="الإيراد (محاكاة)"
          value={
            revenueValue === null || revenueValue === undefined
              ? "-"
              : `${formatNumber(revenueValue)} وحدة`
          }
          icon={Wallet}
          tone="accent"
        />

        <StatCard
          title="نسبة الإكمال"
          value={formatPercent(overview?.completionRate)}
          icon={Percent}
          tone="success"
          note="من كل الاتفاقيات"
        />

        <StatCard
          title="اعتراضات مفتوحة"
          value={formatNumber(overview?.openDisputes)}
          icon={Gavel}
          tone="danger"
        />

        <StatCard
          title="نسبة الاعتراضات"
          value={formatPercent(overview?.disputeRate)}
          icon={TrendingUp}
          tone="danger"
        />

        <StatCard
          title="متوسط التقييم"
          value={
            ratingAvg === null || ratingAvg === undefined
              ? "-"
              : `5 / ${formatNumber(ratingAvg)}`
          }
          icon={Star}
          tone="accent"
          note={
            ratingCount
              ? `${formatNumber(ratingCount)} تقييم`
              : undefined
          }
        />

        <StatCard
          title="أعضاء مميزون فعّالون"
          value={formatNumber(overview?.premiumActive ?? overview?.activePremiumMembers)}
          icon={BadgeCheck}
          tone="success"
        />

        <StatCard
          title="شركات معتمدة"
          value={formatNumber(overview?.companiesApproved ?? overview?.approvedCompanies)}
          icon={Building2}
          tone="brand"
        />
      </div>

      {/* النشاط عبر الزمن */}
      <section style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16
          }}
        >
          <h2 className="card-title">النشاط عبر الزمن</h2>

          <div
            className="admin-filter-tabs"
            style={{ marginBottom: 0 }}
          >
            {PERIOD_OPTIONS.map((period) => (
              <button
                key={period}
                type="button"
                className={`admin-filter-tab ${
                  days === period ? "active" : ""
                }`}
                onClick={() => setDays(period)}
                disabled={days === period}
              >
                {period} يوماً
              </button>
            ))}
          </div>
        </div>

        <div
          className="admin-overview-grid"
          style={{ marginBottom: 0 }}
        >
          {/* الساعات المنقولة والإيراد */}
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  الساعات المنقولة والإيراد
                </h3>
                <small className="text-muted">
                  لكل منهما محور خاص: الساعات على اليسار والإيراد على اليمين.
                </small>
              </div>
            </div>

            {timeseries.length === 0 ? (
              <EmptyState title="لا توجد بيانات زمنية" />
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timeseries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis yAxisId="left" allowDecimals={false} width={40} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      allowDecimals={false}
                      width={45}
                    />
                    <Tooltip />
                    <Legend />

                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="hoursTransferred"
                      name="ساعات منقولة"
                      stroke="#2563EB"
                      fill="#2563EB26"
                    />

                    <Area
                      yAxisId="right"
                      type="monotone"
                      dataKey="revenue"
                      name="الإيراد (محاكاة)"
                      stroke="#F5A623"
                      fill="#F5A62326"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {timeseriesError && (
              <small className="text-muted">
                تعذر تحديث بيانات هذا الرسم. البيانات السابقة ما زالت معروضة.
              </small>
            )}
          </section>

          {/* المستخدمون والطلبات والاتفاقيات */}
          <section className="card">
            <div className="card-header">
              <h3 className="card-title">
                المستخدمون والطلبات والاتفاقيات المكتملة
              </h3>
            </div>

            {timeseries.length === 0 ? (
              <EmptyState title="لا توجد بيانات زمنية" />
            ) : (
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeseries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis allowDecimals={false} width={40} />
                    <Tooltip />
                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="newUsers"
                      name="مستخدمون جدد"
                      stroke="#2563EB"
                      strokeWidth={2}
                    />

                    <Line
                      type="monotone"
                      dataKey="requests"
                      name="طلبات"
                      stroke="#F5A623"
                      strokeWidth={2}
                    />

                    <Line
                      type="monotone"
                      dataKey="completedAgreements"
                      name="اتفاقيات مكتملة"
                      stroke="#10B981"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </div>
      </section>

      {/* العرض والطلب حسب التصنيف */}
      <section className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">
              العرض والطلب حسب التصنيف
            </h2>
            <small className="text-muted">
              التصنيفات التي يزيد فيها من يريدون تعلّم بالأحمر وتحتاج مقدّمين أكثر.
            </small>
          </div>
        </div>

        {categories.length === 0 ? (
          <EmptyState title="لا توجد بيانات تصنيفات" />
        ) : (
          <>
            <div
              style={{
                width: "100%",
                height: 320,
                marginBottom: 20
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={72} />
                  <Tooltip />
                  <Legend />

                  <Bar
                    dataKey="offers"
                    name="يقدّمون"
                    fill="#2563EB"
                    radius={[0, 4, 4, 0]}
                  />

                  <Bar
                    dataKey="wants"
                    name="يريدون"
                    fill="#EF4444"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>التصنيف</th>
                    <th>يقدّمون</th>
                    <th>يريدون</th>
                    <th>الفجوة</th>
                    <th>اتفاقيات مكتملة</th>
                    <th>ساعات متداولة</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((cat, idx) => {
                    const offers = Number(cat?.offers ?? 0);
                    const wants = Number(cat?.wants ?? 0);
                    const gap = Number(cat?.gap ?? wants - offers);
                    const needsProviders = gap > 0;

                    return (
                      <tr key={cat?.id ?? idx}>
                        <td>
                          <strong>{cat?.name || "-"}</strong>
                        </td>
                        <td>{formatNumber(offers)}</td>
                        <td>{formatNumber(wants)}</td>
                        <td>
                          {needsProviders ? (
                            <span className="status-pill status-pill--danger">
                              تحتاج مقدّمين أكثر ({gap})
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td>
                          {formatNumber(cat?.completedAgreements ?? 0)}
                        </td>
                        <td>
                          {formatNumber(cat?.hoursTraded ?? 0)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* التوزيعات */}
      <section>
        <h2
          className="card-title"
          style={{ marginBottom: 16 }}
        >
          التوزيعات
        </h2>

        <div className="admin-overview-three-col">
          <DistributionDonutCard
            title="الإيراد حسب النوع"
            data={distributions?.revenueByType}
          />

          <DistributionDonutCard
            title="الطلبات حسب الحالة"
            data={distributions?.requestsByStatus}
          />

          <DistributionDonutCard
            title="الاتفاقيات حسب الحالة"
            data={distributions?.agreementsByStatus}
          />

          {/* التقييمات حسب النجوم */}
          <section className="card">
            <div className="card-header">
              <h3 className="card-title">التقييمات حسب النجوم</h3>
            </div>

            {ratingsBarData.length === 0 ? (
              <EmptyState
                title="لا توجد بيانات"
                description="لا توجد تقييمات مسجلة حالياً"
              />
            ) : (
              <div style={{ width: "100%", height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ratingsBarData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} width={35} />
                    <Tooltip />

                    <Bar
                      dataKey="value"
                      fill="#F5A623"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {ratingCount !== undefined && ratingCount !== null && (
              <div
                style={{ marginTop: 10, fontSize: 12 }}
                className="text-muted"
              >
                إجمالي التقييمات: {formatNumber(ratingCount)}
              </div>
            )}
          </section>

          <DistributionDonutCard
            title="المستخدمون حسب نوع الجلسة"
            data={distributions?.usersBySessionPreference}
          />

          <DistributionDonutCard
            title="الاعتراضات حسب القرار"
            data={distributions?.disputesByDecision}
          />
        </div>
      </section>
    </div>
  );
}
