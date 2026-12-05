import { useCallback, useEffect, useMemo, useState } from "react";
import AdminRecordDetails from "../../components/admin/AdminRecordDetails.jsx";
import { Search, RefreshCw, Eye } from "lucide-react";
import { adminApi } from "../../api/admin.api.js";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import Button from "../../components/shared/ui/Button.jsx";

const PAGE_SIZE = 10;

function extractList(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  const candidates = [
    data.items,
    data.users,
    data.results,
    data.data,
    data.data?.items,
    data.data?.users,
    data.data?.results,
    data.data?.data
  ];

  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }
  return [];
}

function extractServerPagination(data, fallbackLength) {
  if (!data || typeof data !== "object") {
    return { totalPages: null, totalCount: null };
  }

  const meta = data.meta || data.pagination || data.data?.meta || data.data?.pagination || data;
  const totalPages =
    Number(meta?.totalPages ?? meta?.total_pages ?? meta?.pages ?? data?.totalPages) || null;
  const totalCount =
    Number(meta?.total ?? meta?.totalCount ?? meta?.total_count ?? data?.total) || null;

  if (totalPages && totalPages > 0) {
    return { totalPages, totalCount: totalCount || fallbackLength };
  }
  return { totalPages: null, totalCount: totalCount || null };
}

function compareNewestFirst(a, b) {
  const idA = Number(a?.id ?? a?._id);
  const idB = Number(b?.id ?? b?._id);

  if (!Number.isNaN(idA) && !Number.isNaN(idB) && idA !== idB) {
    return idB - idA;
  }

  const timeA = new Date(a?.createdAt || a?.created_at || 0).getTime();
  const timeB = new Date(b?.createdAt || b?.created_at || 0).getTime();

  if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
    return timeB - timeA;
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

function roleText(role) {
  const r = String(role || "").toUpperCase();
  if (r === "ADMIN" || r === "SUPER_ADMIN") return "أدمن";
  if (r === "COMPANY") return "شركة";
  return "عميل";
}

function getUserActiveState(user) {
  if (typeof user?.isActive === "boolean") return user.isActive;
  const st = String(user?.status || "").toUpperCase();
  return st !== "DISABLED" && st !== "INACTIVE" && st !== "SUSPENDED";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [serverTotalPages, setServerTotalPages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminApi.getUsers({
        role: roleFilter === "ALL" ? undefined : roleFilter,
        page,
        limit: PAGE_SIZE
      });
      const list = extractList(res);
      const { totalPages } = extractServerPagination(res, list.length);
      setUsers(list);
      setServerTotalPages(totalPages);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "تعذر تحميل المستخدمين");
      setUsers([]);
      setServerTotalPages(null);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, statusFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return [...users]
      .sort(compareNewestFirst)
      .filter((u) => {
        const isActive = getUserActiveState(u);

        if (statusFilter === "ACTIVE" && !isActive) return false;
        if (statusFilter === "DISABLED" && isActive) return false;

        if (!q) return true;
        return (
          String(u.name || "").toLowerCase().includes(q) ||
          String(u.email || "").toLowerCase().includes(q)
        );
      });
  }, [users, search, statusFilter]);

  const isServerPaginated = Boolean(serverTotalPages && serverTotalPages > 1 && users.length <= PAGE_SIZE);
  const totalPages = isServerPaginated
    ? serverTotalPages
    : Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedUsers = useMemo(() => {
    if (isServerPaginated) return filtered;
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage, isServerPaginated]);

  async function handleToggle(user) {
    const id = user.id ?? user._id;
    const isActive = getUserActiveState(user);
    try {
      setBusyId(id);
      await adminApi.toggleUserStatus(id, isActive);
      await loadUsers();
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "تعذر تحديث حالة المستخدم");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="page-container">
      <PageHeader
        title="المستخدمون"
        subtitle="تعطيل الحساب بدل حذفه، ولا يُسمح به أثناء وجود اتفاقيات جارية أو مسلّمة أو متنازع عليها."
        action={
          <Button variant="outline" onClick={loadUsers} disabled={loading}>
            <RefreshCw size={16} />
            تحديث
          </Button>
        }
      />

      <section className="card">
        <div className="admin-table-heading">
          <div className="admin-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="الاسم أو البريد"
            />
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <select
              className="form-control"
              style={{ minHeight: 42, padding: "8px 14px", width: "auto" }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">الدور: الكل</option>
              <option value="USER">عميل</option>
              <option value="COMPANY">شركة</option>
              <option value="ADMIN">أدمن</option>
            </select>

            <select
              className="form-control"
              style={{ minHeight: 42, padding: "8px 14px", width: "auto" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">الحالة: الكل</option>
              <option value="ACTIVE">فعّال</option>
              <option value="DISABLED">معطّل</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-state">جاري تحميل المستخدمين...</div>
        ) : error ? (
          <div className="admin-error">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="admin-state">
            <strong>لا يوجد مستخدمون مطابقون</strong>
          </div>
        ) : (
          <>
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>المستخدم</th>
                    <th>الهاتف</th>
                    <th>الدور</th>
                    <th>الساعات</th>
                    <th>العضوية</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((u, idx) => {
                    const id = u.id ?? u._id ?? idx;
                    const role = String(u.role || "").toUpperCase();
                    const isActive = getUserActiveState(u);
                    const available = u.hoursAvailable ?? u.availableHours ?? u.hoursBalance ?? 0;
                    const total = u.hoursTotal ?? u.totalHours ?? available;

                    return (
                      <tr key={id}>
                        <td>
                          <div><strong>{u.name || "—"}</strong></div>
                          <small className="text-muted">{u.email || ""}</small>
                        </td>
                        <td>{u.phone || u.phoneNumber || u.mobile || "—"}</td>
                        <td><span className="admin-role-pill">{roleText(role)}</span></td>
                        <td><strong>{`${available} `}</strong><small className="text-muted">({u.hoursReserved ?? u.reservedHours ?? 0} محجوزة) / {total}</small></td>
                        <td>{u.membership || u.membershipName || u.company?.name || "—"}</td>
                        <td>
                          <span className={`status-pill status-pill--${isActive ? "success" : "danger"}`}>
                            {isActive ? "فعّال" : "معطّل"}
                          </span>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                          <Button variant="outline" onClick={() => setSelectedUser(u)}><Eye size={15} /> عرض</Button>
                          {role !== "ADMIN" && (
                            <Button
                              variant="outline"
                              loading={busyId === id}
                              onClick={() => handleToggle(u)}
                            >
                              {isActive ? "تعطيل" : "تفعيل"}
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

            {totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  padding: "16px 0 6px"
                }}
              >
                <Button
                  variant="outline"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  السابق
                </Button>

                <span style={{ fontWeight: 600 }}>
                  {`${safePage} من ${totalPages}`}
                </span>

                <Button
                  variant="outline"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  التالي
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <AdminRecordDetails
        title="معلومات المستخدم"
        subtitle="الملف الكامل والبيانات المرتبطة بالحساب"
        record={selectedUser}
        onClose={() => setSelectedUser(null)}
      />
    </div>
  );
}