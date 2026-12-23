"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Moon,
  PencilLine,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "Categories", href: "/waste-categories" },
  { name: "About Us", href: "/about" },
];

const Logo = () => {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-11 w-11 shrink-0 transition-transform duration-300 group-hover:-rotate-3"
      role="img"
      aria-label="RenewRoute logo"
    >
      <rect x="2" y="2" width="44" height="44" rx="14" fill="#7A3E26" />
      <path
        className="route-line"
        d="M11 35 C17 35 17 25 24 25 C30 25 31 18 36 15"
        fill="none"
        stroke="#DFBFA0"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="0.1 6"
      />
      <circle
        cx="11"
        cy="35"
        r="3.5"
        fill="#F7EFE6"
        stroke="#0C45B0"
        strokeWidth="2"
      />
      <path
        d="M13 15 C16 10 21 9 25 9 C25 14 22 18 17 18 C15 18 13 17 13 15 Z"
        fill="#DFBFA0"
      />
      <path
        d="M13 15 C16 13 20 11 24 10"
        fill="none"
        stroke="#7A3E26"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M37 6 C41 6 44 9 44 13 C44 18 37 23 37 23 C37 23 30 18 30 13 C30 9 33 6 37 6 Z"
        fill="#0C45B0"
        stroke="#F7EFE6"
        strokeWidth="1.6"
      />
      <circle cx="37" cy="13" r="2.6" fill="#F7EFE6" />
    </svg>
  );
};

const LoginButton = ({
  onClick,
  className = "",
}: {
  onClick?: () => void;
  className?: string;
}) => (
  <Link
    href="/login"
    onClick={onClick}
    className={`relative isolate cursor-pointer overflow-hidden rounded-lg border border-[#7A3E26] px-4 py-2 text-center text-sm font-semibold text-[#7A3E26] transition duration-300 before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-[#7A3E26] before:transition-transform before:duration-300 hover:text-white hover:before:scale-y-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A3E26] active:scale-95 dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:before:bg-[#DFBFA0] dark:hover:text-[#2B211C] ${className}`}
  >
    Login
  </Link>
);

const RegisterButton = ({
  onClick,
  className = "",
}: {
  onClick?: () => void;
  className?: string;
}) => (
  <span
    className={`relative inline-flex overflow-hidden rounded-lg p-[2px] ${className}`}
  >
    <span
      aria-hidden="true"
      className="absolute top-1/2 left-1/2 aspect-square w-[260%] -translate-x-1/2 -translate-y-1/2 animate-[borderGlow_3s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_260deg,#DFBFA0_320deg,#0C45B0_360deg)]"
    />
    <Link
      href="/register"
      onClick={onClick}
      className="group relative inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[6px] bg-[#0C45B0] px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-[#09388F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C45B0] active:scale-95"
    >
      Register
      <ArrowRight
        size={16}
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-1"
      />
    </Link>
  </span>
);

const getDashboardHref = (role?: string | null) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "operator") return "/operator/dashboard";
  return "/dashboard";
};

const getProfileHref = (role?: string | null) => {
  if (role === "admin") return "/admin/profile";
  if (role === "operator") return "/operator/profile";
  return "/dashboard/profile";
};

