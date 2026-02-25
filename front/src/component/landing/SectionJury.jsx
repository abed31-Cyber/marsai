import React from "react";
import ChromaGrid from "../reactbits/Chromagrid";
import { Gavel } from "lucide-react";
import { useSiteContent } from "../../context/SiteContentContext";
import { useTranslation } from "react-i18next";

/**
 * @param {Object} props
 * @param {Array} props.siteData.jury - Liste des membres du jury avec leurs détails (image, name, job, role)
 * @returns {JSX.Element section} - Section présentant le jury officiel avec une grille Chroma et un design moderne
 * 
 * Cette section utilise les données du contexte pour afficher les membres du jury dans une grille stylisée avec des effets de lumière et un design contemporain.
 */
import { useScrollContext } from '../../context/ScrollContext';

export default function SectionJury() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const { juryRef } = useScrollContext();
  
  // Transformation des données du contexte pour ChromaGrid
  const juryMembers = siteData.jury.map(member => ({
    image: member.image,
    title: member.name,
    subtitle: t(member.job),
    handle: t(member.role),
    borderColor: "#f97316", // Par défaut (tu pourrais stocker la couleur dans le CMS aussi)
    gradient: "linear-gradient(145deg, rgba(249,115,22,0.2), #000)",
    url: "#"
  }));

  return (
    <section id="jury" ref={juryRef} className="relative w-full py-24 overflow-hidden" style={{ backgroundColor: 'var(--theme-bg-deep)' }}>
      
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-orange-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        
        {/* Titre */}
        <div className="mb-16 text-center">
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 backdrop-blur-sm shadow-[0_0_15px_rgba(249,115,22,0.1)]">
             <Gavel className="w-4 h-4 text-orange-500" />
             <span className="text-xs font-mono text-orange-500 tracking-widest uppercase">
               {t("Les Experts")}
             </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            {t("Le Jury")} <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-400 to-purple-600">
              {t("Officiel 2026")}
            </span>
          </h2>
        </div>

        {/* Grille Chroma */}
        <div className="w-full max-w-6xl mx-auto">
          <ChromaGrid 
            items={juryMembers} 
            radius={250} // Taille de la lampe torche
            columns={3} 
          />
        </div>

      </div>
    </section>
  );
}