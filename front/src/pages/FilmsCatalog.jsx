import React, { useState } from "react";
import { Link } from "react-router";
import { Play, Filter, Shuffle, Trophy, Film } from "lucide-react";
import { filmsData } from "../data/Film";
import Footer from "../component/layout/Footer"; // Et ton Footer
import FilmDetail from "./FilmDetail";


/**
 * @params {}
 * @returns 
 */





// fonction qui génère une liste de catégories uniques à partir des films
export default function FilmsCatalog() {
  // --- PAGINATION LOGIC ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Calcul des index page actuelle multiplié par le nombre d'items par page pour trouver les index de début et de fin de la tranche de films à afficher
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentFilms = filmsData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filmsData.length / itemsPerPage);

  // fonction qui redirige vers une page de film aléatoire en générant un ID aléatoire et en construisant l'URL correspondante
  const handleRandomVideo = () => {
    const randomId = Math.floor(Math.random() * filmsData.length) + 1;
    window.location.href = `/film/${randomId}`;
  };

  // Scroll vers le haut de la page lors du changement de page pour une meilleure expérience utilisateur,
  //  en utilisant la fonction window.scrollTo pour faire défiler la fenêtre vers les coordonnées
  //  (0, 0) qui correspondent au coin supérieur gauche de la page.
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
   
      {/* Header Page */}
      <div className="pt-32 pb-12 container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <span className="text-orange-500 font-mono text-sm tracking-widest uppercase mb-2 flex items-center gap-2">
              <Film className="w-4 h-4" /> Catalogue 2026
            </span>
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
              La Sélection <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-purple-600">
                Officielle
              </span>
            </h1>
          </div>

          {/* Actions (Random + Palmarès) */}
          <div className="flex gap-4">
             <button 
                onClick={handleRandomVideo}
                className="px-6 py-3 rounded-full border border-white/10 hover:bg-white/10 flex items-center gap-2 transition-all group"
             >
                <Shuffle className="w-4 h-4 text-purple-400 group-hover:rotate-180 transition-transform duration-500" />
                <span className="font-bold text-sm">Aléatoire</span>
             </button>
             
             {/* Lien vers Palmarès (CA 4) */}
             <Link 
                to="/winners"
                className="px-6 py-3 rounded-full bg-orange-500 hover:bg-orange-600 flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)]"
             >
                <Trophy className="w-4 h-4" />
                <span className="font-bold text-sm">Le Palmarès</span>
             </Link>
          </div>
        </div>

        {/* --- GRILLE DES FILMS (CA 1) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {currentFilms.map((film) => (
            <Link 
              to={`/film/${film.id}`} 
              key={film.id}
              className="group relative block bg-[#09090b] rounded-2xl overflow-hidden border border-white/5 hover:border-orange-500/50 transition-all duration-300 hover:-translate-y-1"
            >
              {/* Image */}
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={film.thumbnail} 
                  alt={film.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                
                {/* Play Icon Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/30 flex items-center justify-center">
                     <Play className="w-5 h-5 fill-white text-white ml-1" />
                  </div>
                </div>

                <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur rounded text-[10px] font-mono border border-white/10">
                  {film.duration}
                </div>
              </div>

              {/* Contenu */}
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                   <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{film.category}</span>
                   <span className="text-xs text-slate-500">{film.year}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-1 line-clamp-1 group-hover:text-orange-500 transition-colors">
                  {film.title}
                </h3>
                <p className="text-sm text-slate-400">de {film.director}</p>
                
                {/* Outils IA utilisés */}
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                  <span>GEN:</span>
                  <span className="px-1.5 py-0.5 rounded bg-white/5 text-slate-300">{film.aiDetails.visuals}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* --- PAGINATION CONTROLS --- */}
        <div className="mt-16 flex justify-center items-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i + 1}
              onClick={() => paginate(i + 1)}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm border transition-all ${
                currentPage === i + 1
                  ? "bg-orange-500 border-orange-500 text-white shadow-[0_0_15px_rgba(249,115,22,0.4)]"
                  : "bg-transparent border-white/10 text-slate-400 hover:border-white/30 hover:text-white"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

      </div>

      <Footer />
    </div>
  );
}