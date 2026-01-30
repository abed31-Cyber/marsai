import { BrowserRouter, Route, Routes, Link } from "react-router";
import { useEffect, useState } from "react";
import Register from "./Register";
import Login from "./Login";
import Test from "./test"; // Gardé même si non utilisé dans la route test actuelle
import FilmForm from "./FilmForm";
import JuryScreeningPage from "./pages/JuryScreeningPage";
import ComiteDashboard from "./ComiteDashboard";
import DirectorNotifications from "./pages/DirectorNotifications";
import AdminJuryDistribution from "./pages/AdminJuryDistribution";
import AdminPlaceholder from "./pages/AdminPlaceholder";
import DashboardRealisateur from "./pages/DashboardRealisateur";

// Imports des composants Admin redesignés
import Dashboard from "./component/admin/Dashboard";
import SelectionPeriodPage from "./component/admin/SelectionPeriodPage";

function Home() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/users")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="app">
      <h1>API test</h1>
      <p>
        <Link to="/register">Register</Link> |{" "}
        <Link to="/login">Login</Link> | <Link to="/test">Test</Link>
      </p>
      {error ? <pre>{error}</pre> : <pre>{JSON.stringify(users, null, 2)}</pre>}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Routes Publiques & Auth */}
        <Route path="/" element={<Home />} />
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        
        {/* Route de Test (Pointant vers Jury selon ta config actuelle) */}
        <Route path="test" element={<JuryScreeningPage />} />
        
        {/* Routes Opérationnelles */}
        <Route path="/FilmForm" element={<FilmForm />} />
        <Route path="/comite" element={<ComiteDashboard />} />

        {/* --- ESPACE ADMIN (Routes Mises à jour) --- */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/selection-period" element={<SelectionPeriodPage />} />
        <Route path="/admin/jury" element={<AdminJuryDistribution />} />
        
        {/* Placeholders pour les liens du nouveau Dashboard (évite les 404) */}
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