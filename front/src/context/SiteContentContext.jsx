import React, { createContext, useState, useContext, useEffect } from "react";
import { useTranslation } from "react-i18next";

// 1. je créer mon contexte pour le contenu du site, avec des données par défaut pour chaque section.
// Ces données peuvent être modifiées via l'admin et sont persistées dans localStorage 
// pour survivre aux rafraîchissements de page.
const SiteContentContext = createContext();

// 2. Données par défaut
const defaultData = {
  general: {
    siteName: "MARS.AI",
    primaryColor: "#00f2ff",
  },
  hero: {
    titleLine1: "IMAGINEZ DES FUTURS",
    titleLine2: "SOUHAITABLES",
    subtitle: "Le 1er festival mondial dédié à la narration générative. Explorez les frontières entre l'humain et la machine au cœur de Marseille.",
    buttonText: "Découvrir la sélection",
    // Stats du Hero
    stat1: { value: "1 minute", label: "DURÉE", sub: "FORMAT ULTRA-COURT" },
    stat2: { value: "GRATUIT", label: "ACCÈS", sub: "CONFERENCES ET WORKSHOPS" },
    stat3: { value: "POUR TOUS", label: "PUBLIC", sub: "PROFESSIONNELS & CURIEUX" },
    stat4: { value: "EXPERTISE", label: "VISION", sub: "RENCONTREZ LES LEADERS" }
  },
  partners: [
    "CNC", "SACD", "LA FRENCH TECH", "UNIFRANCE", 
    "REGION SUD", "VILLE DE MARSEILLE", "ARTE", "BRUT."
  ],
  // Section Lieu (dans PartnersSection aka "Le Projet")
  venue: {
    title: "La\nPlateforme",
    imageUrl: "",
    description: "Un campus numérique de 4000m² au cœur de la Joliette. C'est ici, dans cet ancien bâtiment industriel reconverti, que se jouera l'avenir du cinéma synthétique.",
    stat1: { value: "+600", label: "Participants" },
    stat2: { value: "4000m²", label: "D'Innovation" }
  },
  // Programmation
  agenda: {
    titleLine1: "Deux Journées",
    titleLine2: "D'Immersion",
    item1: { title: "Tables Rondes & Talks", desc: "Des échanges sans filtre sur l'éthique, le droit d'auteur et l'avenir des studios face à l'IA générative." },
    item2: { title: "Projections", desc: "Une sélection pointue des meilleures œuvres générées par IA. Le cinéma de demain, aujourd'hui sur grand écran." },
    item3: { title: "Masterclasses", desc: "Workshops pratiques pour maîtriser ComfyUI, Runway et Pika. Scénario, création et post-production." },
    item4: { title: "Demo Zone", desc: "Découvrez les derniers outils en temps réel et testez les innovations hardware." },
    item5: { title: "Remise des Mars d'Or", desc: "En présence d'un jury international de cinéastes et créateurs de renom." }
  },
  // Membres du Jury
  jury: [
    { name: "Dr. Ava Turing", role: "Présidente", job: "Chercheuse IA & Éthique", image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1000&auto=format&fit=crop" },
    { name: "Marcus Neo", role: "Jury Image", job: "Réalisateur Génératif", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop" },
    { name: "Elena Code", role: "Jury Narration", job: "Scénariste & Prompt Artist", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop" },
    { name: "David Synth", role: "Jury Son", job: "Compositeur Algorithmique", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000&auto=format&fit=crop" },
    { name: "Sarah GPU", role: "Jury Tech", job: "Ingénieure VFX", image: "https://images.unsplash.com/photo-1664575602276-acd073f104c1?q=80&w=1000&auto=format&fit=crop" },
    { name: "Kenji Sora", role: "Invité", job: "Pionnier Vidéo IA", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1000&auto=format&fit=crop" }
  ],
  // Nouvelles sections dynamiques (Avec données existantes)
  objectives: {
    title: "", // Optionnel, car c'est codé en dur dans le composant "Objectifs du Festival"
    cards: [
        { title: "L'HUMAIN AU CENTRE", description: "Mettre l'humain au cœur de la création d'oeuvres générées par IA pour ne pas perdre l'émotion." },
        { title: "CHALLENGE CRÉATIF", description: "Challenger la créativité des participants grâce à un format très court de 60 secondes." },
        { title: "FUTURS SOUHAITABLES", description: "Mettre à profit la puissance de l'IA pour illustrer un thème: Imaginez des futurs souhaitables." }
    ]
  },
  selectionFormat: {
    title: "Processus",
    steps: [
        { label: "2 MOIS", title: "APPEL À PROJETS", desc: "Ouverture des soumissions internationales via la plateforme dédiée." },
        { label: "50 FILMS", title: "SÉLECTION", desc: "Le comité IA & Humain retient les œuvres les plus innovantes." },
        { label: "WEB & RS", title: "DIFFUSION DIGITALE", desc: "VISIBILÉ MONDIALE VIA LES RESEAUX SOCIAUX ET PLATEFORMES." },
        { label: "FESTIVAL", title: "CÉRÉMONIE", desc: "Projection grand format à Marseille et remise des Mars d'Or." }
    ]
  },
  concept: {
    title: "LE CONCEPT",
    description: "Le festival explore les nouvelles frontières de la narration visuelle à l'ère des modèles génératifs.",
    features: [
        { title: "3000", description: "Le nombre de visiteurs à Marseille lors du Festival. Un marathon créatif intense." },
        { title: "+60", description: "Le nombre de professionnels de l'IA générative et personnalités mobilisé lorsq du festival." },
        { title: "+120", description: "Plus de 120 pays représentés en selection lors du festival." }
    ]
  }
};

export const SiteContentProvider = ({ children }) => {
  const [siteData, setSiteData] = useState(defaultData);

  // Charger depuis l'API au montage
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/site-content');
        if (res.ok) {
          const data = await res.json();
          setSiteData(prev => ({ ...defaultData, ...data }));
          // Appliquer la couleur
          if (data.general?.primaryColor) {
             document.documentElement.style.setProperty('--primary-color', data.general.primaryColor);
          }
        }
      } catch (err) {
        console.error("Erreur chargement site content:", err);
      }
    };
    fetchData();
  }, []);

  // Sauvegarder sur le serveur
  const updateDataAndSave = async (updatedData) => {
    setSiteData(updatedData);
    
    const userId = localStorage.getItem("marsai_user_id");
    
    try {
      await fetch('/api/site-content', {
        method: 'PUT',
        headers: { 
           "Content-Type": "application/json",
           "x-user-id": userId || ""
        },
        body: JSON.stringify(updatedData)
      });
      
      if (updatedData.general?.primaryColor) {
        document.documentElement.style.setProperty('--primary-color', updatedData.general.primaryColor);
      }
    } catch (e) {
      console.error("Save error:", e);
    }
  };

  const updateSection = (section, newData) => {
    // Note: on utilise siteData du state, attention aux race conditions si updates multiples très rapides
    const updated = {
        ...siteData,
        [section]: (Array.isArray(siteData[section]) && Array.isArray(newData))
          ? newData // Remplacement complet si c'est un tableau
          : { ...siteData[section], ...newData } // Merge sinon
    };
    updateDataAndSave(updated);
  };

  const updatePartners = (newPartnersList) => {
    const updated = { ...siteData, partners: newPartnersList };
    updateDataAndSave(updated);
  };

  const updateJuryMember = (index, memberData) => {
    const newJury = [...siteData.jury];
    newJury[index] = { ...newJury[index], ...memberData };
    const updated = { ...siteData, jury: newJury };
    updateDataAndSave(updated);
  };

  const updateFullSiteContent = (newFullData) => {
    updateDataAndSave(newFullData);
  };

  const resetToDefault = () => {
    if(window.confirm("Voulez-vous vraiment remettre les paramètres par défaut ?")) {
      updateDataAndSave(defaultData);
    }
  };

  return (
    <SiteContentContext.Provider value={{ siteData, updateSection, updatePartners, updateJuryMember, updateFullSiteContent, resetToDefault }}>
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentContext);
