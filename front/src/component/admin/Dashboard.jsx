import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import StatsCard from "./StatsCard";
import RecentActivity from "./RecentActivity";
import QuickActions from "./QuickActions";
import SelectionPeriodAdmin from "./SelectionPeriodAdmin";
import ComiteDistributionPanel from "./ComiteDistributionPanel";
import GridScan from "./components/GridScan";
import BlurText from "../reactbits/BlurText";
import { Film, Clock, Users, Handshake, Zap } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const mockStats = {
    totalFilms: 156,
    filmsEnAttente: 23,
    totalUsers: 342,
    newUsersThisMonth: 28,
    totalPartners: 15,
    newsletters: 8,
  };

  useEffect(() => {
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
      <div className="font-system min-h-screen bg-[#050505] text-slate-200 selection:bg-cyan-500/30">
        
        {/* Header Section with BlurText */}
        <div className="px-6 pt-8 pb-6 lg:px-8 max-w-[1600px] mx-auto">
          <div className="flex flex-col gap-2 mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/20 shadow-[0_0_15px_rgba(0,242,255,0.3)]">
                <Zap className="w-6 h-6 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-white uppercase tracking-widest leading-none">
                <BlurText text="VUE D'ENSEMBLE" delay={50} animateBy="letters" />
              </h1>
            </div>
            <p className="text-slate-500 font-mono text-sm pl-[3.25rem]">
              :: ADMIN_CONSOLE // v2.4.0 // MARS_PROTOCOL
            </p>
          </div>

          {/* GridScan Visualization Container */}
          <div className="relative w-full h-[250px] lg:h-[300px] mb-8 rounded-2xl overflow-hidden border border-white/10 bg-[#0a0a0a] shadow-2xl">
            <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-black/50 backdrop-blur border border-white/10 rounded-full text-xs font-mono text-cyan-400">
              ● FLUX DE DONNÉES EN TEMPS RÉEL
            </div>
            <GridScan
              sensitivity={0.4}
              lineThickness={1}
              linesColor="#1a1a2e"
              gridScale={0.08}
              scanColor="#00f2ff"
              scanOpacity={0.3}
              bloomIntensity={0.8}
              noiseIntensity={0.02}
              scanOnClick={true}
              className="absolute inset-0"
            />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="h-40 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
              ))
            ) : (
              <>
                <StatsCard
                  icon={Film}
                  label="Soumissions Totales"
                  value={stats.totalFilms}
                  trend="+12%"
                  trendUp={true}
                  color="cyan"
                />
                <StatsCard
                  icon={Clock}
                  label="En Attente"
                  value={stats.filmsEnAttente}
                  trend="Urgent"
                  trendUp={false}
                  color="orange"
                />
                <StatsCard
                  icon={Users}
                  label="Utilisateurs"
                  value={stats.totalUsers}
                  trend="+28"
                  trendUp={true}
                  color="green"
                />
                <StatsCard
                  icon={Handshake}
                  label="Partenaires"
                  value={stats.totalPartners}
                  color="purple"
                />
              </>
            )}
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            {/* Left Column (Actions & Selection) - 4 Cols */}
            <div className="lg:col-span-4 space-y-6">
              <QuickActions />
              <SelectionPeriodAdmin />
            </div>

            {/* Right Column (Activity & Comite) - 8 Cols */}
            <div className="lg:col-span-8 space-y-6">
              <RecentActivity />
              {/* Wrapping Comite Panel in MarsIA Card Style */}
              <div className="bg-[#09090b]/80 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden">
                <ComiteDistributionPanel showHeader={true} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
