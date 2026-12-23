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
  UserCog,
  X,
} from "lucide-react";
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

const animations = `
.ad-open .ad-item{animation:ad-in .4s ease-out both}
@keyframes ad-in{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ad-open .ad-item{animation:none}}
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
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/admin/dashboard" ? pathname === href : pathname.startsWith(href);

  const activeIndex = links.findIndex((link) => isActive(link.href));

  const sidebarContent = (
    <>
      <Link
        href="/"
        onClick={() => setMenuOpen(false)}
        className="block px-6 pt-6"
      >
        <span className="block text-2xl font-extrabold tracking-tight text-white">
          Renew<span className="text-[#DFBFA0]">Route</span>
        </span>
        <span className="mt-1 inline-block -rotate-2 rounded border-2 border-[#DFBFA0] px-2 text-xs font-bold text-[#DFBFA0]">
          Admin desk
        </span>
      </Link>

      <nav aria-label="Admin" className="relative mt-10">
        {activeIndex >= 0 && (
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
                    active
                      ? "text-[#7A3E26] dark:text-[#F7EFE6]"
                      : "text-white/85 hover:text-white"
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

      <div className="mt-auto px-4 pt-10 pb-6">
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
        {sidebarContent}
      </aside>

      <div className="sticky top-0 z-40 bg-[#7A3E26] lg:hidden dark:bg-[#7A3E26]">
        <div className="flex items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="cursor-pointer text-lg font-bold text-white"
          >
            Renew<span className="text-[#DFBFA0]">Route</span>
          </Link>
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

export default AdminSidebar;
