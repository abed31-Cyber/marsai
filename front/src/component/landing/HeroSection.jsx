import React, { useEffect, useState } from "react";
import { ArrowRight, Info, Sparkles, Clock, Ticket, Users, Eye } from "lucide-react";
import { useSiteContent } from "../../context/SiteContentContext";
import { useTranslation } from "react-i18next";
import { useStaggerReveal } from "../../hooks/useScrollReveal";


import bodyImage from "../../../image/bodyImage.jpg";


import { useNavigate } from "react-router";


export default function HeroSection() {
  const { t } = useTranslation();
  const { siteData } = useSiteContent();
  const { hero, general } = siteData;
  const statsRef = useStaggerReveal();
  const navigate = useNavigate();

  const handleParticipate = () => {
    navigate("/register");
  };
  const handleLearnMore = () => {
    if (typeof window === "undefined") return;
    const target = document.getElementById("home-objectives") || document.getElementById("home-more");
    if (!target) {
      window.scrollBy({ top: Math.round(window.innerHeight * 0.7), behavior: "smooth" });
      return;
    }
    const y = target.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  };

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    // Date du festival : 18 Juin 2026
    const targetDate = new Date("2026-06-18T00:00:00").getTime();

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        return null; // Le festival a commencé
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000)
      };
    };

    // Initial call
    const initialTime = calculateTimeLeft();
    if (initialTime === null) {
      setTimeLeft(null);
    } else {
      setTimeLeft(initialTime);
      
      const interval = setInterval(() => {
        const time = calculateTimeLeft();
        if (time === null) {
          clearInterval(interval);
          setTimeLeft(null);
        } else {
          setTimeLeft(time);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, []);

  return (
       
    
    <section className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden bg-transparent font-sans" style={{ color: 'var(--theme-text-primary)' }}>
      {/* --- ZONE D'ARRIÈRE-PLAN HYBRIDE --- */}
  

      {/* LAYER 1 : L'Image statique de Marseille */}
      <div className="absolute inset-0 z-0 opacity-60 mix-blend-screen">
        <img
          src={bodyImage}
          alt={t("Marseille Futuriste")}
          className="w-full h-full object-cover scale-105" // scale-105 pour un léger effet de zoom si tu animes plus tard
        />
      </div>

      {/* LAYER 2 : Le Dégradé Sombre (CRUCIAL pour la lisibilité) */}
      {/* Il est plus sombre en bas pour que le texte et les boutons ressortent bien */}
      <div className="absolute inset-0 z-1" style={{ background: 'linear-gradient(to top, var(--theme-bg-deep), transparent, transparent)' }} />



      {/* --- CONTENU PRINCIPAL (Rien ne change ici) --- */}
      <div className="relative z-10 container mx-auto px-6 pt-20 flex flex-col items-center text-center">

        {/* Petit Tag au dessus */}
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 bg-red-500/10 backdrop-blur-sm shadow-[0_0_15px_rgba(249,115,22,0.2)]">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <Sparkles className="w-4 h-4 text-red-400" />
          <span className="text-xs font-mono text-red-400 tracking-widest uppercase">
            {t("FESTIVAL INTERNATIONAL DU FILM IA")}
          </span>
        </div>

        {/* Titre */}
        <h1
          className="font-black tracking-tighter mb-6 leading-[1.1] drop-shadow-2xl"
          style={{ fontSize: 'clamp(3rem, 6vw, 8rem)' }}
        >
          {t(hero.titleLine1)} <br />
          <span 
            className="text-transparent bg-clip-text bg-linear-to-r from-red-400 via-pink-500 to-purple-500"
            style={{ backgroundImage: `linear-gradient(to right, ${general.primaryColor}, #ec4899)` }}
          >
            {t(hero.titleLine2)}
          </span>
        </h1>

        {/* Sous-titre */}
        <p className="text-lg md:text-xl text-t-text font-medium tracking-wide max-w-3xl mb-10 leading-relaxed drop-shadow-md">
          {t(hero.subtitle)}
        </p>

        {/* --- COMPTE À REBOURS --- */}
        <div className="mb-10 w-full flex justify-center">
          {timeLeft === null ? (
            <div className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600 animate-pulse uppercase tracking-widest text-center">
              {t("Le festival commence maintenant !")}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 sm:gap-8 backdrop-blur-md border rounded-2xl px-6 py-4" style={{ backgroundColor: 'var(--theme-overlay)', borderColor: 'var(--theme-border)' }}>
              {/* Jours */}
              <div className="flex flex-col items-center">
                <span className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tighter">
                  {String(timeLeft.days).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono text-t-text-sub uppercase tracking-widest mt-1">{t("Jours")}</span>
              </div>
              {/* Heures */}
              <div className="flex flex-col items-center relatives">
                <span className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tighter">
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono text-t-text-sub uppercase tracking-widest mt-1">{t("Heures")}</span>
              </div>
              {/* Minutes */}
              <div className="flex flex-col items-center">
                <span className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tighter">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono text-t-text-sub uppercase tracking-widest mt-1">{t("Min")}</span>
              </div>
              {/* Secondes */}
              <div className="flex flex-col items-center">
                <span className="text-3xl md:text-4xl font-bold theme-text-accent tabular-nums tracking-tighter w-12 text-center">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono uppercase tracking-widest mt-1 theme-text-accent" style={{ opacity: 0.8 }}>{t("Sec")}</span>
              </div>
            </div>
          )}
        </div>

        {/* Boutons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-16">
          <button
            onClick={handleParticipate}
            className="w-full sm:w-auto px-8 py-4 text-white font-bold rounded-full hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: general.primaryColor }}
          >
            <span>{t(hero.buttonText)}</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleLearnMore}
            className="w-full sm:w-auto px-8 py-4 border backdrop-blur-md rounded-full font-medium hover:opacity-80 transition-all duration-300 flex items-center justify-center gap-2"
            style={{ backgroundColor: 'var(--theme-overlay)', borderColor: 'var(--theme-border)', color: 'var(--theme-text-primary)' }}
          >
            <Info className="w-5 h-5" />
            <span>{t("En savoir plus")}</span>
          </button>
        </div>

      </div>
     
      {/* --- Bandeau du bas (Adapté pour plus de contraste) --- */}
      <div className="relative z-10 w-full mt-auto border-t backdrop-blur-xl" style={{ borderColor: 'var(--theme-border)', backgroundColor: 'var(--theme-overlay)' }}>
       {/* --- Section Info Ajoutée --- */}
      <div className="relative z-10 container mx-auto px-6 mt-10 mb-6 flex flex-col items-center text-center">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2 uppercase">
          {t("LE PROJET")} <span className="text-red-500">MARS.A.I</span>
        </h2>
        <p className="text-sm md:text-base text-t-text-sub font-mono max-w-2xl">
          {t("UN ÉVÉNEMENT HYBRIDE UNIQUE EN EUROPE, RÉUNISSANT LES PLUS GRANDS EXPERTS DE L'IA ET DE LA CRÉATION CINÉMATOGRAPHIQUE.")}
        </p>
      </div>
        <div className="container mx-auto px-6 py-10">
          <div ref={statsRef} className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Carte 1 */}
            <div className="stagger-item flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-red-400 font-mono text-sm uppercase flex items-center gap-2">
                <Clock className="w-4 h-4" /> {t(hero.stat1?.label || "DURÉE")}
              </h3>
              <p className="text-5xl font-bold text-white">{t(hero.stat1?.value || "1 minute")}</p>
              <p className="text-xs text-t-text-sub">
                {t(hero.stat1?.sub || "FORMAT ULTRA-COURT")}
              </p>
            </div>
            {/* Carte 2 */}
            <div className="stagger-item flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-cyan-400 font-mono text-sm uppercase flex items-center gap-2">
                <Ticket className="w-4 h-4" /> {t(hero.stat2?.label || "ACCÈS")}
              </h3>
              <p className="text-2xl font-bold text-white">{t(hero.stat2?.value || "GRATUIT")}</p>
              <p className="text-xs text-t-text-sub">
                {t(hero.stat2?.sub || "CONFERENCES ET WORKSHOPS")}
              </p>
            </div>
            {/* Carte 3 */}
            <div className="stagger-item flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-purple-400 font-mono text-sm uppercase flex items-center gap-2">
                <Users className="w-4 h-4" /> {t(hero.stat3?.label || "PUBLIC")}
              </h3>
              <p className="text-2xl font-bold text-white">{t(hero.stat3?.value || "POUR TOUS")}</p>
              <p className="text-xs text-t-text-sub">
                {t(hero.stat3?.sub || "PROFESSIONNELS & CURIEUX")}
              </p>
            </div>
            {/* Carte 4 */}
            <div className="stagger-item flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-pink-400 font-mono text-sm uppercase flex items-center gap-2">
                <Eye className="w-4 h-4" /> {t(hero.stat4?.label || "VISION")}
              </h3>
              <p className="text-2xl font-bold text-white">{t(hero.stat4?.value || "EXPERTISE")}</p>
              <p className="text-xs text-t-text-sub">
                 {t(hero.stat4?.sub || "RENCONTREZ LES LEADERS")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
