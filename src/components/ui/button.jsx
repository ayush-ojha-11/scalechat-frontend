const variants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",

  secondary: "bg-surface-secondary text-foreground hover:bg-border",

  outline:
    "border border-border bg-transparent text-foreground hover:bg-surface-secondary",

  ghost: "bg-transparent text-foreground hover:bg-surface-secondary",

  danger: "bg-danger text-white hover:opacity-90",
};

const sizes = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  classname = "",
  type = "button",
  disabled = false,
  ...props
}) {
  const variantClasses = variants[variant] || variants.primary;
  const sizeClasses = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2
        rounded-lg font-medium
        transition-colors duration-200
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary
        focus-visible:ring-offset-2
        focus-visible:ring-offset-background
        disabled:pointer-events-none
        disabled:opacity-50 ${variantClasses} ${sizeClasses} ${classname}`}
      {...props}
    >
      {children}
    </button>
  );
}
