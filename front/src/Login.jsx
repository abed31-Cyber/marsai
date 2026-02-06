import { useState } from "react";
import { useNavigate } from "react-router";
import { Mail, LockKeyhole } from 'lucide-react';
import { loginSchema } from "./validation/schemas.js";
import { t } from "@i18n";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("");
    setLoading(true);

    const form = new FormData(event.target);
    const payload = {
      email: String(form.get("email") || "").trim(),
      password: String(form.get("password") || "").trim()
    };

    const parsed = loginSchema.safeParse(payload);
    if (!parsed.success) {
      setStatus(parsed.error.issues[0]?.message || "Merci de renseigner email et mot de passe.");
      setLoading(false);
      return;
    }

    try {
      const safePayload = parsed.data;
      const response = await fetch("/api/auth/login", {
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
      if (data?.id) {
        localStorage.setItem("marsai_user_id", String(data.id));
      }
      if (data?.role) {
        localStorage.setItem("marsai_user_role", String(data.role));
      }

      if (data?.role === "admin") {
        navigate("/admin/dashboard");
      } else if (data?.role === "comite" || data?.role === "jury") {
        navigate("/comite");
      } else {
        navigate("/director");
      }
    } catch (err) {
      setStatus(err.message || "Erreur lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative z-10">
      <div className="w-full max-w-[520px] flex-col gap-6 rounded-[24px] border border-white/10 bg-black/60 backdrop-blur-xl p-8 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
        <div>
<<<<<<< HEAD
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-red-500">
            espace membre
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-[0.06em] text-white">
            Connexion
=======
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#FF5845]">
            {t("espace membre")}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-[0.06em] text-[#282828]">
            {t("Connexion")}
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
                className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-500 focus:outline-none"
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
=======
            <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
              {t("Mot de passe")}
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <LockKeyhole className="text-slate-400"/>
              <input
                type="password"
                name="password"
                placeholder={t("********")}
                required
<<<<<<< HEAD
                className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-white placeholder:text-slate-500 focus:outline-none"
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
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          {status ? (
            <div className="rounded-2xl bg-red-500/20 px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-red-400 border border-red-500/30">
=======
            className="mt-4 flex w-full items-center justify-center rounded-2xl bg-[#246BAD] px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white">

            {loading ? t("Connexion...") : t("Se connecter")}
          </button>

          {status ?
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-red-600">
>>>>>>> 8a52a2826c16eae7ed6aeae472c5cb4291b2f38b
              {status}
            </div> :
          null}
        </form>
      </div>
    </div>);

}