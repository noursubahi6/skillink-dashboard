import { LoaderCircle } from "lucide-react";

export default function Button({
  children,
  variant = "primary",
  size = "normal",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  onClick
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} ${size === "small" ? "btn-sm" : ""} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <LoaderCircle size={16} className="spin" />}
      {children}
    </button>
  );
}