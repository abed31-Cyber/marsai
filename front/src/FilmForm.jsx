import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Info } from "lucide-react";
import Tooltip from "./component/sharedComponent/Tooltip.jsx";
import toast from "react-hot-toast";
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
    // ignore JSON parse failures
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
      };
    }
  } catch {
    // ignore JSON parse failures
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
    const label = labelRaw.toLowerCase();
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

    if (!result.instagram) result.instagram = valueToUse;
    else if (!result.tiktok) result.tiktok = valueToUse;
    else if (!result.facebook) result.facebook = valueToUse;
    else if (!result.linkedin) result.linkedin = valueToUse;
  });

  return result;
};

const formatSocialLinks = ({ instagram, tiktok, facebook, linkedin }) => {
  const rows = [
    { label: "Instagram", value: instagram },
    { label: "TikTok", value: tiktok },
    { label: "Facebook", value: facebook },
    { label: "LinkedIn", value: linkedin },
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
  const { register, handleSubmit, watch, setValue, getValues, setError, formState: { errors } } = useForm({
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
  const [musicCredits, setMusicCredits] = useState([]);
  const [musicInput, setMusicInput] = useState("");
  const [posterPreview, setPosterPreview] = useState("");
  const [aiStackQuery, setAiStackQuery] = useState("");
  const [aiStackOpen, setAiStackOpen] = useState(false);
  const [aiStackSelected, setAiStackSelected] = useState([]);

  const directorSocialInstagram = watch("director_social_instagram");
  const directorSocialTiktok = watch("director_social_tiktok");
  const directorSocialFacebook = watch("director_social_facebook");
  const directorSocialLinkedin = watch("director_social_linkedin");

  const aiToolOptions = useMemo(
    () => Array.from(new Set(AI_TOOL_OPTIONS)),
    []
  );

  const filteredAiTools = useMemo(() => {
    const normalizedQuery = aiStackQuery.trim().toLowerCase();
    return aiToolOptions.filter((tool) => {
      if (aiStackSelected.includes(tool)) return false;
      if (!normalizedQuery) return true;
      return tool.toLowerCase().includes(normalizedQuery);
    });
  }, [aiStackQuery, aiStackSelected, aiToolOptions]);

  useEffect(() => {
    const combined = formatSocialLinks({
      instagram: directorSocialInstagram || "",
      tiktok: directorSocialTiktok || "",
      facebook: directorSocialFacebook || "",
      linkedin: directorSocialLinkedin || "",
    });
    setValue("director_social_links", combined, { shouldValidate: true });
  }, [
    directorSocialInstagram,
    directorSocialTiktok,
    directorSocialFacebook,
    directorSocialLinkedin,
    setValue,
  ]);

  useEffect(() => {
    const combined = formatListAsLines(musicCredits);
    setValue("music_credits", combined, { shouldValidate: true });
  }, [musicCredits, setValue]);

  useEffect(() => {
    const combined = aiStackSelected.join(", ");
    setValue("ai_stack", combined, { shouldValidate: true });
    setValue("ai_tools", aiStackSelected);
  }, [aiStackSelected, setValue]);

  const addMusicCredit = (value) => {
    const cleaned = String(value || "").trim();
    if (!cleaned) return;
    const exists = musicCredits.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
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
    const exists = aiStackSelected.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) return;
    setAiStackSelected((prev) => [...prev, cleaned]);
    setAiStackQuery("");
  };

  const removeAiStackTool = (tool) => {
    setAiStackSelected((prev) => prev.filter((item) => item !== tool));
  };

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
      });

      if (!parsed.success) {
        const issues = parsed.error.issues || [];
        issues.forEach((issue) => {
          const field = issue.path?.[0];
          if (field) {
            setError(field, { type: "manual", message: issue.message });
          }
        });
        setSubmitIssues(
          issues.map((issue) => issue.message || "Champ invalide")
        );
        setSubmitStatus("Veuillez corriger les champs en erreur.");
        const firstField = issues[0]?.path?.[0];
        if (firstField && typeof document !== "undefined") {
          const el =
            document.querySelector(`[name="${firstField}"]`) ||
            document.getElementById(firstField);
          if (el?.scrollIntoView) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          if (el?.focus) el.focus();
        }
        return;
      }

      const safe = parsed.data;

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



      // IA tools → on les concatène en string si plusieurs coché
      if (normalizedAiTools.length) {
        normalizedAiTools.forEach((tool) =>
            formData.append("ai_tools", tool)
        );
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
      // Champs boolean
      formData.append(
        "rights_confirmed",
        safe.rights_confirmed ? "true" : "false"
      );
      formData.append(
        "promo_consent",
        safe.promo_consent ? "true" : "false"
      );
      formData.append(
        "rules_acceptation",
        safe.rules_acceptation ? "true" : "false"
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
        const errorText = await res.json();
        throw new Error(errorText || "Erreur lors de l’envoi");
      }


      const result = await res.json();
      console.log("Film envoyé:", result);

      setSubmitStatus(isEditMode ? "Film modifie avec succes !" : "Film soumis avec succès !");
      setSubmitIssues([]);
      navigate("/director");
    } catch (err) {
      console.error("Erreur fetch:", err);
      setSubmitStatus("❌ " + err.message);
    }
  };
  const onInvalid = () => {
  toast.error("Vous devez remplir tous les champs obligatoires");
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
        setValue("ai_classification", normalizeAiClassification(film.ai_classification));
        setValue("ai_methodology", film.ai_methodology ?? "");
        setValue("subtitles_source", film.subtitles_source ?? "upload");
        setValue("subtitles_mediawen_ref", film.subtitles_mediawen_ref ?? "");

        setValue("rights_confirmed", Boolean(film.rights_confirmed));
        setValue("rules_acceptation", Boolean(film.rules_acceptation));
        setValue("promo_consent", Boolean(film.promo_consent));

        const parsedSocial = parseSocialLinks(film.director_social_links);
        setValue("director_social_instagram", parsedSocial.instagram);
        setValue("director_social_tiktok", parsedSocial.tiktok);
        setValue("director_social_facebook", parsedSocial.facebook);
        setValue("director_social_linkedin", parsedSocial.linkedin);

        const parsedMusic = uniqueList(parseDelimitedList(film.music_credits));
        setMusicCredits(parsedMusic);

        const parsedAiStack = uniqueList(parseDelimitedList(film.ai_stack || film.ai_tool_name));
        setAiStackSelected(parsedAiStack);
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
        }
      } catch {
        setDirectorProfile(null);
      }
    };

    loadProfile();
  }, [getValues, isEditMode, setValue]);

  // onSubmit is already defined above as an async function that sends the form via fetch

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
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="max-w-5xl mx-auto space-y-8"
        noValidate
      >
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
        <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-4">01. IDENTITÉ DU FILM</p>
        {/* 01. Identité du film */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title">Titre de l’oeuvre* (FR)</label>
              <input
                {...register("title", { required: true })}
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
                {...register("title_en", { required: true })}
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
                {...register("year", { required: true })}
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
                {...register("duration_seconds", { required: true })}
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
                {...register("country", { required: true })}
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
                {...register("original_language", { required: true })}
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
                {...register("synopsis", { required: true })}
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
                {...register("synopsis_en", { required: true })}
                id="synopsis_en"
                rows={4}
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="English synopsis..."
              />
              {errors.synopsis_en && <p className="text-red-300 text-xs mt-1">{errors.synopsis_en.message}</p>}
            </div>
          </div>



          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="music_credits">Droits d’auteurs musique / banques de sons*</label>
            <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-indigo-600">
              <div className="flex flex-wrap gap-2">
                {musicCredits.map((credit) => (
                  <span key={credit} className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700">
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
                  id="music_credits"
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
            <input type="hidden" {...register("music_credits", { required: "Ce champ est requis" })} />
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
              <div className="space-y-2 text-xs text-gray-300">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="Hybride"
                    {...register("ai_classification", { required: "Ce champ est requis" })}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
                  />
                  Hybride
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="100% IA"
                    {...register("ai_classification", { required: "Ce champ est requis" })}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
                  />
                  100% IA
                </label>
              </div>
              {errors.ai_classification && <p className="text-red-400 text-xs mt-1">{errors.ai_classification.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_stack">Stack IA*</label>
              <div className="relative">
                <input
                  id="ai_stack"
                  type="text"
                  value={aiStackQuery}
                  onChange={(event) => setAiStackQuery(event.target.value)}
                  onFocus={() => setAiStackOpen(true)}
                  onBlur={() => setTimeout(() => setAiStackOpen(false), 150)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      if (filteredAiTools.length) {
                        addAiStackTool(filteredAiTools[0]);
                      }
                    }
                    if (event.key === "Escape") {
                      setAiStackOpen(false);
                    }
                  }}
                  className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder="Rechercher un outil IA"
                />
                {aiStackOpen && filteredAiTools.length > 0 && (
                  <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border border-gray-700 bg-gray-800 text-sm text-gray-200">
                    {filteredAiTools.map((tool) => (
                      <li key={tool}>
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => addAiStackTool(tool)}
                          className="w-full px-3 py-2 text-left hover:bg-gray-700"
                        >
                          {tool}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {aiStackSelected.map((tool) => (
                  <span key={tool} className="inline-flex items-center gap-2 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-xs uppercase tracking-wide text-gray-200">
                    {tool}
                    <button
                      type="button"
                      onClick={() => removeAiStackTool(tool)}
                      className="text-gray-400 hover:text-white"
                      aria-label={`Retirer ${tool}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <input type="hidden" {...register("ai_stack", { required: "Ce champ est requis" })} />
              <input type="hidden" {...register("ai_tools")} />
              {errors.ai_stack && <p className="text-red-400 text-xs mt-1">{errors.ai_stack.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_methodology">Méthodologie IA*</label>
              <textarea
                {...register("ai_methodology", { required: "Ce champ est requis" })}
                id="ai_methodology"
                rows={3}
                className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Workflow, étapes, prompts..."
              />
              {errors.ai_methodology && <p className="text-red-400 text-xs mt-1">{errors.ai_methodology.message}</p>}
            </div>
          </div>
        </fieldset>

        <p className="font-semibold tracking-wide mb-4 text-[#FF5845] drop-shadow-sm-700">04. COORDONNÉES DU RÉALISATEUR</p>
        {/* 04. Coordonnées du réalisateur */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_first_name">Prénom*</label>
              <input
                {...register("director_first_name", { required: true })}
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
                {...register("director_last_name", { required: true })}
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
                {...register("director_email", { required: true })}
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
                placeholder="+33 x xx xx xx xx"
              />
            </div>
          </div>

          <div>
            {/* <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_social_links">Liens réseaux sociaux*</label>
             <textarea
               {...register("director_social_links", { required: true })}
               id="director_social_links"
               rows={3}
               className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
               placeholder="Instagram, YouTube, Vimeo, TikTok… (séparés par des virgules)"
             />
             {errors.director_social_links && <p className="text-red-300 text-xs mt-1">{errors.director_social_links.message}</p>}
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-3">Liens réseaux sociaux*</label> */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_instagram">Instagram</label>
                <input
                  {...register("director_social_instagram")}
                  id="director_social_instagram"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder="https://instagram.com/..."
                />
              </div>
               <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_x">X (Twitter)</label>
                <input
                  {...register("director_social_x")}
                  id="director_social_x"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder="https://x.com/..."
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_tiktok">TikTok</label>
                <input
                  {...register("director_social_tiktok")}
                  id="director_social_tiktok"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder="https://tiktok.com/@..."
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_facebook">Facebook</label>
                <input
                  {...register("director_social_facebook")}
                  id="director_social_facebook"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder="https://facebook.com/..."
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_linkedin">LinkedIn</label>
                <input
                  {...register("director_social_linkedin")}
                  id="director_social_linkedin"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
            </div>
            <input type="hidden" {...register("director_social_links", { required: "Champ obligatoire" })} />
            {errors.director_social_links && <p className="text-red-300 text-xs mt-2">{errors.director_social_links.message}</p>}
          </div>
        </fieldset>



        <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-2">05. CERTIFICATIONS</p>
        {/* 05. Certifications */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-4">

          <label className="flex items-start gap-3 text-xs text-gray-600 m-px">
            <input
              type="checkbox"
              {...register("rights_confirmed", { required: true })}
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
              {...register("rules_acceptation", { required: true })}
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

