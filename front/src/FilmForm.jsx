import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Info } from "lucide-react";
import Tooltip from "./component/sharedComponent/Tooltip.jsx";
import toast from "react-hot-toast";

export default function FilmSubmissionForm() {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { subtitles_source: "upload" },
  });
  const [submitStatus, setSubmitStatus] = useState("");
  const navigate = useNavigate();
  const subtitlesSource = watch("subtitles_source", "upload");
  const searchParams = new URLSearchParams(window.location.search);
  const filmId = searchParams.get("film_id");
  const isEditMode = Boolean(filmId);
  const [directorProfile, setDirectorProfile] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [extraPosterPreviews, setExtraPosterPreviews] = useState([]);

  const onSubmit = async (data) => {
    try {
      setSubmitStatus(""); // reset status
// ✅ Validation globale "champs obligatoires"
    const missing =
      !data.title?.trim() ||
      !data.title_en?.trim() ||
      !data.year ||
      !data.duration_seconds ||
      !data.country?.trim() ||
      !data.original_language?.trim() ||
      !data.synopsis?.trim() ||
      !data.synopsis_en?.trim() ||
      !data.music_credits?.trim() ||
      !data.ai_classification?.trim() ||
      !data.ai_stack?.trim() ||
      !data.ai_methodology?.trim() ||
      !data.director_first_name?.trim() ||
      !data.director_last_name?.trim() ||
      !data.director_email?.trim() ||
      !data.director_social_links?.trim() ||
      !data.rights_confirmed ||
      !data.rules_acceptation ||
      // poster obligatoire uniquement en création (pas forcément en edit)
      (!isEditMode && (!data.poster || !data.poster.length));

    // Optionnel : exiger une vidéo ou un lien youtube
    // (tu peux enlever si pas demandé par le cahier des charges)
    const hasVideoFile = data.video && data.video.length;
    const hasYoutube = data.video_url && String(data.video_url).trim().length > 0;
    const videoMissing = !hasVideoFile && !hasYoutube;

    if (missing || videoMissing) {
      toast.error("Vous devez remplir tous les champs obligatoires");
      setSubmitStatus("Vous devez remplir tous les champs obligatoires");
      return;
    }
      const formData = new FormData();
      const appendIfPresent = (key, value) => {
        if (value === undefined || value === null || value === "") return;
        formData.append(key, value);
      };
      const handleMainPosterChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setPosterPreview(URL.createObjectURL(file));
      };

      const handleExtraPostersChange = (e, index) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const updated = [...extraPosterPreviews];
        updated[index] = URL.createObjectURL(file);
        setExtraPosterPreviews(updated);
      };

      const removeMainPoster = () => {
        setPosterPreview(null);
        setValue("poster", null);
      };

      const removeExtraPoster = (index) => {
        const updated = [...extraPosterPreviews];
        updated[index] = null;
        setExtraPosterPreviews(updated);
      };


      // Ajout des champs texte
      appendIfPresent("title", data.title);
      appendIfPresent("title_en", data.title_en);
      appendIfPresent("synopsis", data.synopsis);
      appendIfPresent("synopsis_en", data.synopsis_en);
      appendIfPresent("year", data.year);
      appendIfPresent("duration_seconds", data.duration_seconds);
      appendIfPresent("country", data.country);
      appendIfPresent("language", data.language);
      appendIfPresent("original_language", data.original_language);
      appendIfPresent("video_url", data.video_url);
      appendIfPresent("music_credits", data.music_credits);
      appendIfPresent("director_first_name", data.director_first_name);
      appendIfPresent("director_last_name", data.director_last_name);
      appendIfPresent("director_email", data.director_email);
      appendIfPresent("director_phone", data.director_phone);
      appendIfPresent("director_social_links", data.director_social_links);
      appendIfPresent("ai_classification", data.ai_classification);
      appendIfPresent("ai_stack", data.ai_stack);
      appendIfPresent("ai_methodology", data.ai_methodology);
      appendIfPresent("subtitles_source", data.subtitles_source);
      appendIfPresent("subtitles_mediawen_ref", data.subtitles_mediawen_ref);



      // IA tools → on les concatène en string si plusieurs coché
      if (data.ai_tools) {
        if (Array.isArray(data.ai_tools)) {
          data.ai_tools.forEach((tool) =>
            formData.append("ai_tools", tool)
          );
        } else {
          formData.append("ai_tools", data.ai_tools);
        }
      }

      // Fichiers
      if (data.poster && data.poster.length) {
        formData.append("poster", data.poster[0]);
      }
      if (data.video && data.video.length) {
        formData.append("video", data.video[0]);
      }
      if (data.subtitles && data.subtitles.length) {
        formData.append("subtitles", data.subtitles[0]);
      }
      if (avatarFile) {
        formData.append("avatar", avatarFile);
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
      const storedUserId = localStorage.getItem("marsai_user_id");
      const userId =
        new URLSearchParams(window.location.search).get("user_id") || storedUserId;
      if (!userId) {
        throw new Error("Veuillez vous inscrire avant de soumettre un film.");
      }
      const res = await fetch(
        isEditMode ? `/api/films/${filmId}` : "/api/films-submissions/submit",
        {
          method: isEditMode ? "PATCH" : "POST",
          headers: {
            "x-user-id": userId,
          },
          body: formData,
        }
      );

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Erreur lors de l’envoi");
      }


      const result = await res.json();
      console.log("Film envoyé:", result);

      setSubmitStatus(isEditMode ? "Film modifie avec succes !" : "Film soumis avec succès !");
      navigate("/director");
    } catch (err) {
      console.error("Erreur fetch:", err);
      setSubmitStatus("❌ " + err.message);
    }
  };

  useEffect(() => {
    const loadFilm = async () => {
      if (!isEditMode) return;
      try {
        const response = await fetch(`/api/films/${filmId}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const film = await response.json();

        setValue("title", film.title ?? "");
        setValue("title_en", film.title_en ?? "");
        setValue("synopsis", film.synopsis ?? "");
        setValue("synopsis_en", film.synopsis_en ?? "");
        setValue("year", film.year ?? "");
        setValue("duration_seconds", film.duration_seconds ?? "");
        setValue("country", film.country ?? "");
        setValue("language", film.language ?? "");
        setValue("original_language", film.original_language ?? "");
        setValue("video_url", film.video_url ?? "");
        setValue("music_credits", film.music_credits ?? "");
        setValue("director_first_name", film.director_first_name ?? "");
        setValue("director_last_name", film.director_last_name ?? "");
        setValue("director_email", film.director_email ?? "");
        setValue("director_phone", film.director_phone ?? "");
        setValue("director_social_links", film.director_social_links ?? "");
        setValue("ai_classification", film.ai_classification ?? "");
        setValue("ai_stack", film.ai_stack ?? "");
        setValue("ai_methodology", film.ai_methodology ?? "");
        setValue("subtitles_source", film.subtitles_source ?? "upload");
        setValue("subtitles_mediawen_ref", film.subtitles_mediawen_ref ?? "");

        setValue("rights_confirmed", Boolean(film.rights_confirmed));
        setValue("rules_acceptation", Boolean(film.rules_acceptation));
        setValue("promo_consent", Boolean(film.promo_consent));
      } catch (err) {
        setSubmitStatus("❌ " + (err.message || "Erreur chargement film"));
      }
    };

    loadFilm();
  }, [filmId, isEditMode, setValue]);

  useEffect(() => {
    const loadProfile = async () => {
      const storedUserId = localStorage.getItem("marsai_user_id");
      const userId =
        new URLSearchParams(window.location.search).get("user_id") || storedUserId;
      if (!userId) return;
      try {
        const response = await fetch(`/api/director-profiles/${userId}`);
        if (!response.ok) return;
        const payload = await response.json();
        setDirectorProfile(payload || null);
      } catch {
        setDirectorProfile(null);
      }
      setAvatarFile(null);
    };

    loadProfile();
  }, []);
  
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
        <button
          type="button"
          onClick={() => navigate("/director")}
          className="text-gray-400 hover:text-gray-600 flex items-center gap-2 text-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          RETOUR TABLEAU DE BORD
        </button>
        {/* Bloc à droite */}
        <div className="ml-auto flex items-center gap-5 text-sm">
          {/* Texte en colonne */}
          <div className="flex flex-col text-right">
            <span className="font-semibold">
              {(directorProfile?.first_name || directorProfile?.last_name)
                ? `${directorProfile?.first_name ?? ""} ${directorProfile?.last_name ?? ""}`.trim()
                : "RÉALISATEUR"}
            </span>
            <span className="text-xs text-[#FF5845] drop-shadow-sm -500">RÉALISATEUR</span>
          </div>

          {/* Avatar */}
          <div className="h-10 w-10 overflow-hidden rounded-lg bg-[#E2E8F0] flex items-center justify-center text-xs font-bold text-gray-600">
            {directorProfile?.avatar_url ? (
              <img
                src={directorProfile.avatar_url}
                alt="Avatar réalisateur"
                className="h-full w-full object-cover"
              />
            ) : (
              directorProfile?.first_name?.[0] || "R"
            )}
          </div>
        </div>
      </header>

      {/* Title Section */}
      <section className="mb-12 bg-gray-200 py-8 rounded-lg">
        <div className="flex flex-col items-center text-center">

          {/* Ligne 1 : image + appel à projets */}
          <div className="flex items-center gap-3 mb-4">
            <img src="test.png" alt="appel à projets" className="h-8 w-auto" />
            <div className="uppercase text-xs text-[#FF5845] drop-shadow-sm  tracking-widest">
              APPEL À PROJETS 2026
            </div>
          </div>

          {/* Ligne 2 : titre */}
          <h1 className="text-5xl font-extrabold mb-2">
            {isEditMode ? "MODIFIER UN " : "SOUMETTRE UN "}
            <span className="text-[#246BAD] drop-shadow-sm">FILM</span>
          </h1>

          {/* Ligne 3 : description */}
          <p className="mb-4 text-gray-600 py-4 max-w-md">
            {isEditMode
              ? "Mettez a jour les informations de votre film. Les champs marques par une etoile (*) sont obligatoires."
              : "Transmettez les elements techniques, l'usage de l'IA et la composition de votre equipe. Tous les champs marques par une etoile (*) sont obligatoires."}
          </p>

        </div>
      </section>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-5xl mx-auto space-y-8"
        noValidate
      >
        <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-4">01. IDENTITÉ DU FILM</p>
        {/* 01. Identité du film */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title">Titre de l’oeuvre* (FR)</label>
              <input
                {...register("title", { required: "Le titre FR est requis" })}
                id="title"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Titre du film"
              />
              {errors.title && <p className="text-red-300 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title_en">Titre de l’oeuvre* (EN)</label>
              <input
                {...register("title_en", { required: "Le titre EN est requis" })}
                id="title_en"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="English title"
              />
              {errors.title_en && <p className="text-red-300 text-xs mt-1">{errors.title_en.message}</p>}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="year">Année*</label>
              <input
                {...register("year", { required: "L'année est requise" })}
                id="year"
                type="number"
                min="1900"
                max="2100"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="2026"
              />
              {errors.year && <p className="text-red-300 text-xs mt-1">{errors.year.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="duration_seconds">Durée* (secondes)</label>
              <input
                {...register("duration_seconds", { required: "La durée est requise" })}
                id="duration_seconds"
                type="number"
                min="1"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="900"
              />
              {errors.duration_seconds && <p className="text-red-300 text-xs mt-1">{errors.duration_seconds.message}</p>}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="country">Pays d’origine*</label>
              <input
                {...register("country", { required: "Le pays est requis" })}
                id="country"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="France"
              />
              {errors.country && <p className="text-red-300 text-xs mt-1">{errors.country.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="original_language">Langue de la version originale*</label>
              <input
                {...register("original_language", { required: "La langue originale est requise" })}
                id="original_language"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Français"
              />
              {errors.original_language && <p className="text-red-300 text-xs mt-1">{errors.original_language.message}</p>}
            </div>
          </div>

          {/* <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="language">Langue* (interface / soumission)</label>
            <input
              {...register("language", { required: "La langue est requise" })}
              id="language"
              type="text"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder="Français"
            />
            {errors.language && <p className="text-red-300 text-xs mt-1">{errors.language.message}</p>}
          </div> */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="synopsis">Description / Synopsis* (FR)</label>
              <textarea
                {...register("synopsis", { required: "Le synopsis FR est requis" })}
                id="synopsis"
                rows={4}
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Résumé du film..."
              />
              {errors.synopsis && <p className="text-red-300 text-xs mt-1">{errors.synopsis.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="synopsis_en">Description / Synopsis* (EN)</label>
              <textarea
                {...register("synopsis_en", { required: "Le synopsis EN est requis" })}
                id="synopsis_en"
                rows={4}
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="English synopsis..."
              />
              {errors.synopsis_en && <p className="text-red-300 text-xs mt-1">{errors.synopsis_en.message}</p>}
            </div>
          </div>



          <div>
            <label
              className="flex items-center gap-1 text-xs uppercase font-semibold text-gray-500 mb-1"
              htmlFor="music_credits"
            >
              Droits d’auteurs musique*
              <Tooltip text="Si vous utilisez une musique dans votre film, il vous faut en être l’ayant droit ou avoir acquis l’autorisation d’usage auprès de l’auteur ou de ses ayants droit. Une preuve pourra vous être demandée par notre équipe. De nombreuses musiques sont par ailleurs libres de droit, par exemple la bibliothèque audio de YouTube. En suivant, merci d'indiquer les crédits musicaux, licences ou banques de sons utilisées" />
            </label>

            <textarea
              {...register("music_credits", { required: "Ce champ est requis" })}
              id="music_credits"
              rows={3}
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder="Crédits musicaux, licences, banques de sons..."
            />

            {errors.music_credits && <p className="text-red-300 text-xs mt-1">{errors.music_credits.message}</p>}
          </div>
        </fieldset>


        <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-4">02. MÉDIA & DIFFUSION</p>
        {/* 02. Média & Diffusion */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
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
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="video">Fichier vidéo</label>
            <input
              {...register("video")}
              id="video"
              type="file"
              accept="video/*"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-gray-200 file:px-4 file:py-2 file:text-xs file:font-semibold"
            />
          </div>

  <div>
    <label
      className="block text-xs uppercase font-semibold text-gray-500 mb-1"
      htmlFor="poster"
    >
      Affiche officielle * (Poster)
    </label>

    <div className="sm:w-[280px] sm:h-[180px] rounded-md border border-dashed border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:border-indigo-600 transition relative overflow-hidden">
      <input
        {...register("poster")}
        id="poster"
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setPosterPreview(URL.createObjectURL(file));
          }
        }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      {posterPreview ? (
        <img src={posterPreview} alt="Affiche preview" className="object-cover w-full h-full" />
      ) : (
        <div className="text-xs text-gray-500 pointer-events-none">Cliquez pour uploader une affiche (PNG, JPG)</div>
      )}
    </div>
  </div>

  <div className="space-y-3">
    <label className="block text-xs uppercase font-semibold text-gray-500 mb-1">Sous-titres</label>

    <div className="flex flex-col md:flex-row md:items-center gap-3 text-xs text-gray-600">
      <label className="flex items-center gap-2">
        <input
          type="radio"
          value="upload"
          {...register("subtitles_source")}
          defaultChecked
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
        />
        Upload .SRT
      </label>
      <label className="flex items-center gap-2">
        <input
          type="radio"
          value="mediawen"
          {...register("subtitles_source")}
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
        />
        Mediawen
      </label>
    </div>

    {subtitlesSource !== "mediawen" && (
      <input
        {...register("subtitles")}
        id="subtitles"
        type="file"
        accept=".srt"
        className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-gray-200 file:px-4 file:py-2 file:text-xs file:font-semibold"
      />
    )}

    {subtitlesSource === "mediawen" && (
      <input
        {...register("subtitles_mediawen_ref")}
        id="subtitles_mediawen_ref"
        type="text"
        className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
        placeholder="Lien ou référence Mediawen"
      />
    )}
  </div>
</fieldset>


        <p className="font-semibold tracking-wide uppercase text-xs mb-4 text-[#FF5845] drop-shadow-sm -700">03. DÉCLARATION TECHNOLOGIQUE</p>
        {/* 03. Déclaration technologique */}
        <fieldset className="bg-gray-900 text-gray-300 rounded-lg p-8 space-y-6">

          <p className="text-xs border border-gray-700 rounded-md p-4 leading-tight">
            MARS.A.I exige une transparence totale sur l'utilisation de l'intelligence artificielle.
            Sélectionnez tous les outils génératifs sollicités dans votre processus créatif.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_classification">Classification IA*</label>
              <input
                {...register("ai_classification", { required: "Ce champ est requis" })}
                id="ai_classification"
                type="text"
                className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Ex: Génératif partiel"
              />
              {errors.ai_classification && <p className="text-red-400 text-xs mt-1">{errors.ai_classification.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_stack">Stack IA*</label>
              <input
                {...register("ai_stack", { required: "Ce champ est requis" })}
                id="ai_stack"
                type="text"
                className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Outils, modèles, librairies..."
              />
              {errors.ai_stack && <p className="text-red-400 text-xs mt-1">{errors.ai_stack.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_methodology">Méthodologie IA*</label>
              <input
                {...register("ai_methodology", { required: "Ce champ est requis" })}
                id="ai_methodology"
                type="text"
                className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Workflow, étapes, prompts..."
              />
              {errors.ai_methodology && <p className="text-red-400 text-xs mt-1">{errors.ai_methodology.message}</p>}
            </div>
          </div>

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

        <p className="font-semibold tracking-wide mb-4 text-[#FF5845] drop-shadow-sm-700">04. COORDONNÉES DU RÉALISATEUR</p>
        {/* 04. Coordonnées du réalisateur */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_first_name">Prénom*</label>
              <input
                {...register("director_first_name", { required: "Champ obligatoire" })}
                id="director_first_name"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Jean"
              />
              {errors.director_first_name && <p className="text-red-300 text-xs mt-1">{errors.director_first_name.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_last_name">Nom*</label>
              <input
                {...register("director_last_name", { required: "Champ obligatoire" })}
                id="director_last_name"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Dupont"
              />
              {errors.director_last_name && <p className="text-red-300 text-xs mt-1">{errors.director_last_name.message}</p>}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_email">Email*</label>
              <input
                {...register("director_email", { required: "Champ obligatoire" })}
                id="director_email"
                type="email"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="jean.dupont@email.com"
              />
              {errors.director_email && <p className="text-red-300 text-xs mt-1">{errors.director_email.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_phone">Téléphone*</label>
              <input
                {...register("director_phone")}
                id="director_phone"
                type="tel"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="+33 6 12 34 56 78"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_social_links">Liens réseaux sociaux*</label>
            <textarea
              {...register("director_social_links", { required: "Champ obligatoire" })}
              id="director_social_links"
              rows={3}
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder="Instagram, YouTube, Vimeo, TikTok… (séparés par des virgules)"
            />
            {errors.director_social_links && <p className="text-red-300 text-xs mt-1">{errors.director_social_links.message}</p>}
          </div>
        </fieldset>



        <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-2">05. CERTIFICATIONS</p>
        {/* 05. Certifications */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-4">

          <label className="flex items-start gap-3 text-xs text-gray-600 m-px">
            <input
              type="checkbox"
              {...register("rights_confirmed", { required: "Champ obligatoire" })}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
            />
            <span>Je certifie détenir les droits d&apos;auteur de cette œuvre*.</span>
          </label>
          {errors.rights_confirmed && (
            <p className="text-red-300 text-sx">{errors.rights_confirmed.message}</p>
          )}

          <label className="flex items-start gap-3 text-xs text-gray-600 m-px
          ">
            <input
              type="checkbox"
              {...register("rules_acceptation", { required: "Champ obligatoire" })}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
            />
            <span>J&apos;accepte le règlement du festival*.</span>
          </label>
          {errors.rules_acceptation && (
            <p className="text-red-300 text-xs ">{errors.rules_acceptation.message}</p>
          )}

          <label className="flex items-start gap-3 text-xs text-gray-600">
            <input
              type="checkbox"
              {...register("promo_consent")}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
            />
            <span>J&apos;autorise l&apos;utilisation d&apos;extraits à des fins de promotion.</span>
          </label>
        </fieldset>

        {/* Footer */}
        <div className="text-center text-xs italic text-gray-600 mt-6">
          En soumettant, vous certifiez détenir les droits d'auteur de cette œuvre.
        </div>

        <button
          type="submit"
          className="block mx-auto mt-6 px-10 py-3 rounded-md bg-[#246BAD] drop-shadow-sm-600 text-white text-sm font-semibold hover:bg-[#FF5845] drop-shadow-sm-700 transition"
        >
          {isEditMode ? "Enregistrer les modifications" : "Finaliser ma soumission"}
        </button>

        {submitStatus && (
          <p className="mt-4 text-center font-semibold text-green-600">{submitStatus}</p>
        )}
      </form>
    </div>
  );
}
