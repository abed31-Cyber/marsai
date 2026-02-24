import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { t } from "@i18n";
import { useScrollReveal } from "../../hooks/useScrollReveal";

// ─── Imports logos partenaires ───
import cncImg from "../../../image/partner/CNC.png";
import sacdImg from "../../../image/partner/SACD.png";
import undpImg from "../../../image/partner/UNDP.png";
import marseilleImg from "../../../image/partner/ville_de_marseille.png";
import acmImg from "../../../image/partner/acm-logo-2.png";
import arteImg from "../../../image/partner/arte.png";
import extracourtImg from "../../../image/partner/extra-court.png";
import unescoImg from "../../../image/partner/unesco.jpg";

/* ═══════════════════════════════════════════════════════════════════════════
   DONNÉES PARTENAIRES — Organisées par catégorie
   ═══════════════════════════════════════════════════════════════════════════
   Pour ajouter un partenaire :
   1. Importer le logo ci-dessus
   2. Ajouter un objet { name, logo } dans la catégorie appropriée
   ═══════════════════════════════════════════════════════════════════════════ */
const PARTNER_CATEGORIES = [
  {
    id: "official",
    title: "Partenaires Officiels",
    partners: [
      { name: "CNC", logo: cncImg },
      { name: "SACD", logo: sacdImg },
      { name: "Ville de Marseille", logo: marseilleImg },
      { name: "UNDP", logo: undpImg },
    ],
  },
  {
    id: "media",
    title: "Partenaires Médias",
    partners: [
      { name: "Arte", logo: arteImg },
      { name: "Extra Court", logo: extracourtImg },
    ],
  },
  {
    id: "tech",
    title: "Partenaires Techniques",
    partners: [
      { name: "ACM", logo: acmImg },
    ],
  },
  {
    id: "other",
    title: "Autres Partenaires",
    partners: [
      { name: "Unesco", logo: unescoImg },
    ],
  },
];

/* ─── Carte logo individuelle ─── */
function PartnerCard({ name, logo }) {
  return (
    <div
      className="group relative flex items-center justify-center rounded-xl p-5 transition-all duration-300 cursor-pointer"
      style={{
        height: "6rem",
        backgroundColor: "var(--theme-bg-primary)",
        border: "1px solid var(--theme-border-subtle, rgba(255,255,255,0.05))",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = "var(--theme-card-hover-bg, rgba(255,255,255,0.05))";
        e.currentTarget.style.borderColor = "var(--theme-border)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "var(--theme-bg-primary)";
        e.currentTarget.style.borderColor = "var(--theme-border-subtle, rgba(255,255,255,0.05))";
      }}
    >
      {logo ? (
        <img
          src={logo}
          alt={name}
          className="max-h-full max-w-full object-contain opacity-50 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <span
          className="font-black text-lg tracking-tight uppercase transition-colors duration-300"
          style={{ color: "var(--theme-text-muted)" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--theme-text-primary)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--theme-text-muted)")}
        >
          {name}
        </span>
      )}

      {/* Tooltip */}
      <span
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-10"
        style={{ color: "var(--theme-text-secondary)" }}
      >
        {name}
      </span>
    </div>
  );
}

/* ─── Bloc catégorie ─── */
function CategoryBlock({ title, partners }) {
  if (!partners || partners.length === 0) return null;

  return (
    <div className="mb-10 last:mb-0">
      <h4
        className="text-xs font-mono uppercase tracking-[0.25em] mb-5 flex items-center gap-3"
        style={{ color: "var(--theme-text-muted)" }}
      >
        <span
          className="inline-block w-8 h-px"
          style={{ backgroundColor: "var(--theme-primary)" }}
        />
        {t(title)}
      </h4>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {partners.map((partner) => (
          <PartnerCard key={partner.name} {...partner} />
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL — PartnersSection
   ═══════════════════════════════════════════════════════════════════════════ */
export default function PartnersSection() {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(0);
  const sectionRef = useScrollReveal();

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
  }, []);

  const toggleOpen = () => setIsOpen((prev) => !prev);

  // Filtrer les catégories vides
  const visibleCategories = PARTNER_CATEGORIES.filter(
    (cat) => cat.partners.length > 0
  );
  const totalPartners = visibleCategories.reduce(
    (sum, cat) => sum + cat.partners.length,
    0
  );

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
<<<<<<< HEAD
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
              border: `2px solid var(--theme-primary)`,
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
=======
        
        {/* --- PARTIE 1 : LE LIEU (LA PLATEFORME) --- */}
        <div className="mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Texte */}
            <div>
              <a 
                href="https://www.google.com/maps/search/La+Plateforme+Marseille" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-orange-500 font-mono text-sm tracking-widest uppercase mb-2 inline-flex items-center gap-2 hover:text-orange-400 transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 animate-pulse" /> {t("Le Lieu")}
              </a>
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white mb-6">
                {t("La")} <br />
                <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-red-500">
                  {t("Plateforme")}
                </span>
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed mb-8">
                {siteData.venue?.description || t("Un campus numérique de 4000m² au cœur de la Joliette...")}
              </p>
              
              {/* Stats rapides */}
              <div className="flex gap-8 border-t border-white/10 pt-8">
                <div>
                  <p className="text-3xl font-bold text-white">{siteData.venue?.stat1?.value || "+600"}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{siteData.venue?.stat1?.label || t("Participants")}</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-white">{siteData.venue?.stat2?.value || "4000m²"}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{siteData.venue?.stat2?.label || t("D'Innovation")}</p>
                </div>
              </div>
            </div>
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d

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
            maxHeight: isOpen ? `${contentHeight + 48}px` : "0px",
            opacity: isOpen ? 1 : 0,
          }}
        >
          <div ref={contentRef} className="pt-12">
            {/* Ligne décorative */}
            <div
              className="w-16 h-px mx-auto mb-12"
              style={{ backgroundColor: "var(--theme-primary)" }}
            />

            {/* Grille par catégorie */}
            {visibleCategories.map((category) => (
              <CategoryBlock
                key={category.id}
                title={category.title}
                partners={category.partners}
              />
            ))}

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
