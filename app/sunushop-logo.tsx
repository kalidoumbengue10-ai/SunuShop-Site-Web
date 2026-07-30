export function SunuShopLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`ss-logo ${compact ? "ss-logo--compact" : ""}`}>
      <span className="ss-logo__symbol" aria-hidden="true">
        <svg viewBox="0 0 256 256" focusable="false">
          <path
            fill="#f1ad32"
            d="M128 17c29 1 57 14 77 36 20 23 31 53 30 83-2 29-17 57-39 76-22 19-51 29-80 26-30-3-58-18-76-41-18-23-26-53-21-82 4-28 19-54 41-72 19-16 43-26 68-26Z"
          />
          <path
            fill="none"
            stroke="#173f2e"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="13"
            d="M76 105h104l-8 83c-1 13-12 22-25 22h-38c-13 0-24-9-25-22l-8-83Z"
          />
          <path
            fill="none"
            stroke="#173f2e"
            strokeLinecap="round"
            strokeWidth="13"
            d="M98 111V91c0-19 13-33 30-33s30 14 30 33v20"
          />
          <path
            fill="none"
            stroke="#b84d2d"
            strokeLinecap="round"
            strokeWidth="10"
            d="M106 151c12-10 32-10 44 0-7 16-20 25-39 28"
          />
          <path
            fill="#b84d2d"
            d="m201 49 4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z"
          />
        </svg>
      </span>
      {!compact && (
        <span className="ss-logo__wordmark">
          Sunu<span>Shop</span>
        </span>
      )}
    </span>
  );
}
