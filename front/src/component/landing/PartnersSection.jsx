import React from "react";
import { Building2, Users, Trophy, MapPin } from "lucide-react";
import { useSiteContent } from "../../context/SiteContentContext";
import laPlateformeImg from "../../../image/laplateforme.png";
import laplateformeleslieu from "../../../image/laplateformeleslieu.png";
import cncImg from "../../../image/partner/CNC.png";
import sacdImg from "../../../image/partner/SACD.png";
import undpImg from "../../../image/partner/UNDP.png";
import marseilleImg from "../../../image/partner/Ville_de_Marseille_(logo).svg.png";
import acmImg from "../../../image/partner/acm-logo-2.png";
import arteImg from "../../../image/partner/arte.png";
import extracourtImg from "../../../image/partner/extra-court.png";
import unescoImg from "../../../image/partner/unesco.jpg";
import { t } from "@i18n";

export default function PartnersSection() {
  const { siteData } = useSiteContent();
  // Liste des partenaires (Legacy - replaced by context)
  const partners = [
    { name: "CNC", logo: cncImg },
    { name: "SACD", logo: sacdImg },
    { name: "Ville de Marseille", logo: marseilleImg },
    { name: "Arte", logo: arteImg },
    { name: "UNDP", logo: undpImg },
    { name: "ACM", logo: acmImg },
    { name: "Extra Court", logo: extracourtImg },
    { name: "Unesco", logo: unescoImg },
  ];

  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      
      <div className="container mx-auto px-6">
        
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
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">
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
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{t(siteData.venue?.stat1?.label) || t("Participants")}</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-white">{siteData.venue?.stat2?.value || "4000m²"}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{t(siteData.venue?.stat2?.label) || t("D'Innovation")}</p>
                </div>
              </div>
            </div>

            {/* Image du lieu */}
            <div className="relative rounded-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-orange-500/10 mix-blend-overlay z-10" />
              <img 
                src={laplateformeleslieu}
                alt={t("La Plateforme Marseille")} 
                className="w-full h-[400px] object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
              />
              {/* Cadre néon décoratif */}
              <div className="absolute inset-4 border border-white/20 z-20 pointer-events-none" />
            </div>

          </div>
        </div>

        {/* --- PARTIE 2 : GRILLE DES PARTENAIRES --- */}
        <div className="text-center">
          <h3 className="text-sm font-mono text-slate-500 uppercase tracking-[0.3em] mb-12">
            {t("Ils soutiennent le futur")}
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {siteData.partners.map((partner, index) => (
              <div 
                key={index}
                className="h-24 flex items-center justify-center bg-[#09090b] border border-white/5 rounded-xl hover:bg-white/5 hover:border-white/20 transition-all duration-300 group cursor-pointer"
              >
                <span className="text-slate-500 font-black text-xl tracking-tighter group-hover:text-white transition-colors uppercase">
                  {partner}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
