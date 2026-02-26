import React from "react";

/**
 * Skeleton — Composant de chargement animé du design system MarsIA.
 *
 * @param {"rect"|"circle"|"text"} variant
 * @param {string} width — Largeur CSS (ex: "100%", "200px")
 * @param {string} height — Hauteur CSS (ex: "1rem", "200px")
 * @param {number} lines — Nombre de lignes (variant="text" uniquement)
 * @param {string} className
 */
export default function Skeleton({
  variant = "rect",
  width,
  height,
  lines = 3,
  className = "",
}) {
  const baseClass =
    "animate-pulse bg-linear-to-r from-white/5 via-white/10 to-white/5 bg-[length:200%_100%]";

  if (variant === "circle") {
    return (
      <div
        className={`${baseClass} rounded-full shrink-0 ${className}`}
        style={{
          width: width || "3rem",
          height: height || width || "3rem",
        }}
      />
    );
  }

  if (variant === "text") {
    return (
      <div className={`space-y-3 ${className}`} style={{ width: width || "100%" }}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`${baseClass} rounded-md`}
            style={{
              height: height || "0.75rem",
              width: i === lines - 1 ? "66%" : "100%",
            }}
          />
        ))}
      </div>
    );
  }

  // variant === "rect" (défaut)
  return (
    <div
      className={`${baseClass} rounded-2xl ${className}`}
      style={{
        width: width || "100%",
        height: height || "12rem",
      }}
    />
  );
}

/**
 * SkeletonCard — Une carte squelette complète pour les listes.
 */
export function SkeletonCard({ className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-t-border-subtle bg-t-surface p-6 space-y-4 ${className}`}
    >
      <Skeleton variant="rect" height="10rem" />
      <Skeleton variant="text" lines={2} />
      <div className="flex gap-2">
        <Skeleton variant="rect" width="4rem" height="1.5rem" />
        <Skeleton variant="rect" width="3rem" height="1.5rem" />
      </div>
    </div>
  );
}
