import React from "react";
import { Timer, Sparkles, Target, ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSiteContent } from "../../context/SiteContentContext";
import { useScrollReveal, useStaggerReveal } from "../../hooks/useScrollReveal";

export default function ConceptSection() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const conceptData = siteData?.concept || {};
  const sectionRef = useScrollReveal();
  const gridRef = useStaggerReveal();

  // Données par défaut si aucune donnée dynamique
  const defaultFeatures = [
    {
      id: 1,
      title: "3000",
      description: t("Le nombre de visiteurs à Marseille lors du Festival. Un marathon créatif intense."),
      icon: Timer,
      color: "#00f2ff", // Cyan
      bgGlow: "rgba(0, 242, 255, 0.1)",
      borderGlow: "rgba(0, 242, 255, 0.5)"
    },
    {
      id: 2,
      title: "+60",
      description: t("Le nombre de professionnels de l'IA générative et personnalités mobilisé lors du festival."),
      icon: Sparkles,
      color: "#a855f7", // Violet
      bgGlow: "rgba(168, 85, 247, 0.1)",
      borderGlow: "rgba(168, 85, 247, 0.5)"
    },
    {
      id: 3,
      title: "+120",
      description: t("Plus de 120 pays représentés en selection lors du festival."),
      icon: Target,
      color: "#ec4899", // Rose
      bgGlow: "rgba(236, 72, 153, 0.1)",
      borderGlow: "rgba(236, 72, 153, 0.5)"
    }
  ];

  // Si des items sont présents dans siteData, on les utilise en mixant avec le style par défaut
  const features = (conceptData.items && conceptData.items.length > 0)
    ? conceptData.items.map((item, i) => {
        // Recycle les styles (couleurs, icones) des defaultFeatures
        const baseStyle = defaultFeatures[i % defaultFeatures.length];
        return {
          ...baseStyle,
          id: i, // Nouvel ID
          title: item.title,
          description: item.description
        };
      })
    : defaultFeatures;

  const description = t(conceptData.description || "Fruit du Mobile Film Festival et de son expertise, et porté par la Plateforme, Mars.A.I vise une portée mondiale : plus de 120 pays attendus, plus de 600 films en compétition, et une communauté créative au cœur du festival.");
  
  return (
    <section ref={sectionRef} className="relative w-full py-24 overflow-hidden scroll-reveal" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      
      {/* Background Decor (Lignes subtiles) */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      <div className="container mx-auto px-6">
        
        {/* --- Header de Section --- */}
        <div className="mb-16">
          <span className="text-t-primary font-mono text-sm tracking-widest uppercase mb-2 block">
            {t("LE CONCEPT")}
          </span>
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white">
            {t("CHIFFRES")} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500">
              {t("PROJETÉS")}
            </span>
          </h2>
          {/* Description dynamique */}
          <p className="text-t-text-sub text-lg leading-relaxed mt-4 max-w-4xl">
            {description}
          </p>
        </div>

        {/* --- Grille des Cartes --- */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            
            return (
              <div 
                key={feature.id}
                className="stagger-item group relative p-8 rounded-2xl bg-t-surface border border-white/5 overflow-hidden transition-all duration-500 hover:-translate-y-2"
              >
                {/* Hover Border Gradient (Magie CSS) */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    boxShadow: `inset 0 0 0 1px ${feature.borderGlow}`,
                    borderRadius: '1rem'
                  }}
                />
                
                {/* Background Glow on Hover */}
                <div 
                  className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-[50px] opacity-0 group-hover:opacity-20 transition-opacity duration-500"
                  style={{ background: feature.color }}
                />

                {/* Header Carte : Icone + Fleche */}
                <div className="flex justify-between items-start mb-8">
                  <div 
                    className="p-3 rounded-xl transition-all duration-300 group-hover:scale-110"
                    style={{ backgroundColor: feature.bgGlow }}
                  >
                    <Icon 
                      className="w-6 h-6" 
                      style={{ color: feature.color }} 
                      strokeWidth={1.5}
                    />
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-t-muted group-hover:text-white transition-colors" />
                </div>

                {/* Contenu Texte */}
                <h3 className="text-2xl font-bold mb-3 uppercase tracking-wide font-sans text-white">
                  {t(feature.title)}
                </h3>
                <p className="text-t-text-sub text-sm leading-relaxed">
                  {t(feature.description)}
                </p>

                {/* Petite barre de progression décorative en bas */}
                <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/5">
                  <div 
                    className="h-full w-0 group-hover:w-full transition-all duration-700 ease-out"
                    style={{ backgroundColor: feature.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
