import {
  LayoutDashboard,
  Users,
  Building2,
  Scale,
  Tags,
  Layers3,
  Settings,
  X,
  LogOut
} from "lucide-react";

import Brand from "../brand/Brand.jsx";
import { useAuth } from "../../../hooks/useAuth.js";
import { NavLink } from "react-router-dom";

const ADMIN_NAVIGATION = [
  {
    title: "الرئيسية",
    items: [
      { label: "نظرة عامة", path: "/admin", icon: LayoutDashboard },
      { label: "الشركات", path: "/admin/companies", icon: Building2 },
      { label: "المستخدمون", path: "/admin/users", icon: Users },
      { label: "الاعتراضات", path: "/admin/disputes", icon: Scale },
      { label: "التصنيفات", path: "/admin/categories", icon: Tags },
      { label: "المهارات الفرعية", path: "/admin/sub-skills", icon: Layers3 },
      { label: "الإعدادات", path: "/admin/settings", icon: Settings }
    ]
  }
];

export default function Sidebar({ open, onClose }) {
  const { logout } = useAuth();

  return (
    <>
      <div
        className={`sidebar-overlay ${open ? "visible" : ""}`}
        onClick={onClose}
      />

      <aside className={`dashboard-sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-row">
            <Brand light to="/admin" />
            <button
              type="button"
              className="sidebar-close icon-button"
              onClick={onClose}
              aria-label="إغلاق القائمة"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav">
          {ADMIN_NAVIGATION.map((group) => (
            <div key={group.title}>
              <p className="sidebar-section-title">{group.title}</p>

              {group.items.map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === "/admin"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-link sidebar-logout"
            onClick={logout}
          >
            <LogOut size={19} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}