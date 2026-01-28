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
      throw new Error(errorText || "Erreur lors de l’envoi");
    }

    const result = await res.json();
    console.log("Film envoyé:", result);

    setSubmitStatus("🎉 Film soumis avec succès !");
  } catch (err) {
    console.error("Erreur fetch:", err);
    setSubmitStatus("❌ " + err.message);
  }
};

  // onSubmit is already defined above as an async function that sends the form via fetch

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
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-900">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <button className="text-gray-400 hover:text-gray-600 flex items-center gap-2 text-sm">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          RETOUR TABLEAU DE BORD
        </button>
        <div className="text-right text-sm">
          <div className="font-semibold">JEAN DUPONT</div>
          <div className="text-xs text-gray-500">RÉALISATEUR</div>
        </div>
        <div className="w-6 h-6 bg-gray-300 rounded-md"></div>
      </header>

      {/* Title Section */}
      <section className="mb-12 text-center bg-gray-200 py-12 rounded-lg">
        <div className="uppercase text-xs text-gray-600 tracking-widest mb-2">APPEL À PROJETS 2026</div>
        <h1 className="text-5xl font-extrabold mb-2">SOUMETTRE UN FILM</h1>
        <p className="text-gray-600 max-w-md mx-auto">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
      </section>

      {/* Form */}
      <form 
        onSubmit={handleSubmit(onSubmit)} 
        className="max-w-5xl mx-auto space-y-8"
        noValidate
      >
        {/* 01. Identité du film */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
          <legend className="font-semibold tracking-wide text-gray-700 text-sm mb-4">01. IDENTITÉ DU FILM</legend>

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title">Titre de l’oeuvre</label>
              <input
                {...register("title", { required: "Le titre est requis" })}
                id="title"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Titre du film"
              />
              {errors.title && <p className="text-red-600 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="country">Pays d’origine</label>
              <input
                {...register("country")}
                id="country"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="France"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="synopsis">Description / Synopsis</label>
            <textarea
              {...register("synopsis")}
              id="synopsis"
              rows={4}
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder="Résumé du film..."
            />
          </div>
        </fieldset>

        {/* 02. Média & Diffusion */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
          <legend className="font-semibold tracking-wide text-gray-700 text-sm mb-4">02. MÉDIA & DIFFUSION</legend>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="youtube_link">Lien YouTube</label>
            <input
              {...register("video_url")}
              id="youtube_link"
              type="url"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder="https://youtube.com/..."
            />
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="poster">Affiche officielle (Poster)</label>
            <div className="w-full h-40 rounded-md border border-dashed border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:border-indigo-600 transition relative overflow-hidden">
              <input
                {...register("poster")}
                id="poster"
                type="file"
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
          </div>
        </fieldset>

        {/* 03. Déclaration technologique */}
        <fieldset className="bg-gray-900 text-gray-300 rounded-lg p-8 space-y-6">
          <legend className="font-semibold tracking-wide uppercase text-xs mb-4">03. DÉCLARATION TECHNOLOGIQUE</legend>
          
          <p className="text-xs border border-gray-700 rounded-md p-4 leading-tight">
            MARS.A.I exige une transparence totale sur l'utilisation de l'intelligence artificielle.
            Sélectionnez tous les outils génératifs sollicités dans votre processus créatif.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
            {aiTools.map((tool, index) => (
              <label key={index} className="flex items-center gap-2 cursor-pointer rounded-md border border-gray-700 px-3 py-2 text-xs uppercase tracking-wide hover:border-indigo-600">
                <input
                  type="checkbox"
                  {...register("ai_tools")}
                  value={tool}
                  className="h-4 w-4 rounded border-gray-600 bg-gray-800 text-indigo-600 focus:ring-indigo-500"
                />
                {tool}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Footer */}
        <div className="text-center text-xs italic text-gray-600 mt-6">
          En soumettant, vous certifiez détenir les droits d'auteur de cette œuvre.
        </div>

        <button
          type="submit"
          className="block mx-auto mt-6 px-10 py-3 rounded-md bg-gray-600 text-white text-sm font-semibold hover:bg-gray-700 transition"
        >
          Finaliser ma soumission
        </button>

        {submitStatus && (
          <p className="mt-4 text-center font-semibold text-green-600">{submitStatus}</p>
        )}
      </form>
    </div>
  );
}


