"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CircleUserRound,
  ClipboardList,
  House,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  RefreshCcw,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

const links = [
  { name: "Overview", note: "Your day at a glance", href: "/operator/dashboard", icon: LayoutDashboard },
  {
    name: "Assigned Requests", note: "Pickups to do",
    href: "/operator/requests",
    icon: ClipboardList,
  },
  { name: "Recycling", note: "Record what was saved", href: "/operator/recycling", icon: RefreshCcw },
  { name: "Profile", note: "Your details", href: "/operator/profile", icon: CircleUserRound },
];

const Logo = () => {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-12 w-12 shrink-0 transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none"
      role="img"
      aria-label="RenewRoute logo"
    >
      <rect x="2" y="2" width="44" height="44" rx="14" fill="#7A3E26" />
      <path
        className="os-route"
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

const animations = `
.os-route{animation:os-route 1.6s linear infinite}
@keyframes os-route{to{stroke-dashoffset:-24}}
.os-open .os-item{animation:os-in .45s ease-out backwards}
@keyframes os-in{from{opacity:0;translate:-16px 0}}
@media (prefers-reduced-motion:reduce){.os-route,.os-open .os-item{animation:none}}
`;

const OperatorSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setLoggingOut(true);
    await authClient.signOut();
    setLoggingOut(false);
    setMenuOpen(false);
    toast.success("Logged out successfully.");
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/operator/dashboard"
      ? pathname === href
      : pathname.startsWith(href);

  const activeIndex = links.findIndex((link) => isActive(link.href));

  const brand = (
    <Link href="/" onClick={() => setMenuOpen(false)} className="group flex items-center gap-3">
      {/* light tile so the terracotta logo stands out */}
      <span className="rounded-2xl bg-[#F7EFE6] p-1">
        <Logo />
      </span>
      <span className="leading-tight">
        <span className="block text-xl font-extrabold tracking-tight text-white">
          Renew<span className="text-[#DFBFA0]">Route</span>
        </span>
        <span className="block text-xs text-[#F0D9BE]">Operator panel</span>
      </span>
    </Link>
  );

  const sidebarContent = (
    <>
      <div className="px-5 pt-6">{brand}</div>

      {/* Menu: a paper ticket slides to the current page */}
      <nav aria-label="Operator" className="relative mt-8 px-4">
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="absolute left-4 right-4 top-0 h-16 overflow-hidden rounded-xl bg-[#F7EFE6] shadow-lg transition-transform duration-500 ease-[cubic-bezier(.5,.1,.2,1.2)] motion-reduce:transition-none dark:bg-[#F0D9BE]"
            style={{ transform: `translateY(${activeIndex * 72}px)` }}
          >
            {/* punched notches and tear line */}
            <span className="absolute -left-2 top-6 h-4 w-4 rounded-full bg-[#7A3E26] dark:bg-[#201511]" />
            <span className="absolute -right-2 top-6 h-4 w-4 rounded-full bg-[#7A3E26] dark:bg-[#201511]" />
            <span className="absolute bottom-2 right-11 top-2 border-l-2 border-dashed border-[#DFBFA0]" />
            <span className="absolute right-4 top-6 h-4 w-4 rounded-full bg-[#0C45B0]" />
          </span>
        )}

        <ul className="relative space-y-2">
          {links.map((link, i) => {
            const active = i === activeIndex;
            return (
              <li key={link.href} className="os-item h-16" style={{ animationDelay: `${i * 70}ms` }}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`group flex h-full items-center gap-3 rounded-xl pl-5 pr-12 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-[#8FB3FF] ${
                    active ? "text-[#2B211C]" : "text-white hover:bg-white/10"
                  }`}
                >
                  <link.icon
                    size={21}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-500 motion-reduce:transition-none ${
                      link.name === "Recycling" ? "group-hover:-rotate-180" : "group-hover:scale-125"
                    } ${active ? "text-[#7A3E26]" : "text-[#DFBFA0]"}`}
                  />
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[15px] font-bold">{link.name}</span>
                    <span className={`block truncate text-xs ${active ? "text-[#6B5D54]" : "text-[#F0D9BE]/80"}`}>
                      {link.note}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto px-4 pb-6 pt-10">
        {user && (
          <div className="rounded-xl bg-[#5C2D1B] p-4 dark:bg-[#2B1B14]">
            <div className="flex items-center gap-3">
              {user.image ? (
                <Image src={user.image} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full border-2 border-[#DFBFA0] object-cover" />
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DFBFA0] text-sm font-bold text-[#7A3E26]">
                  {user.name?.trim()[0]?.toUpperCase() || "O"}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{user.name}</p>
                <p className="truncate text-xs text-[#F0D9BE]">{user.email}</p>
              </div>
            </div>
            <p className="mt-3 border-t border-dashed border-white/20 pt-3 text-xs leading-5 text-[#F0D9BE]">
              Weigh in front of the customer. Honest numbers build trust.
            </p>
          </div>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center justify-center gap-2 rounded-lg bg-white/10 py-2.5 text-white transition-colors hover:bg-white/20"
          >
            <House size={16} aria-hidden="true" />
            Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#FECACA]/50 py-2.5 text-[#FECACA] transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut size={16} aria-hidden="true" />
            )}
            {loggingOut ? "Wait..." : "Logout"}
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{animations}</style>

      <aside className="os-open sticky top-0 hidden h-screen w-72 shrink-0 flex-col self-start overflow-y-auto bg-[#7A3E26] lg:flex dark:bg-[#201511]">
        {sidebarContent}
      </aside>

      <div className="sticky top-0 z-40 bg-[#7A3E26] lg:hidden dark:bg-[#201511]">
        <div className="flex items-center justify-between px-4 py-3">
          {brand}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open operator menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors duration-200 hover:bg-white/20"
          >
            <Menu size={21} />
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          menuOpen ? "" : "pointer-events-none"
        }`}
        inert={!menuOpen}
      >
        <button
          type="button"
          aria-label="Close operator menu"
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 cursor-pointer bg-[#2B211C]/60 transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute top-0 left-0 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto bg-[#7A3E26] shadow-2xl transition-transform duration-300 ease-out dark:bg-[#201511] ${
            menuOpen ? "os-open translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close operator menu"
            className="absolute top-5 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors duration-200 hover:bg-white/20"
          >
            <X size={19} />
          </button>
          {sidebarContent}
        </aside>
      </div>
    </>
  );
};

export default OperatorSidebar;
