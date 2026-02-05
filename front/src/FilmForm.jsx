import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Tooltip from "./component/sharedComponent/Tooltip.jsx";
import { filmFormSchema } from "./validation/schemas.js";

const AI_TOOL_OPTIONS = [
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
];

const parseDelimitedList = (value) => {
  if (!value) return [];
  const trimmed = String(value).trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    // ignore
  }
  return trimmed
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const formatListAsLines = (values) => values.filter(Boolean).join("\n");

const uniqueList = (values) => {
  const seen = new Set();
  const result = [];
  values.forEach((item) => {
    const normalized = String(item).trim();
    if (!normalized) return;
    const key = normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push(normalized);
  });
  return result;
};

const emptySocialLinks = {
  instagram: "",
  tiktok: "",
  facebook: "",
  linkedin: "",
  x: "",
};

const parseSocialLinks = (value) => {
  if (!value) return { ...emptySocialLinks };
  const trimmed = String(value).trim();
  if (!trimmed) return { ...emptySocialLinks };

  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object") {
      return {
        instagram: String(parsed.instagram || "").trim(),
        tiktok: String(parsed.tiktok || "").trim(),
        facebook: String(parsed.facebook || "").trim(),
        linkedin: String(parsed.linkedin || "").trim(),
        x: String(parsed.x || parsed.twitter || "").trim(),
      };
    }
  } catch {
    // ignore
  }

  const result = { ...emptySocialLinks };
  const tokens = trimmed
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  tokens.forEach((token) => {
    const isLabelToken = token.includes(":") && !/^https?:/i.test(token);
    const [labelRaw, ...rest] = isLabelToken ? token.split(":") : [token];
    const labeledValue = isLabelToken && rest.length ? rest.join(":").trim() : null;

    const label = (labelRaw || "").toLowerCase();
    const valueToUse = labeledValue || token;
    const lowerValue = valueToUse.toLowerCase();

    if (label.includes("insta") || lowerValue.includes("instagram") || lowerValue.includes("insta")) {
      if (!result.instagram) result.instagram = valueToUse;
      return;
    }
    if (label.includes("tiktok") || lowerValue.includes("tiktok")) {
      if (!result.tiktok) result.tiktok = valueToUse;
      return;
    }
    if (label.includes("facebook") || lowerValue.includes("facebook") || lowerValue.includes("fb.com")) {
      if (!result.facebook) result.facebook = valueToUse;
      return;
    }
    if (label.includes("linkedin") || lowerValue.includes("linkedin")) {
      if (!result.linkedin) result.linkedin = valueToUse;
      return;
    }
    if (label === "x" || label.includes("twitter") || lowerValue.includes("x.com") || lowerValue.includes("twitter.com")) {
      if (!result.x) result.x = valueToUse;
      return;
    }

    if (!result.instagram) result.instagram = valueToUse;
    else if (!result.tiktok) result.tiktok = valueToUse;
    else if (!result.facebook) result.facebook = valueToUse;
    else if (!result.linkedin) result.linkedin = valueToUse;
    else if (!result.x) result.x = valueToUse;
  });

  return result;
};

const formatSocialLinks = ({ instagram, tiktok, facebook, linkedin, x }) => {
  const rows = [
    { label: "Instagram", value: instagram },
    { label: "TikTok", value: tiktok },
    { label: "Facebook", value: facebook },
    { label: "LinkedIn", value: linkedin },
    { label: "X", value: x },
  ]
    .map((item) => ({ ...item, value: String(item.value || "").trim() }))
    .filter((item) => item.value);

  return rows.map((item) => `${item.label}: ${item.value}`).join("\n");
};

const normalizeAiClassification = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  const normalized = trimmed.toLowerCase().replace(/\s+/g, " ");
  if (normalized === "hybride") return "Hybride";
  if (normalized === "100% ia" || normalized === "100%ia") return "100% IA";
  return trimmed;
};

