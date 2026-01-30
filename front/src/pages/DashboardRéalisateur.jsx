import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

export default function DashboardRéalisateur() {
    const [films, setFilms] = useState([]);
    const [director, setDirector] = useState(null);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const storedUserId = localStorage.getItem("marsai_user_id");
        if (!storedUserId) {
            setError("Aucun compte détecté. Merci de vous inscrire.");
            return;
        }

        const controller = new AbortController();

        const fetchDirector = async () => {
            const res = await fetch(`/api/director-profiles/${storedUserId}`, {
                signal: controller.signal,
            });
            if (!res.ok) {
                throw new Error(`Profil introuvable (HTTP ${res.status})`);
            }
            return res.json();
        };

        const fetchFilms = async () => {
            const res = await fetch(`/api/films/user/${storedUserId}`, {
                signal: controller.signal,
            });
            if (!res.ok) {
                throw new Error(`Films introuvables (HTTP ${res.status})`);
            }
            return res.json();
        };

        Promise.all([fetchDirector(), fetchFilms()])
            .then(([directorData, filmsData]) => {
                setDirector(directorData);
                setFilms(Array.isArray(filmsData) ? filmsData : []);
            })
            .catch((err) => {
                if (err.name === "AbortError") return;
                setError(err.message || "Erreur de chargement.");
            });

        return () => controller.abort();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("marsai_user_id");
        localStorage.removeItem("marsai_user_role");
        navigate("/login");
    };
    return (
        <div className="min-h-screen bg-white font-jakarta">
            {/* <!-- Navbar --> */}
            <header className="border-b border-slate-300">
                <div className="mx-auto flex h-[100px] max-w-[1280px] items-center justify-center px-4">
                    <div className="flex w-[1160px] items-center justify-between">

                        <h1 className="text-[18px] font-bold uppercase tracking-[0.21em] text-slate-400">
                            espace membre / tableau de bord
                        </h1>

                        <div className="flex items-center gap-7">
                            <div className="text-right">
                                <p className="text-[20px] font-extrabold uppercase">
                                    {director ? `${director.first_name} ${director.last_name}` : "Réalisateur"}
                                </p>
                                <p className="text-[12px] font-bold uppercase text-orange-500">réalisateur</p>
                            </div>
                            <div className="h-10 w-10 rounded-lg bg-slate-200"></div>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-full border border-slate-300 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500 hover:border-slate-400 hover:text-slate-600"
                            >
                                Deconnexion
                            </button>
                        </div>

                    </div>
                </div>
            </header>


            <main className="flex w-full justify-center bg-[#EFF0F4] px-2 py-[43px]">
                <div className="flex w-[1160px] flex-col gap-10">

                    <div className="flex h-[268px] flex-1 flex-col gap-[51px] rounded-3xl border border-[#D5DAE1] bg-white p-8 shadow-md">

                        <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                                {/* <!-- icon --> */}
                            </div>
                            <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                                films
                            </span>
                        </div>

                        <div className="flex flex-col gap-3">
                            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">
                                total soumissions
                            </p>
                            <p className="text-[32px] font-extrabold text-[#1E1E1E]">
                                {films.length}
                            </p>
                        </div>

                    </div>


                    <button
                        type="button"
                        className="flex h-[268px] flex-1 flex-col gap-[51px] rounded-3xl bg-[#246BAD] p-8 text-white shadow-md text-left"
                        onClick={() => navigate("/FilmForm")}
                    >
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gray-300">
                            nouveau projet
                        </p>

                        <p className="text-[32px] font-extrabold uppercase leading-tight">
                            soumettre<br />un film
                        </p>
                    </button>


                    <section className="rounded-3xl border border-[#D5DAE1] bg-white p-10 shadow-md">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-extrabold uppercase tracking-[0.16em] text-[#282828]">
                                mes films soumis
                            </h2>
                            {error ? (
                                <span className="text-xs font-bold uppercase tracking-[0.12em] text-red-500">
                                    {error}
                                </span>
                            ) : null}
                        </div>

                        <div className="mt-6 space-y-4">
                            {films.length === 0 ? (
                                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-500">
                                    Aucun film soumis pour le moment.
                                </p>
                            ) : (
                                films.map((film) => (
                                    <div
                                        key={film.id}
                                        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-6 py-4"
                                    >
                                        <div>
                                            <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#282828]">
                                                {film.title || "Sans titre"}
                                            </p>
                                            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                                                {film.year ? `Année ${film.year}` : "Année inconnue"}
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#246BAD]">
                                            {film.selection_status || "soumis"}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>




                    <button>ttttttttttttttttttteeeeeeeeeeeeessssssssssssssssssssssssstttttttttttttttttttttt</button>


                </div>
            </main>
        </div>



    )
}
