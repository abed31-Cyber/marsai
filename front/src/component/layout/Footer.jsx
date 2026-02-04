import React from "react";
import { Twitter, Instagram, Linkedin, Mail } from "lucide-react";

/**
 *  Footer du site avec informations de contact, liens et newsletter.   
 * Reurilisable sur toutes les pages.
 * @returns 
 */

export default function Footer() {
  return (
    <footer className="w-full bg-black border-t border-white/10 pt-16 pb-8 text-white">
      <div className="container mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Col 1 : Brand */}
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-3xl font-black tracking-tighter mb-4">
              MARS<span className="text-orange-500">.AI</span>
            </h2>
            <p className="text-slate-400 text-sm max-w-sm mb-6">
              Le premier festival international dédié au cinéma génératif et aux nouvelles narrations.
              <br />Marseille, France.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-colors"><Twitter size={18} /></a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-colors"><Instagram size={18} /></a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-colors"><Linkedin size={18} /></a>
            </div>
          </div>

          {/* Col 2 : Links */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><a href="#" className="hover:text-orange-500 transition-colors">Programmation</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">La Sélection</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Billetterie</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Presse</a></li>
            </ul>
          </div>

          {/* Col 3 : Newsletter */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-wider">Restez informé</h4>
            <div className="flex flex-col gap-3">
              <input 
                type="email" 
                placeholder="Votre email" 
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-orange-500 text-sm text-white"
              />
              <button className="w-full py-3 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-colors text-sm">
                S'inscrire
              </button>
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-600">
          <p>© 2026 Mars.AI Festival. Tous droits réservés.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-slate-400">Mentions Légales</a>
            <a href="#" className="hover:text-slate-400">Confidentialité</a>
          </div>
        </div>

      </div>
    </footer>
  );
}