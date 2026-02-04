import React from "react";
import HeroSection from "../component/landing/HeroSection";
// Plus tard, on importera les autres sections ici :
// import ConceptSection from "../components/landing/ConceptSection";
// import Navbar from "../components/layout/Navbar";

export default function Home() {
  return (
     <main className="font-system bg-[#050505] min-h-screen text-white">
      {/* On ajoutera la Navbar ici plus tard */}
      
      <HeroSection />

      {/* Les futures sections viendront s'empiler ici : */}
      {/* <ConceptSection /> */}
      {/* <ProgrammingSection /> */}
      {/* <Footer /> */}
    </main>
  );
}