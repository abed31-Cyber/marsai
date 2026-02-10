import React, { useEffect } from "react";
import { useParams, Link } from "react-router";
import { Play, Star, Share2, ArrowLeft, Cpu, User } from "lucide-react";
import { filmsData as Film } from "../data/Film"; // Assure-toi que ce chemin est correct et que le fichier exporte un tableau de films
import Footer from "../component/layout/Footer";


export default function FilmDetail() {
  const { id } = useParams();
  
  // 1. Trouver le film correspondant à l'ID dans l'URL
  const film = Film.find((f) => f.id === parseInt(id));

  // 2. Gestion des erreurs (si l'ID n'existe pas)
  if (!film) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-black">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Film introuvable</h1>
          <Link to="/films" className="text-orange-500 hover:underline">Retour au catalogue</Link>
        </div>
      </div>
    );
  }

  // 3. Suggestions (prendre 3 autres films au hasard ou les suivants)
  const suggestions = Film.filter(f => f.id !== film.id).slice(0, 3);

  // Scroll en haut quand on change de film
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      {/* Navbar est gérée dans App.jsx, sinon décommente la ligne suivante */}
      {/* <Navbar /> */}

      {/* --- HEADER / VIDEO PLAYER (CA 5) --- */}
      <div className="relative w-full h-[60vh] md:h-[80vh] bg-black">
        {/* En production, on utiliserait un vrai lecteur vidéo (HTML5 ou YouTube Embed) */}
        <iframe 
          src={`https://www.youtube.com/embed/${film.videoUrl.split('/').pop()}?autoplay=1&mute=1`} 
          title={film.title}
          className="w-full h-full object-cover opacity-80"
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
        
        {/* Overlay Dégradé pour fondre la vidéo avec le reste */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
        
        {/* Bouton Retour */}
        <Link 
          to="/films" 
          className="absolute top-24 left-6 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-black/50 backdrop-blur hover:bg-white/10 transition-colors border border-white/10 text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </Link>
      </div>

      {/* --- CONTENU PRINCIPAL (CA 2) --- */}
      <div className="container mx-auto px-6 relative -mt-32 z-10 pb-24">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* COLONNE GAUCHE : INFOS FILM */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Titre & Métadonnées */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded bg-orange-500 text-black text-xs font-black uppercase tracking-wider">
                  {film.category}
                </span>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4 fill-yellow-400" />
                  <span className="font-bold">{film.rating}</span>
                </div>
                <span className="text-slate-400 text-sm">{film.year} • {film.duration}</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-tight">
                {film.title}
              </h1>

              <div className="flex gap-4">
                <button className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-slate-200 transition-colors flex items-center gap-2">
                  <Play className="w-5 h-5 fill-black" />
                  Lancer le film
                  <Link to={`/film/${film.videoUrl}`}></Link>
                </button>
                <button className="px-4 py-4 rounded-full border border-white/20 hover:bg-white/10 transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Synopsis */}
            <div className="p-8 rounded-2xl bg-[#09090b] border border-white/5">
              <h3 className="text-xl font-bold mb-4 text-white">Synopsis</h3>
              <p className="text-slate-300 leading-relaxed text-lg">
                {film.synopsis}
              </p>
            </div>

            {/* FICHE TECHNIQUE IA (CA 2) */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-purple-900/10 to-blue-900/10 border border-purple-500/20">
              <div className="flex items-center gap-3 mb-6">
                <Cpu className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold text-purple-100">Architecture Générative</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Visuel</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.visuals}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Audio / OST</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.audio}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Scénario</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.script}</p>
                </div>
              </div>
            </div>

          </div>

          {/* COLONNE DROITE : RÉALISATEUR & SUGGESTIONS */}
          <div className="space-y-8">
            
            {/* Profil Réalisateur (CA 2) */}
            <div className="p-6 rounded-2xl bg-[#09090b] border border-white/5 sticky top-24">
              <h3 className="text-sm font-mono text-slate-500 uppercase tracking-widest mb-6">Réalisé par</h3>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-orange-500">
                  <img src={film.directorProfile.avatar} alt={film.directorProfile.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white">{film.directorProfile.name}</h4>
                  <p className="text-xs text-orange-400">Membre Mars.AI depuis 2024</p>
                </div>
              </div>
              
              <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                {film.directorProfile.bio}
              </p>

              <button className="w-full py-3 rounded-lg border border-white/10 hover:bg-white/5 text-sm font-bold transition-colors flex items-center justify-center gap-2">
                <User className="w-4 h-4" />
                Voir le profil complet
                <Link to={`/director/${film.directorProfile.name}`}></Link>
              </button>
            </div>

            {/* Suggestions (CA 3 indirectement) */}
            <div>
              <h3 className="text-sm font-mono text-slate-500 uppercase tracking-widest mb-6">Vous aimerez aussi</h3>
              <div className="space-y-4">
                {suggestions.map((sug) => (
                  <Link 
                    to={`/film/${sug.id}`} 
                    key={sug.id}
                    className="flex gap-4 group p-3 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    <div className="w-24 h-16 rounded-lg overflow-hidden relative flex-shrink-0">
                      <img src={sug.thumbnail} alt={sug.title} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-sm group-hover:text-orange-500 transition-colors line-clamp-1">{sug.title}</h5>
                      <p className="text-xs text-slate-500 mt-1">{sug.category}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}



