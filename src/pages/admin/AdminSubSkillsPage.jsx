
import { useMemo, useRef, useState } from "react";
import {
  Layers3,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Pencil,
  ImageOff,
  ImagePlus,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { adminApi } from "../../api/admin.api.js";
import PageHeader from "../../components/shared/ui/PageHeader.jsx";
import Button from "../../components/shared/ui/Button.jsx";
import BrandLoader from "../../components/shared/ui/BrandLoader.jsx";

const QUERY_KEY = ["admin", "sub-skills", "categories"];

function extractCategories(response) {
  const data = response?.data ?? response;

  if (Array.isArray(data)) return data;

  const list =
    data?.items ??
    data?.categories ??
    data?.results ??
    data?.data?.items ??
    data?.data?.categories ??
    data?.data;

  return Array.isArray(list) ? list : [];
}

function extractSubSkills(category) {
  const list =
    category?.subSkills ??
    category?.subskills ??
    category?.sub_skills ??
    category?.skills;

  return Array.isArray(list) ? list : [];
}

function getErrorMessage(error) {
  const message =
    error?.response?.data?.message ||
    error?.message ||
    "حدث خطأ غير متوقع";

  return Array.isArray(message) ? message.join(" — ") : message;
}

function getSkillImage(skill) {
  return (
    skill?.imageUrl ||
    skill?.imageURL ||
    skill?.image ||
    skill?.photoUrl ||
    skill?.photo ||
    ""
  );
}

export default function AdminSubSkillsPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState("1000");
  const [search, setSearch] = useState("");

  const [pageError, setPageError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingSkill, setEditingSkill] = useState(null);
  const [uploadingSkill, setUploadingSkill] = useState(null);

  const [editName, setEditName] = useState("");
  const [editSortOrder, setEditSortOrder] = useState("1000");
  const [editIsHidden, setEditIsHidden] = useState(false);

  const {
    data: categories = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const response = await adminApi.getCategories();
      return extractCategories(response);
    },
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const refreshData = () =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEY });

  // إضافة مهارة
  const createMutation = useMutation({
    mutationFn: (payload) => adminApi.createSubSkill(payload),

    onSuccess: async () => {
      setName("");
      setSortOrder("1000");
      setPageError("");
      setSuccess("تمت إضافة المهارة الفرعية بنجاح.");
      await refreshData();
    },

    onError: (err) => {
      setPageError(getErrorMessage(err));
      setSuccess("");
    },
  });

  // تعديل بيانات المهارة
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      adminApi.updateSubSkill(id, payload),

    onSuccess: async () => {
      setEditingSkill(null);
      setPageError("");
      setSuccess("تم تعديل المهارة الفرعية بنجاح.");
      await refreshData();
    },

    onError: (err) => {
      setPageError(getErrorMessage(err));
      setSuccess("");
    },
  });

  // رفع أو استبدال صورة المهارة
  const uploadImageMutation = useMutation({
    mutationFn: ({ id, formData }) =>
      adminApi.uploadSubSkillImage(id, formData),

    onSuccess: async () => {
      setUploadingSkill(null);
      setPageError("");
      setSuccess("تم رفع صورة المهارة بنجاح.");
      await refreshData();
    },

    onError: (err) => {
      setPageError(getErrorMessage(err));
      setSuccess("");
      setUploadingSkill(null);
    },
  });

  // حذف صورة المهارة فقط
  const removeImageMutation = useMutation({
    mutationFn: (id) => adminApi.removeSubSkillImage(id),

    onSuccess: async () => {
      setPageError("");
      setSuccess("تم حذف صورة المهارة بنجاح.");
      await refreshData();
    },

    onError: (err) => {
      setPageError(getErrorMessage(err));
      setSuccess("");
    },
  });

  // تجهيز قائمة المهارات
  const visibleSubSkills = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return categories.flatMap((category) =>
      extractSubSkills(category)
        .filter((skill) => {
          if (!query) return true;

          const skillName = skill?.name ?? skill?.title ?? "";
          const categoryName =
            category?.name ?? category?.title ?? "";

          return `${skillName} ${categoryName}`
            .toLocaleLowerCase()
            .includes(query);
        })
        .map((skill) => ({
          ...skill,
          _categoryName:
            category?.name ??
            category?.title ??
            "تصنيف بدون اسم",
          _categoryId: category?.id ?? category?._id,
        }))
    );
  }, [categories, search]);

  // إضافة مهارة جديدة
  function handleCreate(event) {
    event.preventDefault();

    setPageError("");
    setSuccess("");

    if (!categoryId) {
      setPageError("اختاري التصنيف أولاً.");
      return;
    }

    if (!name.trim()) {
      setPageError("اكتبي اسم المهارة.");
      return;
    }

    const order = Number(sortOrder);

    if (!Number.isInteger(order) || order < 0) {
      setPageError(
        "ترتيب الظهور يجب أن يكون رقماً صحيحاً أكبر من أو يساوي صفر."
      );
      return;
    }

    createMutation.mutate({
      categoryId: Number(categoryId),
      name: name.trim(),
      sortOrder: order,
    });
  }

  // فتح نافذة التعديل
  function openEdit(skill) {
    setEditingSkill(skill);
    setEditName(skill?.name ?? skill?.title ?? "");

    setEditSortOrder(
      String(skill?.sortOrder ?? skill?.sort_order ?? 1000)
    );

    setEditIsHidden(
      typeof skill?.isHidden === "boolean"
        ? skill.isHidden
        : false
    );

    setPageError("");
    setSuccess("");
  }

  // حفظ تعديل المهارة
  function handleUpdate(event) {
    event.preventDefault();

    if (!editingSkill) return;

    const id = editingSkill.id ?? editingSkill._id;

    if (!id) {
      setPageError("لم يتم العثور على رقم المهارة.");
      return;
    }

    if (!editName.trim()) {
      setPageError("اسم المهارة مطلوب.");
      return;
    }

    const order = Number(editSortOrder);

    if (!Number.isInteger(order) || order < 0) {
      setPageError(
        "ترتيب الظهور يجب أن يكون رقماً صحيحاً أكبر من أو يساوي صفر."
      );
      return;
    }

    updateMutation.mutate({
      id,
      payload: {
        name: editName.trim(),
        isHidden: editIsHidden,
        sortOrder: order,
      },
    });
  }

  // فتح نافذة اختيار الصورة
  function openImagePicker(skill) {
    const id = skill?.id ?? skill?._id;

    if (!id) {
      setPageError("لم يتم العثور على رقم المهارة.");
      return;
    }

    setPageError("");
    setSuccess("");
    setUploadingSkill(skill);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  }

  // رفع الصورة المختارة
  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file || !uploadingSkill) return;

    const id = uploadingSkill.id ?? uploadingSkill._id;

    if (!id) {
      setPageError("لم يتم العثور على رقم المهارة.");
      setUploadingSkill(null);
      event.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      setPageError("اختاري ملف صورة صالحاً.");
      setUploadingSkill(null);
      event.target.value = "";
      return;
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      setPageError("حجم الصورة يجب ألا يتجاوز 5 ميغابايت.");
      setUploadingSkill(null);
      event.target.value = "";
      return;
    }

    const formData = new FormData();

    // الاسم الصحيح حسب حقل الباك إند
    formData.append("image", file);

    setPageError("");
    setSuccess("");

    uploadImageMutation.mutate({
      id,
      formData,
    });

    event.target.value = "";
  }

  // حذف الصورة
  function handleRemoveImage(skill) {
    const id = skill?.id ?? skill?._id;

    if (!id) {
      setPageError("لم يتم العثور على رقم المهارة.");
      return;
    }

    const confirmed = window.confirm(
      "هل أنتِ متأكدة من حذف صورة هذه المهارة؟ لن يتم حذف المهارة نفسها."
    );

    if (!confirmed) return;

    setPageError("");
    setSuccess("");

    removeImageMutation.mutate(id);
  }

  const isImageActionPending =
    uploadImageMutation.isPending ||
    removeImageMutation.isPending;

  return (
    <div className="page-container subskills-page" dir="rtl">

      <PageHeader
        title="المهارات الفرعية"
        subtitle="إدارة المهارات الفرعية المرتبطة بالتصنيفات."
        action={
          <Button
            variant="outline"
            onClick={() => refetch()}
            loading={isFetching}
          >
            <RefreshCw size={16} />
            تحديث البيانات
          </Button>
        }
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleImageChange}
      />

      {/* رسائل النجاح والخطأ */}
      {pageError && (
        <div className="subskill-alert error" role="alert">
          <span>{pageError}</span>

          <button
            type="button"
            onClick={() => setPageError("")}
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="subskill-alert success" role="status">
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* إضافة مهارة */}
      <section className="card subskill-section">

        <div className="subskill-section-heading">
          <div className="subskill-icon">
            <Plus size={20} />
          </div>

          <div>
            <h2 className="card-title">إضافة مهارة فرعية</h2>

            <p className="text-muted">
              اختاري التصنيف ثم أدخلي بيانات المهارة.
            </p>
          </div>
        </div>

        {isLoading ? (
          <BrandLoader text="جاري تحميل التصنيفات..." />
        ) : isError ? (
          <div className="admin-error">
            {getErrorMessage(error)}

            <button type="button" onClick={() => refetch()}>
              إعادة المحاولة
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="admin-state">
            <Layers3 size={34} />

            <strong>لا توجد تصنيفات متاحة</strong>

            <p>
              أضيفي تصنيفاً أولاً من صفحة التصنيفات.
            </p>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="subskill-form-grid">

            <div className="form-group">
              <label className="form-label" htmlFor="subskill-category">
                التصنيف
              </label>

              <select
                id="subskill-category"
                className="form-control"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                required
              >
                <option value="">اختاري التصنيف</option>

                {categories.map((category, index) => {
                  const id = category.id ?? category._id;

                  return (
                    <option key={id ?? index} value={String(id)}>
                      {category.name ??
                        category.title ??
                        `تصنيف ${index + 1}`}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="subskill-name">
                اسم المهارة الفرعية
              </label>

              <input
                id="subskill-name"
                className="form-control"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="مثال: React"
                maxLength={120}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="subskill-sort">
                ترتيب الظهور
              </label>

              <input
                id="subskill-sort"
                className="form-control"
                type="number"
                min="0"
                step="1"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                required
              />
            </div>

            <div className="subskill-form-action">
              <Button
                type="submit"
                loading={createMutation.isPending}
                disabled={!categoryId || !name.trim()}
              >
                <Plus size={17} />
                إضافة المهارة
              </Button>
            </div>

          </form>
        )}
      </section>

      {/* قائمة المهارات */}
      <section className="card admin-table-card subskill-section">

        <div className="admin-table-heading">
          <div>
            <h2>المهارات الموجودة</h2>
            <span>{visibleSubSkills.length} مهارة</span>
          </div>

          <div className="admin-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث عن مهارة أو تصنيف..."
              aria-label="البحث عن مهارة فرعية"
            />
          </div>
        </div>

        {isLoading ? (
          <BrandLoader text="جاري تحميل المهارات..." />
        ) : visibleSubSkills.length > 0 ? (
          <div className="admin-table-scroll">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>المهارة</th>
                  <th>التصنيف</th>
                  <th>ترتيب الظهور</th>
                  <th>الحالة</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>

              <tbody>
                {visibleSubSkills.map((skill, index) => {
                  const id = skill.id ?? skill._id;
                  const image = getSkillImage(skill);
                  const hidden = Boolean(skill.isHidden);

                  return (
                    <tr key={id ?? index}>

                      <td>
                        <div className="subskill-name-cell">

                          {image ? (
                            <img
                              src={image}
                              alt={skill.name ?? "صورة المهارة"}
                              className="subskill-image"
                            />
                          ) : (
                            <div className="subskill-image-placeholder">
                              <Layers3 size={18} />
                            </div>
                          )}

                          <strong>
                            {skill.name ?? skill.title ?? "—"}
                          </strong>

                        </div>
                      </td>

                      <td>{skill._categoryName}</td>

                      <td>
                        {skill.sortOrder ?? skill.sort_order ?? "—"}
                      </td>

                      <td>
                        <span
                          className={`subskill-status ${
                            hidden ? "hidden" : "visible"
                          }`}
                        >
                          {hidden ? "مخفية" : "ظاهرة"}
                        </span>
                      </td>

                      <td>
                        <div className="subskill-actions">

                          <button
                            type="button"
                            className="subskill-action-btn edit"
                            onClick={() => openEdit(skill)}
                            title="تعديل المهارة"
                          >
                            <Pencil size={16} />
                            تعديل
                          </button>

                          <button
                            type="button"
                            className="subskill-action-btn image"
                            onClick={() => openImagePicker(skill)}
                            disabled={isImageActionPending}
                            title={
                              image
                                ? "تعديل صورة المهارة"
                                : "إضافة صورة للمهارة"
                            }
                          >
                            {image ? (
                              <Pencil size={16} />
                            ) : (
                              <ImagePlus size={16} />
                            )}

                            {image ? "تعديل الصورة" : "إضافة صورة"}
                          </button>

                          {image && (
                            <button
                              type="button"
                              className="subskill-action-btn remove"
                              onClick={() => handleRemoveImage(skill)}
                              disabled={isImageActionPending}
                              title="حذف صورة المهارة"
                            >
                              <ImageOff size={16} />
                              حذف الصورة
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        ) : (
          <div className="admin-state">
            <Sparkles size={34} />

            <strong>
              {search
                ? "ما لقينا نتائج مطابقة"
                : "ما في مهارات فرعية معروضة"}
            </strong>

            <p>
              {search
                ? "جربي كلمة بحث مختلفة."
                : "تأكدي أن endpoint التصنيفات يعيد المهارات الفرعية ضمن كل تصنيف."}
            </p>
          </div>
        )}
      </section>

      {/* نافذة تعديل المهارة */}
      {editingSkill && (
        <div
          className="subskill-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setEditingSkill(null);
            }
          }}
        >
          <section
            className="subskill-modal card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-subskill-title"
          >

            <div className="subskill-modal-heading">
              <div>
                <h2 id="edit-subskill-title">تعديل المهارة</h2>

                <p className="text-muted">
                  عدّلي الاسم والترتيب وحالة الظهور.
                </p>
              </div>

              <button
                type="button"
                className="subskill-close"
                onClick={() => setEditingSkill(null)}
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate}>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-skill-name">
                  اسم المهارة
                </label>

                <input
                  id="edit-skill-name"
                  className="form-control"
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  maxLength={120}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-skill-sort">
                  ترتيب الظهور
                </label>

                <input
                  id="edit-skill-sort"
                  className="form-control"
                  type="number"
                  min="0"
                  step="1"
                  value={editSortOrder}
                  onChange={(event) =>
                    setEditSortOrder(event.target.value)
                  }
                  required
                />
              </div>

              <label className="subskill-visibility-toggle">

                <input
                  type="checkbox"
                  checked={editIsHidden}
                  onChange={(event) =>
                    setEditIsHidden(event.target.checked)
                  }
                />

                <span className="subskill-toggle-icon">
                  {editIsHidden ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </span>

                <span>
                  <strong>إخفاء المهارة</strong>

                  <small>
                    {editIsHidden
                      ? "المهارة مخفية عن المستخدمين"
                      : "المهارة ظاهرة للمستخدمين"}
                  </small>
                </span>

              </label>

              <div className="subskill-modal-actions">

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingSkill(null)}
                  disabled={updateMutation.isPending}
                >
                  إلغاء
                </Button>

                <Button
                  type="submit"
                  loading={updateMutation.isPending}
                  disabled={!editName.trim()}
                >
                  حفظ التعديلات
                </Button>

              </div>
            </form>
          </section>
        </div>
      )}

      <style>{`
        .subskill-section {
          margin-bottom: 20px;
        }

        .subskill-section-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 22px;
        }

        .subskill-section-heading .card-title {
          margin: 0;
        }

        .subskill-section-heading .text-muted {
          margin: 5px 0 0;
          font-size: 13px;
        }

        .subskill-icon {
          width: 42px;
          height: 42px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: var(--brand);
          background: var(--surface-soft);
        }

        .subskill-form-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          align-items: end;
        }

        .subskill-form-action {
          display: flex;
          align-items: end;
        }

        .subskill-alert {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 12px 15px;
          margin-bottom: 16px;
          border-radius: 12px;
          font-size: 13px;
        }

        .subskill-alert button {
          display: grid;
          place-items: center;
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }

        .subskill-alert.error {
          color: var(--danger, #c0392b);
          background: var(--danger-bg, rgba(192, 57, 43, .09));
        }

        .subskill-alert.success {
          color: var(--success, #16834a);
          background: var(--success-bg, rgba(22, 131, 74, .09));
        }

        .subskill-name-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 150px;
        }

        .subskill-image,
        .subskill-image-placeholder {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border-radius: 10px;
          object-fit: cover;
        }

        .subskill-image-placeholder {
          display: grid;
          place-items: center;
          color: var(--text-muted);
          background: var(--surface-soft);
        }

        .subskill-status {
          display: inline-flex;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 700;
        }

        .subskill-status.visible {
          color: var(--success, #16834a);
          background: var(--success-bg, rgba(22, 131, 74, .09));
        }

        .subskill-status.hidden {
          color: var(--text-muted);
          background: var(--surface-soft);
        }

        .subskill-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }

        .subskill-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 34px;
          padding: 7px 10px;
          border: 1px solid var(--border);
          border-radius: 9px;
          background: var(--surface);
          color: var(--text-primary);
          font: inherit;
          font-size: 12px;
          cursor: pointer;
          transition: .2s ease;
          white-space: nowrap;
        }

        .subskill-action-btn:hover {
          background: var(--surface-soft);
        }

        .subskill-action-btn.edit,
        .subskill-action-btn.image {
          color: var(--brand);
        }

        .subskill-action-btn.remove {
          color: var(--danger, #c0392b);
        }

        .subskill-action-btn:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .subskill-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 16px;
          background: rgba(0, 0, 0, .55);
          backdrop-filter: blur(4px);
        }

        .subskill-modal {
          width: min(100%, 480px);
          max-height: 90vh;
          overflow-y: auto;
          padding: 24px;
          background: var(--surface);
          color: var(--text-primary);
          border: 1px solid var(--border);
          box-shadow: 0 20px 60px rgba(0, 0, 0, .2);
        }

        .subskill-modal-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 22px;
        }

        .subskill-modal-heading h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
        }

        .subskill-modal-heading p {
          margin: 6px 0 0;
          font-size: 13px;
        }

        .subskill-close {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          border: 1px solid var(--border);
          border-radius: 10px;
          background: var(--surface);
          color: var(--text-primary);
          cursor: pointer;
        }

        .subskill-modal .form-group {
          margin-bottom: 17px;
        }

        .subskill-visibility-toggle {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 13px;
          margin-top: 8px;
          border: 1px solid var(--border);
          border-radius: 12px;
          cursor: pointer;
        }

        .subskill-visibility-toggle input {
          width: 17px;
          height: 17px;
          accent-color: var(--brand);
        }

        .subskill-toggle-icon {
          display: grid;
          place-items: center;
          color: var(--brand);
        }

        .subskill-visibility-toggle span:last-child {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .subskill-visibility-toggle strong {
          font-size: 13px;
        }

        .subskill-visibility-toggle small {
          color: var(--text-muted);
          font-size: 11px;
        }

        .subskill-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 24px;
        }

        @media (max-width: 760px) {
          .subskill-form-grid {
            grid-template-columns: 1fr;
          }

          .subskill-form-action > * {
            width: 100%;
          }

          .admin-table-heading {
            align-items: stretch;
            flex-direction: column;
          }

          .admin-search {
            width: 100%;
          }

          .subskill-modal {
            padding: 18px;
          }

          .subskill-modal-actions {
            flex-direction: column-reverse;
          }

          .subskill-modal-actions > * {
            width: 100%;
          }

          .subskill-actions {
            min-width: 180px;
          }
        }
      `}</style>
    </div>
  );
}
