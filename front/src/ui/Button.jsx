import React from "react";
import { Link } from "react-router";

const variants = {
  primary:
    "bg-t-btn text-t-btn-text hover:brightness-110 shadow-[0_0_20px_color-mix(in_srgb,var(--theme-primary)_25%,transparent)]",
  secondary:
    "bg-white/5 text-t-text border border-t-border hover:bg-white/10 hover:border-t-primary",
  ghost:
    "bg-transparent text-t-text-sub hover:bg-white/5 hover:text-t-text",
  outline:
    "bg-transparent text-t-primary border-2 border-t-primary hover:bg-t-primary hover:text-t-btn-text",
  danger:
    "bg-t-danger/10 text-t-danger border border-t-danger/20 hover:bg-t-danger/20",
  cta:
    "bg-orange-500 text-white hover:bg-orange-600 shadow-[0_0_20px_rgba(249,115,22,0.3)]",
  glass:
    "bg-t-overlay text-t-text border border-t-border backdrop-blur-md hover:bg-white/10",
};

const sizes = {
  xs: "px-2.5 py-1 text-[10px] gap-1 rounded-lg",
  sm: "px-3.5 py-1.5 text-xs gap-1.5 rounded-lg",
  md: "px-5 py-2.5 text-sm gap-2 rounded-xl",
  lg: "px-8 py-4 text-base gap-2.5 rounded-full",
};

/**
 * Button — Composant bouton unifié du design system MarsIA.
 *
 * @param {"primary"|"secondary"|"ghost"|"outline"|"danger"|"cta"|"glass"} variant
 * @param {"xs"|"sm"|"md"|"lg"} size
 * @param {string} to — Si défini, rend un <Link> (react-router)
 * @param {React.ReactNode} icon — Icône à gauche
 * @param {React.ReactNode} iconRight — Icône à droite
 * @param {string} className — Classes additionnelles
 */
export default function Button({
  variant = "primary",
  size = "md",
  to,
  icon,
  iconRight,
  children,
  className = "",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center font-bold tracking-wide transition-all duration-300 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97]";
  const classes = `${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  const inner = (
    <>
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
      {iconRight && <span className="shrink-0">{iconRight}</span>}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {inner}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {inner}
    </button>
  );
}
