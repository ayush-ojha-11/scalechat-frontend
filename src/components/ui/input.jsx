export function Input({
  label,
  error,
  id,
  className = "",
  type = "text",
  autocomplete,
  ref,
  ...props
}) {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-foreground"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        type={type}
        autoComplete={autocomplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error && id ? `${id}-error` : undefined}
        className={` h-11 w-full rounded-lg border bg-surface px-3 text-sm
          text-foreground placeholder:text-muted-foreground
          outline-none transition-colors
          border-border
          focus:border-primary focus:ring-2 focus:ring-primary/20
          disabled:cursor-not-allowed disabled:opacity-50 ${error ? "border-danger focus:border-danger focus:ring-danger/20" : ""} ${className}`}
        {...props}
      />
      {error && (
        <p id={id ? `${id}-error` : undefined} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
