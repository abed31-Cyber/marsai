import React from "react";

/**
 * Section — Wrapper pour les sections landing. Standardise spacing et fond.
 *
 * @param {string} id — ID pour le scroll-to
 * @param {boolean} container — Active le container mx-auto px-6
 * @param {string} className
 */
export default function Section({
  id,
  container = true,
  className = "",
  children,
  style = {},
  ...props
}) {
  return (
    <section
      id={id}
      className={`relative w-full py-24 overflow-hidden ${className}`}
      style={{
        backgroundColor: "var(--theme-bg-deep)",
        color: "var(--theme-text-primary)",
        ...style,
      }}
      {...props}
    >
      {container ? (
        <div className="container mx-auto px-6 relative">{children}</div>
      ) : (
        children
      )}
    </section>
  );
}
