import React from "react";
import { Play, Star, ArrowRight, Film } from "lucide-react";

export default function CompetitionPreview() {
  // Données Mock des films (inspirées de ton ambiance)
  const films = [
    {
      id: 1,
      title: "L'Écho du Silence",
      director: "Sarah Connor",
      category: "Sci-Fi / Drame",
      image: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2694&auto=format&fit=crop",
      rating: "4.8",
      tags: ["Gen-3", "Midjourney"]
    },
    {
      id: 2,
      title: "Terminus Océan",
      director: "Marc Z.",
      category: "Documentaire IA",
      image: "https://images.unsplash.com/photo-1614726365723-49cfae563b28?q=80&w=2574&auto=format&fit=crop",
      rating: "4.9",
      tags: ["Sora", "Runway"]
    },
    {
      id: 3,
      title: "Terra Nova",
      director: "Alice W.",
      category: "Expérimental",
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2672&auto=format&fit=crop",
      rating: "4.7",
      tags: ["Pika", "Udio"]
    }
  ];

  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      
      {/* Background Decor : Un léger spot lumineux orange pour rappeler la charte */}
      <div className="absolute left-[-10%] top-1/2 w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Play className="w-4 h-4 text-orange-500 fill-orange-500" />
              <span className="text-orange-500 font-mono text-sm tracking-widest uppercase">
                APERÇU SÉLECTION 
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white">
              Films en <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500">
                Compétition
              </span>
            </h2>
            <p>Découvrez une sélection d'oeuvres pionnères qui explorent les nouvelles frontières de l'imaginaire assisté par l'intelligence artificielle.</p>
          </div>

          <button className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors group">
            <span>VOIR TOUTE LA SÉLECTION</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-orange-500" />
          </button>
        </div>

        {/* --- Grille des Films --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {films.map((film) => (
            <div 
              key={film.id}
              className="group relative rounded-2xl overflow-hidden bg-[#09090b] border border-white/5 hover:border-orange-500/50 transition-all duration-500 hover:-translate-y-2"
            >
              {/* Image Container */}
              <div className="relative h-[400px] w-full overflow-hidden">
                <img 
                  src={film.image} 
                  alt={film.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Overlay Gradient (Sombre en bas) */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent opacity-90" />
                
                {/* Play Button (Appears on Hover) */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
                    <Play className="w-6 h-6 text-white fill-white ml-1" />
                  </div>
                </div>

                {/* Tags Techniques (Top Right) */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
                  {film.tags.map((tag, idx) => (
                    <span key={idx} className="px-2 py-1 rounded bg-black/60 backdrop-blur text-[10px] font-mono border border-white/10 text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Contenu Info (Bas de carte) */}
              <div className="absolute bottom-0 left-0 w-full p-6">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-orange-400 text-xs font-bold uppercase tracking-wider">
                    {film.category}
                  </span>
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Star className="w-3 h-3 fill-yellow-400" />
                    <span className="text-xs font-bold">{film.rating}</span>
                  </div>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-orange-400 transition-colors">
                  {film.title}
                </h3>
                <p className="text-slate-400 text-sm">
                  de {film.director}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Bouton Mobile uniquement */}
        <div className="mt-8 md:hidden text-center">
          <button className="w-full py-4 border border-white/10 rounded-full hover:bg-white/5 text-white transition-colors flex items-center justify-center gap-2">
            <span>Voir toute la sélection</span>
            <ArrowRight className="w-4 h-4 text-orange-500" />
          </button>
        </div>

      </div>
    </section>
  );
}