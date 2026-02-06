import { BrowserRouter, Route, Routes } from "react-router";
// import { useEffect, useState } from "react"; // Plus besoin si on enlève le test API local

import Register from "./Register";
import Login from "./Login";
import FilmForm from "./FilmForm";
import JuryScreeningPage from "./pages/JuryScreeningPage";
import ComiteDashboard from "./ComiteDashboard";
import DirectorNotifications from "./pages/DirectorNotifications";
import AdminJuryDistribution from "./pages/AdminJuryDistribution";
import AdminPlaceholder from "./pages/AdminPlaceholder";
import DashboardRealisateur from "./pages/DashboardRealisateur";
import Navbar from "./component/layout/Navbar";
import SpaceBackground from "./component/layout/SpaceBackground"; // Fond étoilé animé pour toute la vitrine  


// Import de la Page d'Accueil (Vitrine)
import Home from "./pages/Home";

// Imports des composants Admin redesignés
import Dashboard from "./component/admin/Dashboard";
import SelectionPeriodPage from "./component/admin/SelectionPeriodPage";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
    
      <SpaceBackground /> {/* Fond étoilé animé pour toute la vitrine */}
      <Routes>
        {/* --- ROUTE PRINCIPALE (VITRINE) --- */}
        {/* Pointe maintenant vers src/pages/Home.jsx avec le HeroSection */}
        <Route path="/" element={<Home />} />

        {/* Routes Publiques & Auth */}
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        
        {/* Route de Test (Jury) */}
        <Route path="test" element={<JuryScreeningPage />} />
        
        {/* Routes Opérationnelles */}
        <Route path="/FilmForm" element={<FilmForm />} />
        <Route path="/comite" element={<ComiteDashboard />} />

        {/* --- ESPACE ADMIN --- */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/selection-period" element={<SelectionPeriodPage />} />
        <Route path="/admin/jury" element={<AdminJuryDistribution />} />
        
        {/* Placeholders Admin */}
        <Route path="/admin/users" element={<AdminPlaceholder />} />
        <Route path="/admin/newsletters" element={<AdminPlaceholder />} />
        <Route path="/admin/films" element={<AdminPlaceholder />} />
        <Route path="/admin/results" element={<AdminPlaceholder />} />
        <Route path="/admin/events" element={<AdminPlaceholder />} />
        <Route path="/admin/settings" element={<AdminPlaceholder />} />

        {/* --- ESPACE RÉALISATEUR --- */}
        <Route path="/director" element={<DashboardRealisateur />} />
        <Route path="/director/notifications" element={<DirectorNotifications />} />
      </Routes>
    </BrowserRouter>
  )
}