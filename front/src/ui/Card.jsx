import React from "react";

const variants = {
  default:
    "bg-t-surface border border-t-border-subtle",
  glass:
    "bg-t-glass border border-t-glass-border backdrop-blur-xl shadow-elevated",
  elevated:
    "bg-t-surface border border-t-border-subtle shadow-card",
  interactive:
    "bg-t-surface border border-t-border-subtle hover:border-t-border hover:-translate-y-1 hover:shadow-card-hover",
  outline:
    "bg-transparent border border-t-border hover:bg-white/5",
  ghost:
    "bg-transparent",
};

/**
 * Card — Composant carte unifié du design system MarsIA.
 *
 * @param {"default"|"glass"|"elevated"|"interactive"|"outline"|"ghost"} variant
 * @param {boolean} glow — Ajoute un glow effet au hover
 * @param {string} glowColor — Couleur CSS du glow (ex: "var(--theme-primary)")
 * @param {string} className — Classes additionnelles
 * @param {boolean} padding — Active le padding par défaut (p-6)
 */
export default function Card({
  variant = "default",
  glow = false,
  glowColor,
  padding = true,
  className = "",
  children,
  ...props
}) {
  const base = "relative rounded-2xl overflow-hidden transition-all duration-300";
  const glowClass = glow
    ? "hover:shadow-[0_0_30px_var(--_glow-color,color-mix(in_srgb,var(--theme-primary)_20%,transparent))]"
    : "";
  const padClass = padding ? "p-6" : "";

  return (
    <div
      className={`${base} ${variants[variant] || variants.default} ${glowClass} ${padClass} ${className}`}
      style={glowColor ? { "--_glow-color": glowColor } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * CardHeader — Sous-composant pour l'en-tête d'une carte.
 */
export function CardHeader({ className = "", children }) {
  return <div className={`mb-4 ${className}`}>{children}</div>;
}

/**
 * CardBody — Sous-composant pour le corps d'une carte.
 */
export function CardBody({ className = "", children }) {
  return <div className={className}>{children}</div>;
}

/**
 * CardFooter — Sous-composant pour le pied d'une carte.
 */
export function CardFooter({ className = "", children }) {
  return (
    <div className={`mt-4 pt-4 border-t border-t-border-subtle ${className}`}>
      {children}
    </div>
  );
}
