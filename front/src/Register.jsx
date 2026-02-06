import { useState } from "react";
import { useNavigate } from "react-router";
import { User, Mail, Lock, Earth, School, Calendar, FileUser, ArrowLeft } from 'lucide-react';
import { registerSchema } from "./validation/schemas.js";
import { t } from "@i18n";

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", message: "" });
    setLoading(true);

    const form = new FormData(event.target);
    const payload = {
      first_name: String(form.get("first_name") || "").trim(),
      last_name: String(form.get("last_name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      password: String(form.get("password") || "").trim(),
      country: String(form.get("country") || "").trim(),
      school: String(form.get("school") || "").trim(),
      social_links: String(form.get("social_links") || "").trim(),
      birth_date: String(form.get("birth_date") || "").trim(),
      bio: String(form.get("bio") || "").trim()
    };

    const parsed = registerSchema.safeParse(payload);
    if (!parsed.success) {
      setStatus({
        type: "error",
        message:
        parsed.error.issues[0]?.message ||
        "Merci de remplir tous les champs obligatoires."
      });
      setLoading(false);
      return;
    }

    try {
      const safePayload = parsed.data;
      const response = await fetch("/api/director-profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(safePayload)
      });

      const rawText = await response.text();
      let parsedBody = null;
      if (rawText) {
        try {
          parsedBody = JSON.parse(rawText);
        } catch {
          parsedBody = null;
        }
      }

      if (!response.ok) {
        const message =
        parsedBody?.error ||
        parsedBody?.message ||
        rawText ||
        `HTTP ${response.status}`;
        throw new Error(message);
      }

      const data = parsedBody || {};
      if (data?.user?.id) {
        localStorage.setItem("marsai_user_id", String(data.user.id));
      }
      setStatus({
        type: "success",
        message: "Profil créé avec succès. Bienvenue sur MARS.A.I !"
      });
      event.target.reset();
      navigate("/director");
    } catch (err) {
      setStatus({
        type: "error",
        message: err.message || "Erreur lors de la creation du profil."
      });
    } finally {
      setLoading(false);
    }
  };

  const submit = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-200 relative z-10">
      <nav className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-8 py-10">
<<<<<<< HEAD
        <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-orange-600 text-sm font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_0_15px_rgba(234,88,12,0.4)]">
          Mars.AI
        </div>

        <div className="hidden items-center gap-12 text-sm font-bold uppercase tracking-[0.14em] text-slate-300 md:flex">
          <span className="hover:text-white transition-colors cursor-pointer">Galerie</span>
          <span className="hover:text-white transition-colors cursor-pointer">Programme &amp; infos</span>
          <span className="hover:text-white transition-colors cursor-pointer">Comite</span>
=======
        <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-[#246BAD] text-sm font-extrabold uppercase tracking-[0.12em] text-white">
          {t("Mars.AI")}
        </div>

        <div className="hidden items-center gap-12 text-sm font-bold uppercase tracking-[0.14em] text-[#333333] md:flex">
          <span>{t("Galerie")}</span>
          <span>{t("Programme & infos")}</span>
          <span>{t("Comite")}</span>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
        </div>

        <div className="flex items-center gap-4">
         
          <div className="h-10 w-10 rounded-full bg-white/10" />
          <div className="h-10 w-10 rounded-full bg-white/20" />
        </div>
      </nav>

      <section className="bg-transparent px-6 py-16">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center gap-8">
<<<<<<< HEAD
          <h1 className="text-center text-4xl font-extrabold uppercase tracking-[0.04em] text-white md:text-6xl drop-shadow-lg">
            Rejoindre Mars.A.I
          </h1>
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-[0.24em] text-red-500">
           <img src="test.png" alt="" className="opacity-0 w-0 h-0" /> {/* keeping img specific structure if needed but hiding it as it was broken/test */}
            <span>Inscrivez-vous pour soumettre vos films</span>
=======
          <h1 className="text-center text-4xl font-extrabold uppercase tracking-[0.04em] text-[#282828] md:text-6xl">
            {t("Rejoindre Mars.A.I")}
          </h1>
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-[0.24em] text-[#484848]">
           <img src="test.png" alt="" />
            <span>{t("Inscrivez-vous pour soumettre vos films")}</span>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
          </div>

          <form
            onSubmit={handleSubmit}
<<<<<<< HEAD
            className="w-full max-w-[520px] space-y-4 rounded-[24px] border border-white/10 bg-black/60 backdrop-blur-xl p-8 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                  Nom
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <User className="text-slate-400"/>
=======
            className="w-full max-w-[520px] space-y-4 rounded-[24px] border border-[#D5DAE1] bg-white p-8 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Nom")}
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                  <User />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                  <input
                    type="text"
                    name="last_name"
                    placeholder={t("Nom")}
                    required
