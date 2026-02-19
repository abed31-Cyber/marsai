import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";



import Register from "./Register";
import Login from "./Login";
import FilmForm from "./pages/FilmForm/FilmForm";
import JuryScreeningPage from "./pages/JuryScreeningPage";
import ComiteDashboard from "./ComiteDashboard";
import DirectorNotifications from "./pages/DirectorNotifications";
import AdminJuryDistribution from "./pages/AdminJuryDistribution";
import AdminPlaceholder from "./pages/AdminPlaceholder";
import DashboardRealisateur from "./pages/DashboardRealisateur";
import Navbar from "./component/layout/Navbar";
import SpaceBackground from "./component/layout/SpaceBackground"; // Fond étoilé animé pour toute la vitrine  
import FilmsCatalog from "./pages/FilmsCatalog";
import FilmDetail from "./pages/FilmDetail";    
import Winners from "./pages/Winners";
import CookieConsent from "./component/sharedComponent/ui/CookiesConsent";
import FAQ from "./pages/FAQ";
import MentionsLegales from "./pages/MentionsLegales";
import Confidentialite from "./pages/Confidentialite";
import InternalRegulations from "./component/sharedComponent/internalRegulations";


// Import de la Page d'Accueil (Vitrine)
import Home from "./pages/Home";

// Imports des composants Admin redesignés
import Dashboard from "./component/admin/Dashboard";
import SelectionPeriodPage from "./component/admin/SelectionPeriodPage";
import FilmsPage from "./component/admin/FilmsPage";
import UsersPage from "./component/admin/UsersPage";
import NewsletterPage from "./component/admin/NewsletterPage";
import PartnersPage from "./component/admin/PartnersPage";
import Explore from "./pages/Explore";
import LanguageSwitch from "./component/layout/LanguageSwitch";
import Createrole from "./component/createrole";
import Chat from "./pages/chatgpt";

const PUBLIC_CHROME_PATHS = new Set([
  "/",
  "/films",
  "/winners",
  "/register",
  "/login",
  "/explorer",
  "/explore",
  "/ex",
]);
const PRIVATE_LAYOUT_PREFIXES = ["/admin", "/director", "/comite", "/filmform", "/test"];
    
function AppShell() {
  const location = useLocation();
  const { i18n, t } = useTranslation();
  const normalizedPath = (location.pathname || "").toLowerCase();
  const isFilmDetailPath = normalizedPath.startsWith("/film/");
  const isPrivateLayoutPath = PRIVATE_LAYOUT_PREFIXES.some((prefix) =>
    normalizedPath.startsWith(prefix)
  );
  const isPublicChromePath =
    PUBLIC_CHROME_PATHS.has(normalizedPath) || isFilmDetailPath;
  const showNavbar = !isPrivateLayoutPath;
  const showPublicBackground = showNavbar && isPublicChromePath;

  useEffect(() => {
    if (normalizedPath !== "/explorer") return undefined;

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

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [normalizedPath, i18n.resolvedLanguage, t]);

  return (
    <div className="font-jakarta">
      {showNavbar ? (
        <>
          <div className="fixed top-24 right-6 z-[60]">
            <LanguageSwitch />
          </div>
          <Navbar />
          <CookieConsent />
        </>
      ) : null}
      {showPublicBackground ? <SpaceBackground /> : null}

      <div className={showNavbar && !isPublicChromePath ? "pt-24" : ""}>
        <Routes key={i18n.resolvedLanguage || i18n.language}>
          {/* --- ROUTE PRINCIPALE (VITRINE) --- */}
          <Route path="/" element={<Home />} />

        {/* Routes Publiques & Auth */}
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="faq" element={<FAQ />} />
        <Route path="mentions-legales" element={<MentionsLegales />} />
        <Route path="confidentialite" element={<Confidentialite />} />
        <Route path="/internalRegulations" element={<InternalRegulations/>}/>
        {/* Route de Test (Jury) */}
        <Route path="test" element={<JuryScreeningPage />} />
        
        {/* Routes Opérationnelles */}
        <Route path="/FilmForm" element={<FilmForm />} />
        <Route path="/comite" element={<ComiteDashboard />} />
        <Route path="/explorer" element={<Explore />} />
        <Route path="/explore" element={<Navigate to="/explorer" replace />} />
        <Route path="/ex" element={<Navigate to="/explorer" replace />} />
        <Route path="/films" element={<FilmsCatalog />} />
        <Route path="/film/:id" element={<FilmDetail />} />
        <Route path="/films/:id" element={<FilmDetail />} />
        <Route path="/winners" element={<Winners />} />
        <Route path="chat" element={<Chat/>}/>

        {/* --- ESPACE ADMIN --- */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/selection-period" element={<SelectionPeriodPage />} />
        <Route path="/admin/jury" element={<AdminJuryDistribution />} />
        
        {/* Placeholders Admin */}
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/newsletters" element={<NewsletterPage />} />
        <Route path="/admin/films" element={<FilmsPage />} />
        <Route path="/admin/partners" element={<PartnersPage />} />
        <Route path="/admin/results" element={<AdminPlaceholder />} />
        <Route path="/admin/events" element={<AdminPlaceholder />} />
        <Route path="/admin/settings" element={<AdminPlaceholder />} />
        <Route path="/createrole" element={<Createrole/>}/>
       

          {/* --- ESPACE RÉALISATEUR --- */}
          <Route path="/director" element={<DashboardRealisateur />} />
          <Route path="/director/notifications" element={<DirectorNotifications />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  useTranslation();

  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
