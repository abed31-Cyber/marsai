import React from "react";
import HeroSection from "../component/landing/HeroSection";
import ConceptSection from "../component/landing/ConceptSection";
import CompetitionPreview from "../component/landing/CompetitionPreview";
// Plus tard, on importera les autres sections ici :
// Plus tard, on importera les autres sections ici :  
// import ConceptSection from "../components/landing/ConceptSection";
// import Navbar from "../components/layout/Navbar";

export default function Home() {
  return (
    <main className="bg-[#050505] min-h-screen text-white">
      {/* On ajoutera la Navbar ici plus tard */}
      
      <HeroSection />

      {/* Les futures sections viendront s'empiler ici : */}
      <ConceptSection />
      <CompetitionPreview />
      {/* <ProgrammingSection /> */}
      {/* <Footer /> */}
    </main>
  );
}