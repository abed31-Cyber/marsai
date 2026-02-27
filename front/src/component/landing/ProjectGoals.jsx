import React from "react";
import { User, Zap, Rocket } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSiteContent } from "../../context/SiteContentContext";
import { useScrollReveal, useStaggerReveal } from "../../hooks/useScrollReveal";

export default function ProjectGoals() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const objectivesData = siteData?.objectives || {};
  const sectionRef = useScrollReveal();
  const gridRef = useStaggerReveal();

  const defaultGoals = [
    {
      title: "L'HUMAIN AU CENTRE",
      description: t("Mettre l'humain au cœur de la création d'oeuvres générées par IA pour ne pas perdre l'émotion."),
      icon: User,
      color: "#f97316", // Orange
      border: "border-orange-500/20",
      glow: "group-hover:shadow-[0_0_30px_rgba(249,115,22,0.2)]"
    },
    {
      title: "CHALLENGE CRÉATIF",
      description: t("Challenger la créativité des participants grâce à un format très court de 60 secondes."),
      icon: Zap,
      color: "#00f2ff", // Cyan
      border: "border-cyan-500/20",
      glow: "group-hover:shadow-[0_0_30px_rgba(0,242,255,0.2)]"
    },
    {
      title: "FUTURS SOUHAITABLES",
      description: t("Mettre à profit la puissance de l'IA pour illustrer un thème: Imaginez des futurs souhaitables."),
      icon: Rocket,
      color: "#a855f7", // Violet
      border: "border-purple-500/20",
      glow: "group-hover:shadow-[0_0_30px_rgba(168,85,247,0.2)]"
    }
  ];

  const goals = (objectivesData.cards && objectivesData.cards.length > 0) 
    ? objectivesData.cards.map((card, i) => ({
        ...defaultGoals[i % 3], // Merge styles defaults based on index
        title: card.title,
        description: card.description
      })) 
    : defaultGoals;

  return (
    <section id="home-objectives" ref={sectionRef} className="relative w-full py-24 scroll-reveal" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      <div className="container mx-auto px-6">
        
        {/* Titre de section */}
        <div className="mb-16">
          {objectivesData.title ? (
             <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-2">
               {t(objectivesData.title)}
             </h2>
          ) : (
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-2">
                {t("Objectifs du")} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">
                {t("Festival")}
                </span>
            </h2>
          )}
          <div className="w-24 h-1 bg-white/10 rounded-full" />
        </div>

        {/* Grille des 3 cartes */}
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {goals.map((goal, index) => {
            const GoalIcon = goal.icon;
            return (
                <div 
                  key={index}
                  className={`stagger-item group relative p-8 bg-t-surface rounded-2xl border ${goal.border} hover:border-transparent transition-all duration-500 overflow-hidden`}
                >
                  <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${goal.glow}`} />
                  
                  <div className="relative z-10">
                    <div className="mb-6 p-3 bg-white/5 rounded-lg w-fit group-hover:bg-white/10 transition-colors">
                      <GoalIcon size={32} style={{ color: goal.color }} />
                    </div>
                    
                    <h3 className="text-xl font-bold mb-4 tracking-wide">{t(goal.title)}</h3>
                    <p className="text-t-text-sub leading-relaxed font-light">
                      {t(goal.description)}
                    </p>
                  </div>
                </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