export default function FilmSubmissionForm() {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: { subtitles_source: "upload" },
  });

  const [submitStatus, setSubmitStatus] = useState("");
  const [submitIssues, setSubmitIssues] = useState([]);

  const navigate = useNavigate();

  const subtitlesSource = watch("subtitles_source", "upload");
  const searchParams = new URLSearchParams(window.location.search);
  const filmId = searchParams.get("film_id");
  const isEditMode = Boolean(filmId);

  const [directorProfile, setDirectorProfile] = useState(null);

  // ✅ une seule déclaration
  const [posterPreview, setPosterPreview] = useState(null);
  const [extraPosterPreviews, setExtraPosterPreviews] = useState([]);

  const [collaborators, setCollaborators] = useState([]);
  const [newCollaborator, setNewCollaborator] = useState({
    civility: "",
    fullname: "",
    profession: "",
    email: "",
    mobilephone: "",
  });

  const [musicCredits, setMusicCredits] = useState([]);
  const [musicInput, setMusicInput] = useState("");

  const [aiStackQuery, setAiStackQuery] = useState("");
  const [aiStackOpen, setAiStackOpen] = useState(false);
  const [aiStackSelected, setAiStackSelected] = useState([]);

  const handleAddCollaborator = () => {
    if (
      !newCollaborator.civility ||
      !newCollaborator.fullname ||
      !newCollaborator.profession ||
      !newCollaborator.email ||
      !newCollaborator.mobilephone
    ) {
      alert("Veuillez remplir tous les champs du collaborateur");
      return;
    }

    setCollaborators((prev) => [...prev, { ...newCollaborator, id: Date.now() }]);
    setNewCollaborator({
      civility: "",
      fullname: "",
      profession: "",
      email: "",
      mobilephone: "",
    });
  };

  // ✅ accolade + ; manquants fixés
  const handleRemoveCollaborator = (id) => {
    setCollaborators((prev) => prev.filter((c) => c.id !== id));
  };

  const directorSocialInstagram = watch("director_social_instagram");
  const directorSocialTiktok = watch("director_social_tiktok");
  const directorSocialFacebook = watch("director_social_facebook");
  const directorSocialLinkedin = watch("director_social_linkedin");
  const directorSocialX = watch("director_social_x");

  const aiToolOptions = useMemo(() => Array.from(new Set(AI_TOOL_OPTIONS)), []);

  const filteredAiTools = useMemo(() => {
    const normalizedQuery = aiStackQuery.trim().toLowerCase();
    return aiToolOptions.filter((tool) => {
      if (aiStackSelected.includes(tool)) return false;
      if (!normalizedQuery) return true;
      return tool.toLowerCase().includes(normalizedQuery);
    });
  }, [aiStackQuery, aiStackSelected, aiToolOptions]);

  // ✅ inclut X maintenant
  useEffect(() => {
    const combined = formatSocialLinks({
      instagram: directorSocialInstagram || "",
      tiktok: directorSocialTiktok || "",
      facebook: directorSocialFacebook || "",
      linkedin: directorSocialLinkedin || "",
      x: directorSocialX || "",
    });
    setValue("director_social_links", combined, { shouldValidate: true });
  }, [
    directorSocialInstagram,
    directorSocialTiktok,
    directorSocialFacebook,
    directorSocialLinkedin,
    directorSocialX,
    setValue,
  ]);

  useEffect(() => {
    setValue("music_credits", formatListAsLines(musicCredits), { shouldValidate: true });
  }, [musicCredits, setValue]);

  useEffect(() => {
    setValue("ai_stack", aiStackSelected.join(", "), { shouldValidate: true });
    setValue("ai_tools", aiStackSelected);
  }, [aiStackSelected, setValue]);

  const addMusicCredit = (value) => {
    const cleaned = String(value || "").trim();
    if (!cleaned) return;
    const exists = musicCredits.some((item) => item.toLowerCase() === cleaned.toLowerCase());
    if (exists) return;
    setMusicCredits((prev) => [...prev, cleaned]);
    setMusicInput("");
  };

  const removeMusicCredit = (value) => {
    setMusicCredits((prev) => prev.filter((item) => item !== value));
  };

  const addAiStackTool = (tool) => {
    const cleaned = String(tool || "").trim();
    if (!cleaned) return;
    const exists = aiStackSelected.some((item) => item.toLowerCase() === cleaned.toLowerCase());
    if (exists) return;
    setAiStackSelected((prev) => [...prev, cleaned]);
    setAiStackQuery("");
  };

  const removeAiStackTool = (tool) => {
    setAiStackSelected((prev) => prev.filter((item) => item !== tool));
  };

  const onSubmit = async (data) => {
    try {
      setSubmitStatus("");
      setSubmitIssues([]);

      const normalizedAiTools = Array.isArray(data.ai_tools)
        ? data.ai_tools
        : data.ai_tools
        ? [data.ai_tools]
        : [];

      const computedLanguage =
        (data.language && String(data.language).trim()) ||
        (data.original_language && String(data.original_language).trim()) ||
        "Français";

      const parsed = filmFormSchema.safeParse({
        ...data,
        language: computedLanguage,
        ai_tools: normalizedAiTools,
        collaborators,
      });

      if (!parsed.success) {
        const issues = parsed.error.issues || [];
        issues.forEach((issue) => {
          const field = issue.path?.[0];
          if (field) setError(field, { type: "manual", message: issue.message });
        });
        setSubmitIssues(issues.map((issue) => issue.message || "Champ invalide"));
        setSubmitStatus("Veuillez corriger les champs en erreur.");
        return;
      }

      const safe = parsed.data;

      const formData = new FormData();
      const appendIfPresent = (key, value) => {
        if (value === undefined || value === null || value === "") return;
        formData.append(key, value);
      };

      // champs texte
      appendIfPresent("title", safe.title);
      appendIfPresent("title_en", safe.title_en);
      appendIfPresent("synopsis", safe.synopsis);
      appendIfPresent("synopsis_en", safe.synopsis_en);
      appendIfPresent("year", safe.year);
      appendIfPresent("duration_seconds", safe.duration_seconds);
      appendIfPresent("country", safe.country);
      appendIfPresent("language", safe.language);
      appendIfPresent("original_language", safe.original_language);
      appendIfPresent("video_url", safe.video_url);
      appendIfPresent("music_credits", safe.music_credits);
      appendIfPresent("director_first_name", safe.director_first_name);
      appendIfPresent("director_last_name", safe.director_last_name);
      appendIfPresent("director_email", safe.director_email);
      appendIfPresent("director_phone", safe.director_phone);
      appendIfPresent("director_social_links", safe.director_social_links);
      appendIfPresent("ai_classification", safe.ai_classification);
      appendIfPresent("ai_stack", safe.ai_stack);
      appendIfPresent("ai_methodology", safe.ai_methodology);
      appendIfPresent("subtitles_source", safe.subtitles_source);
      appendIfPresent("subtitles_mediawen_ref", safe.subtitles_mediawen_ref);

      // collaborateurs JSON
      formData.append("collaborators", JSON.stringify(collaborators));

      // IA tools (multi)
      if (normalizedAiTools.length) {
        normalizedAiTools.forEach((tool) => formData.append("ai_tools", tool));
      }

      // fichiers
      if (data.poster && data.poster.length) formData.append("poster", data.poster[0]);
      if (data.video && data.video.length) formData.append("video", data.video[0]);
      if (data.subtitles && data.subtitles.length) formData.append("subtitles", data.subtitles[0]);

      // booleans
      formData.append("rights_confirmed", safe.rights_confirmed ? "true" : "false");
      formData.append("promo_consent", safe.promo_consent ? "true" : "false");
      formData.append("rules_acceptation", safe.rules_acceptation ? "true" : "false");

      const storedUserId = localStorage.getItem("marsai_user_id");
      const userId = new URLSearchParams(window.location.search).get("user_id") || storedUserId;
      if (!userId) throw new Error("Veuillez vous inscrire avant de soumettre un film.");

      const res = await fetch(isEditMode ? `/api/films/${filmId}` : "/api/films-submissions/submit", {
        method: isEditMode ? "PATCH" : "POST",
        headers: { "x-user-id": userId },
        body: formData,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Erreur lors de l’envoi");
      }

      const result = await res.json();
      console.log("Film envoyé:", result);

      setSubmitStatus(isEditMode ? "✅ Film modifié avec succès !" : "🎉 Film soumis avec succès !");
      setSubmitIssues([]);
      navigate("/director");
    } catch (err) {
      console.error("Erreur fetch:", err);
      setSubmitStatus("❌ " + (err?.message || "Erreur inconnue"));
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
        setValue("director_first_name", film.director_first_name ?? "");
        setValue("director_last_name", film.director_last_name ?? "");
        setValue("director_email", film.director_email ?? "");
        setValue("director_phone", film.director_phone ?? "");
        setValue("ai_classification", normalizeAiClassification(film.ai_classification));
        setValue("ai_methodology", film.ai_methodology ?? "");
        setValue("subtitles_source", film.subtitles_source ?? "upload");
        setValue("subtitles_mediawen_ref", film.subtitles_mediawen_ref ?? "");

        setValue("rights_confirmed", Boolean(film.rights_confirmed));
        setValue("rules_acceptation", Boolean(film.rules_acceptation));
        setValue("promo_consent", Boolean(film.promo_consent));

        if (film.collaborators) setCollaborators(film.collaborators);

        const parsedSocial = parseSocialLinks(film.director_social_links);
        setValue("director_social_instagram", parsedSocial.instagram);
        setValue("director_social_tiktok", parsedSocial.tiktok);
        setValue("director_social_facebook", parsedSocial.facebook);
        setValue("director_social_linkedin", parsedSocial.linkedin);
        setValue("director_social_x", parsedSocial.x);

        const parsedMusic = uniqueList(parseDelimitedList(film.music_credits));
        setMusicCredits(parsedMusic);

        const parsedAiStack = uniqueList(parseDelimitedList(film.ai_stack || film.ai_tool_name));
        setAiStackSelected(parsedAiStack);
      } catch (err) {
        setSubmitStatus("❌ " + (err?.message || "Erreur chargement film"));
      }
    };

    loadFilm();
  }, [filmId, isEditMode, setValue]);

  useEffect(() => {
    const loadProfile = async () => {
      const storedUserId = localStorage.getItem("marsai_user_id");
      const userId = new URLSearchParams(window.location.search).get("user_id") || storedUserId;
      if (!userId) return;

      try {
        const [profileResponse, userResponse] = await Promise.all([
          fetch(`/api/director-profiles/${userId}`),
          fetch(`/api/users/${userId}`),
        ]);

        if (!profileResponse.ok) return;

        const payload = await profileResponse.json();
        const userPayload = userResponse.ok ? await userResponse.json() : null;
        setDirectorProfile(payload || null);

        if (!isEditMode) {
          const maybeSetValue = (field, value) => {
            if (!value) return;
            const current = getValues(field);
            if (!current) setValue(field, value);
          };

          maybeSetValue("director_first_name", payload?.first_name);
          maybeSetValue("director_last_name", payload?.last_name);
          maybeSetValue("director_email", userPayload?.email);

          const parsedSocial = parseSocialLinks(payload?.social_links);
          maybeSetValue("director_social_instagram", parsedSocial.instagram);
          maybeSetValue("director_social_tiktok", parsedSocial.tiktok);
          maybeSetValue("director_social_facebook", parsedSocial.facebook);
          maybeSetValue("director_social_linkedin", parsedSocial.linkedin);
          maybeSetValue("director_social_x", parsedSocial.x);
        }
      } catch {
        setDirectorProfile(null);
      }
    };

    loadProfile();
  }, [getValues, isEditMode, setValue]);

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-900">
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

        <div className="ml-auto flex items-center gap-5 text-sm">
          <div className="flex flex-col text-right">
            <span className="font-semibold">
              {(directorProfile?.first_name || directorProfile?.last_name)
                ? `${directorProfile?.first_name ?? ""} ${directorProfile?.last_name ?? ""}`.trim()
                : "RÉALISATEUR"}
            </span>
            <span className="text-xs text-[#FF5845] drop-shadow-sm">RÉALISATEUR</span>
          </div>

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

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-5xl mx-auto space-y-8" noValidate>
        {submitIssues.length ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">Champs à corriger :</p>
            <ul className="mt-2 list-disc pl-5">
              {submitIssues.map((message, index) => (
                <li key={`${index}-${message}`}>{message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* --- MUSIC CREDITS FIX CLEAN --- */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
          <label className="flex items-center gap-1 text-xs font-semibold text-gray-500 mb-1" htmlFor="music_credits_input">
            DROITS D'AUTEUR MUSIQUE*
            <Tooltip text="Indiquez les crédits musicaux, licences, banques de sons utilisées." />
          </label>

          <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-indigo-600">
            <div className="flex flex-wrap gap-2">
              {musicCredits.map((credit) => (
                <span
                  key={credit}
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700"
                >
                  {credit}
                  <button
                    type="button"
                    onClick={() => removeMusicCredit(credit)}
                    className="text-gray-400 hover:text-gray-700"
                    aria-label={`Retirer ${credit}`}
                  >
                    ×
                  </button>
                </span>
              ))}

              <input
                id="music_credits_input"
                type="text"
                value={musicInput}
                onChange={(event) => setMusicInput(event.target.value)}
                onBlur={() => addMusicCredit(musicInput)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addMusicCredit(musicInput);
                  }
                }}
                className="min-w-[200px] flex-1 bg-transparent py-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                placeholder="Ajoutez un crédit puis Entrée"
              />
            </div>
          </div>

          {/* ✅ un seul register, pas de textarea doublon, pas d'id dupliqué */}
          <input type="hidden" {...register("music_credits", { required: "Ce champ est requis" })} />
          {errors.music_credits && <p className="text-red-300 text-xs mt-1">{errors.music_credits.message}</p>}
        </fieldset>

        {/* --- POSTER preview ok --- */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
          <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="poster">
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
                if (file) setPosterPreview(URL.createObjectURL(file));
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {posterPreview ? (
              <img src={posterPreview} alt="Affiche preview" className="object-cover w-full h-full" />
            ) : (
              <div className="text-xs text-gray-500 pointer-events-none">uploader l'affiche du film (PNG, JPG)</div>
            )}
          </div>
        </fieldset>

        {/* --- COLLABORATORS JSX FIX --- */}
        <fieldset className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-6">
          <div className="bg-gray-50 rounded-xl p-5">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">Civilité*</label>
                <select
                  value={newCollaborator.civility}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, civility: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800"
                >
                  <option value="">--</option>
                  <option value="M.">M.</option>
                  <option value="Mme">Mme</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">Prénom et nom*</label>
                <input
                  type="text"
                  value={newCollaborator.fullname}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, fullname: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">Profession*</label>
                <input
                  type="text"
                  value={newCollaborator.profession}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, profession: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">Email*</label>
                <input
                  type="email"
                  value={newCollaborator.email}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, email: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">Téléphone*</label>
                <input
                  type="tel"
                  value={newCollaborator.mobilephone}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, mobilephone: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800"
                />
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                type="button"
                onClick={handleAddCollaborator}
                className="px-5 py-2.5 bg-gray-900 text-white rounded-lg text-xs font-bold"
              >
                Ajouter un collaborateur
              </button>
            </div>
          </div>

          {collaborators.length > 0 ? (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-700 px-1">Collaborateurs ajoutés :</h4>

              {collaborators.map((collab) => (
                <div key={collab.id} className="bg-white border border-gray-300 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 flex-1">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Civilité</p>
                        <p className="text-sm font-semibold text-gray-900">{collab.civility}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Nom</p>
                        <p className="text-sm font-semibold text-gray-900">{collab.fullname}</p>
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
                      className="p-2 text-gray-400 hover:text-red-600 rounded-lg"
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <p className="text-sm font-medium text-gray-600">Aucun collaborateur ajouté</p>
              <p className="text-xs text-gray-500 mt-1">Remplissez le formulaire et cliquez sur "Ajouter un collaborateur"</p>
            </div>
          )}
        </fieldset>

        {/* --- SOCIAL LINKS (inclut X) --- */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-4">
          <label className="block text-xs uppercase font-semibold text-gray-500 mb-3">
            Liens réseaux sociaux*
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_instagram">Instagram</label>
              <input {...register("director_social_instagram")} id="director_social_instagram" type="url" className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm" />
            </div>

            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_x">X (Twitter)</label>
              <input {...register("director_social_x")} id="director_social_x" type="url" className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm" />
            </div>

            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_tiktok">TikTok</label>
              <input {...register("director_social_tiktok")} id="director_social_tiktok" type="url" className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm" />
            </div>

            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_facebook">Facebook</label>
              <input {...register("director_social_facebook")} id="director_social_facebook" type="url" className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm" />
            </div>

            <div>
              <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_linkedin">LinkedIn</label>
              <input {...register("director_social_linkedin")} id="director_social_linkedin" type="url" className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm" />
            </div>
          </div>

          <input type="hidden" {...register("director_social_links", { required: "Champ obligatoire" })} />
          {errors.director_social_links && <p className="text-red-300 text-xs mt-2">{errors.director_social_links.message}</p>}
        </fieldset>

        <button
          type="submit"
          className="block mx-auto mt-6 px-10 py-3 rounded-md bg-[#246BAD] text-white text-sm font-semibold hover:bg-[#FF5845] transition"
        >
          {isEditMode ? "Enregistrer les modifications" : "Finaliser ma soumission"}
        </button>

        {submitStatus && <p className="mt-4 text-center font-semibold text-green-600">{submitStatus}</p>}
      </form>
    </div>
  );
}
