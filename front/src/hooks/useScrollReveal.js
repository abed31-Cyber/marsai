/**
 * useScrollReveal — Hook pour déclencher des animations au scroll via IntersectionObserver.
 *
 * Utilisation :
 *   const ref = useScrollReveal();
 *   <div ref={ref} className="scroll-reveal"> ... </div>
 *
 * Classes CSS associées (définies dans styles.css) :
 *   .scroll-reveal          → état initial (invisible, décalé)
 *   .scroll-reveal.revealed → état visible (animé)
 *
 * @param {Object} options
 * @param {number} options.threshold — Seuil de visibilité (0 à 1, défaut 0.15)
 * @param {string} options.rootMargin — Marge d'observation
 * @param {boolean} options.once — Ne déclencher qu'une fois (défaut true)
 */
import { useEffect, useRef } from "react";

export function useScrollReveal({
  threshold = 0.15,
  rootMargin = "0px 0px -60px 0px",
  once = true,
} = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          if (once) observer.unobserve(entry.target);
        } else if (!once) {
          entry.target.classList.remove("revealed");
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return ref;
}

/**
 * useStaggerReveal — Pour les grilles/listes d'éléments avec un délai progressif.
 *
 * Utilisation :
 *   const containerRef = useStaggerReveal();
 *   <div ref={containerRef}>
 *     <div className="stagger-item"> ... </div>
 *     <div className="stagger-item"> ... </div>
 *   </div>
 *
 * @param {Object} options
 * @param {number} options.staggerDelay — Délai entre chaque élément en ms (défaut 80)
 * @param {string} options.itemSelector — Sélecteur CSS des enfants à animer (défaut ".stagger-item")
 */
export function useStaggerReveal({
  staggerDelay = 80,
  itemSelector = ".stagger-item",
  threshold = 0.1,
} = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const items = container.querySelectorAll(itemSelector);
          items.forEach((item, i) => {
            item.style.transitionDelay = `${i * staggerDelay}ms`;
            item.classList.add("revealed");
          });
          observer.unobserve(container);
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [staggerDelay, itemSelector, threshold]);

  return ref;
}
