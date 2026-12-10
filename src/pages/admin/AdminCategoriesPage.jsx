import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { adminApi } from "../../api/admin.api.js";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import BrandLoader from "../../components/shared/ui/BrandLoader.jsx";

function extractList(data) {
  if (Array.isArray(data)) return data;
  return data?.items ?? data?.categories ?? data?.results ?? data?.data ?? [];
}

function formatArabicDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function isCategoryHidden(cat) {
  if (typeof cat?.isHidden === "boolean") return cat.isHidden;
  return cat?.isVisible === false || cat?.isActive === false;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);

  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await adminApi.getCategories();
      setCategories(extractList(res));
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "تعذر تحميل التصنيفات"
      );
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      setAdding(true);
      await adminApi.createCategory({ name: newName.trim() });
      setNewName("");
      await loadCategories();
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "تعذر إضافة التصنيف");
    } finally {
      setAdding(false);
    }
  }

  async function handleToggleVisibility(cat) {
    const id = cat.id ?? cat._id;
    const nextIsHidden = !isCategoryHidden(cat);

    try {
      await adminApi.updateCategory(id, { isHidden: nextIsHidden });
      await loadCategories();
    } catch (err) {
      alert(
        err?.response?.data?.message ||
          err?.message ||
          "تعذر تحديث حالة التصنيف"
      );
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editing || !editName.trim()) return;
    const id = editing.id ?? editing._id;
    try {
      setSavingEdit(true);
      await adminApi.updateCategory(id, { name: editName.trim() });
      setEditing(null);
      await loadCategories();
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "تعذر تعديل الاسم");
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <div className="page-container">
      <PageHeader
        title="التصنيفات"
        subtitle="لا يمكن حذف التصنيفات، فقط إخفاؤها عن المستخدمين."
        action={
          <Link to="/admin/sub-skills" className="btn btn-outline">
            إدارة المهارات الفرعية
          </Link>
        }
      />

      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 14 }}>
          إضافة تصنيف
        </h2>

        <form className="category-add-row" onSubmit={handleAdd}>
          <div className="category-add-field">
            <label className="form-label">اسم التصنيف</label>
            <input
              className="form-control"
              style={{ padding: "10px 14px" }}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="اكتب اسم التصنيف..."
            />
          </div>

          <Button type="submit" loading={adding}>
            إضافة
          </Button>
        </form>
      </section>

      {loading ? (
        <BrandLoader text="جاري تحميل التصنيفات..." />
      ) : error ? (
        <div className="admin-error" style={{ marginTop: 18 }}>
          {error}
        </div>
      ) : categories.length === 0 ? (
        <div className="admin-state">
          <strong>لا توجد تصنيفات مضافة بعد</strong>
        </div>
      ) : (
        <div className="category-list">
          {categories.map((cat, idx) => {
            const id = cat.id ?? cat._id ?? idx;
            const isVisible = !isCategoryHidden(cat);
            const addedDate = formatArabicDate(cat.createdAt || cat.created_at);

            return (
              <div className="category-item-card" key={id}>
                <div>
                  <strong style={{ fontSize: 16 }}>{cat.name || cat.title}</strong>
                  {addedDate && (
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      أضيف {addedDate}
                    </div>
                  )}
                </div>

                <div className="category-item-actions">
                  <span
                    className={`status-pill status-pill--${
                      isVisible ? "success" : "muted"
                    }`}
                  >
                    {isVisible ? "ظاهر" : "مخفي"}
                  </span>

                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditing(cat);
                      setEditName(cat.name || cat.title || "");
                    }}
                  >
                    تعديل الاسم
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => handleToggleVisibility(cat)}
                  >
                    {isVisible ? "إخفاء" : "إظهار"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="admin-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>تعديل اسم التصنيف</h3>
              <button
                type="button"
                className="icon-button"
                onClick={() => setEditing(null)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">الاسم الجديد</label>
                <input
                  className="form-control"
                  style={{ padding: "10px 14px" }}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="admin-modal-footer">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  إلغاء
                </Button>
                <Button type="submit" loading={savingEdit}>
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