<<<<<<< HEAD
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-600 focus:outline-none"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                  Prénom
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <User className="text-slate-400"/>
=======
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Pr\xE9nom")}
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                  <User />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                  <input
                    type="text"
                    name="first_name"
                    placeholder={t("Pr\xE9nom")}
                    required
<<<<<<< HEAD
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-600 focus:outline-none"
                  />
=======
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                </div>
              </div>
            </div>

            <div className="space-y-2">
<<<<<<< HEAD
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Adresse e-mail
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Mail className="text-slate-400"/>
=======
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Adresse e-mail")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <Mail />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                <input
                  type="email"
                  name="email"
                  placeholder={t("email@exemple.com")}
                  required
<<<<<<< HEAD
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-600 focus:outline-none"
                />
=======
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </div>
            </div>

            <div className="space-y-2">
<<<<<<< HEAD
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Mot de passe
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
               <Lock className="text-slate-400"/>
=======
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Mot de passe")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
               <Lock />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                <input
                  type="password"
                  name="password"
                  placeholder={t("********")}
                  required
<<<<<<< HEAD
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-600 focus:outline-none"
                />
=======
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </div>
            </div>

            <div className="space-y-2">
<<<<<<< HEAD
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Pays
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Earth className="text-slate-400"/>
=======
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Pays")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <Earth />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                <input
                  type="text"
                  name="country"
                  placeholder={t("France")}
                  required
<<<<<<< HEAD
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-600 focus:outline-none"
                />
=======
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </div>
            </div>

            <div className="space-y-2">
<<<<<<< HEAD
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Ecole
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <School className="text-slate-400"/>
=======
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Ecole")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <School />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                <input
                  type="text"
                  name="school"
                  placeholder={t("La Plateforme")}
                  required
<<<<<<< HEAD
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-600 focus:outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Date de naissance
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Calendar className="text-slate-400"/>
=======
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Date de naissance")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <Calendar />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                <input
                  type="date"
                  name="birth_date"
                  required
<<<<<<< HEAD
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none [color-scheme:dark]"
                />
=======
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </div>
            </div>

            <div className="space-y-2">
<<<<<<< HEAD
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                Bio
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <FileUser className="text-slate-400"/>
=======
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Bio")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <FileUser />
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                <input
                  type="text"
                  name="bio"
                  placeholder={t("Votre bio")}
                  required
<<<<<<< HEAD
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-600 focus:outline-none"
                />
