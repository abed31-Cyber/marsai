import { BrowserRouter, Route, Routes, Link } from "react-router";
import { useEffect, useState } from "react";
import Register from "./Register";
import Login from "./Login";
import Test from "./test";
import FilmForm from "./FilmForm";
import JuryScreeningPage from "./pages/JuryScreeningPage";
import ComiteDashboard from "./ComiteDashboard";
import Dashboard from "./component/admin/Dashboard";
import SelectionPeriodPage from "./component/admin/SelectionPeriodPage";
import DirectorNotifications from "./pages/DirectorNotifications";
import AdminJuryDistribution from "./pages/AdminJuryDistribution";
import AdminPlaceholder from "./pages/AdminPlaceholder";
import DashboardRéalisateur from "./pages/DashboardRéalisateur";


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
        <Route path="/" element={<Home />} />
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="test" element={<JuryScreeningPage  />} />
        <Route path="/FilmForm" element={<FilmForm />} />
        <Route path="/comite" element={<ComiteDashboard />} />
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/selection-period" element={<SelectionPeriodPage />} />
        <Route path="/director/notifications" element={<DirectorNotifications />} />
        <Route path="/admin/jury" element={<AdminJuryDistribution />} />
        <Route path="/admin/films" element={<AdminPlaceholder />} />
        <Route path="/admin/results" element={<AdminPlaceholder />} />
        <Route path="/admin/events" element={<AdminPlaceholder />} />
        <Route path="/admin/settings" element={<AdminPlaceholder />} />
        <Route path="/director" element={<DashboardRéalisateur />} />
      </Routes>
    </BrowserRouter>
  )
}
