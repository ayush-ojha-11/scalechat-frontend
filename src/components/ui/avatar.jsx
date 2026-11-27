import Image from "next/image";

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl",
};

export function Avatar({
  src,
  alt = "User Avatar",
  fallback = "?",
  size = "md",
  isOnline = false,
  className = "",
}) {
  const sizeClasses = sizes[size] || sizes.md;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center
        rounded-full bg-orange-100 font-semibold text-orange-700
        ${sizeClasses}
        ${className}`}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="64px"
          className="rounded-full object-cover"
        />
      ) : (
        <span>{fallback}</span>
      )}

      {isOnline && (
        <span
          className="
            absolute bottom-0 right-0
            h-3 w-3 rounded-full
            border-2 border-white bg-green-500
          "
          aria-label="Online"
        />
      )}
    </div>
  );
}
