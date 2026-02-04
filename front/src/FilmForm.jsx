import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Info } from "lucide-react";
import Tooltip from "./component/sharedComponent/Tooltip.jsx";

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
  const [collaborators, setCollaborators] = useState([]);
  const [showCollaboratorForm, setShowCollaboratorForm] = useState(false);
  const [newCollaborator, setNewCollaborator] = useState({
    civility: "",
    full_name: "",
    profession: "",
    email: "",
    mobilephone: ""
  });

  const handleAddCollaborator = () => {
    if (
      !newCollaborator.civility ||
      !newCollaborator.full_name ||
      !newCollaborator.profession ||
      !newCollaborator.email ||
      !newCollaborator.mobilephone
    ) {
      alert("Veuillez remplir tous les champs du collaborateur");
      return;
    }

    setCollaborators((prev) => [
      ...prev,
      { ...newCollaborator, id: Date.now() },
    ]);

    setNewCollaborator({
      civility: "",
      full_name: "",
      profession: "",
      email: "",
      mobilephone: "",
    });

    setShowCollaboratorForm(false);
  };

  const handleRemoveCollaborator = (id) => {
    setCollaborators((prev) => prev.filter((c) => c.id !== id));
  };

  const onSubmit = async (data) => {
    try {
      setSubmitStatus(""); // reset status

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

      // Ajouter les collaborateurs en JSON
      formData.append("collaborators", JSON.stringify(collaborators));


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

      setSubmitStatus(isEditMode ? "✅ Film modifie avec succes !" : "🎉 Film soumis avec succès !");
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


        // Charger les collaborateurs si présents
        if (film.collaborators) {
          setCollaborators(film.collaborators);
        }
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
              <label
                className="block text-xs font-semibold text-gray-500 mb-1"
                htmlFor="language"
              >
                LANGUE DE DIFFUSION*
              </label>
              <input
                {...register("language", { required: "La langue de diffusion est requise" })}
                id="language"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Français"
              />
              {errors.language && (
                <p className="text-red-300 text-xs mt-1">{errors.language.message}</p>
              )}
            </div>

          </div>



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
              className="flex items-center gap-1 text-xs font-semibold text-gray-500 mb-1" // ← uppercase retiré
              htmlFor="music_credits"
            >
              DROITS D'AUTEUR MUSIQUE*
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

            <div className="sm:w-[300px] sm:h-[250px] rounded-md border border-dashed border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:border-indigo-600 transition relative overflow-hidden">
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
                <div className="text-xs text-gray-500 pointer-events-none">uploader l'affiche du film (PNG, JPG)</div>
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
                <Tooltip text=" Mediawen utilise la transcription par

L'IA et reconnaissance vocale (STT). 

Editeur de sous-titres intuitif et sécurisé." />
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

        <p className="font-semibold tracking-wide mb-4 text-[#FF5845] drop-shadow-sm text-sm uppercase">
          04. Composition de l'équipe
        </p>

        <fieldset className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-6">
 
  {/* Formulaire compact */}
  <div className="bg-gray-50 rounded-xl p-5">
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {/* Civilité */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-gray-600">
          Civilité*
        </label>
        <div className="relative">
          <select
            value={newCollaborator.civility}
            onChange={(e) => setNewCollaborator({ ...newCollaborator, civility: e.target.value })}
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 appearance-none focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
          >
            <option value="">--</option>
            <option value="M.">M.</option>
            <option value="Mme">Mme</option>
          
          </select>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Prénom et Nom */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-gray-600">
          Prénom et nom*
        </label>
        <input
          type="text"
          value={newCollaborator.full_name}
          onChange={(e) => setNewCollaborator({ ...newCollaborator, full_name: e.target.value })}
          placeholder="Jean Dupont"
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
        />
      </div>

      {/* Profession */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-gray-600">
          Profession*
        </label>
        <input
          type="text"
          value={newCollaborator.profession}
          onChange={(e) => setNewCollaborator({ ...newCollaborator, profession: e.target.value })}
          placeholder="Réalisateur"
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
        />
      </div>

      {/* Email */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-gray-600">
          Email*
        </label>
        <input
          type="email"
          value={newCollaborator.email}
          onChange={(e) => setNewCollaborator({ ...newCollaborator, email: e.target.value })}
          placeholder="exemple@email.com"
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
        />
      </div>

      {/* Téléphone */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-gray-600">
          Téléphone*
        </label>
        <input
          type="tel"
          value={newCollaborator.mobilephone}
          onChange={(e) => setNewCollaborator({ ...newCollaborator, mobilephone: e.target.value })}
          placeholder="+33 6 12 34 56 78"
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all"
        />
      </div>
    </div>

    {/* Bouton Ajouter en bas du formulaire */}
    <div className="flex justify-end mt-4">
      <button
        type="button"
        onClick={handleAddCollaborator}
        className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg shadow-sm hover:bg-gray-800 transition-all duration-200 text-xs font-bold"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
        </svg>
        Ajouter un collaborateur
      </button>
    </div>
  </div>

  {/* Liste des collaborateurs */}
  {collaborators.length > 0 && (
    <div className="space-y-3">
      <h4 className="text-sm font-bold text-gray-700 px-1">Collaborateurs ajoutés :</h4>
      
      {collaborators.map((collab, index) => (
        <div 
          key={collab.id} 
          className="group bg-white border border-gray-300 hover:border-purple-400 rounded-lg p-4 transition-all duration-200 hover:shadow-sm"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="grid grid-cols-5 gap-4 flex-1">
              <div>
                <p className="text-xs text-gray-500 mb-1">Civilité</p>
                <p className="text-sm font-semibold text-gray-900">{collab.civility}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Nom</p>
                <p className="text-sm font-semibold text-gray-900">{collab.full_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Profession</p>
                <p className="text-sm text-gray-700">{collab.profession}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Email</p>
                <p className="text-sm text-gray-700">{collab.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Téléphone</p>
                <p className="text-sm text-gray-700">{collab.mobilephone}</p>
              </div>
            </div>
            
            <button
              type="button"
              onClick={() => handleRemoveCollaborator(collab.id)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
              title="Supprimer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  )}

  {/* Message si aucun collaborateur */}
  {collaborators.length === 0 && (
    <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
      <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
      <p className="text-sm font-medium text-gray-600">Aucun collaborateur ajouté</p>
      <p className="text-xs text-gray-500 mt-1">Remplissez le formulaire et cliquez sur "Ajouter un collaborateur"</p>
    </div>
  )}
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
