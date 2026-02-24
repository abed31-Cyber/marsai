import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import BlurText from "../reactbits/BlurText";
import {
  LayoutDashboard,
  Calendar,
  Film,
  Users,
  Handshake,
  Mail,
  Home,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Rocket,
  Satellite, 
  Palette} from
"lucide-react";
import "./admin.css";
import AdminSiteManagement from "./AdminSiteManagement";

/**
 * Layout principal pour le dashboard admin - MarsIA Theme
 * Centre de contrôle de mission avec style futuriste
 */
import { t } from "@i18n";
export default function AdminLayout({ children }) {
  const { i18n } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const activeLang = (i18n.resolvedLanguage || i18n.language || "fr").split("-")[0];

  // Menu de navigation admin avec icônes Lucide
  const menuItems = [
  {
    path: "/admin/dashboard",
    label: t("Tableau de bord"),
    icon: LayoutDashboard
  },
  {
    path: "/admin/selection-period",
    label: t("Période de sélection"),
    icon: Calendar
  },
  {
    path: "/admin/films",
    label: t("Films"),
    icon: Film
  },
  {
    path: "/admin/users",
    label: t("Utilisateurs"),
    icon: Users
  },
  {
    path: "/admin/jury",
    label: t("Comite"),
    icon: Users
  },
  {
    path: "/admin/partners",
    label: t("Partenaires"),
    icon: Handshake
  },
  {
    path: "/admin/newsletters",
    label: t("Newsletters"),
    icon: Mail
  },

  {
    path: "/admin/cms",
    label: t("Gestion du Site"), 
    icon: Palette
  }];


  // Vérifie si un lien est actif
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/");
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(max-width: 1024px)");
    const update = () => {
      setIsMobile(media.matches);
      setSidebarOpen(!media.matches);
    };
    update();
    if (media.addEventListener) {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);

  return (
    <div className="flex min-h-screen bg-t-bg-deep">
      {/* Sidebar - MarsIA Style */}
      <aside
        className={`${
        sidebarOpen ? "w-72" : "w-20"} marsia-sidebar relative transition-all duration-500 ease-out flex flex-col ${

        isMobile ? "marsia-sidebar-mobile" : ""} ${
        isMobile && !sidebarOpen ? "marsia-sidebar-mobile-closed" : ""}`}>

        {/* Ambient glow effect */}
        <div className="absolute inset-0 bg-linear-to-b from-t-primary/5 via-transparent to-t-secondary/5 pointer-events-none" />
        
        {/* Header Sidebar */}
        <div className="relative p-5 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen &&
          <div className="flex items-center gap-3">
              <div className="marsia-logo-container">
                <Rocket className="w-6 h-6 text-t-accent" />
              </div>
              <div className="overflow-hidden">
                <BlurText
                text="MARSIA"
                delay={150}
                animateBy="letters"
                direction="bottom"
                className="marsia-logo-text text-lg tracking-[0.3em]" />

                <p className="text-[10px] text-t-muted tracking-[0.2em] uppercase">{t("Dashboard Admin")}</p>
              </div>
            </div>
          }
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="marsia-sidebar-toggle p-2 rounded-lg transition-all duration-300"
            aria-label={sidebarOpen ? t("Réduire le menu") : t("Agrandir le menu")}>

            {sidebarOpen ?
            <ChevronLeft className="w-5 h-5 text-t-text-sub" /> :

            <ChevronRight className="w-5 h-5 text-t-text-sub" />
            }
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 relative z-10">
          <ul className="space-y-1">
            {menuItems.map((item, index) => {
              const IconComponent = item.icon;
              const active = isActive(item.path);
              return (
                <li key={item.path} style={{ animationDelay: `${index * 50}ms` }} className="marsia-nav-item">
                  <Link
                    to={item.path}
                    className={`marsia-nav-link flex items-center p-3 rounded-xl transition-all duration-300 group ${
                    active ?
                    "marsia-nav-active" :
                    "hover:bg-white/5"}`
                    }>

                    <div className={`marsia-icon-container ${active ? 'marsia-icon-active' : ''}`}>
                      <IconComponent
                        className={`w-5 h-5 transition-all duration-300 ${
                        active ?
                        "text-t-primary" :
                        "text-t-muted group-hover:text-t-text-sub"}`
                        }
                        strokeWidth={1.5} />

                    </div>
                    {sidebarOpen &&
                      <span className={`ml-3 text-sm font-medium tracking-wide transition-colors duration-300 ${
                    active ? "text-t-text" : "text-t-text-sub group-hover:text-t-text"}`
                    }>
                        {item.label}
                      </span>
                    }
                    {active && sidebarOpen &&
                    <div className="ml-auto">
                        <div className="w-2 h-2 rounded-full bg-t-primary marsia-status-dot" />
                      </div>
                    }
                  </Link>
                </li>);

            })}
          </ul>
        </nav>

        {/* System Status */}
        {sidebarOpen &&
        <div className="px-4 py-3 mx-4 mb-4 rounded-xl bg-white/2 border border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Satellite className="w-4 h-4 text-t-success" />
              <span className="text-[10px] text-t-muted uppercase tracking-widest">{t("System Status")}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-t-success animate-pulse" />
              <span className="text-xs text-t-success">{t("Tous syst\xE8mes op\xE9rationnels")}</span>
            </div>
          </div>
        }

        {/* Footer Sidebar */}
        <div className="relative p-4 border-t border-white/10">
          <Link
            to="/"
            className="marsia-nav-link flex items-center p-3 rounded-xl hover:bg-white/5 text-t-text-sub transition-all duration-300 group">

            <div className="marsia-icon-container">
              <Home className="w-5 h-5 text-t-muted group-hover:text-t-primary transition-colors" strokeWidth={1.5} />
            </div>
            {sidebarOpen && <span className="ml-3 text-sm group-hover:text-t-text transition-colors">{t("Retour au site")}</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 marsia-nav-link flex w-full items-center p-3 rounded-xl hover:bg-red-500/10 text-t-text-sub transition-all duration-300 group">

            <div className="marsia-icon-container">
              <LogOut className="w-5 h-5 text-t-muted group-hover:text-t-danger transition-colors" strokeWidth={1.5} />
            </div>
            {sidebarOpen && <span className="ml-3 text-sm group-hover:text-t-danger transition-colors">{t("D\xE9connexion")}</span>}
          </button>
        </div>

        {/* Bottom glow */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-t-secondary/10 to-transparent pointer-events-none" />
      </aside>

      {isMobile && sidebarOpen ?
      <button
        type="button"
        aria-label={t("Fermer le menu")}
        className="marsia-sidebar-backdrop"
        onClick={() => setSidebarOpen(false)} /> :

      null}

      {/* Contenu principal - MarsIA Background */}
      <main className="flex-1 overflow-auto marsia-main-content">
        {/* Scanline overlay */}
        <div className="marsia-scanlines pointer-events-none" />
        <div className="fixed right-4 top-4 z-55 inline-flex items-center rounded-full border border-white/10 bg-black/45 p-1 backdrop-blur-md">
          {["fr", "en"].map((lang) =>
          <button
            key={lang}
            type="button"
            onClick={() => i18n.changeLanguage(lang)}
            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition-all ${
            activeLang === lang ?
            "bg-t-primary/18 text-t-primary shadow-[0_0_12px_rgba(0,242,255,0.25)]" :
            "text-t-text-sub hover:bg-white/10 hover:text-white"}`
            }
            aria-pressed={activeLang === lang}
            title={lang === "fr" ? "Français" : "English"}>
              {lang.toUpperCase()}
            </button>
          )}
        </div>
        {isMobile ?
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="marsia-mobile-toggle"
          aria-label={sidebarOpen ? t("Fermer le menu") : t("Ouvrir le menu")}>

            {sidebarOpen ?
          <X className="h-5 w-5 text-t-btn-text" strokeWidth={2.5} /> :

          <Menu className="h-5 w-5 text-t-btn-text" strokeWidth={2.5} />
          }
          </button> :
        null}
        {children}
      </main>
    </div>);

}
