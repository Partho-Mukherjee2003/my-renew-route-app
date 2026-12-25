"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  CreditCard,
  House,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  Menu,
  Truck,
  Leaf,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

const links = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Request Pickup", href: "/dashboard/request-pickup", icon: Truck },
  { name: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
  { name: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { name: "Profile", href: "/dashboard/profile", icon: UserRound },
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
        className="ds-route"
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
.ds-route{animation:ds-route 1.6s linear infinite}
@keyframes ds-route{to{stroke-dashoffset:-24}}
.ds-stamp{animation:ds-stamp .5s .2s cubic-bezier(.3,1.6,.5,1) backwards}
@keyframes ds-stamp{from{opacity:0;scale:1.3;rotate:-6deg}}
.ds-open .ds-item{animation:ds-in .4s ease-out both}
@keyframes ds-in{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
.ds-bob{animation:ds-bob .9s ease-in-out infinite alternate}
@keyframes ds-bob{to{translate:0 -2px}}
@media (prefers-reduced-motion:reduce){.ds-open .ds-item,.ds-bob,.ds-route,.ds-stamp{animation:none}}
`;

const DashboardSidebar = () => {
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
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const activeIndex = links.findIndex((link) => isActive(link.href));
  const firstName = user?.name?.trim().split(" ")[0];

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

  const sidebarContent = (
    <>
      <div className="px-5 pt-6">{brand}</div>

      {/* Customer badge */}
      <div className="ds-stamp mx-4 mt-5 flex items-center gap-3 rounded-xl border-2 border-[#0C45B0] bg-[#F7EFE6] px-3 py-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0C45B0] text-white">
          <Leaf size={19} aria-hidden="true" />
        </span>
        <span className="leading-tight">
          <span className="block text-base font-extrabold tracking-wider text-[#0C45B0]">
            CUSTOMER
          </span>
          <span className="block text-xs font-semibold text-[#7A3E26]">
            My pickup desk
          </span>
        </span>
      </div>

      {user && (
        <div className="relative mx-4 mt-6 -rotate-1 rounded-lg bg-[#F7EFE6] px-4 pb-3.5 pt-4 transition-transform duration-300 hover:rotate-0 motion-reduce:transition-none dark:bg-[#2B1B14]">
          <span
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-2 bg-[#DFBFA0]/90"
          />
          <div className="flex items-center gap-3">
            {user.image ? (
              <Image
                src={user.image}
                alt=""
                width={44}
                height={44}
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0C45B0] text-sm font-bold text-white">
                {user.name?.trim()[0]?.toUpperCase() || "U"}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                Hello, {firstName}
              </p>
              <p className="truncate text-xs text-[#6B5D54] dark:text-[#CBB8A6]">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      )}

      <nav aria-label="Dashboard" className="relative mt-7 px-3">
        <span
          aria-hidden="true"
          className="absolute bottom-[26px] left-[33px] top-[26px] border-l-2 border-dashed border-[#DFBFA0]/50"
        />
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="absolute left-[18px] top-[10px] z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#0C45B0] text-white ring-4 ring-[#7A3E26] transition-transform duration-500 ease-[cubic-bezier(.5,.1,.2,1.2)] motion-reduce:transition-none dark:ring-[#201511]"
            style={{ transform: `translateY(${activeIndex * 52}px)` }}
          >
            <Truck size={16} className="ds-bob" />
          </span>
        )}

        <ul>
          {links.map((link, i) => {
            const active = i === activeIndex;
            return (
              <li
                key={link.href}
                className="ds-item h-[52px] py-0.5"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`group flex h-full items-center gap-3 rounded-lg pl-[6px] pr-3 text-[15px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#DFBFA0] ${
                    active
                      ? "bg-[#F7EFE6] font-bold text-[#7A3E26] dark:bg-[#2B1B14] dark:text-[#F0D9BE]"
                      : "font-medium text-white/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex w-8 shrink-0 justify-center"
                  >
                    <span className="relative h-3 w-3 rounded-full border-2 border-[#DFBFA0] bg-[#7A3E26] transition-transform group-hover:scale-125 dark:bg-[#201511]" />
                  </span>
                  <link.icon size={18} aria-hidden="true" />
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    {link.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto px-4 pb-6 pt-8">
        <Link
          href="/dashboard/request-pickup"
          onClick={() => setMenuOpen(false)}
          className="group flex items-center justify-between gap-3 rounded-lg border border-dashed border-[#DFBFA0] px-4 py-3 text-white transition-colors hover:bg-white/10"
        >
          <span>
            <span className="block text-sm font-bold">Waste piling up?</span>
            <span className="block text-xs text-[#F0D9BE]">Book a pickup</span>
          </span>
          <Plus
            size={20}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:rotate-90"
          />
        </Link>

        <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-4 text-sm font-medium">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2 py-2 text-white/85 transition-colors hover:text-white"
          >
            <House size={17} aria-hidden="true" />
            Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-[#FECACA] transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
            ) : (
              <LogOut size={17} aria-hidden="true" />
            )}
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{animations}</style>

      <aside className="ds-open sticky top-0 hidden h-screen w-72 shrink-0 flex-col self-start overflow-y-auto bg-[#7A3E26] lg:flex dark:bg-[#201511]">
        {sidebarContent}
      </aside>

      <div className="sticky top-0 z-40 bg-[#7A3E26] lg:hidden dark:bg-[#201511]">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            {brand}
            <span className="rounded-md bg-[#F7EFE6] px-2 py-0.5 text-[11px] font-extrabold text-[#0C45B0]">
              CUSTOMER
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open dashboard menu"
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
          aria-label="Close dashboard menu"
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 cursor-pointer bg-[#2B211C]/60 transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`absolute top-0 left-0 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto bg-[#7A3E26] shadow-2xl transition-transform duration-300 ease-out dark:bg-[#201511] ${
            menuOpen ? "ds-open translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close dashboard menu"
            className="absolute top-8 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors duration-200 hover:bg-white/20"
          >
            <X size={19} />
          </button>
          {sidebarContent}
        </aside>
      </div>
    </>
  );
};

export default DashboardSidebar;
