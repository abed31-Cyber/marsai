import { useState, useEffect } from "react";
import React from "react";
import { faker } from '@faker-js/faker';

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

  useEffect(()=>{
// ici on fera la requete Get 
  }, []);
  return (
    <section className="p-6 bg-gray-100 rounded-xl shadow">
      <h2 className="text-xl font-bold mb-4">Gestion de la période de sélection</h2>
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded"
        // quand on clique sur le bouton, on met loading à true
        // j'active le bouton de rafraîchissement
        // disabled désactive le bouton quand loading est true
        onClick={() => setLoading(true)}
        disabled={loading}

      >
        Rafraîchir
      </button>
      //exemple d'utilisation de faker pour générer des données factices
      {console.log(faker.person.fullName())}
      {console.log(faker.internet.email())}
    </section>
  );
}