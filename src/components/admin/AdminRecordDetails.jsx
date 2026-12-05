import { X } from "lucide-react";
import Button from "../shared/ui/Button.jsx";

const HIDDEN_KEYS = /password|token|secret|credential|resetkey|verificationcode/i;

function humanizeKey(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function collectEntries(record, prefix = "", output = []) {
  if (!record || typeof record !== "object") return output;
  Object.entries(record).forEach(([key, value]) => {
    if (HIDDEN_KEYS.test(key) || value === undefined || value === null || value === "") return;
    const label = prefix ? `${prefix} / ${humanizeKey(key)}` : humanizeKey(key);
    if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
      collectEntries(value, label, output);
    } else {
      let display = value;
      if (Array.isArray(value)) display = value.length ? JSON.stringify(value) : "—";
      if (typeof value === "boolean") display = value ? "نعم" : "لا";
      if (typeof value === "object") display = JSON.stringify(value);
      output.push([label, String(display)]);
    }
  });
  return output;
}

export default function AdminRecordDetails({ title, subtitle, record, onClose }) {
  if (!record) return null;
  const entries = collectEntries(record);
  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <section className="admin-modal admin-detail-modal" onClick={(event) => event.stopPropagation()}>
        <div className="admin-modal-header">
          <div><h3>{title}</h3>{subtitle && <p className="text-muted">{subtitle}</p>}</div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="إغلاق"><X size={17} /></button>
        </div>
        {entries.length ? (
          <div className="admin-detail-grid">
            {entries.map(([label, value], index) => (
              <div className="admin-detail-item" key={`${label}-${index}`}>
                <small>{label}</small><strong>{value}</strong>
              </div>
            ))}
          </div>
        ) : <div className="admin-state">لا توجد تفاصيل إضافية لهذا السجل.</div>}
        <div className="admin-modal-footer"><Button variant="outline" onClick={onClose}>إغلاق</Button></div>
      </section>
    </div>
  );
}
