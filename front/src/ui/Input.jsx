import React from "react";

const inputVariants = {
  default:
    "bg-white/5 border border-t-border text-t-text placeholder:text-t-muted focus:border-t-primary focus:shadow-[0_0_12px_color-mix(in_srgb,var(--theme-primary)_20%,transparent)]",
  glass:
    "bg-t-glass border border-t-glass-border backdrop-blur-md text-t-text placeholder:text-t-muted focus:border-t-primary",
  solid:
    "bg-t-surface border border-t-border text-t-text placeholder:text-t-muted focus:border-t-primary",
};

const inputSizes = {
  sm: "px-3 py-2 text-xs rounded-lg",
  md: "px-4 py-3 text-sm rounded-xl",
  lg: "px-5 py-4 text-base rounded-2xl",
};

/**
 * Input — Composant champ de saisie unifié du design system MarsIA.
 *
 * @param {"default"|"glass"|"solid"} variant
 * @param {"sm"|"md"|"lg"} size
 * @param {string} label — Label affiché au-dessus
 * @param {string} error — Message d'erreur
 * @param {React.ReactNode} icon — Icône à gauche
 * @param {string} className — Classes additionnelles sur le wrapper
 */
export default function Input({
  variant = "default",
  size = "md",
  label,
  error,
  icon,
  className = "",
  id,
  ...props
}) {
  const inputId = id || props.name || undefined;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-bold uppercase tracking-[0.16em] text-t-text-sub"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-t-muted pointer-events-none">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full bg-transparent font-medium transition-all duration-200 outline-none ${
            inputVariants[variant] || inputVariants.default
          } ${inputSizes[size] || inputSizes.md} ${icon ? "pl-10" : ""} ${
            error ? "border-t-danger focus:border-t-danger" : ""
          }`}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs font-semibold text-t-danger mt-1">{error}</p>
      )}
    </div>
  );
}

/**
 * Textarea — Composant zone de texte multi-lignes.
 */
export function Textarea({
  variant = "default",
  label,
  error,
  className = "",
  id,
  rows = 4,
  ...props
}) {
  const inputId = id || props.name || undefined;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-bold uppercase tracking-[0.16em] text-t-text-sub"
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className={`w-full bg-transparent font-medium transition-all duration-200 outline-none resize-y px-4 py-3 text-sm rounded-xl ${
          inputVariants[variant] || inputVariants.default
        } ${error ? "border-t-danger focus:border-t-danger" : ""}`}
        {...props}
      />
      {error && (
        <p className="text-xs font-semibold text-t-danger mt-1">{error}</p>
      )}
    </div>
  );
}
