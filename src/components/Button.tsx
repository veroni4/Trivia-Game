import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
  variant?: "gold" | "outline";
  children: ReactNode;
};

export function Button({
  href,
  variant = "gold",
  className = "",
  children,
  ...props
}: Props) {
  const styles =
    variant === "gold"
      ? "bg-accent text-accent-text hover:brightness-105"
      : "border border-border bg-transparent text-text hover:bg-surface";
  const classes = `inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 font-medium transition ${styles} ${className}`;
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
