"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronRight, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { authClient } from "../lib/auth-client";
import type { HeaderCopy } from "../lib/copy";
import { ThemeToggle } from "./theme-toggle";

type SessionUser = {
  email?: string | null;
  image?: string | null;
  name?: string | null;
};

type SiteHeaderProps = {
  copy: HeaderCopy;
  currentPath?: string;
  /** Use white navigation until the opening scene scrolls away. */
  overHero?: boolean;
};

function getUserInitials(user: SessionUser | null): string {
  const label = user?.name || user?.email || "Nora";
  const words = label
    .replace(/@.*/u, "")
    .split(/\s+/u)
    .map((word) => word.trim())
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase();
  }

  return (words[0]?.slice(0, 2) || "N").toUpperCase();
}

function useSessionUser() {
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    let isDisposed = false;

    authClient
      .getSession()
      .catch(() => null)
      .then((result) => {
        if (isDisposed) return;
        setSessionUser((result as { data?: { user?: SessionUser | null } } | null)?.data?.user ?? null);
        setIsAuthLoading(false);
      });

    return () => {
      isDisposed = true;
    };
  }, []);

  return { sessionUser, setSessionUser, isAuthLoading };
}

function UserAvatar({ user, className }: { user: SessionUser; className: string }) {
  const [hasError, setHasError] = useState(false);
  const label = user.name || user.email || "Nora";

  useEffect(() => {
    setHasError(false);
  }, [user.image]);

  return (
    <span className={className}>
      {user.image && !hasError ? (
        <img
          src={user.image}
          alt={label}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
        />
      ) : (
        <span aria-hidden="true">{getUserInitials(user)}</span>
      )}
    </span>
  );
}

