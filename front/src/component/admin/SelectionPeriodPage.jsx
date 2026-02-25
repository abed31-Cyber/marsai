import React from "react";
import AdminLayout from "./AdminLayout";
import SelectionPeriodAdmin from "./SelectionPeriodAdmin";
import { Calendar, History, Clock } from "lucide-react";

/**
 * Page dédiée à la gestion de la période de sélection - MarsIA Theme
 */
import { t } from "@i18n";
export default function SelectionPeriodPage() {
  return (
    <AdminLayout>
      <div className="min-h-screen bg-[#050505] text-slate-200 font-sans selection:bg-purple-500/30">
        
        {/* Conteneur Principal */}
        <div className="px-6 pt-8 pb-12 lg:px-8 max-w-[1600px] mx-auto">

          {/* Header - Style MarsIA */}
          <div className="flex flex-col gap-2 mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-purple-500/10 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                <Calendar className="w-6 h-6 text-[#a855f7]" strokeWidth={2} />
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-white uppercase tracking-widest leading-none">
                {t("P\xE9riode de S\xE9lection")}
              </h1>
            </div>
            <p className="text-slate-500 font-mono text-sm pl-[3.25rem]">
              {t(":: CONFIG_TIMELINE // STATUS_CHECK")}
            </p>
          </div>

          {/* Bloc principal de contrôle */}
          <div className="mb-8">
            <SelectionPeriodAdmin />
          </div>

          {/* Historique - Table Design System */}
          <div className="bg-[#09090b]/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-white/5">
                <History className="w-5 h-5 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                {t("Archives du Protocole")}
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-4 px-4 text-xs font-mono text-[#00f2ff] uppercase tracking-widest">{t("\xC9dition")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-slate-500 uppercase tracking-widest">{t("Ouverture")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-slate-500 uppercase tracking-widest">{t("Fermeture")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-[#00f2ff] uppercase tracking-widest">{t("Volume (Films)")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-slate-500 uppercase tracking-widest">{t("\xC9tat")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  
                  {/* Row 1 - Active */}
                  <tr className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-4">
                      <span className="text-white font-bold bg-white/10 px-2 py-1 rounded text-sm">{t("2026")}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-300 font-mono text-sm">{t("10 Jan 2026")}</td>
                    <td className="py-4 px-4 text-slate-300 font-mono text-sm">{t("10 F\xE9v 2026")}</td>
                    <td className="py-4 px-4">
                      <span className="text-[#00f2ff] font-bold text-lg drop-shadow-[0_0_8px_rgba(0,242,255,0.5)]">{t("156")}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        {t("EN COURS")}
                      </span>
                    </td>
                  </tr>

                  {/* Row 2 - Past */}
                  <tr className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-4">
                      <span className="text-slate-500 font-medium px-2 py-1 rounded text-sm">{t("2025")}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("15 Jan 2025")}</td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("15 F\xE9v 2025")}</td>
                    <td className="py-4 px-4">
                      <span className="text-purple-400 font-bold text-lg">{t("132")}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-500 border border-white/10">
                        <Clock className="w-3 h-3" />
                        {t("TERMIN\xC9E")}
                      </span>
                    </td>
                  </tr>

                  {/* Row 3 - Past */}
                  <tr className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-4">
                      <span className="text-slate-500 font-medium px-2 py-1 rounded text-sm">{t("2024")}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("10 Jan 2024")}</td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("10 F\xE9v 2024")}</td>
                    <td className="py-4 px-4">
                      <span className="text-blue-400 font-bold text-lg">{t("98")}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-500 border border-white/10">
                        <Clock className="w-3 h-3" />
                        {t("TERMIN\xC9E")}
                      </span>
                    </td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>);

}
