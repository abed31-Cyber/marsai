import React, { useEffect, useCallback } from "react";
import { useScrollContext } from "../../context/ScrollContext";
import { Calendar, Clock, ArrowUpRight, Mic, Video, Film, Trophy, Sparkles, MonitorPlay, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSiteContent } from "../../context/SiteContentContext";
import couronne from "../../../image/couronne.jpg";
import MarsByNight from "../../../image/MarsByNight.png";

export default function AgendaPreview() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const { agenda } = siteData;
  const { agendaRef } = useScrollContext();

  const triggerAnimation = useCallback(() => {
    if (agendaRef.current) {
      agendaRef.current.classList.add("animate-pulse");
      setTimeout(() => {
        agendaRef.current.classList.remove("animate-pulse");
      }, 800);
    }
  }, [agendaRef]);

  useEffect(() => {
    if (agendaRef.current) {
      agendaRef.current.triggerAnimation = triggerAnimation;
    }
  }, [agendaRef, triggerAnimation]);

  return (
    <section ref={agendaRef} className="relative w-full py-24 overflow-hidden" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      
      {/* Décoration d'arrière-plan */}
      <div className="absolute right-0 bottom-0 w-150 h-150 bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute left-0 top-1/3 w-96 h-96 bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6">

        {/* ─── TITRE SECTION ─── */}
        <div className="mb-16 text-center">
          <span className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-4 inline-flex items-center gap-2">
            <Calendar className="w-4 h-4" /> {t("Programmation")}
          </span>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            {t(agenda.titleLine1 || "Deux Journées")} <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-indigo-500">
              {t(agenda.titleLine2 || "D'Immersion")}
            </span>
          </h2>
        </div>

        {/* ─── GRILLE DES 4 CARTES (2×2 responsive) ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Carte 1 — Tables Rondes & Talks */}
          <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-cyan-500/30 transition-all duration-300">
            <div className="absolute inset-0 bg-cyan-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-start gap-6">
              <div className="shrink-0 p-4 rounded-xl bg-cyan-900/10 text-cyan-400 group-hover:scale-105 transition-transform border border-cyan-500/10">
                <Mic className="w-8 h-8" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{t(agenda.item1?.title || "Tables Rondes & Talks")}</h3>
                <p className="text-t-text-sub text-sm leading-relaxed mb-6 border-l-2 border-cyan-500/20 pl-4">
                  {t(agenda.item1?.desc || "Des échanges sans filtre...")}
                </p>
                <div className="bg-white/5 p-3 rounded-lg">
                  <p className="text-xs font-bold text-cyan-200 uppercase mb-1 flex items-center gap-2">
                    <Users className="w-3 h-3" /> {t("Publics Ciblés")}
                  </p>
                  <p className="text-xs text-t-text-sub">{t("Professionnels ICC & Étudiants")}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Carte 2 — Projections */}
          <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-rose-500/30 transition-all duration-300">
            <div className="absolute inset-0 bg-rose-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-start gap-6">
              <div className="shrink-0 p-4 rounded-xl bg-rose-900/10 text-rose-400 group-hover:scale-105 transition-transform border border-rose-500/10">
                <Film className="w-8 h-8" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{t(agenda.item2?.title || "Projections")}</h3>
                <p className="text-t-text-sub text-sm leading-relaxed mb-6 border-l-2 border-rose-500/20 pl-4">
                  {t(agenda.item2?.desc || "Une sélection pointue...")}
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

          {/* Carte 3 — Masterclasses */}
          <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-purple-500/30 transition-all duration-300">
            <div className="absolute inset-0 bg-purple-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-start gap-6">
              <div className="shrink-0 p-4 rounded-xl bg-purple-900/10 text-purple-400 group-hover:scale-105 transition-transform border border-purple-500/10">
                <MonitorPlay className="w-8 h-8" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{t(agenda.item3?.title || "Masterclasses")}</h3>
                <p className="text-t-text-sub text-sm leading-relaxed mb-4 border-l-2 border-purple-500/20 pl-4">
                  {t(agenda.item3?.desc || "Workshops pratiques...")}
                </p>
                <p className="flex items-center gap-2 text-xs font-mono text-purple-300">
                  <Clock className="w-3 h-3" /> {t("14:00 - 18:00 • Labo Créatif")}
                </p>
              </div>
            </div>
          </div>

          {/* Carte 4 — Demo Zone */}
          <div className="group relative p-8 rounded-2xl bg-t-surface border border-white/5 hover:border-indigo-500/30 transition-all duration-300">
            <div className="absolute inset-0 bg-indigo-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-start gap-6">
              <div className="shrink-0 p-4 rounded-xl bg-indigo-900/10 text-indigo-400 group-hover:scale-105 transition-transform border border-indigo-500/10">
                <Video className="w-8 h-8" strokeWidth={1.5} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-2xl font-bold text-white mb-3 uppercase tracking-tight">{t(agenda.item4?.title || "Demo Zone")}</h3>
                <p className="text-t-text-sub text-sm leading-relaxed border-l-2 border-indigo-500/20 pl-4">
                  {t(agenda.item4?.desc || "Découvrez les derniers outils...")}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* ─── BANDEAU PLEINE LARGEUR — REMISE DES MARS D'OR ─── */}
        <div className="relative mt-10 rounded-xl overflow-hidden group border border-amber-500/20">
          
          {/* Fond dégradé + texture */}
          <div className="absolute inset-0 bg-linear-to-r from-amber-950/30 via-t-surface to-amber-950/30" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10" />
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center gap-5 px-6 py-4">
            
            {/* Image couronne */}
            <div className="shrink-0 relative">
              <div className="absolute inset-0 bg-amber-400/20 rounded-full blur-xl pointer-events-none" />
              <img
                src={couronne}
                alt={t("Remise des Mars d'Or")}
                className="relative w-12 h-12 md:w-14 md:h-14 object-contain drop-shadow-[0_0_15px_rgba(245,158,11,0.4)] group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Contenu texte */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-amber-400 animate-pulse shrink-0" />
                <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">{t("Cérémonie de Clôture")}</span>
              </div>
              <h3 className="text-base md:text-lg font-black text-white uppercase tracking-tight leading-tight">
                {t(agenda.item5?.title || "Remise des Mars d'Or")}
              </h3>
              <p className="text-amber-200/50 text-xs leading-relaxed truncate md:whitespace-normal">
                {t(agenda.item5?.desc || "En présence d'un jury international...")}
              </p>
            </div>

            {/* Image droite */}
            <div className="shrink-0 relative">
                 <img src={MarsByNight} alt="Mars By Night" className="h-100 w-auto rounded-lg shadow-[0_0_15px_rgba(111,76,255,0.5)] border border-purple-500/30 object-cover" />
            </div>

            {/* Icône trophée */}
            <div className="shrink-0 p-2.5 rounded-full bg-linear-to-br from-amber-400 to-orange-600 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)] group-hover:scale-110 transition-transform duration-500">
              <Trophy className="w-5 h-5" strokeWidth={2} />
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
    </section>
  );
}
