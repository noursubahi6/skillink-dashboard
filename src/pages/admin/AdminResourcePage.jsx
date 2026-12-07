import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, Inbox } from "lucide-react";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import BrandLoader from "../../components/shared/ui/BrandLoader.jsx";

function extractRows(data, objectAsRows = false) {
  if (Array.isArray(data)) return data;

  const list =
    data?.items ??
    data?.results ??
    data?.rows ??
    data?.users ??
    data?.companies ??
    data?.disputes ??
    data?.categories ??
    data?.settings ??
    data?.data;

  if (Array.isArray(list)) return list;

  if (list && typeof list === "object" && !Array.isArray(list)) {
    const nestedArray = Object.values(list).find(Array.isArray);
    if (nestedArray) return nestedArray;
  }

  if (objectAsRows && data && typeof data === "object") {
    return Object.entries(data).map(([key, value]) => ({
      id: key,
      key,
      value:
        typeof value === "object" && value !== null
          ? JSON.stringify(value)
          : String(value ?? "—")
    }));
  }

  return [];
}

function readValue(row, keys = []) {
  if (!row || typeof row !== "object") return "—";

  for (const key of keys) {
    const parts = key.split(".");
    let current = row;
    let found = true;

    for (const part of parts) {
      if (current && typeof current === "object" && part in current) {
        current = current[part];
      } else {
        found = false;
        break;
      }
    }

    if (found && current !== undefined && current !== null && current !== "") {
      return current;
    }
  }

  return "—";
}

function formatCellValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "نعم" : "لا";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function AdminResourcePage({
  title,
  subtitle,
  load,
  columns,
  emptyMessage = "لا توجد بيانات لعرضها حالياً",
  objectAsRows = false
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      setLoading(true);
      setError("");

      try {
        const result = await load();

        if (active) {
          setRows(extractRows(result, objectAsRows));
        }
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "تعذر تحميل البيانات"
          );
          setRows([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchData();

    return () => {
      active = false;
    };
  }, [load, objectAsRows, refreshKey]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;

    return rows.filter((row) =>
      columns.some((column) =>
        formatCellValue(readValue(row, column.keys))
          .toLowerCase()
          .includes(query)
      )
    );
  }, [rows, search, columns]);

  return (
    <div className="page-container">
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <Button
            variant="outline"
            onClick={() => setRefreshKey((value) => value + 1)}
          >
            <RefreshCw size={16} />
            تحديث
          </Button>
        }
      />

      <section className="card admin-table-card">
        <div className="admin-table-heading">
          <div>
            <h2>{title}</h2>
            <span>{filteredRows.length} سجل</span>
          </div>

          <div className="admin-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث..."
            />
          </div>
        </div>

        {loading ? (
          <BrandLoader text="جاري تحميل البيانات..." />
        ) : error ? (
          <div className="admin-error">
            <strong>تعذر تحميل الصفحة</strong>
            <p>{error}</p>
            <small>تحقق من مسار API وصلاحيات حساب الأدمن.</small>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="admin-state">
            <Inbox size={38} />
            <strong>
              {search ? "لا توجد نتائج مطابقة" : emptyMessage}
            </strong>
            <p>ستظهر البيانات هنا عند توفرها من الخادم.</p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.label}>{column.label}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((row, index) => (
                  <tr key={row.id ?? row._id ?? index}>
                    {columns.map((column) => {
                      const rawValue = readValue(row, column.keys);
                      return (
                        <td key={column.label}>
                          {column.render
                            ? column.render(rawValue, row)
                            : formatCellValue(rawValue)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}