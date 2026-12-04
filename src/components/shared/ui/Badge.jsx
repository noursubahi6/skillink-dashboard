const STATUS_MAP = {
  ACTIVE: ["نشط", "success"],
  COMPLETED: ["مكتمل", "success"],
  ACCEPTED: ["مقبول", "success"],
  PENDING: ["قيد الانتظار", "warning"],
  OFFERED: ["تم تقديم عرض", "info"],
  REJECTED: ["مرفوض", "danger"],
  CANCELLED: ["ملغي", "neutral"],
  EXPIRED: ["منتهي", "neutral"],
  DISPUTED: ["نزاع", "danger"],
  OPEN: ["مفتوح", "warning"],
  RESOLVED: ["تم الحل", "success"]
};

export default function Badge({ status, children, tone }) {
  const [label, mappedTone] = STATUS_MAP[status] || [
    status || children || "غير محدد",
    "neutral"
  ];

  return (
    <span className={`badge badge-${tone || mappedTone}`}>
      {children || label}
    </span>
  );
}