export function SiteHeader({ copy, currentPath = "/", overHero = false }: SiteHeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [heroBackdrop, setHeroBackdrop] = useState<"sky" | "paper">();
  const [isLoginPending, setIsLoginPending] = useState(false);
  const { sessionUser, setSessionUser, isAuthLoading } = useSessionUser();
  const navLinks = [
    { label: copy.nav.features, href: "/#app", path: "#app" },
    { label: copy.nav.docs, href: "/docs/", path: "/docs" },
    { label: copy.nav.changelog, href: "/changelog", path: "/changelog" },
    { label: copy.nav.feedback, href: "/feedback", path: "/feedback" },
  ];
  const userLabel = sessionUser?.name || sessionUser?.email || "Nora";
  const backdrop = !overHero || isMobileMenuOpen ? "paper" : heroBackdrop;
  const isCurrent = (path: string) => currentPath === path || currentPath.startsWith(`${path}/`);

  useEffect(() => {
    if (!overHero) return;
    const heroCopy = document.querySelector("[data-hero] .n-hero-copy, .page-intro-copy");
    if (!heroCopy) return;

    // Blur the headline as it passes behind the links, then switch to
    // the page palette before the white summit reaches the navigation.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) setHeroBackdrop("paper");
        else setHeroBackdrop(entry.intersectionRatio < 1 ? "sky" : undefined);
      },
      { rootMargin: "-56px 0px 0px", threshold: [0, 1] },
    );
    observer.observe(heroCopy);
    return () => observer.disconnect();
  }, [overHero]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setIsMobileMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileMenuOpen]);

  const signInWithGitHub = async () => {
    if (isLoginPending || sessionUser) return;

    setIsLoginPending(true);
    const result = await authClient.signIn.social({ callbackURL: currentPath, provider: "github" });
    if (result?.error) setIsLoginPending(false);
  };

  const signOut = async () => {
    if (isLoginPending || !sessionUser) return;

    setIsLoginPending(true);
    await authClient.signOut();
    setSessionUser(null);
    setIsLoginPending(false);
    window.dispatchEvent(new Event("nora-auth-change"));
  };

  const handleAuthAction = () => {
    if (isAuthLoading) return;
    void (sessionUser ? signOut() : signInWithGitHub());
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      <nav
        className={`sticky top-0 z-[90] site-nav${backdrop === "paper" ? "" : " n-nav-hero"}`}
        data-backdrop={backdrop}
        aria-label={copy.primaryNavigationAria}
      >
        <div className="n-nav-hero-row flex h-16 items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
          <a href="/" className="n-nav-wordmark justify-self-start" aria-label={copy.homeAria}>
            Nora
          </a>

          <div className="hidden items-center justify-center gap-[min(2.4vw,3rem)] md:flex">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="transition-opacity hover:opacity-75"
                aria-current={isCurrent(item.path) ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center justify-self-end gap-[0.5em] md:flex [&_svg]:size-[1em]">
            {!isMobileMenuOpen && <ThemeToggle label={copy.themeAria} />}

            {sessionUser ? (
              <button
                type="button"
                aria-label={copy.logout}
                title={`${userLabel} · ${copy.logout}`}
                disabled={isLoginPending}
                onClick={handleAuthAction}
                className="disabled:opacity-60"
              >
                <UserAvatar
                  user={sessionUser}
                  className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[var(--rule)] text-xs font-medium"
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAuthAction}
                disabled={isAuthLoading || isLoginPending}
                aria-label={copy.login}
                title={copy.login}
                className="grid size-8 place-items-center text-[var(--ink-soft)] hover:text-[var(--accent-ink)] disabled:opacity-60"
              >
                <UserRound aria-hidden="true" />
              </button>
            )}

            <a href="/#download" className="n-nav-download">
              {copy.nav.download}
            </a>
          </div>

          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center border border-[var(--rule)] md:hidden"
            aria-label={isMobileMenuOpen ? copy.closeMenuAria : copy.menuAria}
            aria-expanded={isMobileMenuOpen}
            title={isMobileMenuOpen ? copy.closeMenuAria : copy.menuAria}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            <span className="relative h-3.5 w-4" aria-hidden="true">
              <motion.span
                className="absolute left-0 top-0 h-[1.5px] w-4 bg-current"
                animate={isMobileMenuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.2 }}
              />
              <motion.span
                className="absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 bg-current"
                animate={isMobileMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: 0.15 }}
              />
              <motion.span
                className="absolute bottom-0 left-0 h-[1.5px] w-4 bg-current"
                animate={isMobileMenuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.2 }}
              />
            </span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="fixed inset-0 z-[70] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              aria-label={copy.closeMenuAria}
              onClick={closeMobileMenu}
            />

            <motion.div
              className="site-menu absolute left-0 right-0 top-16 border-b border-[var(--rule)] bg-[var(--paper)]"
              role="dialog"
              aria-modal="true"
              aria-label={copy.primaryNavigationAria}
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="n-wrap">
                {navLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="site-menu-row"
                    aria-current={isCurrent(item.path) ? "page" : undefined}
                  >
                    {item.label}
                    <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
                  </a>
                ))}

                <div className="site-menu-row">
                  <span>{copy.themeAria}</span>
                  <ThemeToggle label={copy.themeAria} />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    handleAuthAction();
                  }}
                  disabled={isAuthLoading || isLoginPending}
                  className="site-menu-row w-full text-left disabled:opacity-60"
                >
                  {sessionUser ? (
                    <span className="flex min-w-0 items-center gap-3">
                      <UserAvatar
                        user={sessionUser}
                        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--rule)] text-sm"
                      />
                      <span className="min-w-0">
                        <span className="block truncate">{userLabel}</span>
                        <span className="block text-sm text-[var(--muted-foreground)]">{copy.logout}</span>
                      </span>
                    </span>
                  ) : (
                    <span>{copy.login}</span>
                  )}
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
                </button>

                <a
                  href="/#download"
                  onClick={closeMobileMenu}
                  className="n-nav-download mt-4"
                >
                  {copy.nav.download}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
