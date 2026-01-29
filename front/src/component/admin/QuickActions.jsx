import React from "react";
import { Link } from "react-router";

/**
 * Composant pour les actions rapides de l'admin
 */
export default function QuickActions() {
  const actions = [
    {
      label: "Ajouter un film",
      icon: "➕",
      path: "/FilmForm",
      color: "bg-blue-600 hover:bg-blue-700",
    },
    {
      label: "Gérer les utilisateurs",
      icon: "👥",
      path: "/admin/users",
      color: "bg-green-600 hover:bg-green-700",
    },
    {
      label: "Configurer la période",
      icon: "📅",
      path: "/admin/selection-period",
      color: "bg-purple-600 hover:bg-purple-700",
    },
    {
      label: "Envoyer newsletter",
      icon: "📧",
      path: "/admin/newsletters",
      color: "bg-orange-600 hover:bg-orange-700",
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Actions rapides</h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <Link
            key={index}
            to={action.path}
            className={`${action.color} text-white p-4 rounded-lg text-center transition-colors`}
          >
            <span className="text-2xl block mb-2">{action.icon}</span>
            <span className="text-sm font-medium">{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
