import React from "react";
import { Play, ArrowRight, ChevronDown } from "lucide-react";
import MarsBackground from "./MarsBackground";

export default function HeroSection() {
  return (
    <section className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden bg-[#050505] text-white font-sans">
      
      {/* --- 1. Background Elements (Ambiance) --- */}
      {/* Image de fond (Placeholder à remplacer par ton image/vidéo réelle) */}
      <div className="absolute inset-0 z-0">
        <MarsBackground />
        {/* Overlay dégradé pour fondre l'image dans le noir */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/30 via-[#050505]/60 to-[#050505]" />
      </div>

      {/* Effets de lumière (Glows) */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* --- 2. Contenu Principal --- */}
      <div className="relative z-10 container mx-auto px-6 pt-20 flex flex-col items-center text-center">
        
        {/* Badge Édition */}
        <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-[#00f2ff] animate-pulse" />
          <span className="text-xs font-mono text-slate-300 tracking-widest uppercase">
            Édition 2026 • Marseille
          </span>
        </div>

        {/* Grand Titre */}
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-4 leading-none">
          MARS
          <span className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] bg-clip-text text-transparent ml-2">
            AI
          </span>
        </h1>

        {/* Sous-titre */}
        <p className="text-lg md:text-2xl text-slate-300 font-light tracking-wide max-w-2xl mb-10">
          L'ère de la narration générative. <br className="hidden md:block" />
          Le premier festival mondial dédié au cinéma synthétique.
        </p>

        {/* Boutons d'action (CTA) */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <button className="w-full sm:w-auto px-8 py-4 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform duration-300 flex items-center justify-center gap-2 group">
            <Play className="w-5 h-5 fill-black group-hover:fill-purple-600 transition-colors" />
            <span>Voir le Teaser</span>
          </button>
          
          <button className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-full text-white font-medium hover:bg-white/10 hover:border-white/30 transition-all duration-300 flex items-center justify-center gap-2 group">
            <span>Soumettre un film</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Scroll Indicator */}
        <div className="mt-16 animate-bounce">
          <ChevronDown className="w-8 h-8 text-slate-500" />
        </div>
      </div>

      {/* --- 3. Barre de Statistiques (Bas de page) --- */}
      <div className="relative z-10 w-full mt-auto border-t border-white/10 bg-black/40 backdrop-blur-md">
        <div className="container mx-auto px-6 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/5">
            {/* Stat 1 */}
            <div className="flex flex-col items-center">
              <span className="text-4xl md:text-5xl font-bold text-white mb-1 font-mono tracking-tighter">
                600
              </span>
              <span className="text-xs text-[#00f2ff] uppercase tracking-widest font-medium">
                Films Soumis
              </span>
            </div>
            
            {/* Stat 2 */}
            <div className="flex flex-col items-center">
              <span className="text-4xl md:text-5xl font-bold text-white mb-1 font-mono tracking-tighter">
                120
              </span>
              <span className="text-xs text-[#a855f7] uppercase tracking-widest font-medium">
                Heures de Live
              </span>
            </div>

            {/* Stat 3 */}
            <div className="flex flex-col items-center">
              <span className="text-4xl md:text-5xl font-bold text-white mb-1 font-mono tracking-tighter">
                50
              </span>
              <span className="text-xs text-[#ec4899] uppercase tracking-widest font-medium">
                Pays Représentés
              </span>
            </div>

            {/* Stat 4 */}
            <div className="flex flex-col items-center">
              <span className="text-4xl md:text-5xl font-bold text-white mb-1 font-mono tracking-tighter">
                50
              </span>
              <span className="text-xs text-emerald-400 uppercase tracking-widest font-medium">
                Speakers IA
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}