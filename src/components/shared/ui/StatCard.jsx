export default function StatCard({
  title,
  label,
  value,
  icon: Icon,
  tone = "brand",
  note
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>
        {Icon && <Icon size={22} />}
      </div>

      <div>
        <p className="stat-value">{value ?? "—"}</p>
        <p className="stat-label">{title ?? label}</p>
        {note && <small className="text-muted">{note}</small>}
      </div>
    </article>
  );
}