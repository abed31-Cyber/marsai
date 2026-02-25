import React, { useState, useEffect } from "react";
import AdminLayout from "./AdminLayout";
import { useSiteContent } from "../../context/SiteContentContext";
import { Save, RotateCcw, LayoutTemplate, Users, Palette, Monitor, Calendar, Gavel, MapPin, Trophy, Target, FileText, Lightbulb, Paintbrush } from "lucide-react";
import ThemeEditor from "./ThemeEditor";

export default function AdminSiteManagement() {
  const { siteData, updateFullSiteContent, resetToDefault } = useSiteContent();
  const [activeTab, setActiveTab] = useState('content'); // 'content' | 'theme'
  
  // États locaux
  const [heroForm, setHeroForm] = useState(siteData.hero || {});
  const [generalForm, setGeneralForm] = useState(siteData.general || {});
  const [partnersText, setPartnersText] = useState((siteData.partners || []).join(", "));
  const [venueForm, setVenueForm] = useState(siteData.venue || {});
  const [agendaForm, setAgendaForm] = useState(siteData.agenda || {});
  const [juryForm, setJuryForm] = useState(siteData.jury || []);

  // New Sections
  const [objectivesForm, setObjectivesForm] = useState(siteData.objectives || { cards: [] });
  const [selectionFormatForm, setSelectionFormatForm] = useState(siteData.selectionFormat || { steps: [] });
  const [conceptForm, setConceptForm] = useState(siteData.concept || { features: [] });

  // Synchro
  useEffect(() => {
    setHeroForm(siteData.hero || {});
    setGeneralForm(siteData.general || {});
    setPartnersText((siteData.partners || []).join(", "));
    setVenueForm(siteData.venue || {});
    setAgendaForm(siteData.agenda || {});
    setJuryForm(siteData.jury || []);
    setObjectivesForm(siteData.objectives || { cards: [] });
    setSelectionFormatForm(siteData.selectionFormat || { steps: [] });
    setConceptForm(siteData.concept || { features: [] });
  }, [siteData]);

  const handleSave = () => {
    const partnersArray = partnersText.split(",").map(p => p.trim()).filter(p => p !== "");
    
    const fullData = {
      ...siteData,
      hero: heroForm,
      general: generalForm,
      partners: partnersArray,
      venue: venueForm,
      agenda: agendaForm,
      jury: juryForm,
      objectives: objectivesForm,
      selectionFormat: selectionFormatForm,
      concept: conceptForm
    };

    updateFullSiteContent(fullData);
    alert("✅ Modifications complètes enregistrées !");
  };

  return (
    <AdminLayout>
      <div className="font-system min-h-screen bg-t-bg-deep text-t-text p-6 lg:p-10 pb-32">
        
        {/* En-tête de la page */}
        <div className="sticky top-0 z-50 bg-t-bg-deep/90 backdrop-blur-md py-4 border-b border-white/10 flex flex-col gap-4 mb-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                <Monitor className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white uppercase tracking-widest leading-none">
                  GESTION DU SITE
                </h1>
                <p className="text-t-muted text-xs font-mono mt-1">:: CMS & PERSONNALISATION VISUELLE</p>
              </div>
            </div>

            {activeTab === 'content' && (
              <div className="flex gap-3">
                <button onClick={resetToDefault} className="px-4 py-2 border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 rounded-lg flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all">
                  <RotateCcw size={14} /> Reset
                </button>
                <button onClick={handleSave} className="px-6 py-2 bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 rounded-lg flex items-center gap-2 text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all">
                  <Save size={14} /> Tout Enregistrer
                </button>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white/3 rounded-xl p-1 w-fit">
            <button
              onClick={() => setActiveTab('content')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                activeTab === 'content'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.15)]'
                  : 'text-t-muted hover:text-t-text-sub hover:bg-white/5 border border-transparent'
              }`}
            >
              <LayoutTemplate size={14} />
              Contenu
            </button>
            <button
              onClick={() => setActiveTab('theme')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                activeTab === 'theme'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                  : 'text-t-muted hover:text-t-text-sub hover:bg-white/5 border border-transparent'
              }`}
            >
              <Paintbrush size={14} />
              Thème
            </button>
          </div>
        </div>

        {/* TAB: Thème */}
        {activeTab === 'theme' && <ThemeEditor />}

        {/* TAB: Contenu CMS */}
        {activeTab === 'content' && <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          
          {/* 1. HERO SECTION & STATS */}
          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <LayoutTemplate className="text-orange-400" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-wider text-white">Hero & Chiffres Clés</h3>
            </div>
            
            <div className="space-y-4">
              {/* Titres */}
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="Titre L1" value={heroForm?.titleLine1 || ''} onChange={(e) => setHeroForm({...heroForm, titleLine1: e.target.value})} className="input-cms" />
                <input type="text" placeholder="Titre L2" value={heroForm?.titleLine2 || ''} onChange={(e) => setHeroForm({...heroForm, titleLine2: e.target.value})} className="input-cms" />
              </div>
              <textarea rows="2" value={heroForm?.subtitle || ''} onChange={(e) => setHeroForm({...heroForm, subtitle: e.target.value})} className="input-cms" />
              
              {/* Stats Grid */}
              <label className="block text-xs uppercase text-t-muted tracking-widest mt-4">Statistiques Hero (Bas de page)</label>
              <div className="grid grid-cols-2 gap-4">
                 {/* Stat 1 */}
                 <div className="p-3 bg-white/5 rounded border border-white/5">
                    <input type="text" value={heroForm?.stat1?.value || ''} onChange={(e) => setHeroForm({...heroForm, stat1: {...heroForm.stat1, value: e.target.value}})} className="w-full bg-transparent font-bold text-orange-400 mb-1" />
                    <input type="text" value={heroForm?.stat1?.sub || ''} onChange={(e) => setHeroForm({...heroForm, stat1: {...heroForm.stat1, sub: e.target.value}})} className="w-full bg-transparent text-[10px] text-t-text-sub" />
                 </div>
                 {/* Stat 2 */}
                 <div className="p-3 bg-white/5 rounded border border-white/5">
                    <input type="text" value={heroForm?.stat2?.value || ''} onChange={(e) => setHeroForm({...heroForm, stat2: {...heroForm.stat2, value: e.target.value}})} className="w-full bg-transparent font-bold text-cyan-400 mb-1" />
                    <input type="text" value={heroForm?.stat2?.sub || ''} onChange={(e) => setHeroForm({...heroForm, stat2: {...heroForm.stat2, sub: e.target.value}})} className="w-full bg-transparent text-[10px] text-t-text-sub" />
                 </div>
                 {/* Stat 3 */}
                 <div className="p-3 bg-white/5 rounded border border-white/5">
                    <input type="text" value={heroForm?.stat3?.value || ''} onChange={(e) => setHeroForm({...heroForm, stat3: {...heroForm.stat3, value: e.target.value}})} className="w-full bg-transparent font-bold text-purple-400 mb-1" />
                    <input type="text" value={heroForm?.stat3?.sub || ''} onChange={(e) => setHeroForm({...heroForm, stat3: {...heroForm.stat3, sub: e.target.value}})} className="w-full bg-transparent text-[10px] text-t-text-sub" />
                 </div>
                 {/* Stat 4 */}
                 <div className="p-3 bg-white/5 rounded border border-white/5">
                    <input type="text" value={heroForm?.stat4?.value || ''} onChange={(e) => setHeroForm({...heroForm, stat4: {...heroForm.stat4, value: e.target.value}})} className="w-full bg-transparent font-bold text-pink-400 mb-1" />
                    <input type="text" value={heroForm?.stat4?.sub || ''} onChange={(e) => setHeroForm({...heroForm, stat4: {...heroForm.stat4, sub: e.target.value}})} className="w-full bg-transparent text-[10px] text-t-text-sub" />
                 </div>
              </div>
            </div>
          </div>

          {/* 2. PROGRAMMATION (AGENDA) */}
          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <Calendar className="text-cyan-400" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-wider text-white">Programmation</h3>
            </div>

            <div className="space-y-4 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
              {['item1', 'item2', 'item3', 'item4', 'item5'].map((key, i) => (
                <div key={key} className="p-3 bg-white/5 rounded-lg border border-white/5">
                  <span className="text-xs font-mono text-cyan-500 mb-1 block">Bloc {i + 1}</span>
                  <input 
                    type="text" 
                    value={agendaForm?.[key]?.title || ''} 
                    onChange={(e) => setAgendaForm({...agendaForm, [key]: {...agendaForm[key], title: e.target.value}})}
                    className="w-full bg-transparent text-white font-bold mb-2 border-b border-white/10 pb-1 focus:border-cyan-500 outline-none" 
                  />
                  <textarea 
                    rows="2"
                    value={agendaForm?.[key]?.desc || ''} 
                    onChange={(e) => setAgendaForm({...agendaForm, [key]: {...agendaForm[key], desc: e.target.value}})}
                    className="w-full bg-transparent text-t-text-sub text-sm focus:text-white outline-none" 
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 3. LE LIEU & PARTENAIRES */}
          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
             {/* ... existing venue code ... */}
             <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <MapPin className="text-green-400" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-wider text-white">Lieu & Partenaires</h3>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-white/5 rounded-lg space-y-3">
                <label className="text-xs text-green-500 uppercase">Infos Lieu</label>
                
                <input 
                  type="text" 
                  placeholder="Titre (ex: La\nPlateforme)"
                  value={venueForm?.title || ''}
                  onChange={(e) => setVenueForm({...venueForm, title: e.target.value})}
                  className="w-full bg-black/20 text-white p-2 border border-white/5 rounded outline-none text-sm font-bold"
                />
                
                <input 
                  type="text" 
                  placeholder="URL Image (ex: /images/lieu.jpg)"
                  value={venueForm?.imageUrl || ''}
                  onChange={(e) => setVenueForm({...venueForm, imageUrl: e.target.value})}
                  className="w-full bg-black/20 text-white p-2 border border-white/5 rounded outline-none text-xs font-mono"
                />

                <textarea 
                  value={venueForm?.description || ''}
                  onChange={(e) => setVenueForm({...venueForm, description: e.target.value})}
                  className="w-full bg-transparent text-white mt-1 outline-none text-sm"
                  rows="3"
                />
                <div className="flex gap-4 mt-2">
                   <input type="text" value={venueForm?.stat1?.value || ''} onChange={(e) => setVenueForm({...venueForm, stat1: {...venueForm.stat1, value: e.target.value}})} className="w-1/2 bg-black/20 text-white p-1 rounded text-center" />
                   <input type="text" value={venueForm?.stat2?.value || ''} onChange={(e) => setVenueForm({...venueForm, stat2: {...venueForm.stat2, value: e.target.value}})} className="w-1/2 bg-black/20 text-white p-1 rounded text-center" />
                </div>
              </div>

              <div>
                 <label className="text-xs text-t-muted uppercase">Liste Partenaires (virgules)</label>
                 <textarea 
                    value={partnersText}
                    onChange={(e) => setPartnersText(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-purple-500 outline-none mt-2"
                    rows="2"
                  />
              </div>
            </div>
          </div>

          {/* 4. LE JURY */}
          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <Gavel className="text-pink-400" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-wider text-white">Le Jury Officiel</h3>
            </div>
            
            <div className="space-y-4 max-h-100 overflow-y-auto pr-2 custom-scrollbar">
               {juryForm.map((member, index) => (
                 <div key={index} className="flex gap-4 p-3 bg-white/5 rounded-lg items-center group relative">
                    <div className="relative w-12 h-12 shrink-0">
                      <img 
                        src={member.image} 
                        alt="Avatar" 
                        className="w-full h-full rounded-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all cursor-pointer ring-2 ring-transparent group-hover:ring-pink-500/50"
                        onClick={() => document.getElementById(`jury-upload-${index}`).click()}
                        title="Changer la photo"
                      />
                      <input 
                        type="file" 
                        id={`jury-upload-${index}`} 
                        className="hidden" 
                        accept="image/png, image/jpeg, image/webp"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;

                          // Validate size (5MB)
                          if (file.size > 5 * 1024 * 1024) {
                            alert("Fichier trop volumineux (max 5 Mo)");
                            return;
                          }

                          const formData = new FormData();
                          formData.append('photo', file);

                          try {
                            // Using the new generic endpoint created
                            const response = await fetch('/api/site-content/jury-photo', {
                                method: 'POST',
                                headers: {
                                    // Let browser set content-type for FormData (boundary)
                                    'x-user-id': localStorage.getItem('marsai_user_id') // Passing user id if backend uses it (auth middleware)
                                },
                                body: formData
                            });

                            if (!response.ok) throw new Error('Upload failed');
                            
                            const data = await response.json();
                            const newJury = [...juryForm];
                            newJury[index].image = data.url; // Use returned URL
                            setJuryForm(newJury);
                          } catch (err) {
                            console.error(err);
                            alert("Erreur lors de l'upload");
                          }
                        }}
                      />
                      {member.image && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            if(confirm("Supprimer la photo ?")) {
                                const newJury = [...juryForm];
                                newJury[index].image = ""; // Clear URL
                                setJuryForm(newJury);
                            }
                          }}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Supprimer la photo"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <div className="flex-1 space-y-1">
                       <input 
                         type="text" 
                         value={member.name} 
                         onChange={(e) => {
                           const newJury = [...juryForm];
                           newJury[index].name = e.target.value;
                           setJuryForm(newJury);
                         }}
                         className="w-full bg-transparent font-bold text-white border-b border-transparent focus:border-pink-500 outline-none"
                       />
                       <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={member.role}
                            onChange={(e) => {
                               const newJury = [...juryForm];
                               newJury[index].role = e.target.value;
                               setJuryForm(newJury);
                            }} 
                            className="w-1/2 bg-transparent text-xs text-pink-400 outline-none" 
                          />
                          <input 
                            type="text" 
                            value={member.job} 
                             onChange={(e) => {
                               const newJury = [...juryForm];
                               newJury[index].job = e.target.value;
                               setJuryForm(newJury);
                            }}
                            className="w-1/2 bg-transparent text-xs text-t-text-sub outline-none text-right" 
                          />
                       </div>
                    </div>
                 </div>
               ))}
            </div>
          </div>

          {/* 5. OBJECTIFS (Cartes) */}
          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <Target className="text-red-400" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-wider text-white">Objectifs</h3>
            </div>
            <div className="space-y-4">
              {objectivesForm?.cards?.map((card, idx) => (
                <div key={idx} className="p-3 bg-white/5 rounded border border-white/5">
                   <div className="text-xs text-red-500 mb-1">Carte {idx + 1}</div>
                   <input 
                     type="text" 
                     value={card.title}
                     onChange={(e) => {
                        const newCards = [...objectivesForm.cards];
                        newCards[idx] = { ...newCards[idx], title: e.target.value };
                        setObjectivesForm({ ...objectivesForm, cards: newCards });
                     }}
                     className="w-full bg-transparent font-bold text-white mb-2 pb-1 border-b border-white/10 focus:border-red-500 outline-none"
                   />
                   <textarea 
                     value={card.description}
                     onChange={(e) => {
                        const newCards = [...objectivesForm.cards];
                        newCards[idx] = { ...newCards[idx], description: e.target.value };
                        setObjectivesForm({ ...objectivesForm, cards: newCards });
                     }}
                     className="w-full bg-transparent text-sm text-t-text-sub focus:text-white outline-none"
                     rows="3"
                   />
                </div>
              ))}
            </div>
          </div>

          {/* 6. FORMAT DE SÉLECTION (Etapes) */}
          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <FileText className="text-yellow-400" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-wider text-white">Format Sélection</h3>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                <label className="text-xs text-yellow-500 uppercase font-bold mb-2 block">Description Générale</label>
                <textarea 
                  value={selectionFormatForm?.text || ''}
                  onChange={(e) => setSelectionFormatForm({...selectionFormatForm, text: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-yellow-500 outline-none"
                  rows="3"
                  placeholder="Texte introductif sous le titre..."
                />
              </div>

              {selectionFormatForm?.steps?.map((step, idx) => (
                <div key={idx} className="p-3 bg-white/5 rounded border border-white/5">
                   <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-yellow-500">Étape {idx+1}</span>
                      <input 
                         type="text" 
                         value={step.label}
                         onChange={(e) => {
                            const newSteps = [...selectionFormatForm.steps];
                            newSteps[idx] = { ...newSteps[idx], label: e.target.value };
                            setSelectionFormatForm({ ...selectionFormatForm, steps: newSteps });
                         }}
                         className="w-20 bg-black/20 text-xs text-center rounded p-1 text-white border border-white/10"
                      />
                   </div>
                   <input 
                     type="text" 
                     value={step.title}
                     onChange={(e) => {
                        const newSteps = [...selectionFormatForm.steps];
                        newSteps[idx] = { ...newSteps[idx], title: e.target.value };
                        setSelectionFormatForm({ ...selectionFormatForm, steps: newSteps });
                     }}
                     className="w-full bg-transparent font-bold text-white mb-2 pb-1 border-b border-white/10 focus:border-yellow-500 outline-none"
                   />
                   <textarea 
                     value={step.desc}
                     onChange={(e) => {
                        const newSteps = [...selectionFormatForm.steps];
                        newSteps[idx] = { ...newSteps[idx], desc: e.target.value };
                        setSelectionFormatForm({ ...selectionFormatForm, steps: newSteps });
                     }}
                     className="w-full bg-transparent text-sm text-t-text-sub focus:text-white outline-none"
                     rows="2"
                   />
                </div>
              ))}
            </div>
          </div>

          {/* 7. CONCEPT & CHIFFRES */}
          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-white/5 pb-4">
              <Lightbulb className="text-indigo-400" size={20} />
              <h3 className="text-lg font-bold uppercase tracking-wider text-white">Concept & Chiffres</h3>
            </div>
            <div className="space-y-4">
              <textarea 
                rows="3"
                value={conceptForm?.description || ''} 
                onChange={(e) => setConceptForm({...conceptForm, description: e.target.value})}
                className="input-cms"
                placeholder="Description globale du concept"
              />
              <div className="space-y-2 mt-4">
                 {conceptForm?.features?.map((feat, idx) => (
                    <div key={idx} className="flex gap-2 items-start bg-white/5 p-2 rounded">
                        <div className="w-1/3">
                            <input 
                                type="text"
                                value={feat.title}
                                onChange={(e) => {
                                    const newFeatures = [...conceptForm.features];
                                    newFeatures[idx] = { ...newFeatures[idx], title: e.target.value };
                                    setConceptForm({...conceptForm, features: newFeatures});
                                }}
                                className="w-full bg-transparent text-center font-bold text-white border-b border-white/10 pb-1"
                            />
                        </div>
                        <div className="w-2/3">
                            <textarea 
                                value={feat.description}
                                onChange={(e) => {
                                    const newFeatures = [...conceptForm.features];
                                    newFeatures[idx] = { ...newFeatures[idx], description: e.target.value };
                                    setConceptForm({...conceptForm, features: newFeatures});
                                }}
                                className="w-full bg-transparent text-xs text-t-text-sub focus:text-white outline-none"
                                rows="2"
                            />
                        </div>
                    </div>
                 ))}
              </div>
            </div>
          </div>

        </div>}

        {/* CSS INJECTÉ POUR LES INPUTS */}
        <style>{`
          .input-cms {
            width: 100%;
            background-color: rgba(0,0,0,0.4);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 0.5rem;
            padding: 0.75rem;
            color: white;
            outline: none;
            transition: all 0.2s;
          }
          .input-cms:focus {
            border-color: rgba(6,182,212,0.5);
            box-shadow: 0 0 10px rgba(6,182,212,0.1);
          }
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: rgba(255,255,255,0.05);
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.2);
            border-radius: 4px;
          }
        `}</style>

      </div>
    </AdminLayout>
  );
}
