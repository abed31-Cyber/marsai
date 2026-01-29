import React from "react";

/**
 * Composant pour afficher l'activité récente
 */
export default function RecentActivity() {
  // Données mock pour l'activité récente
  const activities = [
    {
      id: 1,
      type: "film",
      message: "Nouveau film soumis : 'La Vie en Rose'",
      time: "Il y a 5 min",
      icon: "🎬",
    },
    {
      id: 2,
      type: "user",
      message: "Nouvel utilisateur inscrit : Jean Dupont",
      time: "Il y a 15 min",
      icon: "👤",
    },
    {
      id: 3,
      type: "comment",
      message: "Nouveau commentaire sur 'Le Grand Voyage'",
      time: "Il y a 30 min",
      icon: "💬",
    },
    {
      id: 4,
      type: "partner",
      message: "Partenaire ajouté : Canal+",
      time: "Il y a 1h",
      icon: "🤝",
    },
    {
      id: 5,
      type: "film",
      message: "Film validé : 'Horizons Lointains'",
      time: "Il y a 2h",
      icon: "✅",
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Activité récente</h3>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start p-3 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <span className="text-2xl mr-3">{activity.icon}</span>
            <div className="flex-1">
              <p className="text-gray-700">{activity.message}</p>
              <p className="text-gray-400 text-sm">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="w-full mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium">
        Voir toute l'activité →
      </button>
    </div>
  );
}
