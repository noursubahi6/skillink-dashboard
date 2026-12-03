import logoImg from '../../../assets/brand/logo.svg';

export function Logo({
  brandName = 'SkillLink',
  showText = true,
  inverted = false,
  className = '',
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={logoImg}
        alt={brandName}
        className="h-10 w-10 object-contain shrink-0"
      />
      {showText && (
        <span
          className={`text-xl font-extrabold tracking-tight ${
            inverted ? 'text-white' : 'text-primary-blue'
          }`}
        >
          {brandName}
        </span>
      )}
    </div>
  );
}