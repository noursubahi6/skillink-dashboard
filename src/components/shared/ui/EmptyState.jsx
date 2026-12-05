import { Inbox } from "lucide-react";

export default function EmptyState({
  title = "لا توجد بيانات",
  description = "ما في عناصر لعرضها حالياً",
  action
}) {
  return (
    <div className="empty-state">
      <Inbox size={38} />
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}