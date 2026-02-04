import React from "react";
import HeroSection from "../component/landing/HeroSection";
import ConceptSection from "../component/landing/ConceptSection";
import CompetitionPreview from "../component/landing/CompetitionPreview";
import ProjectGoals from "../component/landing/ProjectGoals";
import SelectionFormat from "../component/landing/SelectionFormat";
import AgendaPreview from "../component/landing/AgendaPreview"; 
import PartnersSection from "../component/landing/PartnersSection";
import Footer from "../component/layout/Footer";
// Plus tard, on importera les autres sections ici :
// Plus tard, on importera les autres sections ici :  
// import ConceptSection from "../components/landing/ConceptSection";
// import Navbar from "../components/layout/Navbar";

export default function Home() {
  return (
     <main className="font-system bg-[#050505] min-h-screen text-white">
      {/* On ajoutera la Navbar ici plus tard */}
      
      <HeroSection />

      {/* Les futures sections viendront s'empiler ici : */}
      <ConceptSection />
      <CompetitionPreview />
      <ProjectGoals />
      <SelectionFormat />
      <AgendaPreview />
      <PartnersSection />
      {/* <ProgrammingSection /> */}
      <Footer />
    </main>
  );
} 
