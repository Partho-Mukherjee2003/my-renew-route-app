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
  { name: "Overview", href: "/operator/dashboard", icon: LayoutDashboard },
  {
    name: "Assigned Requests",
    href: "/operator/requests",
    icon: ClipboardList,
  },
  { name: "Recycling", href: "/operator/recycling", icon: RefreshCcw },
  { name: "Profile", href: "/operator/profile", icon: CircleUserRound },
];

const OperatorSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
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

  const sidebarContent = (
    <>
      <Link
        href="/"
        onClick={() => setMenuOpen(false)}
        className="flex cursor-pointer items-center gap-3 px-5 pt-6"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DFBFA0] text-lg font-extrabold text-[#7A3E26]">
          R
        </span>
        <span className="leading-tight">
          <span className="block text-lg font-bold text-white">
            Renew<span className="text-[#DFBFA0]">Route</span>
          </span>
          <span className="block text-[11px] tracking-wide text-white/70 uppercase">
            Operator Dashboard
          </span>
        </span>
      </Link>

      {user && (
        <div className="mx-4 mt-6 flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3.5">
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-full border-2 border-[#DFBFA0] object-cover"
            />
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DFBFA0] text-sm font-bold text-[#7A3E26]">
              {user.name?.trim()[0]?.toUpperCase() || "O"}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/70">{user.email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-[#0C45B0] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
              Operator
            </span>
          </div>
        </div>
      )}

      <nav className="mt-6 flex-1 space-y-1 px-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium transition-colors duration-200 ${
              isActive(link.href)
                ? "bg-[#DFBFA0] text-[#2B211C]"
                : "text-white/85 hover:bg-white/10 hover:text-white"
            }`}
          >
            <link.icon size={19} aria-hidden="true" />
            {link.name}
          </Link>
        ))}
      </nav>

      <div className="space-y-1 px-3 pb-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white"
        >
          <House size={19} aria-hidden="true" />
          Back to Home
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[15px] font-medium text-[#FCA5A5] transition-colors duration-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 size={19} className="animate-spin" aria-hidden="true" />
          ) : (
            <LogOut size={19} aria-hidden="true" />
          )}
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col self-start bg-[#7A3E26] lg:flex dark:bg-[#201511]">
        {sidebarContent}
      </aside>

      <div className="sticky top-0 z-40 bg-[#7A3E26] lg:hidden dark:bg-[#201511]">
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
        aria-hidden={!menuOpen}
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
            menuOpen ? "translate-x-0" : "-translate-x-full"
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
