import React from "react";
import { MapPin } from "lucide-react";
import { useSiteContent } from "../../context/SiteContentContext";
import laplateformeleslieu from "../../../image/laplateformeleslieu.png";
import { useTranslation } from "react-i18next";
import { useScrollReveal } from "../../hooks/useScrollReveal";

/**
 * VenueSection — Présentation du lieu (La Plateforme)
 * Extraite de l'ancien PartnersSection pour une meilleure séparation.
 */
export default function VenueSection() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const sectionRef = useScrollReveal();
  const translateVenueLine = (line) => {
    const safeLine = String(line ?? "").trim();
    const normalized = safeLine.toLowerCase();
    if (normalized === "la" || normalized === "plateforme" || normalized === "la plateforme") {
      return safeLine;
    }
    return t(safeLine);
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-24 overflow-hidden scroll-reveal"
      style={{
        backgroundColor: "var(--theme-bg-deep)",
        color: "var(--theme-text-primary)",
      }}
    >
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Texte */}
          <div>
            <a
              href="https://www.google.com/maps/search/La+Plateforme+Marseille"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-sm tracking-widest uppercase mb-2 inline-flex items-center gap-2 transition-colors cursor-pointer"
              style={{ color: "var(--theme-accent)" }}
            >
              <MapPin className="w-4 h-4 animate-pulse" /> {t("Le Lieu")}
            </a>

            {siteData.venue?.title ? (
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6"
                  style={{ color: "var(--theme-text-primary)" }}>
                {siteData.venue.title.split("\n").map((line, i) => (
                  <React.Fragment key={i}>
                    <span
                      className={i === 1 ? "text-transparent bg-clip-text" : ""}
                      style={
                        i === 1
                          ? {
                              backgroundImage: `linear-gradient(to right, var(--theme-primary), var(--theme-accent))`,
                            }
                          : {}
                      }
                    >
                      {translateVenueLine(line)}
                    </span>
                    {i === 0 && <br />}
                  </React.Fragment>
                ))}
              </h2>
            ) : (
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6"
                  style={{ color: "var(--theme-text-primary)" }}>
                La <br />
                <span
                  className="text-transparent bg-clip-text"
                  style={{
                    backgroundImage: `linear-gradient(to right, var(--theme-primary), var(--theme-accent))`,
                  }}
                >
                  Plateforme
                </span>
              </h2>
            )}

            <p className="text-lg leading-relaxed mb-8" style={{ color: "var(--theme-text-secondary)" }}>
              {t(siteData.venue?.description ||
                "Un campus numérique de 4000m² au cœur de la Joliette...")}
            </p>

            {/* Stats rapides */}
            <div className="flex gap-8 border-t pt-8" style={{ borderColor: "var(--theme-border)" }}>
              <div>
                <p className="text-3xl font-bold" style={{ color: "var(--theme-text-primary)" }}>
                  {t(siteData.venue?.stat1?.value || "+600")}
                </p>
                <p className="text-xs uppercase tracking-wider" style={{ color: "var(--theme-text-muted)" }}>
                  {t(siteData.venue?.stat1?.label) || t("Participants")}
                </p>
              </div>
              <div>
                <p className="text-3xl font-bold" style={{ color: "var(--theme-text-primary)" }}>
                  {t(siteData.venue?.stat2?.value || "4000m²")}
                </p>
                <p className="text-xs uppercase tracking-wider" style={{ color: "var(--theme-text-muted)" }}>
                  {t(siteData.venue?.stat2?.label) || t("D'Innovation")}
                </p>
              </div>
            </div>
          </div>

          {/* Image du lieu */}
          <div className="relative rounded-2xl overflow-hidden group">
            <div className="absolute inset-0 mix-blend-overlay z-10"
                 style={{ backgroundColor: "rgba(var(--theme-primary), 0.1)" }} />
            <img
              src={siteData.venue?.imageUrl || laplateformeleslieu}
              alt={t("La Plateforme Marseille")}
              className="w-full h-100 object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
            />
            <div className="absolute inset-4 z-20 pointer-events-none"
                 style={{ border: "1px solid var(--theme-border)" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
