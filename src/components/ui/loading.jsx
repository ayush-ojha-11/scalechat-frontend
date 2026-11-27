const sizes = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-8 w-8 border-[3px]",
};

export function Spinner({ size = "md", className = "" }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full
        border-current border-r-transparent
        ${sizes[size] || sizes.md}
        ${className}`}
    ></span>
  );
}

export function Loading({ text = "Loading...", size = "md", className = "" }) {
  return (
    <div
      role="status"
      className={`
        flex items-center justify-center gap-3
        text-sm text-muted
        ${className}
      `}
    >
      <Spinner size={size} />
      <span>{text}</span>
    </div>
  );
}
