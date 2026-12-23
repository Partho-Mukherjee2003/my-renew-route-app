"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CircleCheckBig,
  ClipboardList,
  Hourglass,
  Recycle,
  Truck,
  Wallet,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const stats = [
  { label: "Total Requests", value: "0", icon: ClipboardList },
  { label: "Pending Requests", value: "0", icon: Hourglass },
  { label: "Scheduled Pickups", value: "0", icon: CalendarClock },
  { label: "Completed Collections", value: "0", icon: CircleCheckBig },
  { label: "Total Waste Collected", value: "0 kg", icon: Recycle },
  { label: "Total Amount Paid", value: "৳0", icon: Wallet },
];

const DashboardPage = () => {
  const { data: session } = authClient.useSession();
  const firstName = session?.user?.name?.split(" ")[0] || "there";

  return (
    <div className="animate-[fadeUp_0.6s_ease_both]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
            Customer Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
            Hello, {firstName}
          </h1>
          <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            Here is what is happening with your waste pickups.
          </p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          <Truck size={18} aria-hidden="true" />
          Request Waste Pickup
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="animate-[fadeUp_0.6s_ease_both] rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DFBFA0]/50 text-[#7A3E26] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]">
              <stat.icon size={22} aria-hidden="true" />
            </span>
            <p className="mt-4 text-3xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
              {stat.value}
            </p>
            <p className="mt-1 text-sm font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Recent Requests
          </h2>
          <Link
            href="/dashboard/requests"
            className="cursor-pointer text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF] dark:hover:text-[#F0D9BE]"
          >
            View all
          </Link>
        </div>
        <div className="mt-6 rounded-2xl bg-[#F7EFE6] px-6 py-10 text-center dark:bg-[#201511]">
          <Truck
            size={36}
            className="mx-auto text-[#DFBFA0]"
            aria-hidden="true"
          />
          <p className="mt-4 font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
            No pickup requests yet
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
            Your first request will appear here with its status, weight and
            payment details.
          </p>
          <Link
            href="/dashboard/request-pickup"
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#7A3E26] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
          >
            Request your first pickup
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
