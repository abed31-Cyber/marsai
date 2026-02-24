import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import Footer from "../component/layout/Footer";
import { toCompetitionFilm } from "../utils/competitionFilms";

const DEFAULT_AI_TOOLS = [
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

const parseDelimitedValues = (value) =>
  String(value || "")
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const extractFilmTools = (film) => {
  const values = [
    ...parseDelimitedValues(film?.ai_tool_name),
    ...parseDelimitedValues(film?.ai_stack),
  ];
  const unique = new Map();
  values.forEach((tool) => {
    const normalized = tool.toLowerCase();
    if (!unique.has(normalized)) {
      unique.set(normalized, tool);
    }
  });
  return [...unique.values()];
};

export default function Explore() {
  const { i18n, t } = useTranslation();
  const uiLang = i18n.resolvedLanguage || i18n.language || "fr";
  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTool, setSelectedTool] = useState("all");

  useEffect(() => {
    const controller = new AbortController();

    const loadFilms = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/films", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();
        const rawItems = Array.isArray(payload) ? payload : payload?.items || payload?.film || [];
        const mappedItems = rawItems.map((item) => {
          const mapped = toCompetitionFilm(item, { lang: uiLang });
          return {
            ...mapped,
            parsedTools: extractFilmTools(item),
          };
        });

        setFilms(mappedItems);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || t("Erreur lors du chargement des films."));
        setFilms([]);
      } finally {
        setLoading(false);
      }
    };

    loadFilms();
    return () => controller.abort();
  }, [uiLang]);

  const toolsOptions = useMemo(() => {
    const allTools = new Map();
    DEFAULT_AI_TOOLS.forEach((tool) => {
      allTools.set(tool.toLowerCase(), tool);
    });
    films.forEach((film) => {
      film.parsedTools.forEach((tool) => {
        const key = tool.toLowerCase();
        if (!allTools.has(key)) {
          allTools.set(key, tool);
        }
      });
    });
    return [...allTools.values()].sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" }));
  }, [films]);

  const filteredFilms = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const normalizedTool = selectedTool.toLowerCase();

    return films.filter((film) => {
      const searchableText = [
        film.title,
        film.directorName,
        film.synopsisText,
        film.yearLabel,
        ...film.parsedTools,
      ]
        .join(" ")
        .toLowerCase();

      const queryOk = !normalizedQuery || searchableText.includes(normalizedQuery);
      const toolOk =
        selectedTool === "all" ||
        film.parsedTools.some((tool) => tool.toLowerCase() === normalizedTool);

      return queryOk && toolOk;
    });
  }, [films, searchQuery, selectedTool]);

  return (
    <div className="min-h-screen font-sans" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
      <div className="container mx-auto px-4 pb-14 pt-28 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="mb-2 inline-flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-cyan-400">
              <SlidersHorizontal className="h-4 w-4" /> {t("Explorer")}
            </span>
<<<<<<< HEAD
            <h1 className="text-4xl font-black uppercase tracking-tighter md:text-6xl">Tous les films</h1>
            <p className="mt-3 text-sm text-t-text-sub">
              {filteredFilms.length} / {films.length} film{films.length > 1 ? "s" : ""}
=======
            <h1 className="text-4xl font-black uppercase tracking-tighter md:text-6xl">{t("Tous les films")}</h1>
            <p className="mt-3 text-sm text-slate-400">
              {filteredFilms.length} / {films.length} {t("film(s)")}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
            </p>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 md:grid-cols-[1fr_300px] md:gap-4">
          <label className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-t-bg px-3 text-sm text-t-text-sub focus-within:border-cyan-400">
            <Search className="h-4 w-4 text-t-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
<<<<<<< HEAD
              placeholder="Rechercher un film, un réalisateur, un outil IA"
              className="w-full bg-transparent text-sm text-white placeholder:text-t-muted outline-none"
=======
              placeholder={t("Rechercher un film, un réalisateur, un outil IA")}
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
            />
          </label>

          <select
            value={selectedTool}
            onChange={(event) => setSelectedTool(event.target.value)}
            className="h-11 rounded-xl border border-white/10 bg-t-bg px-3 text-sm text-white outline-none focus:border-cyan-400"
          >
            <option value="all">{t("Tools: Tous")}</option>
            {toolsOptions.map((tool) => (
              <option key={tool} value={tool}>
                {tool}
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        {loading ? (
<<<<<<< HEAD
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-t-text-sub">
            Chargement des films...
=======
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300">
            {t("Chargement des films...")}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
          </div>
        ) : null}

        {!loading && !filteredFilms.length ? (
<<<<<<< HEAD
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-t-text-sub">
            Aucun film ne correspond à ce filtre.
                <input type="list" className="text-white" name="role" placeholder="role" />
=======
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300">
            {t("Aucun film ne correspond à ce filtre.")}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
          </div>
        ) : null}

        {!loading && filteredFilms.length ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredFilms.map((film) => (
              <Link
                key={film.id || `${film.title}-${film.directorName}`}
                to={film.id ? `/film/${film.id}` : "/explorer"}
                className="group block overflow-hidden rounded-2xl border border-white/10 bg-t-bg-deep transition hover:-translate-y-1 hover:border-cyan-400/50"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={film.posterUrl}
                    alt={film.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-t-text">
                    {film.durationLabel}
                  </span>
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-1 text-base font-bold text-white group-hover:text-cyan-300">
                      {film.title}
                    </h2>
                    <span className="text-xs text-t-text-sub">{film.yearLabel}</span>
                  </div>

<<<<<<< HEAD
                  <p className="line-clamp-1 text-sm text-t-text-sub">de {film.directorName}</p>
=======
                  <p className="line-clamp-1 text-sm text-slate-400">{t("de")} {film.directorName}</p>
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d

                  <div className="flex flex-wrap gap-1.5">
                    {film.parsedTools.slice(0, 3).map((tool) => (
                      <span
                        key={`${film.id}-${tool}`}
                        className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-cyan-200"
                      >
                        {tool}
                      </span>
                    ))}
                    {!film.parsedTools.length ? (
<<<<<<< HEAD
                      <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-t-text-sub">
                        Sans tools
=======
                      <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                        {t("Sans tools")}
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <Footer />
    </div>
  );
}