const getInitials = (name?: string | null) => {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
};

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const isDark = savedTheme ? savedTheme === "dark" : prefersDark;

    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const apply = () => {
      const isDark = root.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!document.startViewTransition || reduceMotion) {
      apply();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    document.startViewTransition(apply).ready.then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 500,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await authClient.signOut();
    setLoggingOut(false);
    setProfileOpen(false);
    setMenuOpen(false);
    toast.success("Logged out successfully.");
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const dashboardHref = getDashboardHref(user?.role);
  const profileHref = getProfileHref(user?.role);
  const updateProfileHref = `${profileHref}/update`;

  const avatar = (sizeClass: string) =>
    user?.image ? (
      <Image
        src={user.image}
        alt={user.name || "Profile picture"}
        width={44}
        height={44}
        className={`${sizeClass} shrink-0 rounded-full border-2 border-[#DFBFA0] object-cover dark:border-[#4A3328]`}
      />
    ) : (
      <span
        aria-hidden="true"
        className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-[#7A3E26] text-sm font-bold text-white`}
      >
        {getInitials(user?.name)}
      </span>
    );

  return (
    <header
      className={`sticky top-0 z-50 border-b border-[#E7D8C8] bg-[#F7EFE6]/95 backdrop-blur transition-shadow duration-300 dark:border-[#4A3328] dark:bg-[#201511]/95 ${
        scrolled ? "shadow-[0_8px_30px_rgba(122,62,38,0.12)]" : "shadow-none"
      }`}
    >
      <div className="flex h-[3px]" aria-hidden="true">
        <span className="w-1/2 bg-[#DFBFA0]" />
        <span className="w-[30%] bg-[#7A3E26]" />
        <span className="w-[20%] bg-[#0C45B0]" />
      </div>

      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 sm:px-6 lg:px-8 ${
          scrolled ? "h-16" : "h-[72px]"
        }`}
      >
        <Link href="/" className="group flex cursor-pointer items-center gap-3">
          <Logo />
          <span className="leading-tight">
            <span className="block text-xl font-bold tracking-tight">
              <span className="text-[#7A3E26] dark:text-[#F0D9BE]">Renew</span>
              <span className="text-[#0C45B0] dark:text-[#8FB3FF]">Route</span>
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-[#6B5D54] sm:block dark:text-[#CBB8A6]">
              Waste Collection &amp; Recycling
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative cursor-pointer pb-1 text-[15px] font-medium transition-colors duration-200 after:absolute after:-bottom-0.5 after:left-0 after:h-[2px] after:w-full after:origin-left after:rounded-full after:bg-[#0C45B0] after:transition-transform after:duration-300 dark:after:bg-[#8FB3FF] ${
                isActive(link.href)
                  ? "text-[#0C45B0] after:scale-x-100 dark:text-[#8FB3FF]"
                  : "text-[#2B211C] after:scale-x-0 hover:text-[#0C45B0] hover:after:scale-x-100 dark:text-[#F7EFE6] dark:hover:text-[#8FB3FF]"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFBFA0] bg-white text-[#7A3E26] transition duration-200 hover:bg-[#DFBFA0] hover:text-[#2B211C] active:scale-90 dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0] dark:hover:bg-[#7A3E26] dark:hover:text-white"
          >
            <Moon
              size={19}
              className="absolute transition-all duration-500 dark:-rotate-90 dark:scale-0 dark:opacity-0"
            />
            <Sun
              size={19}
              className="absolute rotate-90 scale-0 opacity-0 transition-all duration-500 dark:rotate-0 dark:scale-100 dark:opacity-100"
            />
          </button>

          <div className="hidden items-center gap-3 sm:flex">
            {isPending ? (
              <span
                aria-hidden="true"
                className="h-10 w-36 animate-pulse rounded-lg bg-[#DFBFA0]/50 dark:bg-[#4A3328]/60"
              />
            ) : user ? (
              <>
                <Link
                  href={dashboardHref}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0C45B0] px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-[#09388F] active:scale-95"
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  Dashboard
                </Link>

                <div ref={profileRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileOpen(!profileOpen)}
                    aria-haspopup="menu"
                    aria-expanded={profileOpen}
                    className="flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E7D8C8] bg-white py-1 pr-3 pl-1 transition-colors duration-200 hover:border-[#DFBFA0] hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:hover:bg-[#201511]"
                  >
                    {avatar("h-9 w-9")}
                    <span className="max-w-28 truncate text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                      {user.name}
                    </span>
                    <ChevronDown
                      size={16}
                      aria-hidden="true"
                      className={`shrink-0 text-[#6B5D54] transition-transform duration-300 dark:text-[#CBB8A6] ${
                        profileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {profileOpen && (
                    <div
                      role="menu"
                      className="absolute top-[calc(100%+10px)] right-0 w-64 overflow-hidden rounded-2xl border border-[#E7D8C8] bg-white shadow-[0_24px_50px_-20px_rgba(122,62,38,0.4)] [animation:menuSlide_0.2s_ease-out] dark:border-[#4A3328] dark:bg-[#2B1B14]"
                    >
                      <div className="flex items-center gap-3 border-b border-[#E7D8C8] bg-[#F7EFE6] px-4 py-3.5 dark:border-[#4A3328] dark:bg-[#201511]">
                        {avatar("h-11 w-11")}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-[#6B5D54] dark:text-[#CBB8A6]">
                            {user.email}
                          </p>
                          <span className="mt-1 inline-block rounded-full bg-[#DFBFA0]/60 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#7A3E26] uppercase dark:bg-[#7A3E26]/50 dark:text-[#DFBFA0]">
                            {user.role || "customer"}
                          </span>
                        </div>
                      </div>

                      <div className="p-2">
                        <Link
                          href={profileHref}
                          onClick={() => setProfileOpen(false)}
                          role="menuitem"
                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] hover:text-[#7A3E26] dark:text-[#F7EFE6] dark:hover:bg-[#201511] dark:hover:text-[#F0D9BE]"
                        >
                          <UserRound size={17} aria-hidden="true" />
                          Profile
                        </Link>
                        <Link
                          href={updateProfileHref}
                          onClick={() => setProfileOpen(false)}
                          role="menuitem"
                          className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] hover:text-[#7A3E26] dark:text-[#F7EFE6] dark:hover:bg-[#201511] dark:hover:text-[#F0D9BE]"
                        >
                          <PencilLine size={17} aria-hidden="true" />
                          Update Profile
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          disabled={loggingOut}
                          role="menuitem"
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#991B1B] transition-colors duration-200 hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#FCA5A5] dark:hover:bg-[#991B1B]/20"
                        >
                          {loggingOut ? (
                            <Loader2
                              size={17}
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <LogOut size={17} aria-hidden="true" />
                          )}
                          {loggingOut ? "Logging out..." : "Logout"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <LoginButton />
                <RegisterButton />
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#DFBFA0] bg-white text-[#7A3E26] transition-colors duration-200 hover:bg-[#DFBFA0] lg:hidden dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0] dark:hover:bg-[#7A3E26] dark:hover:text-white"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-[#E7D8C8] bg-[#F7EFE6] px-4 py-4 [animation:menuSlide_0.25s_ease-out] lg:hidden dark:border-[#4A3328] dark:bg-[#201511]">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {user && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl border border-[#E7D8C8] bg-white px-4 py-3.5 dark:border-[#4A3328] dark:bg-[#2B1B14]">
                {avatar("h-11 w-11")}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-[#6B5D54] dark:text-[#CBB8A6]">
                    {user.email}
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-[#DFBFA0]/60 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#7A3E26] uppercase dark:bg-[#7A3E26]/50 dark:text-[#DFBFA0]">
                  {user.role || "customer"}
                </span>
              </div>
            )}

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`cursor-pointer rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors duration-200 ${
                  isActive(link.href)
                    ? "bg-[#DFBFA0]/50 text-[#0C45B0] dark:bg-[#7A3E26]/40 dark:text-[#8FB3FF]"
                    : "text-[#2B211C] hover:bg-[#DFBFA0]/40 hover:text-[#0C45B0] dark:text-[#F7EFE6] dark:hover:bg-[#7A3E26]/30 dark:hover:text-[#8FB3FF]"
                }`}
              >
                {link.name}
              </Link>
            ))}

            {user ? (
              <div className="mt-3 space-y-2">
                <Link
                  href={dashboardHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-4 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
                >
                  <LayoutDashboard size={16} aria-hidden="true" />
                  Dashboard
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={profileHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#7A3E26] px-4 py-2.5 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#7A3E26] hover:text-white dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:hover:bg-[#DFBFA0] dark:hover:text-[#2B211C]"
                  >
                    <UserRound size={16} aria-hidden="true" />
                    Profile
                  </Link>
                  <Link
                    href={updateProfileHref}
                    onClick={() => setMenuOpen(false)}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#7A3E26] px-4 py-2.5 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#7A3E26] hover:text-white dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:hover:bg-[#DFBFA0] dark:hover:text-[#2B211C]"
                  >
                    <PencilLine size={16} aria-hidden="true" />
                    Update
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FEE2E2] px-4 py-3 text-sm font-semibold text-[#991B1B] transition-colors duration-200 hover:bg-[#FECACA] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#991B1B]/25 dark:text-[#FCA5A5]"
                >
                  {loggingOut ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <LogOut size={16} aria-hidden="true" />
                  )}
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            ) : (
              <div className="mt-3 grid w-full grid-cols-2 gap-3">
                <LoginButton
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center justify-center"
                />
                <RegisterButton
                  onClick={() => setMenuOpen(false)}
                  className="w-full"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
