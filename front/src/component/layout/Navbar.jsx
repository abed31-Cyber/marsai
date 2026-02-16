import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowRight, LogIn, Menu, Rocket, X } from "lucide-react";

const AUTH_HIDDEN_PREFIXES = ["/admin", "/director", "/comite", "/filmform", "/test"];

const getDashboardPath = (role) => {
  const normalizedRole = String(role || "").toLowerCase();
  if (normalizedRole === "admin") return "/admin/dashboard";
  if (normalizedRole === "director") return "/director";
  if (normalizedRole === "comite" || normalizedRole === "jury") return "/comite";
  return "/";
};

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [sessionVersion, setSessionVersion] = useState(0);
  const location = useLocation();
  const normalizedPath = (location.pathname || "").toLowerCase();
  const isHome = normalizedPath === "/";
  const isPrivateRoute = AUTH_HIDDEN_PREFIXES.some((prefix) => normalizedPath.startsWith(prefix));

  const { isAuthenticated, dashboardPath } = useMemo(() => {
    if (typeof window === "undefined") {
      return { isAuthenticated: false, dashboardPath: "/" };
    }

    const userId = String(window.localStorage.getItem("marsai_user_id") || "").trim();
    const userRole = window.localStorage.getItem("marsai_user_role") || "";

    return {
      isAuthenticated: Boolean(userId),
      dashboardPath: getDashboardPath(userRole),
    };
  }, [location.pathname, sessionVersion]);

  const showGuestActions = !isAuthenticated && !isPrivateRoute;
  const showDesktopLogin = showGuestActions && normalizedPath !== "/login";
  const showDesktopRegister = showGuestActions && normalizedPath !== "/register";
  const showMobileHomeRegister = showDesktopRegister && isHome;
  const showDashboardShortcut = isAuthenticated && !isPrivateRoute;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const syncSession = () => setSessionVersion((value) => value + 1);
    window.addEventListener("storage", syncSession);
    window.addEventListener("focus", syncSession);
    return () => {
      window.removeEventListener("storage", syncSession);
      window.removeEventListener("focus", syncSession);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleScrollTo = (id) => {
    setIsMenuOpen(false);
    if (location.pathname !== "/") return;
    window.setTimeout(() => {
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: "smooth" });
    }, 250);
  };

  const navLinks = [
    { name: "Explorer", href: "/explorer", sectionId: null, sub: "Tous les films", gradient: "from-orange-500 to-red-600" },
    { name: "Vision", href: "/#vision", sectionId: "vision", sub: "Nos objectifs", gradient: "from-blue-400 to-purple-600" },
    { name: "Jury", href: "/#jury", sectionId: "jury", sub: "Les experts", gradient: "from-pink-500 to-rose-500" },
    { name: "Agenda", href: "/#agenda", sectionId: "agenda", sub: "Conférences & Soirée", gradient: "from-green-400 to-teal-600" },
    { name: "Partenaires", href: "/#partners", sectionId: "partners", sub: "Ils nous soutiennent", gradient: "from-yellow-400 to-amber-600" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 z-50 w-full border-b transition-all duration-500 ${
          isScrolled && !isMenuOpen
            ? "border-white/10 bg-[#050505]/80 py-4 backdrop-blur-md"
            : "border-transparent bg-transparent py-6"
        }`}
      >
        <div className="container relative z-50 mx-auto flex items-center justify-between px-6">
          <Link
            to="/"
            className="text-2xl font-black tracking-tighter text-white transition-colors hover:text-orange-500 max-[475px]:ml-24"
            onClick={() => {
              setIsMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            MARS<span className="text-orange-500">.AI</span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            {showMobileHomeRegister ? (
              <Link
                to="/register"
                className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow-[0_0_12px_rgba(249,115,22,0.3)] transition hover:bg-orange-600 md:hidden"
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>S'inscrire</span>
              </Link>
            ) : null}

            {showDesktopLogin ? (
              <Link
                to="/login"
                className="hidden text-sm font-bold text-white/85 transition hover:text-orange-400 md:inline-flex"
              >
                Connexion
              </Link>
            ) : null}

            {showDesktopRegister ? (
              <Link
                to="/register"
                className={`hidden items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all duration-300 hover:bg-orange-600 md:flex ${
                  isMenuOpen ? "translate-x-10 opacity-0" : "opacity-100"
                }`}
              >
                <Rocket className="h-4 w-4" />
                <span>S'inscrire</span>
              </Link>
            ) : null}

            {showDashboardShortcut ? (
              <Link
                to={dashboardPath}
                className="hidden items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-cyan-100 transition hover:border-cyan-300 hover:bg-cyan-400/20 md:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5" />
                Mon espace
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setIsMenuOpen((value) => !value)}
              className="group flex items-center gap-3 focus:outline-none"
              aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            >
              <span className="hidden text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors group-hover:text-orange-500 md:block">
                {isMenuOpen ? "Fermer" : "Menu"}
              </span>
              <div
                className={`relative flex h-10 w-10 items-center justify-center rounded-full border border-white/20 transition-all duration-300 group-hover:border-orange-500 group-hover:bg-orange-500/10 ${
                  isMenuOpen ? "rotate-90 border-white" : ""
                }`}
              >
                {isMenuOpen ? <X size={20} className="text-white" /> : <Menu size={20} className="text-white" />}
              </div>
            </button>
          </div>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-40 bg-[#050505] transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isMenuOpen ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
        }`}
      >
        <div className="absolute top-0 right-0 h-[50vw] w-[50vw] rounded-full bg-orange-500/5 blur-[150px]" />

        <div className="container relative z-10 mx-auto flex h-full flex-col justify-center px-6">
          <div className="grid h-full grid-cols-1 pt-32 pb-12 lg:grid-cols-2">
            <div className="flex flex-col justify-center space-y-2">
              {navLinks.map((link, index) => (
                <div
                  key={link.name}
                  className="group relative overflow-hidden"
                  style={{
                    transitionDelay: isMenuOpen ? `${index * 100}ms` : "0ms",
                    transform: isMenuOpen ? "translateY(0)" : "translateY(50px)",
                    opacity: isMenuOpen ? 1 : 0,
                    transition: "all 0.5s ease-out",
                  }}
                >
                  <a
                    href={link.href}
                    onClick={(event) => {
                      if (link.sectionId && location.pathname === "/") {
                        event.preventDefault();
                        handleScrollTo(link.sectionId);
                        return;
                      }
                      setIsMenuOpen(false);
                    }}
                    className={`block bg-gradient-to-r bg-clip-text text-5xl font-black uppercase tracking-tighter text-white transition-all duration-500 hover:text-transparent md:text-7xl lg:text-8xl ${link.gradient}`}
                  >
                    {link.name}
                  </a>

                  <div className="hidden translate-x-[-20px] items-center gap-4 pl-2 text-orange-500 opacity-0 transition-all duration-300 group-hover:translate-x-2 group-hover:opacity-100 md:flex">
                    <ArrowRight className="h-6 w-6" />
                    <span className="text-sm font-mono uppercase tracking-widest">{link.sub}</span>
                  </div>
                </div>
              ))}

              {showGuestActions ? (
                <div className="mt-8 grid grid-cols-2 gap-3 lg:hidden">
                  {showDesktopLogin ? (
                    <Link
                      to="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="rounded-full border border-white/20 px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-orange-500 hover:text-orange-400"
                    >
                      Connexion
                    </Link>
                  ) : null}
                  {showDesktopRegister ? (
                    <Link
                      to="/register"
                      onClick={() => setIsMenuOpen(false)}
                      className="rounded-full bg-orange-500 px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:bg-orange-600"
                    >
                      Inscription
                    </Link>
                  ) : null}
                </div>
              ) : null}

              {showDashboardShortcut ? (
                <div className="mt-8 lg:hidden">
                  <Link
                    to={dashboardPath}
                    onClick={() => setIsMenuOpen(false)}
                    className="inline-flex rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-cyan-100 transition hover:bg-cyan-400/20"
                  >
                    Mon espace
                  </Link>
                </div>
              ) : null}
            </div>

            <div
              className={`hidden flex-col items-start justify-center border-l border-white/5 pl-20 transition-all delay-300 duration-1000 lg:flex ${
                isMenuOpen ? "translate-x-0 opacity-100" : "translate-x-10 opacity-0"
              }`}
            >
              <div className="mb-12">
                <h4 className="mb-4 text-sm font-mono uppercase tracking-widest text-slate-500">Prochain Événement</h4>
                <p className="mb-2 text-3xl font-bold text-white">15 & 16 Juin 2026</p>
                <p className="text-xl text-slate-400">La Plateforme, Marseille</p>
              </div>

              <div className="flex w-full max-w-sm flex-col gap-4">
                {showDesktopLogin ? (
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="group flex items-center justify-between border-b border-white/10 py-4 text-white transition-colors hover:border-orange-500 hover:text-orange-500"
                  >
                    <span className="text-xl font-bold">Se connecter</span>
                    <ArrowRight className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                ) : null}

                {showDesktopRegister ? (
                  <Link
                    to="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="group flex items-center justify-between border-b border-white/10 py-4 text-white transition-colors hover:border-orange-500 hover:text-orange-500"
                  >
                    <span className="text-xl font-bold">Créer un compte</span>
                    <ArrowRight className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                ) : null}

                {showDashboardShortcut ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setIsMenuOpen(false)}
                    className="group flex items-center justify-between border-b border-cyan-500/20 py-4 text-cyan-100 transition-colors hover:border-cyan-300 hover:text-cyan-300"
                  >
                    <span className="text-xl font-bold">Mon espace</span>
                    <ArrowRight className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
