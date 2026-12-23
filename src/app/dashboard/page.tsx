"use client";

import { useEffect, useState } from "react";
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
import { apiFetch } from "@/lib/api";

type RecentRequest = {
  _id: string;
  requestNumber: string;
  items: {
    categoryName: string;
    estimatedKg: number;
    actualKg: number | null;
  }[];
  areaName: string;
  status: string;
  paymentStatus: string;
  estimatedFee: number;
  finalFee: number | null;
  createdAt: string;
};

type DashboardStats = {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteCollected: number;
  totalAmountPaid: number;
  statusCounts: Record<string, number>;
  recentRequests: RecentRequest[];
};

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-[#FEF3C7] text-[#92400E]",
  APPROVED: "bg-[#DBEAFE] text-[#0C45B0]",
  SCHEDULED: "bg-[#DBEAFE] text-[#0C45B0]",
  COLLECTED: "bg-[#FFEDD5] text-[#9A3412]",
  AWAITING_PAYMENT: "bg-[#FFEDD5] text-[#9A3412]",
  PAID: "bg-[#DCFCE7] text-[#166534]",
  COMPLETED: "bg-[#DCFCE7] text-[#166534]",
  REJECTED: "bg-[#FEE2E2] text-[#991B1B]",
  CANCELLED: "bg-[#FEE2E2] text-[#991B1B]",
};

const DashboardPage = () => {
  const { data: session } = authClient.useSession();
  const firstName = session?.user?.name?.split(" ")[0] || "there";
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/customer/stats")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setStats(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Failed to load stats");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const statCards = [
    {
      label: "Total Requests",
      value: String(stats?.totalRequests ?? 0),
      icon: ClipboardList,
    },
    {
      label: "Pending Requests",
      value: String(stats?.pendingRequests ?? 0),
      icon: Hourglass,
    },
    {
      label: "Scheduled Pickups",
      value: String(stats?.scheduledPickups ?? 0),
      icon: CalendarClock,
    },
    {
      label: "Completed Collections",
      value: String(stats?.completedCollections ?? 0),
      icon: CircleCheckBig,
    },
    {
      label: "Total Waste Collected",
      value: `${stats?.totalWasteCollected ?? 0} kg`,
      icon: Recycle,
    },
    {
      label: "Total Amount Paid",
      value: `৳${stats?.totalAmountPaid ?? 0}`,
      icon: Wallet,
    },
  ];

  return (
    <div>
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

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-4 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((stat, i) => (
          <div
            key={stat.label}
            className="animate-[fadeUp_0.6s_ease_both] rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DFBFA0]/50 text-[#7A3E26] dark:bg-[#7A3E26]/40 dark:text-[#DFBFA0]">
              <stat.icon size={22} aria-hidden="true" />
            </span>
            {loading ? (
              <div className="mt-4 h-9 w-20 animate-pulse rounded-lg bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
            ) : (
              <p className="mt-4 text-3xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                {stat.value}
              </p>
            )}
            <p className="mt-1 text-sm font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {stats && Object.keys(stats.statusCounts).length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2.5">
          {Object.entries(stats.statusCounts).map(([status, count]) => (
            <span
              key={status}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                statusStyles[status] || "bg-[#F7EFE6] text-[#6B5D54]"
              }`}
            >
              {status.replaceAll("_", " ")}: {count}
            </span>
          ))}
        </div>
      )}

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

        {loading ? (
          <div className="mt-6 space-y-3">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-2xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
              />
            ))}
          </div>
        ) : !stats || stats.recentRequests.length === 0 ? (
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
        ) : (
          <div className="mt-6 space-y-3">
            {stats.recentRequests.map((request) => (
              <Link
                key={request._id}
                href={`/dashboard/requests/${request._id}`}
                className="flex cursor-pointer flex-col gap-3 rounded-2xl bg-[#F7EFE6] px-5 py-4 transition-colors duration-200 hover:bg-[#DFBFA0]/50 sm:flex-row sm:items-center dark:bg-[#201511] dark:hover:bg-[#2B1B14]"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                    {request.requestNumber}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    {request.items
                      .map(
                        (item) =>
                          `${item.categoryName} (${
                            item.actualKg ?? item.estimatedKg
                          } kg)`,
                      )
                      .join(" · ")}{" "}
                    · {request.areaName}
                  </p>
                </div>
                <span
                  className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                    statusStyles[request.status] || "bg-white text-[#6B5D54]"
                  }`}
                >
                  {request.status.replaceAll("_", " ")}
                </span>
                <p className="shrink-0 font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
                  ৳{request.finalFee ?? request.estimatedFee}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
