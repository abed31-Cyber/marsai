import { Navigate } from "react-router"
import { useState } from "react"
import { useEffect } from "react"

export default function Explore() {
    const [tableau, setTableau] = useState([])
    const [film, setFilm] = useState([])
    const [nombre, setNombre] = useState("")
    const [chat, setChat] = useState([])
    const [ia, setIa] = useState("")
    const [filtre, setFiltre] = useState("")
    const [fil, setFil] = useState([])
    const [, setStatus] = useState({ type: "", message: "" })

    const fetfilm = async () => {

        try {
            const response = await fetch("/api/films/" + nombre, {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const test = await response.json();
            setFilm(test[0])
        } catch (err) {
            setStatus({
                type: "error",
                message: err.message || "Erreur lors de la récuperation.",
            })
        }
    }
    const fetPost = async () => {

        try {
            const response = await fetch("/api/films", {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const parsed = await response.json();
           setTableau(parsed)

        } catch (err) {
            setStatus({
                type: "error",
                message: err.message || "Erreur lors de la récuperation.",
            })
        }
    }
    const fetchat = async () => {

        try {
            const response = await fetch("/api/films/film/" + ia, {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const test = await response.json();
            setChat(test)
        } catch (err) {
            setStatus({
                type: "error",
                message: err.message || "Erreur lors de la récuperation.",
            })
        }
    }
    const fetFiltre = async () => {

        try {
            const response = await fetch("http://localhost:3000/films/filtre/" + filtre, {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const parsed = await response.json();
           setFil(parsed.film)

  return [...unique.values()];
};

export default function Explore() {
  const { i18n } = useTranslation();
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
    }

    const clique = (event) => {
        event.preventDefault();

        const form = new FormData(event.target);
        const id = form.get("id");
        setNombre(id);
    }
    const cliquage = () => {
        setIa("chatgpt")
    }
    const tool = () => {
        setIa("	ToolName")
    }
      const claude = () => {
        setIa("	claude")
   }
      const mid = () => {
        setIa("	midjourney")
    }
    
    const input = (event) => {
        const form = new FormData();
       form.append("id", event.target.value)
        setFiltre(event.target.value)


    }
    useEffect(() => {
        fetfilm();
    }, [nombre])

    useEffect(() => {
        fetchat();
    }, [ia])

    useEffect(() => {
        fetFiltre();
    }, [filtre])

    useEffect(() => {

        fetfilm();
        // fetPost();
        // fetchat();
        // fetFiltre();

    }, []
    )


    const olala = tableau.map((film) => {
        return (
            <div className="grid-rows-5">
                <h2>{film.title}</h2>
                {/* <h1>{film.synopsis}</h1> */}
                <img src={film.poster_url} alt="" />
            </div>
        )
    })
    const test = chat.map((film) => {
        return (
            <div className="grid-rows-5">
                <div>
                    <h2 className="text-blue-500">{film.title}</h2>
                    {/* <h1 className="text-red-500">{film.synopsis}</h1> */}
                    <img src={film.poster_url} alt="" />
                </div>
            </div >
        )
    })
    const test1 = fil.map((film) => {
        return (
            <div className="grid-rows-5">
                <h2 className="text-amber-300">{film.title}</h2>
                {/* <h1 className="text-emerald-400">{film.synopsis}</h1> */}
                <img src={film.poster_url} alt="" />
            </div>
        )
    })

    return (
        <div >
            <form
                onSubmit={clique}
                onInput={input}
                className="rounded-full  flex justify-center mt-20">

                <input
                    className="rounded-full border  text-amber-50 "
                    // placeholder="Recherche un film, un réalisateur"
                    name="id"
                />


                <button
                    className="text-amber-50">Valider</button>
            </form>
            <div className=" justify-end"> 

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={cliquage}
                >ChatGPT</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >ToolName</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={claude}
                >Claude</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={mid}
                >Midjourney</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >DALL-E-3</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Runway Gen-2</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Pika Labs</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Luma Dream Machine</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Suno AI</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Eleven Labs</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Stable Diffusion</button>
            </div>



            {test}
            {test1}




            {/* <img src={fil[0].poster_url} alt="" /> */}
            {/* <img src={film.poster_url} alt="" /> */}

            {/* <p className="text-blue-500">{film.title}</p> */}

        const payload = await response.json();
        const rawItems = Array.isArray(payload) ? payload : payload?.items || [];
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
        setError(err.message || "Erreur lors du chargement des films.");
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
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <div className="container mx-auto px-6 pt-32 pb-14">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="mb-2 inline-flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-cyan-400">
              <SlidersHorizontal className="h-4 w-4" /> Explorer
            </span>
            <h1 className="text-4xl font-black uppercase tracking-tighter md:text-6xl">Tous les films</h1>
            <p className="mt-3 text-sm text-slate-400">
              {filteredFilms.length} / {films.length} film{films.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 md:grid-cols-[1fr_280px] md:gap-4">
          <label className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-[#0e1118] px-3 text-sm text-slate-300 focus-within:border-cyan-400">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Rechercher un film, un réalisateur, un outil IA"
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
            />
          </label>

          <select
            value={selectedTool}
            onChange={(event) => setSelectedTool(event.target.value)}
            className="h-11 rounded-xl border border-white/10 bg-[#0e1118] px-3 text-sm text-white outline-none focus:border-cyan-400"
          >
            <option value="all">Tools: Tous</option>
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
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300">
            Chargement des films...
          </div>
        ) : null}

        {!loading && !filteredFilms.length ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300">
            Aucun film ne correspond à ce filtre.
          </div>
        ) : null}

        {!loading && filteredFilms.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredFilms.map((film) => (
              <Link
                key={film.id || `${film.title}-${film.directorName}`}
                to={`/film/${film.id}`}
                className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d12] transition hover:-translate-y-1 hover:border-cyan-400/50"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={film.posterUrl}
                    alt={film.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-200">
                    {film.durationLabel}
                  </span>
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="line-clamp-1 text-base font-bold text-white group-hover:text-cyan-300">
                      {film.title}
                    </h2>
                    <span className="text-xs text-slate-400">{film.yearLabel}</span>
                  </div>

                  <p className="line-clamp-1 text-sm text-slate-400">de {film.directorName}</p>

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
                      <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                        Sans tools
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
