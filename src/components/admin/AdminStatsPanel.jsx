import {
  Building2,
  Users,
  Scale,
  Activity
} from "lucide-react";

import StatCard from "../shared/ui/StatCard.jsx";

export default function AdminStatsPanel({ stats = {} }) {
  return (
    <div className="stats-grid">
      <StatCard
        title="إجمالي المستخدمين"
        value={stats.totalUsers ?? stats.usersCount ?? "—"}
        icon={Users}
      />
      <StatCard
        title="إجمالي الشركات"
        value={stats.totalCompanies ?? stats.companiesCount ?? "—"}
        icon={Building2}
        tone="accent"
      />
      <StatCard
        title="النزاعات المفتوحة"
        value={stats.openDisputes ?? stats.disputesCount ?? "—"}
        icon={Scale}
        tone="danger"
      />
      <StatCard
        title="المستخدمون النشطون"
        value={stats.activeUsers ?? "—"}
        icon={Activity}
        tone="success"
      />
    </div>
  );
}