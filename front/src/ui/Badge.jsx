import React from "react";

const variants = {
  success:
    "bg-t-success/10 text-t-success border border-t-success/20",
  warning:
    "bg-t-warning/10 text-t-warning border border-t-warning/20",
  danger:
    "bg-t-danger/10 text-t-danger border border-t-danger/20",
  info:
    "bg-t-primary/10 text-t-primary border border-t-primary/20",
  neutral:
    "bg-white/5 text-t-text-sub border border-t-border-subtle",
  accent:
    "bg-t-accent/10 text-t-accent border border-t-accent/20",
  purple:
    "bg-t-secondary/10 text-t-secondary border border-t-secondary/20",
};

const sizes = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
  lg: "px-3 py-1.5 text-sm",
};

/**
 * Badge — Composant badge/tag unifié du design system MarsIA.
 *
 * @param {"success"|"warning"|"danger"|"info"|"neutral"|"accent"|"purple"} variant
 * @param {"sm"|"md"|"lg"} size
 * @param {boolean} dot — Affiche un point pulsant à gauche
 */
export default function Badge({
  variant = "neutral",
  size = "md",
  dot = false,
  children,
  className = "",
  ...props
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold uppercase tracking-wider rounded-full whitespace-nowrap ${
        variants[variant] || variants.neutral
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full animate-pulse ${
            variant === "success"
              ? "bg-t-success"
              : variant === "warning"
              ? "bg-t-warning"
              : variant === "danger"
              ? "bg-t-danger"
              : variant === "info"
              ? "bg-t-primary"
              : "bg-t-text-sub"
          }`}
        />
      )}
      {children}
    </span>
  );
}
