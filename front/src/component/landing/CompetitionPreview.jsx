<<<<<<< HEAD
import React, { useRef } from "react";
import { Play, Star, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export default function CompetitionPreview() {
  const scrollRef = useRef(null);

  // --- LOGIQUE DE DÉFILEMENT INFINI ---
  const scroll = (direction) => {
    const container = scrollRef.current;
    
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      // On récupère la largeur d'une carte (ou une valeur fixe approximative)
      // Ici 400px + 24px de gap = 424px environ
      const scrollAmount = 420; 

      if (direction === "left") {
        // Si on est tout au début (ou presque), on part à la fin
        if (scrollLeft <= 10) {
          container.scrollTo({ left: scrollWidth, behavior: "smooth" });
        } else {
          container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
        }
      } else {
        // Si on est arrivé à la fin (scrollLeft + la largeur visible = largeur totale)
        // On prend une petite marge de 10px pour les arrondis
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          // HOP ! Retour au début (Boucle)
          container.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          container.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
      }
    }
  };

  const films = [
    { id: 1, title: "L'Écho du Silence", director: "Sarah Connor", category: "Sci-Fi", image: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2694&auto=format&fit=crop", rating: "4.8" },
    { id: 2, title: "Terminus Océan", director: "Marc Z.", category: "Docu-IA", image: "https://images.unsplash.com/photo-1614726365723-49cfae563b28?q=80&w=2574&auto=format&fit=crop", rating: "4.9" },
    { id: 3, title: "Terra Nova", director: "Alice W.", category: "Expérimental", image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2672&auto=format&fit=crop", rating: "4.7" },
    { id: 4, title: "Synthetic Soul", director: "Dav I.D", category: "Drame", image: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=2670&auto=format&fit=crop", rating: "4.5" },
    { id: 5, title: "Glitch Memories", director: "K. R.", category: "Animation", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop", rating: "4.9" },
    { id: 6, title: "Deep Fake Love", director: "J. Doe", category: "Romance", image: "https://images.unsplash.com/photo-1614728853913-1e3258e1ca06?q=80&w=2574&auto=format&fit=crop", rating: "4.6" },
  ];
=======
import React from "react";
import { Play, Star, ArrowRight, Film } from "lucide-react";
import { t } from "@i18n";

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
  }];

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b

  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute left-[-10%] top-1/2 w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6 relative">
        
        {/* --- Header Section --- */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Play className="w-4 h-4 text-orange-500 fill-orange-500" />
              <span className="text-orange-500 font-mono text-sm tracking-widest uppercase">
                {t("S\xE9lection Officielle")}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white">
              {t("Films en")} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500">
                {t("Comp\xE9tition")}
              </span>
            </h2>
          </div>

<<<<<<< HEAD
          {/* Boutons de Navigation (Desktop) - AVEC LA NOUVELLE LOGIQUE */}
          <div className="hidden md:flex gap-4">
            <button 
              onClick={() => scroll("left")} 
              className="p-3 rounded-full border border-white/10 hover:bg-white hover:text-black transition-all active:scale-95"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={() => scroll("right")} 
              className="p-3 rounded-full border border-white/10 hover:bg-white hover:text-black transition-all active:scale-95"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* --- CARROUSEL SCROLLABLE --- */}
        <div 
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-12"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} 
        >
          {films.map((film) => (
            <div 
              key={film.id}
              className="min-w-[300px] md:min-w-[400px] snap-center group relative rounded-2xl overflow-hidden bg-[#09090b] border border-white/5 hover:border-orange-500/50 transition-all duration-500"
            >
              {/* Image Container */}
              <div className="relative h-[500px] w-full overflow-hidden">
                <img 
                  src={film.image} 
                  alt={film.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
=======
          <button className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors group">
            <span>{t("Voir toute la s\xE9lection")}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-orange-500" />
          </button>
        </div>

        {/* --- Grille des Films --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {films.map((film) =>
          <div
            key={film.id}
            className="group relative rounded-2xl overflow-hidden bg-[#09090b] border border-white/5 hover:border-orange-500/50 transition-all duration-500 hover:-translate-y-2">

              {/* Image Container */}
              <div className="relative h-[400px] w-full overflow-hidden">
                <img
                src={film.image}
                alt={film.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-90" />
                
                {/* Play Button */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 text-white fill-white ml-1" />
                  </div>
                </div>
<<<<<<< HEAD
=======

                {/* Tags Techniques (Top Right) */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
                  {film.tags.map((tag, idx) =>
                <span key={idx} className="px-2 py-1 rounded bg-black/60 backdrop-blur text-[10px] font-mono border border-white/10 text-slate-300">
                      {tag}
                    </span>
                )}
                </div>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </div>

              {/* Info Film Overlay */}
              <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black to-transparent">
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
                  {t("de")} {film.director}
                </p>
              </div>
            </div>
<<<<<<< HEAD
          ))}

          {/* Carte finale "Voir tout" */}
          <div className="min-w-[200px] flex items-center justify-center snap-center">
             <button className="flex flex-col items-center gap-4 group">
                <div className="w-16 h-16 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-orange-500 group-hover:border-orange-500 transition-all">
                  <ArrowRight className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-bold uppercase tracking-widest text-white">Voir tout</span>
             </button>
          </div>

        </div>

        {/* Dégradé de fin (mobile) */}
        <div className="absolute top-0 right-0 h-full w-32 bg-gradient-to-l from-[#050505] to-transparent pointer-events-none md:hidden" />
=======
          )}
        </div>

        {/* Bouton Mobile uniquement */}
        <div className="mt-8 md:hidden text-center">
          <button className="w-full py-4 border border-white/10 rounded-full hover:bg-white/5 text-white transition-colors flex items-center justify-center gap-2">
            <span>{t("Voir toute la s\xE9lection")}</span>
            <ArrowRight className="w-4 h-4 text-orange-500" />
          </button>
        </div>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b

      </div>
    </section>);

}