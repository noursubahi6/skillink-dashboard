import { useCallback, useEffect, useState } from "react";
import { X, Play, Clock3, CheckCircle2 } from "lucide-react";
import { adminApi } from "../../api/admin.api.js";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import BrandLoader from "../../components/shared/ui/BrandLoader.jsx";

const SETTING_LABELS = {
  AUTO_CONFIRM_DAYS: "مهلة التأكيد التلقائي (أيام)",
  COMPANY_MAX_EMPLOYEES: "الحد الأقصى لموظفي الشركة",
  COMPANY_MONTHLY_HOURS: "ساعات الموظف الشهرية",
  COMPANY_PACKAGE_PRICE: "سعر باقة الشركة",
  DISPUTE_REPLY_DAYS: "مهلة رد المقدّم على النزاع (أيام)",
  HOUR_PRICE: "سعر الساعة"
};

function normalizeSettings(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => ({
      key: item.key || item.name,
      label: item.label || item.description || SETTING_LABELS[item.key] || item.key,
      value: item.value ?? "",
      updatedAt: item.updatedAt || item.updated_at || null
    }));
  }

  const source = raw?.settings || raw;
  if (source && typeof source === "object") {
    return Object.entries(source).map(([key, val]) => {
      if (val && typeof val === "object" && "value" in val) {
        return {
          key,
          label: val.label || val.description || SETTING_LABELS[key] || key,
          value: val.value,
          updatedAt: val.updatedAt || val.updated_at || null
        };
      }
      return {
        key,
        label: SETTING_LABELS[key] || key,
        value: val,
        updatedAt: null
      };
    });
  }

  return [];
}

function parseSettingValue(rawInput, originalValue) {
  const trimmed = String(rawInput ?? "").trim();

  if (typeof originalValue === "boolean") {
    if (trimmed.toLowerCase() === "true") return true;
    if (trimmed.toLowerCase() === "false") return false;
  }

  if (typeof originalValue === "number") {
    if (trimmed !== "" && !Number.isNaN(Number(trimmed))) {
      return Number(trimmed);
    }
  }

  return rawInput;
}

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [newValue, setNewValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [runningTasks, setRunningTasks] = useState(false);
  const [taskResult, setTaskResult] = useState(null);
  const [taskError, setTaskError] = useState("");

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminApi.getSettings();
      setSettings(normalizeSettings(res));
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "تعذر تحميل الإعدادات");
      setSettings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function handleRunTasks() {
    try {
      setRunningTasks(true);
      setTaskError("");
      const result = await adminApi.runTasks();
      setTaskResult(result?.data || result || {});
    } catch (err) {
      setTaskError(err?.response?.data?.message || err?.message || "تعذر تشغيل المهام المجدولة");
    } finally {
      setRunningTasks(false);
    }
  }

  function openEdit(item) {
    setSelected(item);
    setNewValue(String(item.value ?? ""));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!selected) return;

    const parsedValue = parseSettingValue(newValue, selected.value);

    try {
      setSaving(true);
      await adminApi.updateSetting(selected.key, parsedValue);
      setSelected(null);
      await loadSettings();
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "تعذر حفظ الإعداد");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container">
      <PageHeader
        title="الإعدادات"
        subtitle="تُتحقق القيم من النوع والحدود في الخادم، ويُمسح الكاش فور الحفظ."
      />

      <section className="card admin-scheduled-tasks">
        <div className="admin-tasks-header">
          <div>
            <div className="admin-task-title">
              <Clock3 size={20} />
              <h2 className="card-title">المهام المجدولة</h2>
            </div>
            <p className="text-muted">
              تشغيل المهام الدورية يدوياً عند الحاجة، مثل إنهاء الطلبات المنتهية والتأكيد التلقائي والتسليمات.
            </p>
          </div>
          <Button onClick={handleRunTasks} loading={runningTasks}>
            <Play size={16} /> تشغيل الآن
          </Button>
        </div>
        <div className="admin-task-metrics">
          <div>
            <span>طلبات انتهت</span>
            <strong>{taskResult?.expiredOrders ?? taskResult?.expired_orders ?? taskResult?.expired ?? 0}</strong>
          </div>
          <div>
            <span>تسليمات أُكّدت تلقائياً</span>
            <strong>{taskResult?.autoConfirmed ?? taskResult?.auto_confirmed ?? taskResult?.confirmed ?? 0}</strong>
          </div>
          <div>
            <span>شركات مُنحت ساعاتها</span>
            <strong>{taskResult?.companiesCredited ?? taskResult?.companies_credited ?? taskResult?.credited ?? 0}</strong>
          </div>
        </div>
        {taskError && <div className="admin-error">{taskError}</div>}
        {taskResult && !taskError && (
          <div className="admin-task-result-banner">
            <CheckCircle2 size={16} /> تم تنفيذ المهام بنجاح. راجع النتائج أعلاه.
          </div>
        )}
      </section>

      <section className="card admin-settings-card">
        <div className="card-header">
          <h2 className="card-title">قيم الإعدادات</h2>
        </div>
        {loading ? (
          <BrandLoader text="جاري تحميل الإعدادات..." />
        ) : error ? (
          <div className="admin-error">{error}</div>
        ) : settings.length === 0 ? (
          <div className="admin-state">
            <strong>لا توجد إعدادات متاحة</strong>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>الإعداد</th>
                  <th>القيمة</th>
                  <th>آخر تعديل</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {settings.map((item) => (
                  <tr key={item.key}>
                    <td>
                      <div><strong>{item.label}</strong></div>
                      <small className="text-muted" dir="ltr">{item.key}</small>
                    </td>
                    <td><strong>{String(item.value)}</strong></td>
                    <td>{formatDateTime(item.updatedAt)}</td>
                    <td>
                      <Button variant="outline" onClick={() => openEdit(item)}>
                        تعديل
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <div className="admin-modal-backdrop" onClick={() => setSelected(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{selected.label}</h3>
              <button
                type="button"
                className="icon-button"
                onClick={() => setSelected(null)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">القيمة الجديدة</label>
                <input
                  className="form-control"
                  style={{ padding: "10px 14px", textAlign: "left" }}
                  dir="ltr"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="admin-modal-footer">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelected(null)}
                >
                  إلغاء
                </Button>
                <Button type="submit" loading={saving}>
                  حفظ
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}