import React, { useEffect, useCallback } from "react";
import { useScrollContext } from "../../context/ScrollContext";
import { Calendar, Clock, MapPin, ArrowUpRight, Mic, Video, Film, Trophy, Sparkles, MonitorPlay, Users } from "lucide-react";
import { t } from "@i18n";
import { useSiteContent } from "../../context/SiteContentContext";

export default function AgendaPreview() {
  const { siteData } = useSiteContent();
  const { agenda } = siteData;
  const { agendaRef } = useScrollContext();

  // Animation personnalisée déclenchée par le scroll
  const triggerAnimation = useCallback(() => {
    // Ajoutez ici votre logique d’animation (par exemple, ajouter une classe CSS temporaire)
    if (agendaRef.current) {
      agendaRef.current.classList.add("animate-pulse");
      setTimeout(() => {
        agendaRef.current.classList.remove("animate-pulse");
      }, 800);
    }
  }, [agendaRef]);

  // Expose la méthode d’animation sur la ref pour le contexte
  useEffect(() => {
    if (agendaRef.current) {
      agendaRef.current.triggerAnimation = triggerAnimation;
    }
  }, [agendaRef, triggerAnimation]);

  return (
    <section ref={agendaRef} className="relative w-full py-24 overflow-hidden" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      
      {/* Décoration d'arrière-plan (lueur indigo) */}
      <div className="absolute right-0 bottom-0 w-150 h-150 bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-6">
        
        {/* Titre */}
        <div className="mb-16">
          <span className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-2 inline-flex items-center gap-2">
            <Calendar className="w-4 h-4" /> {t("Programmation")}
          </span>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            {agenda.titleLine1 || t("Deux Journées")} <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-indigo-500">
              {agenda.titleLine2 || t("D'Immersion")}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* COLONNE GAUCHE */}
          <div className="space-y-8">
            
            {/* Bloc 1: Tables Rondes & Talks */}
            <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-cyan-500/30 transition-all duration-300">
              <div className="absolute inset-0 bg-cyan-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start gap-6">
                <div className="p-4 rounded-xl bg-cyan-900/10 text-cyan-400 group-hover:scale-105 transition-transform border border-cyan-500/10">
                  <Mic className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{agenda.item1?.title || t("Tables Rondes & Talks")}</h3>
                  <p className="text-t-text-sub text-sm leading-relaxed mb-6 border-l-2 border-cyan-500/20 pl-4">
                    {agenda.item1?.desc || t("Des échanges sans filtre...")}
                  </p>
                  
                  <div className="space-y-3">
                    <div className="bg-white/5 p-3 rounded-lg">
                      <p className="text-xs font-bold text-cyan-200 uppercase mb-1 flex items-center gap-2">
                        <Users className="w-3 h-3" /> {t("Publics Ciblés")}
                      </p>
                      <p className="text-xs text-t-text-sub">{t("Professionnels ICC & Étudiants")}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bloc 2: Projections (NOUVEAU) */}
            <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-rose-500/30 transition-all duration-300">
              <div className="absolute inset-0 bg-rose-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start gap-6">
                <div className="p-4 rounded-xl bg-rose-900/10 text-rose-400 group-hover:scale-105 transition-transform border border-rose-500/10">
                  <Film className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{agenda.item2?.title || t("Projections")}</h3>
                  <p className="text-t-text-sub text-sm leading-relaxed mb-6 border-l-2 border-rose-500/20 pl-4">
                     {agenda.item2?.desc || t("Une sélection pointue...")}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 p-3 rounded-lg bg-black/40 border border-white/5">
                      <span className="text-xs font-black text-rose-500 uppercase tracking-widest">{t("En Compétition")}</span>
                      <span className="text-sm font-medium text-white">{t("Sélection Officielle")}</span>
                    </div>
                    <div className="flex flex-col gap-1 p-3 rounded-lg bg-black/40 border border-white/5">
                      <span className="text-xs font-black text-t-muted uppercase tracking-widest">{t("Hors Compétition")}</span>
                      <span className="text-sm font-medium text-white">{t("Découvertes")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* COLONNE DROITE */}
          <div className="space-y-8">

            {/* Bloc 3: Workshops (Masterclasses) */}
            <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-purple-500/30 transition-all duration-300">
              <div className="absolute inset-0 bg-purple-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start gap-6">
                <div className="p-4 rounded-xl bg-purple-900/10 text-purple-400 group-hover:scale-105 transition-transform border border-purple-500/10">
                  <MonitorPlay className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{agenda.item3?.title || t("Masterclasses")}</h3>
                  <p className="text-t-text-sub text-sm leading-relaxed mb-4 border-l-2 border-purple-500/20 pl-4">
                   {agenda.item3?.desc || t("Workshops pratiques...")}
                  </p>
                  <p className="flex items-center gap-2 text-xs font-mono text-purple-300">
                    <Clock className="w-3 h-3" /> {t("14:00 - 18:00 • Labo Créatif")}
                  </p>
                </div>
              </div>
            </div>

            {/* Bloc 4: Demo Zone */}
            <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-indigo-500/30 transition-all duration-300">
              <div className="absolute inset-0 bg-indigo-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start gap-6">
                <div className="p-4 rounded-xl bg-indigo-900/10 text-indigo-400 group-hover:scale-105 transition-transform border border-indigo-500/10">
                  <Video className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{agenda.item4?.title || t("Demo Zone")}</h3>
                  <p className="text-t-text-sub text-sm leading-relaxed border-l-2 border-indigo-500/20 pl-4">
                    {agenda.item4?.desc || t("Découvrez les derniers outils...")}
                  </p>
                </div>
              </div>
            </div>

            {/* Bloc 5: Remise des Prix (NOUVEAU) */}
            <div className="relative p-8 rounded-2xl bg-linear-to-br from-t-surface to-amber-950/20 border border-amber-500/20 overflow-hidden group">
              {/* Effets de lumière */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-500/10 rounded-full blur-[50px] pointer-events-none" />
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10" />

              <div className="relative flex items-center gap-6 z-10">
                <div className="p-4 rounded-full bg-linear-to-br from-amber-400 to-orange-600 text-black shadow-[0_0_20px_rgba(245,158,11,0.3)] group-hover:scale-110 transition-transform duration-500">
                  <Trophy className="w-8 h-8" strokeWidth={2} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                    <span className="text-xs font-bold text-amber-500 uppercase tracking-widest">{t("Cérémonie de Clôture")}</span>
                  </div>
                  <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">
                    {agenda.item5?.title || t("Remise des Mars d'Or")}
                  </h3>
                  <p className="text-amber-200/60 text-sm leading-relaxed">
                    {agenda.item5?.desc || t("En présence d'un jury international...")}
                  </p>
                </div>
                <ArrowUpRight className="w-6 h-6 text-amber-500/50 group-hover:text-amber-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
              </div>
            </div>

          </div>

        </div>

        {/* Note de bas de section */}
        <div className="mt-16 text-center border-t border-white/5 pt-8">
           <p className="text-t-muted text-sm font-mono">
          * {t("Programme préliminaire, sujet à modifications. Restez connectés pour les annonces officielles et les surprises de dernière minute !")}
           </p>
        </div>

      </div>
    </section>);

}
