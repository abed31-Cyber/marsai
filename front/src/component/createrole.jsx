import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, KeyRound, Mail, ShieldCheck, UserPlus } from "lucide-react";
import AdminLayout from "./admin/AdminLayout";
import { t } from "@i18n";

const ROLE_OPTIONS = [
  { value: "comite", label: "Comité" },
  { value: "director", label: "Director" },
  { value: "realisateur", label: "Réalisateur" },
];

export default function Createrole() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "comite",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canSubmit = useMemo(
    () =>
      !loading &&
      String(formData.email || "").trim().length > 0 &&
      String(formData.password || "").trim().length > 0 &&
      String(formData.role || "").trim().length > 0,
    [formData, loading]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
          role: formData.role,
        }),
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        throw new Error(payload?.message || payload?.error || `HTTP ${response.status}`);
      }

      setSuccess(t("Compte créé avec succès."));
      setFormData((prev) => ({
        ...prev,
        email: "",
        password: "",
      }));
    } catch (err) {
      setError(err?.message || t("Erreur lors de la création du compte."));
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD

    const valid = (event) => {
        event.preventDefault();
        const FormData_obj = new FormData(event.target)
        const mail = FormData_obj.get("mail")
        const pass = FormData_obj.get("pass")
        const role = FormData_obj.get("role")

        setEmail(mail)
        setPassword(pass)
        setRole(role)

        fettest();
    }

    const Admin = () => {
        const ad = "admin"
        setRole(ad)
    }
    const Comite = () => {
        const comit = "comite"
        setRole(comit)
    }



    return (
        <div className="min-h-screen bg-t-bg-deep text-white relative overflow-hidden">
            {/* Background Gradient Header */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#1C398E] via-[#59168B] to-black" />
            <div className="absolute top-[-96px] left-[-96px] w-[384px] h-[384px] bg-t-info/20 blur-[100px] rounded-full" />
            <div className="absolute top-[32px] right-[-96px] w-[384px] h-[384px] bg-t-secondary/20 blur-[100px] rounded-full" />


            <div className="  relative max-w-[1024px] mx-auto pt-[224px] px-6 pb-24">
                <form
                    className="grid justify-center h-100      max-[475px]:grid  "
                    onSubmit={valid}
                >
                    <div className="flex flex-col">
                        <label >Email</label>
                        <div className="flex border rounded-2xl h-10 bg-t-secondary/20">
                            <Mail className="pl-1 h-10"/>
                            <input type="text" className="pl-1" name="mail" placeholder="email" />
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <label >Password</label>
                        <div className="flex border rounded-2xl h-10 bg-t-secondary/20">
                            <KeyRound className="pl-1 h-10" />
                            <input type="text" className=" pl-1" name="pass" placeholder="password" />
                        </div>
                    </div>
                    <select className="text-white" name="country">
                        <option onClick={Comite} value="comite">Comite</option>
                        <option onClick={Admin} value="admin">Admin</option>

                    </select>
                    <button>Valider</button>
                </form>

=======
  return (
    <AdminLayout>
      <div className="min-h-screen bg-[#050505] text-slate-200 selection:bg-cyan-500/30">
        <div className="mx-auto max-w-[1100px] px-6 pb-10 pt-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded border border-cyan-500/20 bg-cyan-500/10 p-2 shadow-[0_0_15px_rgba(0,242,255,0.3)]">
                <UserPlus className="h-6 w-6 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white lg:text-4xl">
                  {t("Créer un compte")}
                </h1>
                <p className="font-mono text-xs text-slate-500">
                  {t("Comité ou réalisateur")}
                </p>
              </div>
>>>>>>> 0cd6e1ace5dcf5b065706a93d6461b167500547d
            </div>

            <button
              type="button"
              onClick={() => navigate("/admin/users")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090b]/80 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-200"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("Retour")}
            </button>
          </div>

          {error ? (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          ) : null}
          {success ? (
            <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {success}
            </div>
          ) : null}

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#09090b]/80 p-6">
            <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  {t("Email")}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@marsai.com"
                    autoComplete="email"
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  {t("Mot de passe")}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                  <KeyRound className="h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={t("Mot de passe temporaire")}
                    autoComplete="new-password"
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                    required
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  {t("Rôle")}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2">
                  <ShieldCheck className="h-4 w-4 text-slate-400" />
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm text-white outline-none"
                  >
                    {ROLE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value} className="bg-[#09090b]">
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="rounded-xl bg-cyan-500/20 px-5 py-2 text-sm font-bold uppercase tracking-[0.12em] text-cyan-200 transition hover:bg-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? t("Création...") : t("Créer le compte")}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
