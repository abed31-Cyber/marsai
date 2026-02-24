import React, { useEffect } from "react";
import { useLocation } from "react-router";
import HeroSection from "../component/landing/HeroSection";
import ConceptSection from "../component/landing/ConceptSection";
import CompetitionPreview from "../component/landing/CompetitionPreview";
import ProjectGoals from "../component/landing/ProjectGoals";
import SelectionFormat from "../component/landing/SelectionFormat";
import AgendaPreview from "../component/landing/AgendaPreview";
import VenueSection from "../component/landing/VenueSection";
import PartnersSection from "../component/landing/PartnersSection";
import Footer from "../component/layout/Footer";
import SectionJury from "../component/landing/SectionJury";
import { useScrollContext } from "../context/ScrollContext";

export default function Home() {
  const location = useLocation();
  const { scrollToJury, scrollToAgenda } = useScrollContext();

  // Scroll automatique si on arrive depuis le footer
  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) return;
    const timer = setTimeout(() => {
      if (target === 'jury') scrollToJury();
      if (target === 'agenda') scrollToAgenda();
    }, 300);
    return () => clearTimeout(timer);
  }, [location.state]);

  return (
    <main className="min-h-screen relative z-10" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      {/* On ajoutera la Navbar ici plus tard */}
      
      <HeroSection />

      {/* Les futures sections viendront s'empiler ici : */}
      <CompetitionPreview />
      <ProjectGoals />
      <SelectionFormat />
      <AgendaPreview />
      <SectionJury />
      <ConceptSection />
      <VenueSection />
      <PartnersSection />
      {/* <ProgrammingSection /> */}
      <Footer />
    </main>
  );
} 
