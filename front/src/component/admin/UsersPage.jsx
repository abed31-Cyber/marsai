import React, { useEffect, useMemo, useState } from "react";
import { Search, Users, ShieldUser, Clapperboard } from "lucide-react";
import AdminLayout from "./AdminLayout";
import { t } from "@i18n";
import { Link } from "react-router"

const normalize = (value) => String(value ?? "").trim().toLowerCase();

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("fr-FR");
};

const ROLE_LABELS = {
  admin: "Admin",
  director: "Director",
  comite: "Comite",
  jury: "Jury",
  visitor: "Visitor",
};

const ROLE_BADGES = {
  admin: "bg-purple-500/20 text-purple-200",
  director: "bg-cyan-500/20 text-cyan-200",
  comite: "bg-green-500/20 text-green-200",
  jury: "bg-orange-500/20 text-orange-200",
  visitor: "bg-slate-500/20 text-slate-200",
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/users");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        setUsers(Array.isArray(payload) ? payload : []);
      } catch (err) {
        setError(err.message || "Impossible de charger les utilisateurs.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const allUsers = useMemo(
    () =>
      [...users].sort((a, b) => {
        const da = new Date(a?.created_at || 0).getTime() || 0;
        const db = new Date(b?.created_at || 0).getTime() || 0;
        return db - da;
      }),
    [users]
  );

  const comiteUsers = useMemo(
    () => allUsers.filter((user) => ["comite", "jury"].includes(normalize(user?.role))),
    [allUsers]
  );

  const directorUsers = useMemo(
    () => allUsers.filter((user) => normalize(user?.role) === "director"),
    [allUsers]
  );

  const activeList = useMemo(() => {
    if (activeTab === "comite") return comiteUsers;
    if (activeTab === "directors") return directorUsers;
    return allUsers;
  }, [activeTab, allUsers, comiteUsers, directorUsers]);

  const filteredUsers = useMemo(() => {
    const needle = normalize(query);
    if (!needle) return activeList;
    return activeList.filter((user) => {
      const haystack = [
        user?.id,
        user?.email,
        user?.role,
      ]
        .map((item) => normalize(item))
        .join(" ");
      return haystack.includes(needle);
    });
  }, [activeList, query]);

  const clique = () => {
    // Navigate("/")
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-[#050505] text-slate-200 selection:bg-cyan-500/30">
        <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-8 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="rounded bg-cyan-500/10 p-2 shadow-[0_0_15px_rgba(0,242,255,0.3)] border border-cyan-500/20">
                <Users className="h-6 w-6 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-3xl font-black uppercase tracking-widest text-white lg:text-4xl">
                  {t("Utilisateurs")}
                </h1>
                <p className="font-mono text-xs text-slate-500">
                  {filteredUsers.length} / {activeList.length}
                </p>
              </div>
            </div>

            <label className="flex min-w-[280px] items-center gap-2 rounded-xl border border-white/10 bg-[#09090b]/80 px-3 py-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher id, email, role..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              />
            </label>
          </div>

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`rounded-2xl border p-4 text-left transition ${activeTab === "all"
                  ? "border-cyan-500/40 bg-cyan-500/10"
                  : "border-white/10 bg-[#09090b]/80 hover:border-white/20"
                }`}
            >
              <div className="flex items-center gap-2 text-cyan-300">
                <Users className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Tous les users</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{allUsers.length}</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("comite")}
              className={`rounded-2xl border p-4 text-left transition ${activeTab === "comite"
                  ? "border-green-500/40 bg-green-500/10"
                  : "border-white/10 bg-[#09090b]/80 hover:border-white/20"
                }`}
            >
              <div className="flex items-center gap-2 text-green-300">
                <ShieldUser className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Membres du comite</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{comiteUsers.length}</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("directors")}
              className={`rounded-2xl border p-4 text-left transition ${activeTab === "directors"
                  ? "border-orange-500/40 bg-orange-500/10"
                  : "border-white/10 bg-[#09090b]/80 hover:border-white/20"
                }`}
            >
              <div className="flex items-center gap-2 text-orange-300">
                <Clapperboard className="h-4 w-4" />
                <span className="text-xs font-extrabold uppercase tracking-[0.12em]">Directors</span>
              </div>
              <div className="mt-2 text-2xl font-black text-white">{directorUsers.length}</div>
            </button>
          </div>

          {error ? (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          ) : null}

            <button
            onClick={clique}
            className="border radius rounded-md">
              <Link
              redirect to="/createrole">
              A jouter un compte
                </Link>
            </button>
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#09090b]/80">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-black/40 text-slate-300">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">ID</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Email</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Role</th>
                    <th className="px-4 py-3 text-left text-xs uppercase tracking-[0.12em]">Inscription</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                        Chargement...
                      </td>
                    </tr>
                  ) : null}

                  {!loading && !filteredUsers.length ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                        Aucun utilisateur trouve.
                      </td>
                    </tr>
                  ) : null}

                  {!loading &&
                    filteredUsers.map((user) => {
                      const role = normalize(user?.role) || "visitor";
                      return (
                        <tr key={user.id} className="border-t border-white/5">
                          <td className="px-4 py-3 text-slate-100">{user?.id}</td>
                          <td className="px-4 py-3 text-slate-300">{user?.email || "-"}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] ${ROLE_BADGES[role] || ROLE_BADGES.visitor
                                }`}
                            >
                              {ROLE_LABELS[role] || role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-400">{formatDate(user?.created_at)}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
          <div className="flex">

        
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
