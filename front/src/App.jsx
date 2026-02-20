import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";

// --- IMPORTS PAGES PUBLIQUES ---
import Home from "./pages/Home";
import Register from "./Register";
import Login from "./Login";
import FilmsCatalog from "./pages/FilmsCatalog";
import FilmDetail from "./pages/FilmDetail";    
import Winners from "./pages/Winners";
import FAQ from "./pages/FAQ";
import MentionsLegales from "./pages/MentionsLegales";
import Confidentialite from "./pages/Confidentialite";
import Explore from "./pages/Explore";

// --- IMPORTS PAGES OPÉRATIONNELLES ---
import FilmForm from "./pages/FilmForm/FilmForm";
import JuryScreeningPage from "./pages/JuryScreeningPage";
import ComiteDashboard from "./ComiteDashboard";
import DashboardRealisateur from "./pages/DashboardRealisateur";
import DirectorNotifications from "./pages/DirectorNotifications";

// --- IMPORTS ADMIN ---
import Dashboard from "./component/admin/Dashboard";
import SelectionPeriodPage from "./component/admin/SelectionPeriodPage";
import FilmsPage from "./component/admin/FilmsPage";
import UsersPage from "./component/admin/UsersPage";
import NewsletterPage from "./component/admin/NewsletterPage";
import PartnersPage from "./component/admin/PartnersPage";
import AdminJuryDistribution from "./pages/AdminJuryDistribution";
import AdminPlaceholder from "./pages/AdminPlaceholder";
// Import du CMS (Gestion du Site)
import AdminSiteManagement from "./component/admin/AdminSiteManagement";

// --- IMPORTS LAYOUT & UI ---
import Navbar from "./component/layout/Navbar";
import SpaceBackground from "./component/layout/SpaceBackground";
import CookieConsent from "./component/sharedComponent/ui/CookiesConsent";
import LanguageSwitch from "./component/layout/LanguageSwitch";

// --- IMPORT CONTEXT ---
// Correction du chemin ici (SiteContentContext au lieu de SiteContext)
import { SiteContentProvider } from "./context/SiteContentContext"; 

const PUBLIC_CHROME_PATHS = new Set([
  "/",
  "/register",
  "/login",
  "/ex",
]);

function AppShell() {
  const location = useLocation();
  const { i18n, t } = useTranslation();
  const normalizedPath = (location.pathname || "").toLowerCase();
  
  // Détections de routes
  const isFilmDetailPath = normalizedPath.startsWith("/film/");
  // Est-ce une page publique avec fond spécial ? (Home, Login, Register...)
  const isPublicChromePath = PUBLIC_CHROME_PATHS.has(normalizedPath);
  // Est-ce une page Admin ? (Pour cacher la Navbar publique)
  const isAdminPath = normalizedPath.startsWith("/admin");
  // Est-ce une page Réalisateur ?
  const isDirectorPath = normalizedPath.startsWith("/director");

  // Logique Legacy pour les traductions (Conservée de ton code)
  useEffect(() => {
    if (normalizedPath !== "/ex") return undefined;
    const applyLegacyTranslations = () => {
      const translated = t("Valider");
      const buttons = document.querySelectorAll("button");
      buttons.forEach((button) => {
        const label = button.textContent?.trim();
        if (/^(Valider|Submit)$/i.test(label || "")) {
          button.textContent = translated;
        }
      });
    };
    const timers = [0, 60, 180, 400].map((delay) =>
      window.setTimeout(applyLegacyTranslations, delay)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [normalizedPath, i18n.resolvedLanguage, t]);

  return (
    <div className="font-jakarta text-white min-h-screen">
      <Toaster position="top-right" />
      
      {/* Switch Langue (Toujours visible ou à adapter) */}
      <div className="fixed top-24 right-6 z-60">
        <LanguageSwitch />
      </div>

      {/* 1. NAVBAR PUBLIQUE 
         On ne l'affiche PAS sur l'Admin (car il a sa sidebar) 
         ni sur le Dashboard Réalisateur (s'il a sa propre nav)
      */}
      {!isAdminPath && !isDirectorPath && <Navbar />}
      
      {/* 2. CONSENTEMENT COOKIES */}
      <CookieConsent />
      
      {/* 3. FOND ÉTOILÉ (Uniquement sur Home, Login, Register) */}
      {isPublicChromePath ? <SpaceBackground /> : null}

      {/* 4. WRAPPER PRINCIPAL
         On ajoute du padding-top (pt-24) SEULEMENT si :
         - Ce n'est pas une page "Chrome" (Home/Login ont leur propre layout full)
         - Ce n'est pas l'Admin (AdminLayout gère son padding)
      */}
      <div className={(isPublicChromePath || isAdminPath || isDirectorPath) ? "" : "pt-24"}>
        
        <Routes key={i18n.resolvedLanguage || i18n.language}>
          
          {/* --- ROUTE PRINCIPALE --- */}
          <Route path="/" element={<Home />} />

          {/* --- ROUTES PUBLIQUES --- */}
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/mentions-legales" element={<MentionsLegales />} />
          <Route path="/confidentialite" element={<Confidentialite />} />
          <Route path="/ex" element={<Explore/>}/>

          {/* --- CATALOGUE & FILMS --- */}
          <Route path="/films" element={<FilmsCatalog />} />
          <Route path="/film/:id" element={<FilmDetail />} />
          {/* Redirection ou doublon pour sécuriser l'URL plurielle */}
          <Route path="/films/:id" element={<FilmDetail />} />
          <Route path="/winners" element={<Winners />} />

          {/* --- PROCESSUS DÉPÔT & JURY --- */}
          <Route path="/FilmForm" element={<FilmForm />} />
          <Route path="/test" element={<JuryScreeningPage />} />
          <Route path="/comite" element={<ComiteDashboard />} />

          {/* --- ESPACE ADMIN --- */}
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/selection-period" element={<SelectionPeriodPage />} />
          <Route path="/admin/jury" element={<AdminJuryDistribution />} />
          <Route path="/admin/films" element={<FilmsPage />} />
          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/newsletters" element={<NewsletterPage />} />
          <Route path="/admin/partners" element={<PartnersPage />} />
          
          {/* AJOUT DE LA ROUTE CMS (EPIC 6) */}
          <Route path="/admin/cms" element={<AdminSiteManagement />} />

          {/* Placeholders Admin */}
          <Route path="/admin/results" element={<AdminPlaceholder />} />
          <Route path="/admin/events" element={<AdminPlaceholder />} />
          <Route path="/admin/settings" element={<AdminPlaceholder />} />

          {/* --- ESPACE RÉALISATEUR --- */}
          <Route path="/director" element={<DashboardRealisateur />} />
          <Route path="/director/notifications" element={<DirectorNotifications />} />
        
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    // Provider enveloppe tout pour que le CMS fonctionne partout
    <SiteContentProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </SiteContentProvider>
  );
}