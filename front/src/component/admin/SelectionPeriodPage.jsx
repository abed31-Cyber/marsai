import React from "react";
import AdminLayout from "./AdminLayout";
import SelectionPeriodAdmin from "./SelectionPeriodAdmin";

/**
 * Page dédiée à la gestion de la période de sélection
 * Accessible via /admin/selection-period
 */
export default function SelectionPeriodPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Période de sélection
          </h1>
          <p className="text-gray-500 mt-1">
            Configurez les dates d'ouverture et de fermeture des candidatures
          </p>
        </div>

        {/* Contenu principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Période actuelle */}
          <div>
            <SelectionPeriodAdmin />
          </div>

          {/* Aide et informations */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              ℹ️ Informations
            </h3>
            <div className="space-y-4 text-gray-600">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-800 mb-2">
                  Qu'est-ce que la période de sélection ?
                </h4>
                <p className="text-sm">
                  La période de sélection définit la fenêtre durant laquelle 
                  les réalisateurs peuvent soumettre leurs films au festival.
                </p>
              </div>
              
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-2">
                  ⚠️ Important
                </h4>
                <p className="text-sm">
                  Une fois la période verrouillée, aucune nouvelle soumission 
                  ne sera acceptée jusqu'à la prochaine période.
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-800 mb-2">
                  ✅ Période actuelle
                </h4>
                <p className="text-sm">
                  Les soumissions sont actuellement <strong>ouvertes</strong>.
                  N'oubliez pas de communiquer les dates aux participants.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Historique (optionnel) */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            📜 Historique des périodes
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 font-semibold text-gray-600">Période</th>
                  <th className="p-4 font-semibold text-gray-600">Début</th>
                  <th className="p-4 font-semibold text-gray-600">Fin</th>
                  <th className="p-4 font-semibold text-gray-600">Films reçus</th>
                  <th className="p-4 font-semibold text-gray-600">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-gray-50">
                  <td className="p-4">2026</td>
                  <td className="p-4">10 Jan 2026</td>
                  <td className="p-4">10 Fév 2026</td>
                  <td className="p-4">156</td>
                  <td className="p-4">
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                      En cours
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="p-4">2025</td>
                  <td className="p-4">15 Jan 2025</td>
                  <td className="p-4">15 Fév 2025</td>
                  <td className="p-4">132</td>
                  <td className="p-4">
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                      Terminée
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-gray-50">
                  <td className="p-4">2024</td>
                  <td className="p-4">10 Jan 2024</td>
                  <td className="p-4">10 Fév 2024</td>
                  <td className="p-4">98</td>
                  <td className="p-4">
                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                      Terminée
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
