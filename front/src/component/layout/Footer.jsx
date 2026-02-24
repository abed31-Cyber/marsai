import React from "react";
import { Twitter, Instagram, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router";
import NewslettersLayout from "../newsletter/NewsletterLayout";

/**
 *  Footer du site avec informations de contact, liens et newsletter.   
 * Reurilisable sur toutes les pages.
 * @returns 
 */
import { t } from "@i18n";

export default function Footer() {
  return (
    <footer className="w-full bg-black border-t border-white/10 pt-16 pb-8 text-white">
      <div className="container mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Col 1 : Brand */}
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-3xl font-black tracking-tighter mb-4">
              {t("MARS")}<span className="text-orange-500">{t(".AI")}</span>
            </h2>
            <p className="text-slate-400 text-sm max-w-sm mb-6">
              {t("Le premier festival international d\xE9di\xE9 au cin\xE9ma g\xE9n\xE9ratif et aux nouvelles narrations.")}
              <br />{t("Marseille, France.")}
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-colors"><Twitter size={18} /></a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-colors"><Instagram size={18} /></a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-colors"><Linkedin size={18} /></a>
            </div>
          </div>

          {/* Col 2 : Links */}
          {/* Col 3 : Newsletter */}
          {/* COLONNE 2 : COMPÉTITION */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-wider">{t("Navigation")}</h4>
            <ul className="space-y-4 text-slate-400 text-sm">
              <li><Link to="/explorer" className="hover:text-orange-500 transition-colors">{t("Programmation")}</Link></li>
              <li><Link to="/films" className="hover:text-orange-500 transition-colors">{t("La S\xE9lection")}</Link></li>
              <li><Link to="/register" className="hover:text-orange-500 transition-colors">{t("Inscription")}</Link></li>
              <li><Link to="/faq" className="hover:text-orange-500 transition-colors">{t("FAQ")}</Link></li>
            </ul>
          </div>

          {/* Col 3 : Newsletter */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-wider">{t("Restez inform\xE9")}</h4>
            <div className="flex flex-col gap-3">
              <input
                type="email"
                placeholder={t("Votre email")}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-orange-500 text-sm text-white" />

              <button className="w-full py-3 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-colors text-sm">
                {t("S'inscrire")}
              </button>
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-600">
          <p>{t("\xA9 2026 Mars.AI Festival. Tous droits r\xE9serv\xE9s.")}</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link to="/mentions-legales" className="hover:text-slate-400">{t("Mentions L\xE9gales")}</Link>
            <Link to="/confidentialite" className="hover:text-slate-400">{t("Confidentialit\xE9")}</Link>
          </div>
        </div>

      </div>
    </footer>);

}