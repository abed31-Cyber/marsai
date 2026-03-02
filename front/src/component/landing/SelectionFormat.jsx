import React from "react";
import { Clock, Film, Users, Trophy, Cpu, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useSiteContent } from "../../context/SiteContentContext";
import { useScrollReveal, useStaggerReveal } from "../../hooks/useScrollReveal";

const normalizeStepToken = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const STEP_TITLE_ALIASES = {
  "appel a project": "APPEL À PROJETS",
  "appel a projets": "APPEL À PROJETS",
  "selection": "SÉLECTION",
  "diffusuoon digital": "DIFFUSION DIGITALE",
  "diffusion digitale": "DIFFUSION DIGITALE",
  "ceremonie": "CÉRÉMONIE",
};

export default function SelectionFormat() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const selectionData = siteData?.selectionFormat || {};
  const sectionRef = useScrollReveal();
  const gridRef = useStaggerReveal();
  const translateStepTitle = (rawTitle) => {
    const title = String(rawTitle ?? "").trim();
    if (!title) return "";
    const canonical = STEP_TITLE_ALIASES[normalizeStepToken(title)] || title;
    return t(canonical);
  };

  const defaultSteps = [
    {
      id: "01",
      label: "2 MOIS",
      title: "APPEL À PROJETS",
      desc: t("Ouverture des soumissions internationales via la plateforme dédiée."),
      icon: Clock,
      color: "#3b82f6" // Bleu
    },
    {
      id: "02",
      label: "50 FILMS",
      title: "SÉLECTION",
      desc: t("Le comité IA & Humain retient les œuvres les plus innovantes."),
      icon: Film,
      color: "#a855f7" // Violet
    },
    {
      id: "03",
      label: "WEB & RS",
      title: "DIFFUSION DIGITALE",
      desc: t("VISIBILÉ MONDIALE VIA LES RESEAUX SOCIAUX ET PLATEFORMES."),
      icon: Users,
      color: "#ec4899" // Rose
    },
    {
      id: "04",
      label: "FESTIVAL",
      title: "CÉRÉMONIE",
      desc: t("Projection grand format à Marseille et remise des Mars d'Or."),
      icon: Trophy,
      color: "#f97316" // Orange
    }
  ];

  const steps = (selectionData.steps && selectionData.steps.length > 0)
    ? selectionData.steps.map((step, i) => ({
        ...defaultSteps[i % 4], // Merge styles
        label: step.label,
        title: step.title,
        desc: step.desc,
        id: defaultSteps[i % 4].id // Keep original ID/Icon/Color
    }))
    : defaultSteps;

  return (
    <section ref={sectionRef} className="relative w-full py-24 overflow-hidden scroll-reveal" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      <div className="container mx-auto px-6">
        
        {/* Titre */}
        <div className="text-center mb-20">
          <span className="text-t-primary font-mono text-sm tracking-widest uppercase mb-2 inline-flex items-center gap-2">
            <Cpu className="w-4 h-4" /> {t("Processus")}
          </span>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            {t("Format de la")} <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-t-primary to-blue-500">
              {t("Sélection")}
            </span>
          </h2>
          {selectionData.text && (
             <p className="max-w-2xl mx-auto text-t-text-sub mt-6 leading-relaxed text-lg">
               {t(selectionData.text)}
             </p>
          )}
        </div>

        {/* Timeline Container */}
        <div className="relative">
          
          {/* Ligne de connexion (Visible uniquement sur Desktop) */}
          <div className="hidden md:block absolute top-12 left-0 w-full h-1 bg-white/10 rounded-full">
            <div className="absolute top-0 left-0 h-full w-3/4 bg-linear-to-r from-blue-500 via-purple-500 to-orange-500 opacity-50 blur-[2px]" />
          </div>

            <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="stagger-item relative flex flex-col items-center text-center group">
                  
                  {/* Point de connexion (Le "Node") */}
                  <div 
                    className="relative z-10 w-24 h-24 rounded-full bg-t-surface border border-white/10 flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:border-white/30"
                    style={{ boxShadow: `0 0 0 4px #050505` }} // Contour pour couper la ligne
                  >
                    {/* Cercle coloré intérieur */}
                    <div 
                      className="absolute inset-2 rounded-full opacity-20 group-hover:opacity-40 transition-opacity duration-500"
                      style={{ background: step.color }}
                    />
                    <Icon className="w-8 h-8 relative z-20" style={{ color: step.color }} strokeWidth={1.5} />
                    
                    {/* Petit badge numéro */}
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-t-elevated border border-white/10 flex items-center justify-center text-xs font-mono text-t-text-sub">
                      {step.id}
                    </div>
                  </div>

                  {/* Contenu Texte */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold font-mono tracking-widest" style={{ color: step.color }}>
                      {t(step.label)}
                    </span>
                    <h3 className="text-xl font-bold text-white uppercase">
                      {translateStepTitle(step.title)}
                    </h3>
                    <p className="text-sm text-t-text-sub leading-relaxed max-w-50 mx-auto">
                      {t(step.desc)}
                    </p>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
        
        {/* Bouton Participer */}
        <div className="mt-16 flex justify-center w-full">
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-4 bg-blue-500 text-white font-bold rounded-full hover:bg-orange-600 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all duration-300 flex items-center justify-center gap-2"
          >
            <span>{t("PARTICIPER MAINTENANT")}</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
   
    </section>
  );
}
