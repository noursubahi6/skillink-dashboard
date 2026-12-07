import BrandLoader from "./BrandLoader.jsx";

export default function LoadingState({ label = "جاري تحميل البيانات..." }) {
  return <BrandLoader text={label} />;
}