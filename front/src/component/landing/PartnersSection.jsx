import React from "react";
<<<<<<< HEAD
import { Building2, Users, Trophy, MapPin } from "lucide-react";
import laPlateformeImg from "../../../image/laplateforme.png";
import laplateformeleslieu from "../../../image/laplateformeleslieu.png";
=======
import { Building2, Users, Trophy } from "lucide-react";
import { t } from "@i18n";
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b

export default function PartnersSection() {
  // Liste des partenaires (Noms textuels pour l'instant, à remplacer par des <img> plus tard)
  const partners = [
  "CNC", "SACD", "LA FRENCH TECH", "UNIFRANCE",
  "REGION SUD", "VILLE DE MARSEILLE", "ARTE", "BRUT."];


  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      
      <div className="container mx-auto px-6">
        
        {/* --- PARTIE 1 : LE LIEU (LA PLATEFORME) --- */}
        <div className="mb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Texte */}
            <div>
<<<<<<< HEAD
              <a 
                href="https://www.google.com/maps/search/La+Plateforme+Marseille" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-orange-500 font-mono text-sm tracking-widest uppercase mb-2 inline-flex items-center gap-2 hover:text-orange-400 transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 animate-pulse" /> Le Lieu
              </a>
=======
              <span className="text-orange-500 font-mono text-sm tracking-widest uppercase mb-2 block">
                {t("/// Le QG du Futur")}
              </span>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white mb-6">
                {t("La")} <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">
                  {t("Plateforme")}
                </span>
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed mb-8">
<<<<<<< HEAD
                Un campus numérique de 4000m² au cœur de la Joliette. 
                C'est ici, dans cet ancien bâtiment industriel reconverti, que se jouera l'avenir du cinéma synthétique.
=======
                {t("Un campus num\xE9rique de 2500m\xB2 au c\u0153ur de la Joliette. \n                C'est ici, dans cet ancien b\xE2timent industriel reconverti, que se jouera l'avenir du cin\xE9ma synth\xE9tique.")}
              
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </p>
              
              {/* Stats rapides */}
              <div className="flex gap-8 border-t border-white/10 pt-8">
                <div>
                  <p className="text-3xl font-bold text-white">{t("+600")}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{t("Participants")}</p>
                </div>
                <div>
<<<<<<< HEAD
                  <p className="text-3xl font-bold text-white">4000m²</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">D'Innovation</p>
=======
                  <p className="text-3xl font-bold text-white">{t("2500m\xB2")}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{t("D'Innovation")}</p>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                </div>
              </div>
            </div>

            {/* Image du lieu */}
            <div className="relative rounded-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-orange-500/10 mix-blend-overlay z-10" />
<<<<<<< HEAD
              <img 
                src={laplateformeleslieu}
                alt="La Plateforme Marseille" 
                className="w-full h-[400px] object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
              />
=======
              <img
                src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2301&auto=format&fit=crop"
                alt={t("La Plateforme Marseille")}
                className="w-full h-[400px] object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              {/* Cadre néon décoratif */}
              <div className="absolute inset-4 border border-white/20 z-20 pointer-events-none" />
            </div>

          </div>
        </div>

        {/* --- PARTIE 2 : GRILLE DES PARTENAIRES --- */}
        <div className="text-center">
          <h3 className="text-sm font-mono text-slate-500 uppercase tracking-[0.3em] mb-12">
            {t("Ils soutiennent le futur")}
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {partners.map((partner, index) =>
            <div
              key={index}
              className="h-24 flex items-center justify-center bg-[#09090b] border border-white/5 rounded-xl hover:bg-white/5 hover:border-white/20 transition-all duration-300 group cursor-pointer">

                {/* On simule un logo avec du texte stylisé pour l'instant */}
                <span className="text-slate-500 font-black text-xl tracking-tighter group-hover:text-white transition-colors">
                  {partner}
                </span>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>);

}