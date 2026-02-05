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
    <div className="min-h-screen bg-[#EFF0F4] px-6 py-16">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-6 rounded-[24px] border border-[#D5DAE1] bg-white p-8 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#FF5845]">
            {t("espace membre")}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-[0.06em] text-[#282828]">
            {t("Connexion")}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <LockKeyhole />
              <input
                type="password"
                name="password"
                placeholder={t("********")}
                required
                className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none" />

            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 flex w-full items-center justify-center rounded-2xl bg-[#246BAD] px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white">

            {loading ? t("Connexion...") : t("Se connecter")}
          </button>

          {status ?
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-red-600">
              {status}
            </div> :
          null}
        </form>
      </div>
    </div>);

}