import { useState } from "react";
import { useNavigate } from "react-router";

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
      password: String(form.get("password") || "").trim(),
    };

    if (!payload.email || !payload.password) {
      setStatus("Merci de renseigner email et mot de passe.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const rawText = await response.text();
      let parsed = null;
      if (rawText) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = null;
        }
      }

      if (!response.ok) {
        const message =
          parsed?.error ||
          parsed?.message ||
          rawText ||
          `HTTP ${response.status}`;
        throw new Error(message);
      }

      const data = parsed || {};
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
            espace membre
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-[0.06em] text-[#282828]">
            Connexion
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
              Adresse e-mail
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
              <span className="h-7 w-7 rounded-full bg-white" />
              <input
                type="email"
                name="email"
                placeholder="email@exemple.com"
                required
                className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#64748B]">
              Mot de passe
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#F2F2F2] px-4 py-3">
              <span className="h-7 w-7 rounded-full bg-white" />
              <input
                type="password"
                name="password"
                placeholder="********"
                required
                className="w-full bg-transparent text-sm font-semibold uppercase tracking-[0.12em] text-[#282828] placeholder:text-[#A0A0A0] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 flex w-full items-center justify-center rounded-2xl bg-[#246BAD] px-6 py-4 text-sm font-extrabold uppercase tracking-[0.12em] text-white"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          {status ? (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-red-600">
              {status}
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}
