import React from "react";

const levels = {
  1: "text-[clamp(2.2rem,5vw,3.5rem)] font-black tracking-tighter leading-[1.1]",
  2: "text-[clamp(1.8rem,3.5vw,2.5rem)] font-black tracking-tighter leading-[1.15]",
  3: "text-[clamp(1.3rem,2.5vw,1.75rem)] font-bold tracking-tight leading-[1.2]",
  4: "text-[clamp(1.1rem,2vw,1.25rem)] font-bold tracking-tight leading-[1.3]",
  5: "text-lg font-semibold leading-snug",
  6: "text-base font-semibold leading-snug",
};

/**
 * Heading — Composant typographique unifié pour les titres.
 *
 * @param {1|2|3|4|5|6} level — Niveau du heading (h1-h6)
 * @param {boolean} gradient — Appliquer un dégradé
 * @param {string} gradientFrom — Classe Tailwind from-*
 * @param {string} gradientTo — Classe Tailwind to-*
 * @param {boolean} uppercase
 * @param {string} className
 */
export default function Heading({
  level = 2,
  gradient = false,
  gradientFrom = "from-t-primary",
  gradientTo = "to-t-secondary",
  uppercase = true,
  className = "",
  children,
  ...props
}) {
  const Tag = `h${level}`;
  const gradientClasses = gradient
    ? `text-transparent bg-clip-text bg-linear-to-r ${gradientFrom} ${gradientTo}`
    : "text-t-text";
  const caseClass = uppercase ? "uppercase" : "";

  return (
    <Tag
      className={`${levels[level] || levels[2]} ${gradientClasses} ${caseClass} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

/**
 * SectionLabel — Petit label au-dessus des titres de section.
 * Ex: "LE CONCEPT", "SELECTION OFFICIELLE"
 */
export function SectionLabel({ icon, color = "text-t-primary", children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-mono text-sm tracking-widest uppercase ${color} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
