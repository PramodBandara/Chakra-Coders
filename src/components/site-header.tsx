"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, UserRound, X } from "lucide-react";
import { LearnoraMark } from "@/components/learnora-mark";
import { useAuth } from "@/components/auth-provider";
import { useLanguage } from "@/components/language-provider";
import { SignInButton } from "@/components/sign-in-button";
import { isStaffRole } from "@/lib/constants";
import { formatFirebaseError } from "@/lib/errors";
import type { User } from "firebase/auth";

type NavIconName = "library" | "upload" | "dashboard" | "achievements" | "saved" | "review";

const links: { href: string; label: "library" | "upload" | "dashboard" | "achievements" | "savedNotes" | "review"; icon: NavIconName; signedIn?: boolean; staff?: boolean }[] = [
  { href: "/", label: "library", icon: "library" },
  { href: "/upload", label: "upload", icon: "upload", signedIn: true },
  { href: "/dashboard", label: "dashboard", icon: "dashboard", signedIn: true },
  { href: "/achievements", label: "achievements", icon: "achievements", signedIn: true },
  { href: "/saved-notes", label: "savedNotes", icon: "saved", signedIn: true },
  { href: "/admin", label: "review", icon: "review", staff: true },
];

function NavIcon({ name }: { name: NavIconName | "sign-out" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px] shrink-0"
      aria-hidden
    >
      {name === "library" && (
        <>
          <rect width="8" height="18" x="3" y="3" rx="1" />
          <path d="M7 3v18" />
          <path d="M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z" />
        </>
      )}
      {name === "upload" && (
        <>
          <path d="M12 3v12" />
          <path d="m17 8-5-5-5 5" />
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        </>
      )}
      {name === "dashboard" && (
        <>
          <rect width="7" height="7" x="3" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="14" rx="1" />
          <rect width="7" height="7" x="3" y="14" rx="1" />
        </>
      )}
      {name === "achievements" && (
        <>
          <path d="m12 3 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7Z" />
          <path d="M7 19h10" />
          <path d="M9 22h6" />
        </>
      )}
      {name === "saved" && (
        <>
          <path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-4-6 4Z" />
          <path d="M9 7h6" />
        </>
      )}
      {name === "review" && (
        <>
          <rect width="8" height="4" x="8" y="2" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="m9 14 2 2 4-4" />
        </>
      )}
      {name === "sign-out" && (
        <>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="m16 17 5-5-5-5" />
          <path d="M21 12H9" />
        </>
      )}
    </svg>
  );
}

function roleLabel(role: string, t: { admin: string; moderator: string; student: string }) {
  if (role === "admin") return t.admin;
  if (role === "moderator") return t.moderator;
  return t.student;
}

function ProfileMenu({
  user,
  role,
  signOut,
  wide,
}: {
  user: User;
  role: string;
  signOut: () => Promise<void>;
  wide: boolean;
}) {
  const { t } = useLanguage();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const name = user.displayName?.trim() || user.email || "Profile";

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      const menu = menuRef.current;
      if (menu && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && menuRef.current) menuRef.current.open = false;
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <details ref={menuRef} className="relative">
      <summary
        aria-label={`Open ${name}'s profile menu`}
        title={name}
        className="grid size-9 cursor-pointer list-none place-items-center overflow-hidden rounded-full border border-line bg-card text-ink hover:bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
      >
        {user.photoURL && !imageFailed ? (
          <Image
            src={user.photoURL}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="h-full w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <UserRound aria-hidden="true" className="size-5" />
        )}
      </summary>
      <div
        className={`absolute z-50 w-64 rounded-lg border border-line bg-card p-3 shadow-lg ${
          wide ? "bottom-full left-0 mb-2" : "right-0 top-full mt-2"
        }`}
      >
        <div className="mb-3 border-b border-line px-2 pb-3">
          <p className="truncate text-sm font-medium text-ink">{user.displayName || roleLabel(role, t)}</p>
          {user.email ? <p className="truncate text-xs text-muted">{user.email}</p> : null}
          <p className="mt-1 text-xs text-muted">{roleLabel(role, t)}</p>
        </div>
        <button
          type="button"
          className="btn btn-quiet w-full justify-start"
          disabled={pending}
          onClick={() => {
            setPending(true);
            setError(null);
            void signOut()
              .catch((signOutError: unknown) => setError(formatFirebaseError(signOutError)))
              .finally(() => setPending(false));
          }}
        >
          <NavIcon name="sign-out" />
          {pending ? t.signingOut : t.signOut}
        </button>
        {error ? <p role="alert" className="mt-2 text-sm text-clay">{error}</p> : null}
      </div>
    </details>
  );
}

