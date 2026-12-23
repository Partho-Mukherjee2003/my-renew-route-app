"use client";

import {
  CalendarClock,
  CircleCheckBig,
  ClipboardList,
  Hourglass,
  Recycle,
  RefreshCcw,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const stats = [
  { label: "Total Customers", value: "0", icon: Users },
  { label: "Total Operators", value: "0", icon: UserCog },
  { label: "Collection Requests", value: "0", icon: ClipboardList },
  { label: "Pending Requests", value: "0", icon: Hourglass },
  { label: "Scheduled Pickups", value: "0", icon: CalendarClock },
  { label: "Completed Requests", value: "0", icon: CircleCheckBig },
  { label: "Total Waste Collected", value: "0 kg", icon: Truck },
  { label: "Total Recycled Waste", value: "0 kg", icon: RefreshCcw },
  { label: "Total Revenue", value: "৳0", icon: Wallet },
];

const AdminDashboardPage = () => {
  const { data: session } = authClient.useSession();
  const firstName = session?.user?.name?.split(" ")[0] || "Admin";

  return (
    <div className="animate-[fadeUp_0.6s_ease_both]">
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Admin Dashboard
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Hello, {firstName}
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        The whole RenewRoute platform at a glance.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="animate-[fadeUp_0.6s_ease_both] rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
            style={{ animationDelay: `${i * 60}ms` }}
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
        <h2 className="text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
          Platform Activity
        </h2>
        <div className="mt-6 rounded-2xl bg-[#F7EFE6] px-6 py-10 text-center dark:bg-[#201511]">
          <Recycle
            size={36}
            className="mx-auto text-[#DFBFA0]"
            aria-hidden="true"
          />
          <p className="mt-4 font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
            No collection activity yet
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
            Charts for monthly requests, revenue and recycling will appear here
            once real requests start coming in.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
