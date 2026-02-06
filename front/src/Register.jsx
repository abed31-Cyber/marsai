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
    <div className="min-h-screen bg-white text-[#1F1F1F]">
      <nav className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-8 py-10">
        <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-[#246BAD] text-sm font-extrabold uppercase tracking-[0.12em] text-white">
          {t("Mars.AI")}
        </div>

        <div className="hidden items-center gap-12 text-sm font-bold uppercase tracking-[0.14em] text-[#333333] md:flex">
          <span>{t("Galerie")}</span>
          <span>{t("Programme & infos")}</span>
          <span>{t("Comite")}</span>
        </div>

        <div className="flex items-center gap-4">
         
          <div className="h-10 w-10 rounded-full bg-[#E2E8F0]" />
          <div className="h-10 w-10 rounded-full bg-[#CBD5E1]" />
        </div>
      </nav>

      <section className="bg-[#EFF0F4] px-6 py-16">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center gap-8">
          <h1 className="text-center text-4xl font-extrabold uppercase tracking-[0.04em] text-[#282828] md:text-6xl">
            {t("Rejoindre Mars.A.I")}
          </h1>
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-[0.24em] text-[#484848]">
           <img src="test.png" alt="" />
            <span>{t("Inscrivez-vous pour soumettre vos films")}</span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[520px] space-y-4 rounded-[24px] border border-[#D5DAE1] bg-white p-8 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Nom")}
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                  <User />
                  <input
                    type="text"
                    name="last_name"
                    placeholder={t("Nom")}
                    required
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                  {t("Pr\xE9nom")}
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                  <User />
                  <input
                    type="text"
                    name="first_name"
                    placeholder={t("Pr\xE9nom")}
                    required
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Adresse e-mail")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <Mail />
                <input
                  type="email"
                  name="email"
                  placeholder={t("email@exemple.com")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Mot de passe")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
               <Lock />
                <input
                  type="password"
                  name="password"
                  placeholder={t("********")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Pays")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <Earth />
                <input
                  type="text"
                  name="country"
                  placeholder={t("France")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Ecole")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <School />
                <input
                  type="text"
                  name="school"
                  placeholder={t("La Plateforme")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Date de naissance")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <Calendar />
                <input
                  type="date"
                  name="birth_date"
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] focus:outline-none" />

              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
                {t("Bio")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
                <FileUser />
                <input
                  type="text"
                  name="bio"
                  placeholder={t("Votre bio")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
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

                {status.message}
              </div> :
            null}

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
          </div>
        </div>
      </section>

      <footer className="bg-[#282828] px-6 py-16 text-white">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-10">
          <div className="flex flex-wrap items-start justify-between gap-10">
            <div className="space-y-6">
              <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-[#246BAD] text-sm font-extrabold uppercase tracking-[0.12em] text-white">
                {t("Mars.AI")}
              </div>
              <p className="max-w-xl text-sm font-medium uppercase tracking-[0.16em] text-[#F2F3F5]">
                {t("Une co-creation de l\u2019ecole du numerique La Plateforme et le Mobile\n                Film Festival. Ensemble pour dessiner les nouveaux horizons du\n                cinema.")}
              

              </p>
              <div className="flex flex-wrap gap-6">
                <div className="h-10 w-10 rounded-full bg-[#3D3D3D]" />
                <div className="h-10 w-10 rounded-full bg-[#3D3D3D]" />
                <div className="h-10 w-10 rounded-full bg-[#3D3D3D]" />
                <div className="h-10 w-10 rounded-full bg-[#3D3D3D]" />
              </div>
            </div>

            <div className="flex w-full max-w-[510px] flex-col items-center gap-6 rounded-[24px] border border-[#484848] bg-[#333333] p-8 text-center">
              <h3 className="text-3xl font-extrabold uppercase">{t("Restez connectes")}</h3>
              <div className="flex w-full flex-wrap items-center justify-center gap-4 rounded-full border border-[#484848] bg-[#3D3D3D] px-6 py-3 text-sm">
                <span className="text-white/60">{t("votre@email.com")}</span>
                <button className="rounded-full bg-[#246BAD] px-6 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                  {t("S\u2019inscrire")}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 text-xs font-bold uppercase tracking-[0.12em] text-[#64748B]">
            <div className="flex flex-wrap gap-6">
              <span>{t("Mentions legales")}</span>
              <span>{t("Presse")}</span>
              <span>{t("Contact")}</span>
            </div>
            <span>{t("\xA9 2025 Mars.AI")}</span>
          </div>
        </div>
      </footer>
    </div>);

}