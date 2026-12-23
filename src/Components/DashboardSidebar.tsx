"use client";

import { useState } from "react";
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
  Menu,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const links = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Request Pickup", href: "/dashboard/request-pickup", icon: Truck },
  { name: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
  { name: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { name: "Profile", href: "/dashboard/profile", icon: UserRound },
];

const DashboardSidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await authClient.signOut();
    setLoggingOut(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const sidebarContent = (
    <>
      <Link
        href="/"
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
            Customer Dashboard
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
              {user.name?.trim()[0]?.toUpperCase() || "U"}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{user.name}</p>
            <p className="truncate text-xs text-white/70">{user.email}</p>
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
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-[#7A3E26] lg:flex dark:bg-[#201511]">
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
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
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle dashboard menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors duration-200 hover:bg-white/20"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {menuOpen && (
          <div className="flex max-h-[calc(100vh-64px)] flex-col overflow-y-auto pb-4 [animation:menuSlide_0.25s_ease-out]">
            {sidebarContent}
          </div>
        )}
      </div>
    </>
  );
};

export default DashboardSidebar;
