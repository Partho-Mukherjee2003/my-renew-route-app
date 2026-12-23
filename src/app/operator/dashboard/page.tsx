"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CalendarClock,
  CircleCheckBig,
  ClipboardList,
  Recycle,
  Sparkles,
  Truck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

type RecentRequest = {
  _id: string;
  requestNumber: string;
  customerName: string;
  areaName: string;
  status: string;
  estimatedFee: number;
  finalFee: number | null;
};

type OperatorStats = {
  totalAssigned: number;
  newAssigned: number;
  scheduled: number;
  collected: number;
  completed: number;
  totalCollectedKg: number;
  categoryStats: { _id: string; totalKg: number }[];
  recentRequests: RecentRequest[];
};

const chartColors = [
  "#0C45B0",
  "#7A3E26",
  "#DFBFA0",
  "#2F7D4F",
  "#C96F2E",
  "#5B8DEF",
  "#8A5A3B",
  "#3E9B6B",
];

const statusStyles: Record<string, string> = {
  APPROVED: "bg-[#DBEAFE] text-[#0C45B0]",
  SCHEDULED: "bg-[#DBEAFE] text-[#0C45B0]",
  AWAITING_PAYMENT: "bg-[#FFEDD5] text-[#9A3412]",
  PAID: "bg-[#DCFCE7] text-[#166534]",
  COMPLETED: "bg-[#DCFCE7] text-[#166534]",
};

const OperatorDashboardPage = () => {
  const { data: session } = authClient.useSession();
  const firstName = session?.user?.name?.split(" ")[0] || "Operator";
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/operator/stats")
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
      label: "Total Assigned",
      value: String(stats?.totalAssigned ?? 0),
      icon: ClipboardList,
    },
    {
      label: "New Assigned",
      value: String(stats?.newAssigned ?? 0),
      icon: Sparkles,
    },
    {
      label: "Scheduled Pickups",
      value: String(stats?.scheduled ?? 0),
      icon: CalendarClock,
    },
    { label: "Collected", value: String(stats?.collected ?? 0), icon: Truck },
    {
      label: "Completed",
      value: String(stats?.completed ?? 0),
      icon: CircleCheckBig,
    },
    {
      label: "Total Collected Weight",
      value: `${stats?.totalCollectedKg ?? 0} kg`,
      icon: Recycle,
    },
  ];

  const categoryData = (stats?.categoryStats || []).map((item) => ({
    name: item._id,
    kg: item.totalKg,
  }));

  const collectionData = [
    { name: "New", value: stats?.newAssigned || 0 },
    { name: "Scheduled", value: stats?.scheduled || 0 },
    { name: "Collected", value: stats?.collected || 0 },
    { name: "Completed", value: stats?.completed || 0 },
  ];

  const chartCard =
    "rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]";

  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Operator Dashboard
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Hello, {firstName}
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Your assigned pickups and collection summary.
      </p>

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
            style={{ animationDelay: `${i * 60}ms` }}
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

      <div className="mt-8 grid gap-5 xl:grid-cols-2">
        <div className={chartCard}>
          <h2 className="text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Collection Statistics
          </h2>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={collectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" name="Requests" radius={[6, 6, 0, 0]}>
                  {collectionData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={chartColors[index % chartColors.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={chartCard}>
          <h2 className="text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Waste by Category (kg)
          </h2>
          {categoryData.length === 0 ? (
            <p className="flex h-[260px] items-center justify-center text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
              No collected waste yet
            </p>
          ) : (
            <div className="mt-4 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="kg"
                    nameKey="name"
                    outerRadius={90}
                    label
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className={`mt-8 ${chartCard}`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Assigned Requests
          </h2>
          <Link
            href="/operator/requests"
            className="cursor-pointer text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF]"
          >
            View all
          </Link>
        </div>
        {!stats || stats.recentRequests.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-[#F7EFE6] px-6 py-10 text-center text-[15px] text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
            No assigned requests yet.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {stats.recentRequests.map((request) => (
              <Link
                key={request._id}
                href="/operator/requests"
                className="flex cursor-pointer flex-col gap-2 rounded-2xl bg-[#F7EFE6] px-5 py-4 transition-colors duration-200 hover:bg-[#DFBFA0]/50 sm:flex-row sm:items-center dark:bg-[#201511] dark:hover:bg-[#2B1B14]"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                    {request.requestNumber}
                  </p>
                  <p className="text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    {request.customerName} · {request.areaName}
                  </p>
                </div>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                    statusStyles[request.status] || "bg-white text-[#6B5D54]"
                  }`}
                >
                  {request.status.replaceAll("_", " ")}
                </span>
                <p className="font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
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

export default OperatorDashboardPage;
