import React, { useMemo, useState } from "react";
import { User, Mail, Lock, Earth, School, Calendar, FileUser, ArrowLeft, Phone } from "lucide-react";
import { useNavigate } from "react-router";
import { t } from "i18next";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import GoogleAuthButton from "./component/auth/GoogleAuthButton.jsx";
import { getCountryOptions } from "./constants/countries.js";

const registerSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  country: z.string().min(1),
  phone: z.string().min(1).max(20),
  school: z.string().min(1),
  gender: z.enum(["male", "female", "other"]),
  birth_date: z.string().min(1),
  bio: z.string().optional(),
});

export default function Register() {
  const { i18n } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const navigate = useNavigate();
  const countryOptions = useMemo(
    () => getCountryOptions(i18n.resolvedLanguage || i18n.language || "fr"),
    [i18n.resolvedLanguage, i18n.language]
  );

  const completeAuth = (data) => {
    if (data?.id) {
      localStorage.setItem("marsai_user_id", String(data.id));
    }

    const role = typeof data?.role === "string" ? data.role.toLowerCase() : "";
    if (role) {
      localStorage.setItem("marsai_user_role", role);
    } else {
      localStorage.removeItem("marsai_user_role");
    }

    if (role === "admin") {
      navigate("/admin/dashboard");
    } else if (role === "director") {
      navigate("/director");
    } else if (role === "comite" || role === "jury") {
      navigate("/comite");
    } else {
      navigate("/");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", message: "" });
    setLoading(true);

    const form = new FormData(event.target);
    const payload = Object.fromEntries(form.entries());
    
    // Zod validation (simplified)
    const parsed = registerSchema.safeParse(payload);
    
    if (!parsed.success) {
         setStatus({ type: "error", message: "Veuillez vérifier les champs." });
         setLoading(false);
         return;
    }

    try {
      const response = await fetch("/api/director-profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      
      if (response.ok) {
           setStatus({ type: "success", message: "Compte créé avec succès !" });
           setTimeout(() => navigate("/login"), 2000);
      } else {
           let errorMessage = "Erreur lors de l'inscription";
           try {
             const errorPayload = await response.json();
             if (errorPayload?.error === "VALIDATION_ERROR" && Array.isArray(errorPayload?.details)) {
               const firstDetail = errorPayload.details[0];
               errorMessage = firstDetail?.message || "Données invalides.";
             } else
             if (errorPayload?.error) {
               errorMessage = errorPayload.error;
             } else if (errorPayload?.message) {
               errorMessage = errorPayload.message;
             }
           } catch {
             // Ignore JSON parsing error and keep default message.
           }
           throw new Error(errorMessage);
      }

    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const submit = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-transparent text-t-text relative z-10">
       <nav className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-8 py-10">
        <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-orange-600 text-sm font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_0_15px_rgba(234,88,12,0.4)]">
          Mars.AI
        </div>

        <div className="hidden items-center gap-12 text-sm font-bold uppercase tracking-[0.14em] text-t-text-sub md:flex">
          <span className="hover:text-white transition-colors cursor-pointer">{t("Galerie")}</span>
          <span className="hover:text-white transition-colors cursor-pointer">{t("Programme & infos")}</span>
          <span className="hover:text-white transition-colors cursor-pointer">{t("Comite")}</span>
        </div>

        <div className="flex items-center gap-4">
           {/* Placeholder for auth buttons or lang switch */}
        </div>
      </nav>

      <section className="bg-transparent px-6 py-16">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center gap-8">
          <h1 className="text-center text-4xl font-extrabold uppercase tracking-[0.04em] text-white md:text-6xl drop-shadow-lg">
            {t("Rejoindre Mars.A.I")}
          </h1>
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-[0.24em] text-red-500">
            <span>{t("Inscrivez-vous pour soumettre vos films")}</span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[520px] space-y-4 rounded-[24px] border border-white/10 bg-black/60 backdrop-blur-xl p-8 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
          >
            <GoogleAuthButton
              onAuthSuccess={(data) => {
                if (data?.created) {
                  setStatus({
                    type: "success",
                    message: t("Inscription Google réussie. Complétez votre profil réalisateur dans votre espace après connexion."),
                  });
                  setTimeout(() => {
                    completeAuth(data);
                  }, 2200);
                  return;
                }

                setStatus({ type: "success", message: t("Compte connecté avec Google.") });
                completeAuth(data);
              }}
              onAuthError={(message) => setStatus({ type: "error", message: message || t("Erreur de connexion Google.") })}
            />
            <p className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-[11px] font-bold tracking-[0.04em] text-amber-200">
              {t("Inscription Google : vous devrez compléter vos informations dans le profil réalisateur après connexion.")}
            </p>

            <div className="relative py-2">
              <div className="h-px w-full bg-white/10" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/60 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-t-muted">
                {t("ou")}
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                  {t("Nom")}
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <User className="text-t-text-sub"/>
                  <input
                    type="text"
                    name="last_name"
                    placeholder={t("Nom")}
                    required
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                  {t("Prénom")}
                </label>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <User className="text-t-text-sub"/>
                  <input
                    type="text"
                    name="first_name"
                    placeholder={t("Prénom")}
                    required
                    className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                {t("Adresse e-mail")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Mail className="text-t-text-sub"/>
                <input
                  type="email"
                  name="email"
                  placeholder={t("email@exemple.com")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                {t("Mot de passe")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
               <Lock className="text-t-text-sub"/>
                <input
                  type="password"
                  name="password"
                  placeholder={t("********")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                {t("Pays")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
<<<<<<< HEAD
                <Earth className="text-t-text-sub"/>
                <input
                  type="text"
=======
                <Earth className="text-slate-400"/>
                <select
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                  name="country"
                  defaultValue=""
                  required
<<<<<<< HEAD
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                />
=======
                  className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none"
                >
                  <option value="" disabled className="bg-[#050505] text-slate-400">
                    {t("Sélectionnez un pays")}
                  </option>
                  {countryOptions.map((country) => (
                    <option key={country.code} value={country.value} className="bg-[#050505] text-white">
                      {country.label}
                    </option>
                  ))}
                </select>
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                {t("Ecole")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <School className="text-t-text-sub"/>
                <input
                  type="text"
                  name="school"
                  placeholder={t("La Plateforme")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                {t("Téléphone")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Phone className="text-t-text-sub"/>
                <input
                  type="text"
                  name="phone"
                  placeholder={t("+33 6 12 34 56 78")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
<<<<<<< HEAD
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
=======
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
                {t("Genre")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <User className="text-slate-400"/>
                <select
                  name="gender"
                  defaultValue=""
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none"
                >
                  <option value="" disabled className="bg-[#050505] text-slate-400">
                    {t("Genre")}
                  </option>
                  <option value="male" className="bg-[#050505] text-white">{t("Homme")}</option>
                  <option value="female" className="bg-[#050505] text-white">{t("Femme")}</option>
                  <option value="other" className="bg-[#050505] text-white">{t("Autres")}</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
                {t("Date de naissance")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <Calendar className="text-t-text-sub"/>
                <input
                  type="date"
                  name="birth_date"
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white focus:outline-none [color-scheme:dark]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-t-text-sub">
                {t("Bio")}
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <FileUser className="text-t-text-sub"/>
                <input
                  type="text"
                  name="bio"
                  placeholder={t("Votre bio")}
                  required
                  className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-t-muted focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center rounded-2xl bg-orange-600 px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white hover:bg-orange-700 transition-colors shadow-[0_0_20px_rgba(234,88,12,0.3)]"
            >
              {loading ? t("Envoi...") : t("Creer mon profil")}
            </button>

            {status.message ? (
              <div
                className={`rounded-2xl px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] border ${
                  status.type === "success"
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : "bg-red-500/20 text-red-400 border-red-500/30"
                }`}
              >
                {status.message}
              </div>
            ) : null}

            <div className="border-t border-white/10 pt-6 text-center text-[11px] font-extrabold uppercase tracking-[0.16em] text-t-muted">
              {t("Deja inscrit ? Connectez-vous ici")}
            </div>
          </form>

          <div className="flex items-center gap-3 text-base font-bold uppercase tracking-[0.06em] text-orange-500">
            <button
            onClick={submit}
            className="flex items-center gap-2 hover:text-orange-400 transition-colors bg-transparent border-none cursor-pointer">
            <ArrowLeft className="w-5 h-5"/>
            <span>{t("Retour accueil")}</span>
          </button>
          </div>
        </div>
      </section>

      <footer className="bg-transparent text-t-text">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-10">
          <div className="flex flex-wrap items-start justify-between gap-10">
            <div className="space-y-6">
              <div className="inline-flex h-[60px] w-[125px] items-center justify-center rounded-xl bg-orange-600 text-sm font-extrabold uppercase tracking-[0.12em] text-white shadow-[0_0_15px_rgba(234,88,12,0.4)]">
                Mars.AI
              </div>
              <p className="max-w-xl text-sm font-medium uppercase tracking-[0.16em] text-t-text-sub">
                {t("Une co-creation de l’ecole du numerique La Plateforme et le Mobile Film Festival. Ensemble pour dessiner les nouveaux horizons du cinema.")}
              </p>
              <div className="flex flex-wrap gap-6">
                <div className="h-10 w-10 rounded-full bg-white/10" />
                <div className="h-10 w-10 rounded-full bg-white/10" />
                <div className="h-10 w-10 rounded-full bg-white/10" />
                <div className="h-10 w-10 rounded-full bg-white/10" />
              </div>
            </div>

            <div className="flex w-full max-w-[510px] flex-col items-center gap-6 rounded-[24px] border border-white/10 bg-white/5 p-8 text-center">
              <h3 className="text-3xl font-extrabold uppercase text-white">{t("Restez connectes")}</h3>
              <div className="flex w-full flex-wrap items-center justify-center gap-4 rounded-full border border-white/10 bg-black/50 px-6 py-3 text-sm">
                <span className="text-t-text-sub">{t("votre@email.com")}</span>
                <button className="rounded-full bg-orange-600 px-6 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-white hover:bg-orange-700 transition-colors">
                  {t("S’inscrire")}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 text-xs font-bold uppercase tracking-[0.12em] text-t-muted">
            <div className="flex flex-wrap gap-6">
              <span className="hover:text-white cursor-pointer transition-colors">{t("Mentions legales")}</span>
              <span className="hover:text-white cursor-pointer transition-colors">{t("Presse")}</span>
              <span className="hover:text-white cursor-pointer transition-colors">{t("Contact")}</span>
            </div>
            <span>© 2026 Mars.AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
