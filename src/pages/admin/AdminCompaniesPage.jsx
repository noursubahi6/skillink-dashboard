import { useCallback, useEffect, useState } from "react";
import AdminRecordDetails from "../../components/admin/AdminRecordDetails.jsx";
import { Building2, Eye } from "lucide-react";
import { adminApi } from "../../api/admin.api.js";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import BrandLoader from "../../components/shared/ui/BrandLoader.jsx";

const TABS = [
  { key: "PENDING", label: "قيد المراجعة" },
  { key: "APPROVED", label: "معتمدة" },
  { key: "REJECTED", label: "مرفوضة" },
  { key: "ALL", label: "الكل" }
];

function extractList(data) {
  if (Array.isArray(data)) return data;
  return data?.items ?? data?.companies ?? data?.results ?? data?.data ?? [];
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

function statusMeta(raw) {
  const s = String(raw || "").toUpperCase();
  if (s === "APPROVED" || s === "ACTIVE") {
    return { label: "معتمدة", tone: "success", code: "APPROVED" };
  }
  if (s === "REJECTED") {
    return { label: "مرفوضة", tone: "danger", code: "REJECTED" };
  }
  return { label: "قيد المراجعة", tone: "warning", code: "PENDING" };
}

export default function AdminCompaniesPage() {
  const [activeTab, setActiveTab] = useState("ALL");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const loadCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminApi.getCompanies(
        activeTab === "ALL" ? {} : { status: activeTab }
      );
      setCompanies(extractList(res));
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "تعذر تحميل الشركات");
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  async function handleStatusChange(company, nextStatus) {
    const id = company.id ?? company._id;
    if (!id) return;

    try {
      setBusyId(id);
      if (nextStatus === "APPROVED") {
        await adminApi.approveCompany(id);
      } else {
        await adminApi.rejectCompany(id);
      }
      await loadCompanies();
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "تعذر تحديث حالة الشركة");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="page-container">
      <PageHeader
        title="الشركات"
        subtitle="الشركة المسجّلة لا تستطيع الدخول قبل موافقتك."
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

      <section className="card">
        {loading ? (
          <BrandLoader text="جاري تحميل الشركات..." />
        ) : error ? (
          <div className="admin-error">{error}</div>
        ) : companies.length === 0 ? (
          <div className="admin-state">
            <Building2 size={34} />
            <strong>لا توجد شركات في هذه الحالة</strong>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الشركة</th>
                  <th>الهاتف</th>
                  <th>البريد الإلكتروني</th>
                  <th>الموظفون</th>
                  <th>الباقة حتى</th>
                  <th>الحالة</th>
                  <th>تاريخ التسجيل</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company, idx) => {
                  const id = company.id ?? company._id ?? idx;
                  const st = statusMeta(company.status || company.approvalStatus);
                  const ownerName =
                    company.owner?.name || company.ownerName || company.name || "—";
                  const ownerEmail =
                    company.owner?.email || company.email || "";
                  const employeesCount =
                    company.employeesCount ??
                    company._count?.employees ??
                    company.employees?.length ??
                    0;

                  return (
                    <tr key={id}>
                      <td><strong>{company.name || company.companyName || "—"}</strong></td>
                      <td>{company.phone || company.phoneNumber || company.owner?.phone || "—"}</td>
                      <td>
                        <div>{ownerEmail || company.contactEmail || "—"}</div>
                        <small className="text-muted">{ownerName}</small>
                      </td>
                      <td><strong>{employeesCount}</strong></td>
                      <td>{formatArabicDate(company.packageUntil || company.package_until || company.subscriptionEndsAt)}</td>
                      <td>
                        <span className={`status-pill status-pill--${st.tone}`}>
                          {st.label}
                        </span>
                      </td>
                      <td>{formatArabicDate(company.createdAt || company.created_at)}</td>
                      <td>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <Button variant="outline" onClick={() => setSelectedCompany(company)}>
                            <Eye size={15} /> عرض
                          </Button>
                          {st.code !== "APPROVED" && (
                            <Button
                              variant="outline"
                              loading={busyId === id}
                              onClick={() => handleStatusChange(company, "APPROVED")}
                            >
                              اعتماد
                            </Button>
                          )}
                          {st.code !== "REJECTED" && (
                            <Button
                              variant="outline"
                              loading={busyId === id}
                              onClick={() => handleStatusChange(company, "REJECTED")}
                            >
                              رفض
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AdminRecordDetails
        title="معلومات الشركة"
        subtitle="البيانات الكاملة للشركة والمالك والاشتراك"
        record={selectedCompany}
        onClose={() => setSelectedCompany(null)}
      />
    </div>
  );
}