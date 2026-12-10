/** Google Play logo as a clickable icon link. */
export function PlayStoreLink({
  href,
  name,
  className = "",
}: {
  href: string;
  name: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} on Google Play`}
      title="Get it on Google Play"
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-rule bg-surface transition-transform hover:-translate-y-0.5 hover:border-ink ${className}`}
    >
      <svg viewBox="0 0 512 512" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#00d7fe"
          d="M99.6 20.4C93.6 26.8 90 36.7 90 49.6v412.8c0 12.9 3.6 22.8 9.6 29.2l1.5 1.4L332.5 261v-5.9L101.1 19z"
        />
        <path
          fill="#ffce00"
          d="M409.6 338.2 332.5 261v-5.9l77.2-77.2 1.7 1 91.4 51.9c26.1 14.8 26.1 39.1 0 53.9l-91.4 51.9z"
        />
        <path
          fill="#f04b5a"
          d="M411.4 337.2 332.5 258.2 99.6 491.6c8.6 9.1 22.8 10.2 38.8 1.1z"
        />
        <path
          fill="#00f076"
          d="M411.4 179.2 138.4 24.4c-16-9.1-30.2-8-38.8 1.1l232.9 232.7z"
        />
      </svg>
    </a>
  );
}
