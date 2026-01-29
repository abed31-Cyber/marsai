import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import StatsCard from "./StatsCard";
import RecentActivity from "./RecentActivity";
import QuickActions from "./QuickActions";
import SelectionPeriodAdmin from "./SelectionPeriodAdmin";
import FlotingLines from "../reactbits/FlotingLines";

/**
 * Dashboard principal de l'administration
 * Affiche les statistiques, l'activité récente et les actions rapides
 */
export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Données mock pour les statistiques
  const mockStats = {
    totalFilms: 156,
    filmsEnAttente: 23,
    totalUsers: 342,
    newUsersThisMonth: 28,
    totalPartners: 15,
    newsletters: 8,
  };

  useEffect(() => {
    // Simulation d'un appel API
    const fetchStats = () => {
      setLoading(true);
      setTimeout(() => {
        setStats(mockStats);
        setLoading(false);
      }, 800);
    };
    fetchStats();
  }, []);

return (
  <AdminLayout>
    <div style={{ width: '100%', height: '200px', position: 'relative' }}>
      <FlotingLines 
        enabledWaves={["top","middle","bottom"]}
        lineCount={10}
        lineDistance={5}
        bendRadius={5}
        bendStrength={-0.5}
        interactive={true}
        parallax={true}
      />
    </div>
    <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Tableau de bord
          </h1>
          <p className="text-gray-500 mt-1">
            Bienvenue dans l'interface d'administration
          </p>
        </div>

        {/* Cartes de statistiques */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-md p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              icon="🎬"
              label="Total Films"
              value={stats.totalFilms}
              trend="+12 ce mois"
              trendUp={true}
              color="blue"
            />
            <StatsCard
              icon="⏳"
              label="Films en attente"
              value={stats.filmsEnAttente}
              trend="À traiter"
              trendUp={false}
              color="orange"
            />
            <StatsCard
              icon="👥"
              label="Utilisateurs"
              value={stats.totalUsers}
              trend={`+${stats.newUsersThisMonth} ce mois`}
              trendUp={true}
              color="green"
            />
            <StatsCard
              icon="🤝"
              label="Partenaires"
              value={stats.totalPartners}
              color="purple"
            />
          </div>
        )}

        {/* Grille principale */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Actions rapides */}
          <div className="lg:col-span-1">
            <QuickActions />
          </div>

          {/* Activité récente */}
          <div className="lg:col-span-2">
            <RecentActivity />
          </div>
        </div>

        {/* Section période de sélection */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            📅 Gestion de la période de sélection
          </h2>
          <SelectionPeriodAdmin />
        </div>
      </div>
    </AdminLayout>
  );
 
}