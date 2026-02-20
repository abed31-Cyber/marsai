import React from "react";
import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";

export default function InternalRegulations() {
  const navigate = useNavigate();

  return (
    <div className="font-system min-h-screen bg-[#050505] text-slate-100 selection:bg-[#2B7FFF]/30">
      
      {/* HERO GRADIENT HEADER */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#1C398E_0%,#59168B_50%,#000000_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#050505_0%,rgba(0,0,0,0)_100%)]" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#2B7FFF]/20 blur-[100px]" />
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-[#AD46FF]/20 blur-[100px]" />

        <div className="relative flex justify-center px-6 pt-10 pb-16">
          <div className="w-full max-w-[1000px]">

            {/* Retour */}
            <button
              onClick={() => window.close()}
              className="mb-10 inline-flex items-center gap-3 rounded-full border border-white/20 bg-black/30 px-5 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/80 transition hover:border-[#2B7FFF] hover:text-white"
            >
              <ArrowLeft size={14} />
              Fermer le règlement du Festival
            </button>

            <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-[-0.05em] text-white">
              RÈGLEMENT <span className="text-[#51A2FF]">INTÉRIEUR</span>
            </h1>

            <p className="mt-4 text-sm text-white/60 uppercase tracking-[0.18em]">
              Festival International du Court Métrage Mars AI 2026
            </p>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="flex justify-center px-6 pb-20">
        <div className="w-full max-w-[1000px] space-y-8">

          {/* CARD */}
          <div className="rounded-[24px] border border-white/10 bg-[#0f0f10] px-10 py-10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35)]">
            
            <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-white mb-6">
              1. Objet du Festival
            </h2>

            <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
              <p>
                Toute personne pénétrant dans un espace du Festival International 
                du Court Métrage de Mars AI doit se conformer au présent règlement intérieur.
              </p>

              <p>
                La seule présence dans l’enceinte du festival vaut acceptation 
                sans réserve des dispositions ci-après.
              </p>

              <p>
                En cas de disposition contraire à la loi en vigueur, 
                celle-ci serait réputée non écrite sans affecter les autres articles.
              </p>
            </div>
          </div>

          {/* ARTICLE 2 */}
          <div className="rounded-[24px] border border-white/10 bg-[#0f0f10] px-10 py-10">
            <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-white mb-6">
              2. Accès et Titres d'accès
            </h2>

            <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
              <p>
                L’accès aux événements payants est subordonné à la présentation 
                d’un titre d’accès valide.
              </p>

              <p>
                Les titres sont strictement personnels, non échangeables et 
                non remboursables sauf disposition légale contraire.
              </p>

              <p>
                Le festival se réserve le droit de refuser l’accès 
                en cas de non-respect du règlement.
              </p>
            </div>
          </div>

          {/* ARTICLE 3 */}
          <div className="rounded-[24px] border border-white/10 bg-[#0f0f10] px-10 py-10">
            <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-white mb-6">
              3. Sécurité
            </h2>

            <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
              <p>
                Des contrôles de sécurité peuvent être effectués conformément 
                à la réglementation en vigueur.
              </p>

              <p>
                Les objets dangereux ou interdits pourront être confisqués.
              </p>
            </div>
          </div>

          {/* FOOTER */}
          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] px-6 py-6 text-center">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
              Dernière mise à jour : Février 2026
            </p>
          </div>

        </div>
      </section>
    </div>
  );
}
