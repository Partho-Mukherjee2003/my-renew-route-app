"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";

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

const LoginButton = ({ onClick }: { onClick?: () => void }) => (
  <Link
    href="/login"
    onClick={onClick}
    className="relative isolate cursor-pointer overflow-hidden rounded-lg border border-[#7A3E26] px-4 py-2 text-center text-sm font-semibold text-[#7A3E26] transition duration-300 before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-[#7A3E26] before:transition-transform before:duration-300 hover:text-white hover:before:scale-y-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A3E26] active:scale-95 dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:before:bg-[#DFBFA0] dark:hover:text-[#2B211C]"
  >
    Login
  </Link>
);

const RegisterButton = ({ onClick }: { onClick?: () => void }) => (
  <Link
    href="/register"
    onClick={onClick}
    className="group inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#0C45B0] bg-[#0C45B0] px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-[#09388F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C45B0] active:scale-95"
  >
    Register
    <ArrowRight
      size={16}
      aria-hidden="true"
      className="transition-transform duration-200 group-hover:translate-x-1"
    />
  </Link>
);

const Navbar = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const apply = () => {
      const isDark = root.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Older browsers: switch instantly
    if (!document.startViewTransition || reduceMotion) {
      apply();
      return;
    }

    // The new theme spreads out in a circle from the button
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

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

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
            <LoginButton />
            <RegisterButton />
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

            <div className="mt-3 grid grid-cols-2 gap-3">
              <LoginButton onClick={() => setMenuOpen(false)} />
              <RegisterButton onClick={() => setMenuOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
