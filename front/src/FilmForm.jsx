import { useForm } from "react-hook-form";
import { useState } from "react";

export default function FilmSubmissionForm() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [submitStatus, setSubmitStatus] = useState("");

  const onSubmit = async (data) => {
    try {
      setSubmitStatus(""); // reset status

      const formData = new FormData();

      // Ajout des champs texte
      formData.append("title", data.title);
      formData.append("synopsis", data.synopsis);
      formData.append("year", data.year);
      formData.append("duration_seconds", data.duration_seconds);
      formData.append("country", data.country);
      formData.append("language", data.language);

      // IA tools → on les concatène en string si plusieurs coché
      if (data.ai_tools) {
        if (Array.isArray(data.ai_tools)) {
          data.ai_tools.forEach((tool) =>
            formData.append("ai_tools[]", tool)
          );
        } else {
          formData.append("ai_tools[]", data.ai_tools);
        }
      }

      // Fichiers
      if (data.poster && data.poster.length) {
        formData.append("poster", data.poster[0]);
      }
      if (data.video_url && data.video_url.length) {
        formData.append("video_url", data.video_url[0]);
      }
      if (data.subtitles && data.subtitles.length) {
        formData.append("subtitles", data.subtitles[0]);
      }

      // Champs boolean
      formData.append(
        "rights_confirmed",
        data.rights_confirmed ? "true" : "false"
      );
      formData.append(
        "promo_consent",
        data.promo_consent ? "true" : "false"
      );
      formData.append(
        "rules_acceptation",
        data.rules_acceptation ? "true" : "false"
      );

      // APPEL API
      const res = await fetch(
        "http://localhost:3000/films/submit",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Erreur lors de l'envoi");
      }

      const result = await res.json();
      console.log("Film envoyé:", result);

      setSubmitStatus("🎉 Film soumis avec succès !");
    } catch (err) {
      console.error("Erreur fetch:", err);
      setSubmitStatus("❌ " + err.message);
    }
  };

  const aiTools = [
    "ChatGPT",
    "Claude",
    "Midjourney",
    "DALL-E-3",
    "Runway Gen-2",
    "Pika Labs",
    "Luma Dream Machine",
    "Suno AI",
    "Eleven Labs",
    "Stable Diffusion",
    "Krea.AI",
    "ChatGPT",
  ];

  return (
    <div className="min-h-screen bg-gray-100 font-sans antialiased">
      <div className="p-4 md:p-8">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex items-center justify-between mb-12">
            <button className="flex items-center text-gray-600 hover:text-gray-800 text-sm uppercase tracking-wider transition">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/>
              </svg>
              Retour tableau de bord
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="font-bold text-sm">JEAN DUPONT</div>
                <div className="text-xs text-gray-600">RÉALISATEUR</div>
              </div>
              <div className="w-10 h-10 bg-gray-400 rounded"></div>
            </div>
          </div>

          {/* Title Section */}
          <div className="text-center mb-12">
            <p className="text-xs uppercase tracking-widest text-gray-600 mb-2">Appel à projets 2026</p>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">SOUMETTRE UN FILM</h1>
            <p className="text-gray-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          </div>
        </div>

        {/* Form */}
        <form 
          onSubmit={handleSubmit(onSubmit)} 
          className="max-w-4xl mx-auto space-y-6"
          noValidate
        >
          {/* 01. Identité du film */}
          <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-6">
              01. Identité du film
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2" htmlFor="title">
                  Titre de l'oeuvre
                </label>
                <input
                  {...register("title", { required: "Le titre est requis" })}
                  id="title"
                  type="text"
                  className="w-full px-4 py-3 bg-gray-100 rounded-lg border-0 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-400 focus:bg-white transition"
                  placeholder=""
                />
                {errors.title && <p className="text-red-600 text-xs mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2" htmlFor="country">
                  Pays d'origine
                </label>
                <input
                  {...register("country")}
                  id="country"
                  type="text"
                  className="w-full px-4 py-3 bg-gray-100 rounded-lg border-0 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-400 focus:bg-white transition"
                  placeholder=""
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2" htmlFor="synopsis">
                Description / Synopsis
              </label>
              <textarea
                {...register("synopsis")}
                id="synopsis"
                rows={6}
                className="w-full px-4 py-3 bg-gray-100 rounded-lg border-0 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-400 focus:bg-white transition resize-none"
                placeholder=""
              />
            </div>
          </div>

          {/* 02. Média & Diffusion */}
          <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-6">
              02. Média & diffusion
            </h2>
            
            <div className="mb-6">
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2" htmlFor="youtube_link">
                Lien Youtube
              </label>
              <input
                {...register("video_url")}
                id="youtube_link"
                type="url"
                className="w-full px-4 py-3 bg-gray-100 rounded-lg border-0 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-gray-400 focus:bg-white transition"
                placeholder=""
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2" htmlFor="poster">
                Affiche officielle (poster)
              </label>
              <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-200 transition relative overflow-hidden group">
                <input
                  {...register("poster")}
                  id="poster"
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="text-center pointer-events-none">
                  <div className="w-16 h-16 mx-auto mb-2 border-2 border-dashed border-gray-300 rounded flex items-center justify-center group-hover:border-gray-400 transition">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 03. Déclaration technologique */}
          <div className="bg-gray-900 text-white rounded-lg shadow-sm p-6 md:p-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-6">
              03. Déclaration technologique
            </h2>
            
            <p className="text-xs uppercase tracking-wider mb-6 text-gray-400 leading-relaxed">
              Mars a.i. exige une transparence totale sur l'utilisation de l'intelligence artificielle.<br/>
              Sélectionnez tous les outils génératifs d'IA utilisés dans votre processus créatif.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aiTools.map((tool, index) => (
                <label 
                  key={index} 
                  className="flex items-center gap-3 px-4 py-3 border border-gray-700 rounded-lg cursor-pointer hover:border-gray-500 transition group"
                >
                  <input
                    type="checkbox"
                    {...register("ai_tools")}
                    value={tool}
                    className="w-5 h-5 rounded border-gray-600 bg-transparent text-white focus:ring-2 focus:ring-white cursor-pointer"
                  />
                  <span className="text-sm uppercase tracking-wider select-none">{tool}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="text-center py-8">
            <p className="text-xs uppercase tracking-wider text-gray-600 mb-6">
              En soumettant, vous certifiez détenir les droits d'auteur de cette oeuvre.
            </p>
            <button
              type="submit"
              className="px-8 py-4 bg-gray-700 text-white text-sm uppercase tracking-wider rounded-lg hover:bg-gray-800 transition font-medium"
            >
              Finaliser ma soumission
            </button>

            {submitStatus && (
              <p className="mt-4 text-center font-semibold text-green-600">{submitStatus}</p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
