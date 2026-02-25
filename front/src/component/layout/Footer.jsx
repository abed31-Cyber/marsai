import React, { useState } from "react";
import { useScrollContext } from "../../context/ScrollContext";
import { Twitter, Instagram, Linkedin, Youtube, MapPin, Mail, ChevronRight, Sparkles } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router";
import NewslettersLayout from "../newsletter/NewsletterLayout";
import { useSiteContent } from "../../context/SiteContentContext";

/**
 * Footer principal du site MARS.AI
 * Structure : Brand | Le Festival | Aide & Ressources | Newsletter
 * + Barre légale RGPD en bas
 * Responsive : 1 col mobile → 4 col desktop
 */
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const { scrollToAgenda, scrollToJury } = useScrollContext();
  const navigate = useNavigate();
  const location = useLocation();
  // Partenaires depuis le CMS
  const partners = siteData?.partners || [];

  // Navigue vers la home puis scroll vers le jury
  const handleJuryClick = () => {
    if (location.pathname === '/') {
      scrollToJury();
    } else {
      navigate('/', { state: { scrollTo: 'jury' } });
    }
  };

  // Navigue vers la home puis scroll vers l'agenda
  const handleAgendaClick = () => {
    if (location.pathname === '/') {
      scrollToAgenda();
    } else {
      navigate('/', { state: { scrollTo: 'agenda' } });
    }
  };

  return (
    <footer className="w-full border-t" style={{ backgroundColor: 'var(--theme-footer-bg)', color: 'var(--theme-text-primary)', borderColor: 'var(--theme-border)' }}>

      {/* ─── SECTION PARTENAIRES ─── */}
      {partners.length > 0 && (
        <div className="border-b border-white/5 py-8">
          <div className="container mx-auto px-6">
            <p className="text-[10px] text-t-muted uppercase tracking-[0.2em] font-bold text-center mb-6">
              {t("Ils nous font confiance")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
              {partners.map((name) => (
                <span
                  key={name}
                  className="text-xs font-black tracking-[0.15em] text-t-muted hover:text-orange-500 transition-colors uppercase cursor-default"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── CORPS PRINCIPAL ─── */}
      <div className="container mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

          {/* ── COLONNE 1 : BRAND ── */}
          <div className="sm:col-span-2 lg:col-span-1">
            {/* Logo */}
            <h2 className="text-3xl font-black tracking-tighter mb-4">
              {t("MARS")}<span className="text-orange-500">{t(".AI")}</span>
            </h2>

            {/* Description */}
            <p className="text-t-text-sub text-sm max-w-xs leading-relaxed mb-4">
              {t("Le premier festival international dédié au cinéma génératif et aux nouvelles narrations.")}
            </p>
            <p className="flex items-center gap-2 text-xs text-t-muted mb-8">
              <MapPin size={12} className="text-orange-500/70 shrink-0" />
              {t("Marseille, France — Juin 2026")}
            </p>

            {/* Réseaux sociaux */}
            <div className="flex gap-3">
              <a href="#" aria-label="Twitter" className="p-2.5 bg-white/5 rounded-xl border border-white/5 hover:bg-orange-500 hover:border-orange-500 hover:text-white transition-all duration-300">
                <Twitter size={16} />
              </a>
              <a href="#" aria-label="Instagram" className="p-2.5 bg-white/5 rounded-xl border border-white/5 hover:bg-orange-500 hover:border-orange-500 hover:text-white transition-all duration-300">
                <Instagram size={16} />
              </a>
              <a href="#" aria-label="LinkedIn" className="p-2.5 bg-white/5 rounded-xl border border-white/5 hover:bg-orange-500 hover:border-orange-500 hover:text-white transition-all duration-300">
                <Linkedin size={16} />
              </a>
              <a href="#" aria-label="YouTube" className="p-2.5 bg-white/5 rounded-xl border border-white/5 hover:bg-orange-500 hover:border-orange-500 hover:text-white transition-all duration-300">
                <Youtube size={16} />
              </a>
            </div>
          </div>

          {/* ── COLONNE 2 : LE FESTIVAL ── */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.15em] mb-6 border-l-2 border-orange-500 pl-3">
              {t("Le Festival")}
            </h4>
            <ul className="space-y-3">
              {/* Programmation → scroll vers AgendaPreview */}
              <li key="programmation">
                <button
                  type="button"
                  onClick={handleAgendaClick}
                  className="group flex items-center gap-2 text-sm text-t-text-sub hover:text-orange-500 transition-colors duration-200 focus:outline-none"
                >
                  <ChevronRight size={13} className="opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all duration-200 text-orange-500" />
                  {t("Programmation 2026")}
                </button>
              </li>
              {/* Jury → scroll vers SectionJury */}
              <li key="jury">
                <button
                  type="button"
                  onClick={handleJuryClick}
                  className="group flex items-center gap-2 text-sm text-t-text-sub hover:text-orange-500 transition-colors duration-200 focus:outline-none"
                >
                  <ChevronRight size={13} className="opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all duration-200 text-orange-500" />
                  {t("Le Jury International")}
                </button>
              </li>
              {[
                { to: "/films",     label: t("Films en compétition") },
                { to: "/register",  label: t("Participer") },
                { to: "/partners",  label: t("Partenaires & Presse") },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="group flex items-center gap-2 text-sm text-t-text-sub hover:text-orange-500 transition-colors duration-200"
                  >
                    <ChevronRight size={13} className="opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all duration-200 text-orange-500" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLONNE 3 : AIDE & RESSOURCES ── */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-[0.15em] mb-6 border-l-2 border-orange-500 pl-3">
              {t("Aide & Ressources")}
            </h4>
            <ul className="space-y-3">
              {[
                { to: "/faq",              label: t("FAQ — Foire aux questions") },
                { to: "/register",         label: t("Aide à la soumission") },
                { to: "/mentions-legales", label: t("Mentions légales") },
                { to: "/faq",              label: t("Contact Support") },
                { to: "/confidentialite",  label: t("Politique de confidentialité") },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="group flex items-center gap-2 text-sm text-t-text-sub hover:text-orange-500 transition-colors duration-200"
                  >
                    <ChevronRight size={13} className="opacity-0 group-hover:opacity-100 -ml-4 group-hover:ml-0 transition-all duration-200 text-orange-500" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLONNE 4 : NEWSLETTER ── */}
          <div>
            {/* NewslettersLayout gère le formulaire complet (état, API, feedback) */}
            <NewslettersLayout />

            {/* Liens rapides newsletter */}
            <div className="mt-4 flex flex-col gap-1.5">
              <a href="#" className="text-[11px] text-t-muted hover:text-t-text-sub transition-colors flex items-center gap-1.5">
                <Sparkles size={10} className="text-orange-500/60" />
                {t("Voir les archives des newsletters")}
              </a>
              <a href="#" className="text-[11px] text-t-muted hover:text-t-text-sub transition-colors flex items-center gap-1.5">
                <Mail size={10} className="text-orange-500/60" />
                {t("Gérer mes préférences e-mail")}
              </a>
            </div>
          </div>

        </div>

        {/* ─── BARRE LÉGALE / RÉASSURANCE ─── */}
        <div className="border-t border-white/5 pt-8">
          {/* Ligne 1 : Liens légaux */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-5">
            {[
              { to: "/mentions-legales",  label: t("Mentions légales") },
              { to: "/confidentialite",   label: t("Politique de confidentialité") },
              { to: "/confidentialite",   label: t("Gestion des cookies (RGPD)") },
              { to: "/mentions-legales",  label: t("CGU / CGV") },
            ].map(({ to, label }) => (
              <Link
                key={label}
                to={to}
                className="text-[11px] text-t-muted hover:text-t-text-sub transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Ligne 2 : Copyright */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-t-muted">
            <p>
              {t("© 2026 Mars.AI Festival. Tous droits réservés.")}
            </p>
            <p className="flex items-center gap-1.5">
              <Sparkles size={10} className="text-orange-500/40" />
              {t("Propulsé par l'intelligence créative")}
            </p>
          </div>
        </div>

      </div>
    </footer>
  );
}
