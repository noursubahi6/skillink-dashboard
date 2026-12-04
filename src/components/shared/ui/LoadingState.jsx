export default function LoadingState({ label = "جاري تحميل البيانات..." }) {
  return (
    <div className="loading-state">
      <div className="loading-spinner" />
      <span>{label}</span>
    </div>
  );
}