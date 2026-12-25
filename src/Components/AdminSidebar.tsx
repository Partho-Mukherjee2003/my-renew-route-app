"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CircleUserRound,
  ClipboardList,
  Factory,
  House,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  Recycle,
  ShieldCheck,
  UserCog,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

const links = [
  {
    name: "Overview",
    note: "At a glance",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Categories",
    note: "Types and rates",
    href: "/admin/categories",
    icon: Recycle,
  },
  {
    name: "Operators",
    note: "Field team",
    href: "/admin/operators",
    icon: UserCog,
  },
  {
    name: "Service Areas",
    note: "Where we collect",
    href: "/admin/areas",
    icon: MapPin,
  },
  {
    name: "Recycling Centers",
    note: "Where it is processed",
    href: "/admin/recycling-centers",
    icon: Factory,
  },
  {
    name: "Requests",
    note: "Pickup queue",
    href: "/admin/requests",
    icon: ClipboardList,
  },
  {
    name: "Profile",
    note: "Your account",
    href: "/admin/profile",
    icon: CircleUserRound,
  },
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
        className="ad-route"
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
.ad-route{animation:ad-route 1.6s linear infinite}
@keyframes ad-route{to{stroke-dashoffset:-24}}
.ad-open .ad-item{animation:ad-in .45s ease-out backwards}
@keyframes ad-in{from{opacity:0;translate:-16px 0}}
.ad-badge{animation:ad-stamp .5s .2s cubic-bezier(.3,1.6,.5,1) backwards}
@keyframes ad-stamp{from{opacity:0;scale:1.35;rotate:-6deg}}
.ad-shine{animation:ad-shine 5s ease-in-out 1s infinite}
@keyframes ad-shine{0%{translate:-120% 0}35%,100%{translate:520% 0}}
@media (prefers-reduced-motion:reduce){.ad-route,.ad-open .ad-item,.ad-badge{animation:none}.ad-shine{display:none}}
`;

const AdminSidebar = () => {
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
    href === "/admin/dashboard" ? pathname === href : pathname.startsWith(href);

  const activeIndex = links.findIndex((link) => isActive(link.href));

  const brand = (
    <Link
      href="/"
      onClick={() => setMenuOpen(false)}
      className="group flex items-center gap-3"
    >
      {/* light tile so the terracotta logo stands out */}
      <span className="rounded-2xl bg-[#F7EFE6] p-1">
        <Logo />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-white">
        Renew<span className="text-[#DFBFA0]">Route</span>
      </span>
    </Link>
  );

  const sidebarContent = (mobile = false) => (
    <>
      <div className="px-5 pt-6">{brand}</div>

      {/* Admin badge */}
      <div className="ad-badge relative mx-5 mt-5 flex items-center gap-3 overflow-hidden rounded-xl border-2 border-[#0C45B0] bg-[#F7EFE6] px-3 py-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0C45B0] text-white">
          <ShieldCheck size={20} aria-hidden="true" />
        </span>
        <span className="leading-tight">
          <span className="block text-base font-extrabold tracking-wider text-[#0C45B0]">
            ADMIN
          </span>
          <span className="block text-xs font-semibold text-[#7A3E26]">
            Control desk
          </span>
        </span>
        <span
          aria-hidden="true"
          className="ad-shine absolute inset-y-0 left-0 w-1/5 -skew-x-12 bg-white/70"
        />
      </div>

      <nav aria-label="Admin" className="relative mt-7">
        {!mobile && activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="absolute top-0 right-0 left-4 h-[60px] rounded-l-full bg-[#F7EFE6] transition-transform duration-500 ease-[cubic-bezier(.6,0,.2,1)] motion-reduce:transition-none dark:bg-[#17100D]"
            style={{ transform: `translateY(${activeIndex * 60}px)` }}
          >
            <span className="absolute -top-5 right-0 h-5 w-5 bg-[radial-gradient(circle_at_0_0,transparent_20px,#F7EFE6_20.5px)] dark:bg-[radial-gradient(circle_at_0_0,transparent_20px,#17100D_20.5px)]" />
            <span className="absolute -bottom-5 right-0 h-5 w-5 bg-[radial-gradient(circle_at_0_100%,transparent_20px,#F7EFE6_20.5px)] dark:bg-[radial-gradient(circle_at_0_100%,transparent_20px,#17100D_20.5px)]" />
          </span>
        )}

        <ul className="relative">
          {links.map((link, i) => {
            const active = i === activeIndex;
            return (
              <li
                key={link.href}
                className="ad-item h-[60px]"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`group ml-4 flex h-full items-center gap-3 rounded-l-full pr-4 pl-3 transition-colors duration-300 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#8FB3FF] ${
                    mobile ? "mr-4 rounded-full" : ""
                  } ${
                    active
                      ? mobile
                        ? "bg-[#F7EFE6] text-[#7A3E26] dark:bg-[#17100D] dark:text-[#F7EFE6]"
                        : "text-[#7A3E26] dark:text-[#F7EFE6]"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition duration-300 group-hover:-rotate-12 motion-reduce:transition-none ${
                      active
                        ? "bg-[#0C45B0] text-white"
                        : "bg-white/10 group-hover:bg-[#7A3E26]"
                    }`}
                  >
                    <link.icon size={18} aria-hidden="true" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[15px] font-bold">
                      {link.name}
                    </span>
                    <span
                      className={`block text-xs ${active ? "text-[#6B5D54] dark:text-[#CBB8A6]" : "text-white/60"}`}
                    >
                      {link.note}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto px-4 pt-8 pb-6">
        {user && (
          <div className="flex items-center gap-3 border-t border-dashed border-white/25 pt-4">
            {user.image ? (
              <Image
                src={user.image}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DFBFA0] text-sm font-bold text-[#7A3E26]">
                {user.name?.trim()[0]?.toUpperCase() || "A"}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">
                {user.name}
              </p>
              <p className="truncate text-xs text-white/70">{user.email}</p>
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-semibold">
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
            className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#FCA5A5]/50 py-2.5 text-[#FCA5A5] transition-colors hover:bg-[#FCA5A5]/10 disabled:cursor-not-allowed disabled:opacity-60"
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

      <aside className="ad-open sticky top-0 hidden h-screen w-72 shrink-0 flex-col self-start overflow-x-hidden overflow-y-auto bg-[#7A3E26] lg:flex dark:bg-[#7A3E26]">
        {sidebarContent()}
      </aside>

      <div className="sticky top-0 z-40 bg-[#7A3E26] lg:hidden dark:bg-[#7A3E26]">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            {brand}
            <span className="rounded-md bg-[#F7EFE6] px-2 py-0.5 text-xs font-extrabold text-[#0C45B0]">
              ADMIN
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open admin menu"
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
          aria-label="Close admin menu"
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 cursor-pointer bg-[#7A3E26]/60 transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute top-0 left-0 flex h-full w-72 max-w-[85vw] flex-col overflow-x-hidden overflow-y-auto bg-[#7A3E26] shadow-2xl transition-transform duration-300 ease-out dark:bg-[#7A3E26] ${
            menuOpen ? "ad-open translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close admin menu"
            className="absolute top-5 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors duration-200 hover:bg-white/20"
          >
            <X size={19} />
          </button>
          {sidebarContent(true)}
        </aside>
      </div>
    </>
  );
};

export default AdminSidebar;
