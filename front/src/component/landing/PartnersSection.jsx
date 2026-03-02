import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { getAllPartners } from "../../services/partners";
import FlowingMenu from "../reactbits/FlowingMenu";


/** 
@params {Array} items - Liste des partenaires avec { link, text, image }
@params {number} speed - Vitesse de défilement (plus bas = plus rapide)
@params {string} textColor - Couleur du texte des partenaires
@params {string} bgColor - Couleur de fond du menu
@params {string} marqueeBgColor - Couleur de fond du défilement
@params {string} marqueeTextColor - Couleur du texte dans le défilement
@params {string} borderColor - Couleur de la bordure des items
*/


/* ═══════════════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL — PartnersSection
   ═══════════════════════════════════════════════════════════════════════════ */
export default function PartnersSection() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(0);
  const sectionRef = useScrollReveal();
  
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllPartners()
      .then((data) => {
        setPartners(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Failed to fetch partners", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Mesure la hauteur réelle du contenu pour l'animation
  useEffect(() => {
    if (contentRef.current) {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          setContentHeight(entry.contentRect.height);
        }
      });
      observer.observe(contentRef.current);
      return () => observer.disconnect();
    }
  }, [partners, isOpen]);

  const toggleOpen = () => setIsOpen((prev) => !prev);
  const totalPartners = partners.length;

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-20 overflow-hidden scroll-reveal"
      style={{
        backgroundColor: "var(--theme-bg-deep)",
        color: "var(--theme-text-primary)",
      }}
    >
      <div className="container mx-auto px-6">
        {/* ─── Bouton toggle principal ─── */}
        <div className="flex flex-col items-center">
          <button
            onClick={toggleOpen}
            className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-sm uppercase tracking-[0.15em] transition-all duration-300 cursor-pointer"
            style={{
              backgroundColor: isOpen
                ? "var(--theme-primary)"
                : "transparent",
              color: isOpen
                ? "var(--theme-button-text)"
                : "var(--theme-text-primary)",
              border: "2px solid var(--theme-primary)",
            }}
            onMouseEnter={(e) => {
              if (!isOpen) {
                e.currentTarget.style.backgroundColor = "var(--theme-primary)";
                e.currentTarget.style.color = "var(--theme-button-text)";
              }
            }}
            onMouseLeave={(e) => {
              if (!isOpen) {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "var(--theme-text-primary)";
              }
            }}
            aria-expanded={isOpen}
            aria-controls="partners-panel"
          >
            {t("Nos Partenaires")}
            <span className="text-xs opacity-60">({totalPartners})</span>

            {/* Icône flèche rotative */}
            <ChevronDown
              className="w-5 h-5 transition-transform duration-300"
              style={{
                transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
              }}
            />
          </button>

          {/* Sous-texte */}
          <p
            className="mt-3 text-xs tracking-wider uppercase transition-opacity duration-300"
            style={{
              color: "var(--theme-text-muted)",
              opacity: isOpen ? 0 : 1,
            }}
          >
            {t("Ils soutiennent le futur")}
          </p>
        </div>

        {/* ─── Panneau déroulant animé ─── */}
        <div
          id="partners-panel"
          className="overflow-hidden transition-all duration-500 ease-in-out"
          style={{
            maxHeight: isOpen ? `${contentHeight + 100}px` : "0px",
            opacity: isOpen ? 1 : 0,
          }}
        >
          <div ref={contentRef} className="pt-12">
            {/* Ligne décorative */}
            <div
              className="w-16 h-px mx-auto mb-12"
              style={{ backgroundColor: "var(--theme-primary)" }}
            />

            {partners.length > 0 ? (
              <div style={{ height: `${Math.max(400, partners.length * 80)}px`, position: 'relative' }}>
                <FlowingMenu
                  items={partners.map((p) => ({
                    link: p.website_url || '#',
                    text: p.name,
                    image: p.logo_url || '',
                  }))}
                  speed={15}
                  textColor="#ffffff"
                  bgColor="transparent"
                  marqueeBgColor="#ffffff"
                  marqueeTextColor="#060010"
                  borderColor="rgba(255,255,255,0.12)"
                />
              </div>
            ) : (
              <div className="text-center text-sm opacity-60 font-mono">
                {loading ? "..." : t("Aucun partenaire pour le moment.")}
              </div>
            )}

            {/* Footer discret */}
            <div className="mt-12 text-center">
              <p
                className="text-xs tracking-wider"
                style={{ color: "var(--theme-text-muted)" }}
              >
                {t("Vous souhaitez devenir partenaire ?")}
                <a
                  href="mailto:contact@mars-ia.com"
                  className="ml-1 underline transition-colors duration-200"
                  style={{ color: "var(--theme-link)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.color = "var(--theme-link-hover)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "var(--theme-link)")
                  }
                >
                  {t("Contactez-nous")}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
