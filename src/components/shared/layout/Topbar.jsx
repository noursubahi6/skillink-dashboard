import {
  Menu,
  Moon,
  Sun,
  UserRound
} from "lucide-react";

import { useAuth } from "../../../hooks/useAuth.js";
import { useTheme } from "../../../hooks/useTheme.js";
import { roleLabel } from "../../../utils/roles.js";

export default function Topbar({ onMenuClick }) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="dashboard-topbar">
      <div className="topbar-start">
        <button
          type="button"
          className="icon-button mobile-menu-button"
          onClick={onMenuClick}
          aria-label="فتح القائمة"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-greeting">
          <strong>أهلاً، {user?.name || "بك"} 👋</strong>
          <small>{roleLabel(user?.role)}</small>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-button"
          onClick={toggleTheme}
          aria-label="تغيير المظهر"
          title="تغيير المظهر"
        >
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="topbar-user">
          <div className="topbar-avatar">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" />
            ) : (
              <UserRound size={19} />
            )}
          </div>

          <div className="topbar-user-info">
            <strong>{user?.name || "مدير Skillink"}</strong>
            <small>{user?.email || ""}</small>
          </div>
        </div>
      </div>
    </header>
  );
}