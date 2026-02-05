import React from "react";
import { ArrowRight, Info, Sparkles, Clock, Ticket, Users, Eye } from "lucide-react";
import MarsBackground from "./MarsBackground";
import affichemarsAi from "../../../image/affichemarsAi.png";

export default function HeroSection() {
  return (
    <section className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden bg-[#050505] text-white font-sans">

      {/* --- ZONE D'ARRIÈRE-PLAN HYBRIDE --- */}

      {/* LAYER 1 : L'Image statique de Marseille */}
      <div className="absolute inset-0 z-0">
        <img
          src={affichemarsAi}
          alt="Marseille Futuriste"
          className="w-full h-full object-cover scale-105" // scale-105 pour un léger effet de zoom si tu animes plus tard
        />
      </div>

      {/* LAYER 2 : Le Dégradé Sombre (CRUCIAL pour la lisibilité) */}
      {/* Il est plus sombre en bas pour que le texte et les boutons ressortent bien */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[#050505] via-[#050505]/80 to-[#050505]/50" />

      {/* LAYER 3 (Optionnel) : L'animation Three.js pour le mouvement */}
      {/* On utilise mix-blend-screen et une faible opacité pour que les particules s'ajoutent à l'image sans la cacher */}
      <div className="absolute inset-0 z-[2] opacity-40 mix-blend-screen pointer-events-none">
        <MarsBackground />
      </div>


      {/* --- CONTENU PRINCIPAL (Rien ne change ici) --- */}
      <div className="relative z-10 container mx-auto px-6 pt-20 flex flex-col items-center text-center">

        {/* Petit Tag au dessus */}
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 bg-red-500/10 backdrop-blur-sm shadow-[0_0_15px_rgba(249,115,22,0.2)]">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <Sparkles className="w-4 h-4 text-red-400" />
          <span className="text-xs font-mono text-red-400 tracking-widest uppercase">
            FESTIVAL INTERNATIONAL DU FILM IA
          </span>
        </div>

        {/* Titre */}
        <h1
          className="font-black tracking-tighter mb-6 leading-[1.1] drop-shadow-2xl"
          style={{ fontSize: 'clamp(3rem, 6vw, 8rem)' }}
        >
          IMAGINEZ DES <br></br>FUTURS <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-500 to-purple-500">
            SOUHAITABLES
          </span>
        </h1>

        {/* Sous-titre */}
        <p className="text-lg md:text-xl text-slate-200 font-medium tracking-wide max-w-3xl mb-10 leading-relaxed drop-shadow-md">
          Le festival de courts-métrage de 60 secondes réalisés par IA. <br />
          2 jours d'immersion au coeur de Marseille.
        </p>

        {/* Boutons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <button className="w-full sm:w-auto px-8 py-4 bg-orange-500 text-white font-bold rounded-full hover:bg-orange-600 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all duration-300 flex items-center justify-center gap-2">
            <span>PARTICIPER MAINTENANT</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button className="w-full sm:w-auto px-8 py-4 bg-black/30 border border-white/20 backdrop-blur-md rounded-full text-white font-medium hover:bg-white/10 hover:border-white/40 transition-all duration-300 flex items-center justify-center gap-2">
            <Info className="w-5 h-5" />
            <span>En savoir plus</span>
          </button>
        </div>

      </div>
     
      {/* --- Bandeau du bas (Adapté pour plus de contraste) --- */}
      <div className="relative z-10 w-full mt-auto border-t border-white/10 bg-black/60 backdrop-blur-xl">
       {/* --- Section Info Ajoutée --- */}
      <div className="relative z-10 container mx-auto px-6 mt-10 mb-6 flex flex-col items-center text-center">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2 uppercase">
          LE PROJET <span className="text-red-500">MARS.A.I</span>
        </h2>
        <p className="text-sm md:text-base text-slate-300 font-mono max-w-2xl">
          UN ÉVÉNEMENT HYBRIDE UNIQUE EN EUROPE, RÉUNISSANT LES PLUS GRANDS EXPERTS DE L'IA ET DE LA CRÉATION CINÉMATOGRAPHIQUE.
        </p>
      </div>
        <div className="container mx-auto px-6 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Carte 1 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-red-400 font-mono text-sm uppercase flex items-center gap-2">
                <Clock className="w-4 h-4" /> Durée
              </h3>
              <p className="text-5xl font-bold text-white">1 minute</p>
              <p className="text-xs text-slate-300">
                FORMAT ULTRA-COURT<br />
                POUR MAXIMISER<br />
                L'IMPACT CREATIF.
              </p>
            </div>
            {/* Carte 2 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-cyan-400 font-mono text-sm uppercase flex items-center gap-2">
                <Ticket className="w-4 h-4" /> Accès
              </h3>
              <p className="text-2xl font-bold text-white">GRATUIT</p>
              <p className="text-xs text-slate-300">CONFERENCES ET<br />WORKSHOPS <br>
              </br>ACCESSIBLES A TOUS
              </p>
            </div>
            {/* Carte 3 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-purple-400 font-mono text-sm uppercase flex items-center gap-2">
                <Users className="w-4 h-4" /> Public
              </h3>
              <p className="text-2xl font-bold text-white">POUR TOUS</p>
              <p className="text-xs text-slate-300">PROFESSIONNELS, <br></br>ETUDIANT ET CURIEUX</p>
            </div>
            {/* Carte 4 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-pink-400 font-mono text-sm uppercase flex items-center gap-2">
                <Eye className="w-4 h-4" /> Vision
              </h3>
              <p className="text-2xl font-bold text-white">EXPERTISE</p>
              <p className="text-xs text-slate-300">RENCONTREZ LES LEADERS <br></br>MONDIAUX DE L'IA</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}