import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import BlurText from "../reactbits/BlurText";

/**
 * Layout principal pour le dashboard admin
 * Contient la sidebar et le contenu principal
 */
export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // Menu de navigation admin
  const menuItems = [
    { 
      path: "/admin/dashboard", 
      label: "Tableau de bord", 
      icon: "📊" 
    },
    { 
      path: "/admin/selection-period", 
      label: "Période de sélection", 
      icon: "📅" 
    },
    { 
      path: "/admin/films", 
      label: "Films", 
      icon: "🎬" 
    },
    { 
      path: "/admin/users", 
      label: "Utilisateurs", 
      icon: "👥" 
    },
    { 
      path: "/admin/partners", 
      label: "Partenaires", 
      icon: "🤝" 
    },
    { 
      path: "/admin/newsletters", 
      label: "Newsletters", 
      icon: "📧" 
    },
  ];

  // Vérifie si un lien est actif
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-16"
        } bg-gray-900 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Header Sidebar */}
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          {sidebarOpen && (
            <div className="text-xl font-bold overflow-hidden">
               <BlurText 
                 text="Admin Panel" 
                 delay={150} 
                 animateBy="letters" 
                 direction="bottom" 
                 className="text-white"
               />
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center p-3 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? "bg-blue-600 text-white"
                      : "hover:bg-gray-700 text-gray-300"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  {sidebarOpen && (
                    <span className="ml-3">{item.label}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-gray-700">
          <Link
            to="/"
            className="flex items-center p-3 rounded-lg hover:bg-gray-700 text-gray-300 transition-colors"
          >
            <span className="text-xl">🏠</span>
            {sidebarOpen && <span className="ml-3">Retour au site</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center p-3 rounded-lg hover:bg-gray-700 text-gray-300 transition-colors"
          >
            <span className="text-xl">🚪</span>
            {sidebarOpen && <span className="ml-3">Deconnexion</span>}
          </button>
        </div>
      </aside>

      {/* Contenu principal */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
