import logoImg from "../../../assets/brand/logo.svg";

export default function BrandLoader({
  text = "جاري التحميل...",
  overlay = false,
  fullScreen = false,
}) {
  const wrapperClass = fullScreen
    ? "brand-loader brand-loader--fullscreen"
    : overlay
    ? "brand-loader brand-loader--overlay"
    : "brand-loader";

  return (
    <div dir="rtl" className={wrapperClass} role="status" aria-live="polite">
      <div className="brand-loader-ring-wrap">
        <span className="brand-loader-ring" />
        <img
          src={logoImg}
          alt="Skillink"
          className="brand-loader-logo"
        />
      </div>

      {text && <span className="brand-loader-text">{text}</span>}
    </div>
  );
}