function ThemeToggle() {
  useLayoutEffect(() => {
    const theme = window.localStorage.getItem("theme");
    if (theme === "dark" || theme === "light") {
      document.documentElement.dataset.theme = theme;
    }
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    window.localStorage.setItem("theme", theme);
  }

  return (
    <button
      type="button"
      className="btn btn-quiet h-8 w-8 p-2 transition duration-200 ease-out hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
      aria-label="Toggle light and dark mode"
      title="Toggle light and dark mode"
      onClick={toggleTheme}
    >
      <Moon aria-hidden="true" className="theme-icon-moon size-4" />
      <Sun aria-hidden="true" className="theme-icon-sun size-4" />
    </button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { configured, loading, user, role, signOut, signInWithGoogle } = useAuth();
  const { t } = useLanguage();
  const [pendingMobileHref, setPendingMobileHref] = useState<string | null>(null);
  const [mobileAuthError, setMobileAuthError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileHeaderRef = useRef<HTMLElement>(null);
  const mobileDrawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const drawerWasOpen = useRef(false);
  const signedIn = Boolean(user);
  const visible = links.filter((link) => {
    if (link.staff) return isStaffRole(role);
    if (link.signedIn) return signedIn;
    return true;
  });
  const mobileVisible =
    !signedIn && !loading
      ? links.filter((link) => link.href === "/" || link.href === "/upload" || link.href === "/dashboard")
      : visible;

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !mobileHeaderRef.current?.contains(event.target) &&
        !mobileDrawerRef.current?.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenuOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (mobileMenuOpen) drawerCloseRef.current?.focus();
    else if (drawerWasOpen.current) menuButtonRef.current?.focus();
    drawerWasOpen.current = mobileMenuOpen;
  }, [mobileMenuOpen]);

  function signInAndNavigate(href: string) {
    setMobileMenuOpen(false);
    setPendingMobileHref(href);
    setMobileAuthError(null);
    void signInWithGoogle()
      .then(() => router.push(href))
      .catch((signInError: unknown) => setMobileAuthError(formatFirebaseError(signInError)))
      .finally(() => setPendingMobileHref(null));
  }

  function account(wide: boolean, showProfile = true) {
    if (!configured) return <span className="text-xs text-muted">{t.signInNotConfigured}</span>;
    if (loading) return <span className={`text-xs text-muted ${wide ? "hidden lg:inline" : ""}`}>{t.checkingSession}</span>;
    if (user) {
      return (
        <div className={`flex items-center gap-2 ${wide ? "w-full" : ""}`}>
          <span className={`${wide ? "hidden lg:inline" : "hidden sm:inline"} text-xs text-muted`}>{roleLabel(role, t)}</span>
          {showProfile ? <ProfileMenu key={user.uid} user={user} role={role} signOut={signOut} wide={wide} /> : null}
        </div>
      );
    }
    return <SignInButton className={`btn btn-primary ${wide ? "w-full" : ""}`} label={t.signIn} />;
  }

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-sidebar md:flex md:w-[4.75rem] lg:w-60">
        <Link href="/" className="flex items-center px-3 py-4 lg:px-4" aria-label="Learnora" transitionTypes={["nav-back"]}>
          <LearnoraMark variant="mark" className="h-9 lg:hidden" />
          <LearnoraMark variant="lockup" className="hidden h-11 lg:inline-grid" />
        </Link>
        <nav className="flex flex-1 flex-col gap-1 px-2" aria-label="Primary">
          {visible.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                transitionTypes={["nav-forward"]}
                aria-label={t[link.label]}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors lg:justify-start lg:px-2 ${
                  active ? "bg-card font-medium text-ink shadow-sm" : "text-ink/80 hover:bg-card/80 hover:text-ink"
                }`}
              >
                <NavIcon name={link.icon} />
                <span className="hidden lg:inline">{t[link.label]}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-line p-3">
          <div className="hidden items-center gap-2 lg:flex">
            {account(true, false)}
            {user ? <ProfileMenu key={user.uid} user={user} role={role} signOut={signOut} wide /> : null}
            <ThemeToggle />
          </div>
          <div className="lg:hidden">
            {account(true, false)}
            <div className="mt-2 flex items-center justify-end gap-2">
              {user ? <ProfileMenu key={user.uid} user={user} role={role} signOut={signOut} wide /> : null}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </aside>

      <header
        ref={mobileHeaderRef}
        className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:hidden"
      >
        <Link href="/" className="flex items-center" aria-label="Learnora" transitionTypes={["nav-back"]}>
          <LearnoraMark variant="lockup" className="h-8" />
        </Link>
        <div className="flex items-center gap-2">
          {account(false)}
          <ThemeToggle />
          <button
            type="button"
            className="btn btn-quiet h-9 w-9 p-0"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-navigation"
            ref={menuButtonRef}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 md:hidden ${
          mobileMenuOpen ? "visible" : "pointer-events-none invisible"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <button
          type="button"
          className={`absolute inset-0 bg-black/35 transition-opacity duration-200 motion-reduce:transition-none ${
            mobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
          aria-label="Close navigation menu"
          tabIndex={mobileMenuOpen ? 0 : -1}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="absolute inset-y-0 right-0 w-[min(22rem,88vw)] overflow-hidden shadow-xl"
        >
          <nav
            ref={mobileDrawerRef}
            id="mobile-primary-navigation"
            className={`h-full w-full overflow-y-auto border-l border-line bg-paper transition-transform duration-300 ease-out motion-reduce:transition-none ${
              mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
            aria-label="Primary"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-5">
              <p className="text-sm font-semibold tracking-wide text-ink">Menu</p>
              <button
                type="button"
                className="btn btn-quiet h-9 w-9 p-0"
                aria-label="Close navigation menu"
                ref={drawerCloseRef}
                onClick={() => setMobileMenuOpen(false)}
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2 p-4">
              {mobileVisible.map((link) => {
                const active = pathname === link.href;
                const guestAction = !signedIn && !loading && link.href !== "/";
                const className = `flex min-h-14 w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-sm ${
                  active ? "bg-active font-medium text-ink" : "text-ink/80 hover:bg-active"
                }`;
                if (guestAction) {
                  return (
                    <button
                      key={link.href}
                      type="button"
                      className={className}
                      disabled={pendingMobileHref !== null}
                      onClick={() => signInAndNavigate(link.href)}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card">
                        <NavIcon name={link.icon} />
                      </span>
                      <span>{pendingMobileHref === link.href ? "Opening…" : t[link.label]}</span>
                    </button>
                  );
                }
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    transitionTypes={["nav-forward"]}
                    aria-current={active ? "page" : undefined}
                    className={className}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card">
                      <NavIcon name={link.icon} />
                    </span>
                    <span>{t[link.label]}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>

      {mobileAuthError ? (
        <p role="alert" className="fixed inset-x-4 bottom-4 z-30 rounded-md bg-card px-3 py-2 text-sm text-clay shadow-md md:hidden">
          {mobileAuthError}
        </p>
      ) : null}
    </>
  );
}