=======
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
<<<<<<< HEAD
              className="mt-4 flex w-full items-center justify-center rounded-2xl bg-orange-600 px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white hover:bg-orange-700 transition-colors shadow-[0_0_20px_rgba(234,88,12,0.3)]"
            >
              {loading ? "Envoi..." : "Creer mon profil"}
            </button>

            {status.message ? (
              <div
                className={`rounded-2xl px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] border ${
                  status.type === "success"
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : "bg-red-500/20 text-red-400 border-red-500/30"
                }`}
              >
=======
              className="mt-4 flex w-full items-center justify-center rounded-2xl bg-[#246BAD] px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white">

              {loading ? t("Envoi...") : t("Creer mon profil")}
            </button>

            {status.message ?
            <div
              className={`rounded-2xl px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] ${
              status.type === "success" ?
              "bg-emerald-50 text-emerald-700" :
              "bg-red-50 text-red-600"}`
              }>

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                {status.message}
              </div> :
            null}

<<<<<<< HEAD
            <div className="border-t border-white/10 pt-6 text-center text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500">
              Deja inscrit ? Connectez-vous ici
            </div>
          </form>

          <div className="flex items-center gap-3 text-base font-bold uppercase tracking-[0.06em] text-orange-500">
            <button
            onClick={submit}
            className="flex items-center gap-2 hover:text-orange-400 transition-colors bg-transparent border-none cursor-pointer">
            <ArrowLeft className="w-5 h-5"/>
            <span>Retour accueil</span>
          </button>
=======
            <div className="border-t border-[#D8D8D8] pt-6 text-center text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
              {t("Deja inscrit ? Connectez-vous ici")}
            </div>
          </form>

          <div className="flex items-center gap-3 text-base font-bold uppercase tracking-[0.06em] text-[#246BAD]">
            <form
              onClick={submit}
              className="flex place-content-around">
            <ArrowLeft />
            {t("Retour accueil")}
          </form>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
          </div>
        </div>
      </section>

      <footer className="bg-black/80 backdrop-blur-xl border-t border-white/10 px-6 py-16 text-white">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-10">
          <div className="flex flex-wrap items-start justify-between gap-10">
            <div className="space-y-6">
<<<<<<< HEAD
              <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-orange-600 text-sm font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_0_15px_rgba(234,88,12,0.4)]">
                Mars.AI
              </div>
              <p className="max-w-xl text-sm font-medium uppercase tracking-[0.16em] text-slate-400">
                Une co-creation de l’ecole du numerique La Plateforme et le Mobile
                Film Festival. Ensemble pour dessiner les nouveaux horizons du
                cinema.
=======
              <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-[#246BAD] text-sm font-extrabold uppercase tracking-[0.12em] text-white">
                {t("Mars.AI")}
              </div>
              <p className="max-w-xl text-sm font-medium uppercase tracking-[0.16em] text-[#F2F3F5]">
                {t("Une co-creation de l\u2019ecole du numerique La Plateforme et le Mobile\n                Film Festival. Ensemble pour dessiner les nouveaux horizons du\n                cinema.")}
              

>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              </p>
              <div className="flex flex-wrap gap-6">
                <div className="h-10 w-10 rounded-full bg-white/10" />
                <div className="h-10 w-10 rounded-full bg-white/10" />
                <div className="h-10 w-10 rounded-full bg-white/10" />
                <div className="h-10 w-10 rounded-full bg-white/10" />
              </div>
            </div>

<<<<<<< HEAD
            <div className="flex w-full max-w-[510px] flex-col items-center gap-6 rounded-[24px] border border-white/10 bg-white/5 p-8 text-center">
              <h3 className="text-3xl font-extrabold uppercase text-white">Restez connectes</h3>
              <div className="flex w-full flex-wrap items-center justify-center gap-4 rounded-full border border-white/10 bg-black/50 px-6 py-3 text-sm">
                <span className="text-slate-400">votre@email.com</span>
                <button className="rounded-full bg-orange-600 px-6 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white hover:bg-orange-700 transition-colors">
                  S’inscrire
=======
            <div className="flex w-full max-w-[510px] flex-col items-center gap-6 rounded-[24px] border border-[#484848] bg-[#333333] p-8 text-center">
              <h3 className="text-3xl font-extrabold uppercase">{t("Restez connectes")}</h3>
              <div className="flex w-full flex-wrap items-center justify-center gap-4 rounded-full border border-[#484848] bg-[#3D3D3D] px-6 py-3 text-sm">
                <span className="text-white/60">{t("votre@email.com")}</span>
                <button className="rounded-full bg-[#246BAD] px-6 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                  {t("S\u2019inscrire")}
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
            <div className="flex flex-wrap gap-6">
<<<<<<< HEAD
              <span className="hover:text-white cursor-pointer transition-colors">Mentions legales</span>
              <span className="hover:text-white cursor-pointer transition-colors">Presse</span>
              <span className="hover:text-white cursor-pointer transition-colors">Contact</span>
            </div>
            <span>© 2026 Mars.AI</span>
=======
              <span>{t("Mentions legales")}</span>
              <span>{t("Presse")}</span>
              <span>{t("Contact")}</span>
            </div>
            <span>{t("\xA9 2025 Mars.AI")}</span>
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
          </div>
        </div>
      </footer>
    </div>);

}