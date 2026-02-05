import React from "react";
import { Calendar, Clock, MapPin, ArrowUpRight, Mic, Video } from "lucide-react";
import { t } from "@i18n";

export default function AgendaPreview() {
  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      
      {/* Décoration d'arrière-plan (lueur indigo) */}
      <div className="absolute right-0 bottom-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-6">
        
        {/* Titre */}
        <div className="mb-16">
          <span className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-2 block">
            {t("/// Programmation")}
          </span>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            {t("Deux Journ\xE9es")} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">
              {t("D'Immersion")}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* COLONNE GAUCHE : LISTE DES CONFÉRENCES (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Conférence 1 */}
            <div className="group p-6 rounded-2xl bg-[#09090b] border border-white/5 hover:border-cyan-500/30 transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-cyan-900/20 text-cyan-400 group-hover:scale-110 transition-transform">
                  <Mic className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">{t("Tables Rondes & Talks")}</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    {t("Des \xE9changes sans filtre sur l'\xE9thique, le droit d'auteur et l'avenir des studios face \xE0 l'IA g\xE9n\xE9rative.")}
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <Clock className="w-3 h-3" /> {t("10:00 - 12:30 \u2022 Grand Auditorium")}
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Conférence 2 */}
            <div className="group p-6 rounded-2xl bg-[#09090b] border border-white/5 hover:border-purple-500/30 transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-purple-900/20 text-purple-400 group-hover:scale-110 transition-transform">
                  <Video className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">{t("Workshops Techniques")}</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    {t("Prenez le contr\xF4le de ComfyUI, Runway et Pika. Sessions pratiques encadr\xE9es par des experts du prompt.")}
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <Clock className="w-3 h-3" /> {t("14:00 - 18:00 \u2022 Labo Cr\xE9atif")}
                    </li>
                  </ul>
                </div>
              </div>
            </div>

          </div>

          {/* COLONNE DROITE : MARS NIGHT HIGHLIGHT (5 cols) */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[400px] rounded-3xl overflow-hidden group border border-white/10">
              
              {/* Image de fond (Soirée) */}
              <img
                src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2670&auto=format&fit=crop"
                alt={t("Mars Night")}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

              
              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-purple-900/40 to-transparent mix-blend-multiply opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90" />

              {/* Contenu */}
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                <div className="mb-auto">
                  <span className="inline-block px-3 py-1 rounded bg-red-600 text-white text-xs font-bold uppercase tracking-wider mb-4 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                    {t("Soir\xE9e de Cl\xF4ture")}
                  </span>
                </div>

                <h3 className="text-4xl font-black text-white mb-2 uppercase italic">
                  {t("Mars.A.I")} <br /> {t("Night")}
                </h3>
                
                <div className="flex items-center gap-2 text-slate-300 mb-6 font-mono text-sm">
                  <Calendar className="w-4 h-4 text-purple-400" /> <span>{t("15 JUIN")}</span>
                  <span className="mx-2">{t("|")}</span>
                  <MapPin className="w-4 h-4 text-purple-400" /> <span>{t("LE ROOFTOP")}</span>
                </div>

                <button className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-purple-400 hover:text-white transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                  <span>{t("R\xE9server ma place")}</span>
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>);

}