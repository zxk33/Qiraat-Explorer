import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "ghost" | "outline";

const styles: Record<
  Variant,
  string
> = {
  ghost:
    "text-app-text-secondary hover:text-app-accent underline-offset-4 hover:underline",
  outline:
    "rounded-full border border-app-border px-3 py-1.5 text-app-text-secondary transition-colors hover:border-app-accent/35 hover:text-app-accent",
};

export function MinimalButton({
  variant = "ghost",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`text-[11px] font-medium tracking-wide ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
