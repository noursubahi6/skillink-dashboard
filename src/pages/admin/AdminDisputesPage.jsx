import { useCallback, useEffect, useMemo, useState } from "react";
import AdminRecordDetails from "../../components/admin/AdminRecordDetails.jsx";
import { Search, RefreshCw, ArrowUpDown, Eye } from "lucide-react";
import { adminApi } from "../../api/admin.api.js";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import Badge from "../../components/shared/ui/Badge.jsx";
import BrandLoader from "../../components/shared/ui/BrandLoader.jsx";

const TABS = [
  { key: "PENDING_DECISION", label: "بانتظار قراري" },
  { key: "PENDING_PROVIDER", label: "بانتظار المقدّم" },
  { key: "RESOLVED", label: "محسومة" },
  { key: "ALL", label: "الكل" }
];

function extractDisputes(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  const candidates = [
    data.items,
    data.disputes,
    data.results,
    data.data,
    data.data?.items,
    data.data?.disputes,
    data.data?.results,
    data.data?.data
  ];

  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }
  return [];
}

function hasProviderResponded(dispute) {
  return Boolean(
    dispute?.providerReply ||
      dispute?.provider_reply ||
      dispute?.providerResponse ||
      dispute?.provider_response ||
      dispute?.repliedAt ||
      dispute?.replied_at
  );
}

function isDisputeResolved(dispute) {
  const st = String(dispute?.status || "").toUpperCase();
  return (
    st === "RESOLVED" ||
    st === "CLOSED" ||
    st === "SETTLED" ||
    Boolean(dispute?.resolvedAt || dispute?.resolved_at || dispute?.resolution)
  );
}

function matchesTab(dispute, tabKey) {
  if (tabKey === "ALL") return true;
  const resolved = isDisputeResolved(dispute);
  const responded = hasProviderResponded(dispute);
  const st = String(dispute?.status || "").toUpperCase();

  if (tabKey === "RESOLVED") {
    return resolved;
  }
  if (tabKey === "PENDING_DECISION") {
    return (
      !resolved &&
      (responded || st === "READY_FOR_DECISION" || st === "AWAITING_DECISION")
    );
  }
  if (tabKey === "PENDING_PROVIDER") {
    return !resolved && !responded;
  }
  return true;
}

function matchesStatusFilter(dispute, statusFilter) {
  if (statusFilter === "ALL") return true;
  if (statusFilter === "RESOLVED") return isDisputeResolved(dispute);
  if (statusFilter === "PENDING_PROVIDER") {
    return !isDisputeResolved(dispute) && !hasProviderResponded(dispute);
  }
  if (statusFilter === "READY") {
    return !isDisputeResolved(dispute) && hasProviderResponded(dispute);
  }
  return String(dispute?.status || "").toUpperCase() === statusFilter;
}

function compareByDate(a, b, order = "asc") {
  const timeA = new Date(a?.createdAt || a?.created_at || 0).getTime();
  const timeB = new Date(b?.createdAt || b?.created_at || 0).getTime();

  if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
    return order === "asc" ? timeA - timeB : timeB - timeA;
  }

  const idA = Number(a?.id ?? a?._id ?? 0);
  const idB = Number(b?.id ?? b?._id ?? 0);
  if (!Number.isNaN(idA) && !Number.isNaN(idB) && idA !== idB) {
    return order === "asc" ? idA - idB : idB - idA;
  }

  return 0;
}

function formatArabicDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

export default function AdminDisputesPage() {
  const [activeTab, setActiveTab] = useState("PENDING_DECISION");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortOrder, setSortOrder] = useState("asc");
  const [search, setSearch] = useState("");
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDispute, setSelectedDispute] = useState(null);

  const loadDisputes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminApi.getDisputes();
      setDisputes(extractDisputes(res));
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || "تعذر تحميل النزاعات"
      );
      setDisputes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDisputes();
  }, [loadDisputes]);

  const filteredDisputes = useMemo(() => {
    const q = search.trim().toLowerCase();

    return [...disputes]
      .filter((item) => matchesTab(item, activeTab))
      .filter((item) => matchesStatusFilter(item, statusFilter))
      .filter((item) => {
        if (!q) return true;
        const haystack = [
          item?.id,
          item?.subject,
          item?.reason,
          item?.title,
          item?.description,
          item?.openedBy?.name,
          item?.student?.name,
          item?.provider?.name,
          item?.status
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => compareByDate(a, b, sortOrder));
  }, [disputes, activeTab, statusFilter, search, sortOrder]);

  return (
    <div className="page-container">
      <PageHeader
        title="النزاعات"
        subtitle="الأقدم أولاً. المفتوحة هي التي ردّ عليها المقدّم وجاهزة لقرارك."
        action={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Button
              variant="outline"
              onClick={() =>
                setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
              }
            >
              <ArrowUpDown size={15} />
              {sortOrder === "asc" ? "الأقدم أولاً" : "الأحدث أولاً"}
            </Button>
            <Button variant="outline" onClick={loadDisputes} disabled={loading}>
              <RefreshCw size={15} className={loading ? "spin" : ""} />
              تحديث
            </Button>
          </div>
        }
      />

      <div className="admin-filter-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`admin-filter-tab ${activeTab === tab.key ? "active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className="card" style={{ marginBottom: 18, padding: "16px 20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap"
          }}
        >
          <div className="admin-search" style={{ maxWidth: 340 }}>
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالموضوع أو الطرف أو السبب..."
            />
          </div>

          <select
            className="form-control"
            style={{ minHeight: 42, padding: "8px 14px" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">فلترة الحالة: الكل</option>
            <option value="READY">جاهزة للقرار (ردّ المقدّم)</option>
            <option value="PENDING_PROVIDER">بانتظار رد المقدّم</option>
            <option value="RESOLVED">محسومة</option>
          </select>
        </div>
      </section>

      {loading ? (
        <section className="card">
          <BrandLoader text="جاري تحميل النزاعات..." />
        </section>
      ) : error ? (
        <section className="card">
          <div className="admin-error">{error}</div>
        </section>
      ) : filteredDisputes.length === 0 ? (
        <section className="card">
          <div
            style={{
              minHeight: 115,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 16,
              color: "var(--text)"
            }}
          >
            لا توجد نزاعات في هذه الحالة
          </div>
        </section>
      ) : (
        <section className="card">
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>النزاع</th>
                  <th>الأطراف</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                  <th>التفاصيل</th>
                </tr>
              </thead>
              <tbody>
                {filteredDisputes.map((item, idx) => (
                  <tr key={item.id ?? item._id ?? idx}>
                    <td>
                      <div>
                        <strong>
                          {item.subject ||
                            item.reason ||
                            item.title ||
                            `نزاع #${item.id ?? idx + 1}`}
                        </strong>
                      </div>
                      {item.description && (
                        <small className="text-muted">{item.description}</small>
                      )}
                    </td>
                    <td>
                      <small className="text-muted">
                        {item.openedBy?.name || item.student?.name || "—"} /{" "}
                        {item.provider?.name || "—"}
                      </small>
                    </td>
                    <td>
                      <Badge status={item.status || "OPEN"} />
                    </td>
                    <td>{formatArabicDate(item.createdAt || item.created_at)}</td>
                    <td>
                      <Button variant="outline" onClick={() => setSelectedDispute(item)}>
                        <Eye size={15} /> مراجعة
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <AdminRecordDetails
        title="تفاصيل الاعتراض / النزاع"
        subtitle="مراجعة بيانات الأطراف والردود والقرار"
        record={selectedDispute}
        onClose={() => setSelectedDispute(null)}
      />
    </div>
  );
}