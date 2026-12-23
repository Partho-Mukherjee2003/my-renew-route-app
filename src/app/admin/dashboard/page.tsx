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
  Hourglass,
  Recycle,
  Truck,
  UserRound,
  Users,
  Wallet,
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

type AdminStats = {
  totalCustomers: number;
  totalOperators: number;
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteCollected: number;
  totalRecycled: number;
  totalNonRecycled: number;
  totalRevenue: number;
  categoryStats: { _id: string; totalKg: number }[];
  monthlyRequests: {
    _id: { year: number; month: number };
    requests: number;
  }[];
  monthlyRevenue: {
    _id: { year: number; month: number };
    revenue: number;
  }[];
  areaStats: { _id: string; requests: number; revenue: number }[];
  centerStats: { _id: string; recycledKg: number }[];
  statusStats: { _id: string; count: number }[];
  recentRequests: RecentRequest[];
};

const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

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
  REQUESTED: "bg-[#FEF3C7] text-[#92400E]",
  APPROVED: "bg-[#DBEAFE] text-[#0C45B0]",
  SCHEDULED: "bg-[#DBEAFE] text-[#0C45B0]",
  AWAITING_PAYMENT: "bg-[#FFEDD5] text-[#9A3412]",
  PAID: "bg-[#DCFCE7] text-[#166534]",
  COMPLETED: "bg-[#DCFCE7] text-[#166534]",
  REJECTED: "bg-[#FEE2E2] text-[#991B1B]",
  CANCELLED: "bg-[#FEE2E2] text-[#991B1B]",
};

const AdminDashboardPage = () => {
  const { data: session } = authClient.useSession();
  const firstName = session?.user?.name?.split(" ")[0] || "Admin";
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/admin/stats")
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
      label: "Total Customers",
      value: String(stats?.totalCustomers ?? 0),
      icon: Users,
    },
    {
      label: "Total Operators",
      value: String(stats?.totalOperators ?? 0),
      icon: UserRound,
    },
    {
      label: "Collection Requests",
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
      label: "Completed Requests",
      value: String(stats?.completedRequests ?? 0),
      icon: CircleCheckBig,
    },
    {
      label: "Total Waste Collected",
      value: `${stats?.totalWasteCollected ?? 0} kg`,
      icon: Truck,
    },
    {
      label: "Total Recycled Waste",
      value: `${stats?.totalRecycled ?? 0} kg`,
      icon: Recycle,
    },
    {
      label: "Total Revenue",
      value: `৳${stats?.totalRevenue ?? 0}`,
      icon: Wallet,
    },
  ];

  const monthlyData = (stats?.monthlyRequests || []).map((item) => ({
    month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
    requests: item.requests,
    revenue:
      stats?.monthlyRevenue.find(
        (r) => r._id.year === item._id.year && r._id.month === item._id.month,
      )?.revenue || 0,
  }));

  const categoryData = (stats?.categoryStats || []).map((item) => ({
    name: item._id,
    kg: item.totalKg,
  }));

  const statusData = (stats?.statusStats || []).map((item) => ({
    name: item._id.replaceAll("_", " "),
    value: item.count,
  }));

  const recyclingData = [
    { name: "Recycled", value: stats?.totalRecycled || 0 },
    { name: "Non-recycled", value: stats?.totalNonRecycled || 0 },
  ];

  const chartCard =
    "rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]";
  const chartTitle = "text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]";
  const emptyText =
    "flex h-[240px] items-center justify-center text-sm text-[#6B5D54] dark:text-[#CBB8A6]";

  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Admin Dashboard
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Hello, {firstName}
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Here is what is happening on RenewRoute.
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
          <h2 className={chartTitle}>Monthly Collection Requests</h2>
          {monthlyData.length === 0 ? (
            <p className={emptyText}>No data yet</p>
          ) : (
            <div className="mt-4 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="requests"
                    name="Requests"
                    fill="#0C45B0"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={chartCard}>
          <h2 className={chartTitle}>Monthly Revenue (৳)</h2>
          {monthlyData.length === 0 ? (
            <p className={emptyText}>No data yet</p>
          ) : (
            <div className="mt-4 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#7A3E26"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={chartCard}>
          <h2 className={chartTitle}>Waste by Category (kg)</h2>
          {categoryData.length === 0 ? (
            <p className={emptyText}>No collected waste yet</p>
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

        <div className={chartCard}>
          <h2 className={chartTitle}>Recycled vs Non-recycled (kg)</h2>
          {recyclingData.every((item) => item.value === 0) ? (
            <p className={emptyText}>No recycling records yet</p>
          ) : (
            <div className="mt-4 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={recyclingData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={90}
                    label
                  >
                    <Cell fill="#2F7D4F" />
                    <Cell fill="#C96F2E" />
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={chartCard}>
          <h2 className={chartTitle}>Request Status</h2>
          {statusData.length === 0 ? (
            <p className={emptyText}>No requests yet</p>
          ) : (
            <div className="mt-4 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    fontSize={11}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="value" name="Requests" radius={[6, 6, 0, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={chartCard}>
          <h2 className={chartTitle}>Area-wise Requests</h2>
          {!stats || stats.areaStats.length === 0 ? (
            <p className={emptyText}>No requests yet</p>
          ) : (
            <div className="mt-4 space-y-3">
              {stats.areaStats.map((area) => (
                <div
                  key={area._id}
                  className="flex items-center justify-between rounded-2xl bg-[#F7EFE6] px-5 py-3.5 dark:bg-[#201511]"
                >
                  <p className="font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    {area._id}
                  </p>
                  <p className="text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    {area.requests} request · ৳{area.revenue}
                  </p>
                </div>
              ))}
            </div>
          )}
          {stats && stats.centerStats.length > 0 && (
            <>
              <h3 className="mt-6 font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                Recycling Centers
              </h3>
              <div className="mt-3 space-y-3">
                {stats.centerStats.map((center) => (
                  <div
                    key={center._id}
                    className="flex items-center justify-between rounded-2xl bg-[#F7EFE6] px-5 py-3.5 dark:bg-[#201511]"
                  >
                    <p className="font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                      {center._id}
                    </p>
                    <p className="text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                      {center.recycledKg} kg recycled
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className={`mt-8 ${chartCard}`}>
        <div className="flex items-center justify-between gap-4">
          <h2 className={chartTitle}>Recent Requests</h2>
          <Link
            href="/admin/requests"
            className="cursor-pointer text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF]"
          >
            View all
          </Link>
        </div>
        {!stats || stats.recentRequests.length === 0 ? (
          <p className="mt-6 rounded-2xl bg-[#F7EFE6] px-6 py-10 text-center text-[15px] text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
            No requests yet.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {stats.recentRequests.map((request) => (
              <div
                key={request._id}
                className="flex flex-col gap-2 rounded-2xl bg-[#F7EFE6] px-5 py-4 sm:flex-row sm:items-center dark:bg-[#201511]"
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
