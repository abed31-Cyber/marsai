import React, { createContext, useState, useContext, useEffect } from "react";

const SiteContentContext = createContext();

const defaultData = {
  general: {
    siteName: "MARS.AI",
    primaryColor: "#00f2ff", // Cyan par défaut pour matcher ton thème
  },
  hero: {
    titleLine1: "IMAGINEZ DES FUTURS",
    titleLine2: "SOUHAITABLES",
    subtitle: "Le 1er festival mondial dédié à la narration générative.",
    buttonText: "Découvrir la sélection"
  },
  partners: [
    "CNC", "SACD", "LA FRENCH TECH", "UNIFRANCE"
  ]
};

export const SiteContentProvider = ({ children }) => {
  const { t } = useTranslation();
  const [siteData, setSiteData] = useState(() => {
    // Vérification SSR pour Next.js ou chargement safe
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("mars_ai_content");
      return saved ? JSON.parse(saved) : defaultData;
    }
    return defaultData;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("mars_ai_content", JSON.stringify(siteData));
      // Mise à jour de la variable CSS pour la couleur
      document.documentElement.style.setProperty('--primary-color', siteData.general.primaryColor);
    }
  }, [siteData]);

  const updateSection = (section, newData) => {
    setSiteData(prev => ({
      ...prev,
      [section]: { ...prev[section], ...newData }
    }));
  };

  const updatePartners = (newPartnersList) => {
    setSiteData(prev => ({
      ...prev,
      partners: newPartnersList
    }));
  };

  const resetToDefault = () => {
    setSiteData(defaultData);
  };

  return (
    <SiteContentContext.Provider value={{ siteData, updateSection, updatePartners, resetToDefault }}>
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentContext);