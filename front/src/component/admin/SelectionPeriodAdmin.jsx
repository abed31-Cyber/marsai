import { useState, useEffect } from "react";
import React from "react";


/**
 * @param {loading} props  
 * @returns   {JSX.Element} // jsx = html dans react
 */

// Composant pour gérer la période de sélection des candidatures
// je declare une variable d'état(loadings) pour le chargement.
export default function SelectionPeriodAdmin() {
  const [loading, setLoading] = useState(false);
  // period contiendra les infos de la periode de séléction récuperé
  const [period, setPeriod] = useState(null)
  // Ici, vous pouvez ajouter des hooks pour récupérer
  //  et gérer les données de la période de sélection
  // données mock pour simuler appel a l'api
  const fakePeriod = {
    startDate: "2026-01-10T09:00:00Z",
    endDate: "2026-02-10T23:59:59Z",
    isLocked: false,
  };
  // fonction pour récupérer les données de la période de sélection
 function fetchPeriod() {
  // Simuler un appel API avec un délai
    // on met loading à true
    setLoading(true);
    // après 1 seconde, on met les données 
    // factices dans period
    // et on met loading à false
    setTimeout(() => {
      setPeriod(fakePeriod);
      setLoading(false);
    }, 1000);

 }
  //récupération des données de la période de sélection
  useEffect(() => {
    fetchPeriod();
  }, []);

  return (
    <section className="p-6 bg-gray-100 rounded-xl shadow">
      <h2 className="text-xl font-bold mb-4">Gestion de la période de sélection</h2>
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded"
        // quand on clique sur le bouton, on met loading à true
        // j'active le bouton de rafraîchissement
        // disabled désactive le bouton quand loading est true
        onClick={fetchPeriod}
        disabled={loading}

      >
        Rafraîchir
      </button>
    
       {loading && <div>Chargement…</div>}
      {period && (
        <div className="mt-4 space-y-2">
          <div className="p-3 bg-white rounded border">
            <strong>Période :</strong>
            <br />
            <span className="text-sm text-gray-600">
              Du {new Date(period.startDate).toLocaleDateString('fr-FR')} au {new Date(period.endDate).toLocaleDateString('fr-FR')}
            </span>
          </div>
          <div className="p-3 bg-white rounded border">
            <strong>Statut :</strong>
            <span className={`ml-2 px-2 py-1 rounded text-sm ${
              period.isLocked 
                ? 'bg-red-100 text-red-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {period.isLocked ? "Verrouillée" : "Ouverte"}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

