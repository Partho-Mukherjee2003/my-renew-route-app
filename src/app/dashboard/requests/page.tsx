"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, Loader2, MapPin, Search, Truck, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

type RequestItem = {
  _id: string;
  categoryName: string;
  estimatedKg: number;
  pricePerKg: number;
};

type PickupRequest = {
  _id: string;
  requestNumber: string;
  items: RequestItem[];
  pickupAddress: string;
  areaName: string;
  preferredDate: string;
  preferredTimeSlot: string;
  status: string;
  paymentStatus: string;
  estimatedFee: number;
  finalFee: number | null;
  operatorName: string;
  createdAt: string;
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

const statuses = [
  "",
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const MyRequestsPage = () => {
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [cancelling, setCancelling] = useState<PickupRequest | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  const loadRequests = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      params.set("sort", sort);
      const res = await apiFetch(`/api/customer/requests?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, [search, status, sort]);

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    params.set("sort", sort);

    apiFetch(`/api/customer/requests?${params.toString()}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setRequests(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load requests",
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [search, status, sort]);

  const handleCancel = async () => {
    if (!cancelling) return;
    setCancelLoading(true);
    const res = await apiFetch(
      `/api/customer/requests/${cancelling._id}/cancel`,
      { method: "PATCH" },
    );
    setCancelLoading(false);
    if (res.ok) {
      setCancelling(null);
      await loadRequests();
    }
  };

  const inputClass =
    "rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  return (
    <div className="animate-[fadeUp_0.6s_ease_both]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
            Customer Dashboard
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
            My Requests
          </h1>
          <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            Track every pickup from request to recycling.
          </p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          <Truck size={18} aria-hidden="true" />
          New Request
        </Link>
      </div>

      <div className="mt-8 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6B5D54] dark:text-[#CBB8A6]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by request number..."
            className={`${inputClass} w-full pl-11`}
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`${inputClass} cursor-pointer`}
          aria-label="Filter by status"
        >
          {statuses.map((item) => (
            <option key={item || "all"} value={item}>
              {item ? item.replaceAll("_", " ") : "All statuses"}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={`${inputClass} cursor-pointer`}
          aria-label="Sort requests"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
            />
          ))}
        </div>
      ) : error ? (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-5 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      ) : requests.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-[#E7D8C8] bg-white px-6 py-12 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <Truck
            size={38}
            className="mx-auto text-[#DFBFA0]"
            aria-hidden="true"
          />
          <p className="mt-4 font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
            No requests found
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
            Your pickup requests will appear here with their status.
          </p>
          <Link
            href="/dashboard/request-pickup"
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#7A3E26] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
          >
            Request a pickup
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((request) => (
            <article
              key={request._id}
              className="rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {request.requestNumber}
                </h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    statusStyles[request.status] ||
                    "bg-[#F7EFE6] text-[#6B5D54]"
                  }`}
                >
                  {request.status.replaceAll("_", " ")}
                </span>
                <span className="rounded-full bg-[#F7EFE6] px-3 py-1 text-xs font-bold text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
                  Payment: {request.paymentStatus}
                </span>
                <span className="ml-auto text-lg font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
                  ৳{request.finalFee ?? request.estimatedFee}
                  {request.finalFee === null && (
                    <span className="text-xs font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
                      {" "}
                      estimated
                    </span>
                  )}
                </span>
              </div>

              <p className="mt-3 text-[15px] text-[#2B211C] dark:text-[#F7EFE6]">
                {request.items
                  .map(
                    (item) => `${item.categoryName} (${item.estimatedKg} kg)`,
                  )
                  .join(" · ")}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                <span className="flex items-center gap-1.5">
                  <MapPin size={15} aria-hidden="true" />
                  {request.pickupAddress}, {request.areaName}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarClock size={15} aria-hidden="true" />
                  {new Date(request.preferredDate).toLocaleDateString()} ·{" "}
                  {request.preferredTimeSlot}
                </span>
                {request.operatorName && (
                  <span>Operator: {request.operatorName}</span>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/dashboard/requests/${request._id}`}
                  className="cursor-pointer rounded-lg bg-[#7A3E26] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
                >
                  View Details
                </Link>
                {["REQUESTED", "APPROVED", "SCHEDULED"].includes(
                  request.status,
                ) && (
                  <button
                    type="button"
                    onClick={() => setCancelling(request)}
                    className="cursor-pointer rounded-lg border border-[#FECACA] px-5 py-2.5 text-sm font-semibold text-[#991B1B] transition-colors duration-200 hover:bg-[#FEE2E2]"
                  >
                    Cancel Request
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {cancelling && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#2B211C]/60 p-4"
          onClick={() => setCancelling(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 text-center dark:bg-[#2B1B14]"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B]">
              <X size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
              Cancel {cancelling.requestNumber}?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
              The pickup will not happen. You can always create a new request
              later.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setCancelling(null)}
                className="flex-1 cursor-pointer rounded-lg border border-[#E7D8C8] px-4 py-3 text-[15px] font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
              >
                Keep Request
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={cancelLoading}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#991B1B] px-4 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelLoading && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Cancel It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRequestsPage;
