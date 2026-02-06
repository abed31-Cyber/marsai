import React from "react";
import { Calendar, Clock, MapPin, ArrowUpRight, Mic, Video } from "lucide-react";

export default function AgendaPreview() {
  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      
      {/* Décoration d'arrière-plan (lueur indigo) */}
      <div className="absolute right-0 bottom-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-6">
        
        {/* Titre */}
        <div className="mb-16">
          <span className="text-cyan-400 font-mono text-sm tracking-widest uppercase mb-2 block">
            /// Programmation
          </span>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            {t("Deux Journ\xE9es")} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">
              {t("D'Immersion")}
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* COLONNE GAUCHE */}
          <div className="space-y-8">
            
            {/* Bloc 1: Tables Rondes & Talks */}
            <div className="group relative p-8 rounded-2xl bg-[#09090b] border border-white/5 hover:border-cyan-500/30 transition-all duration-300">
              <div className="absolute inset-0 bg-cyan-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start gap-6">
                <div className="p-4 rounded-xl bg-cyan-900/10 text-cyan-400 group-hover:scale-105 transition-transform border border-cyan-500/10">
                  <Mic className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Tables Rondes & Talks</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Des échanges sans filtre sur l'éthique, le droit d'auteur et l'avenir des studios face à l'IA générative.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <Clock className="w-3 h-3" /> 10:00 - 12:30 • Grand Auditorium
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Bloc 2: Projections (NOUVEAU) */}
            <div className="group relative p-8 rounded-2xl bg-[#09090b] border border-white/5 hover:border-rose-500/30 transition-all duration-300">
              <div className="absolute inset-0 bg-rose-950/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-start gap-6">
                <div className="p-4 rounded-xl bg-rose-900/10 text-rose-400 group-hover:scale-105 transition-transform border border-rose-500/10">
                  <Film className="w-8 h-8" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Workshops Techniques</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Prenez le contrôle de ComfyUI, Runway et Pika. Sessions pratiques encadrées par des experts du prompt.
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-xs font-mono text-slate-500">
                      <Clock className="w-3 h-3" /> 14:00 - 18:00 • Labo Créatif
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
                alt="Mars Night" 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              
              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-purple-900/40 to-transparent mix-blend-multiply opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90" />

              {/* Contenu */}
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                <div className="mb-auto">
                  <span className="inline-block px-3 py-1 rounded bg-red-600 text-white text-xs font-bold uppercase tracking-wider mb-4 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                    Soirée de Clôture
                  </span>
                </div>

                <h3 className="text-4xl font-black text-white mb-2 uppercase italic">
                  Mars.A.I <br/> Night
                </h3>
                
                <div className="flex items-center gap-2 text-slate-300 mb-6 font-mono text-sm">
                  <Calendar className="w-4 h-4 text-purple-400" /> <span>15 JUIN</span>
                  <span className="mx-2">|</span>
                  <MapPin className="w-4 h-4 text-purple-400" /> <span>LE ROOFTOP</span>
                </div>

                <button className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-purple-400 hover:text-white transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                  <span>Réserver ma place</span>
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Note de bas de section */}
        <div className="mt-16 text-center border-t border-white/5 pt-8">
           <p className="text-slate-500 text-sm font-mono">
          * Programme préliminaire, sujet à modifications. Restez connectés pour les annonces officielles et les surprises de dernière minute !
           </p>
        </div>

      </div>
    </section>);

}