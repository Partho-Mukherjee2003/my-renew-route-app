"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  Loader2,
  MapPin,
  Phone,
  Search,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";

type RequestItem = {
  _id: string;
  categoryName: string;
  estimatedKg: number;
  actualKg: number | null;
  pricePerKg: number;
};

type PickupRequest = {
  _id: string;
  requestNumber: string;
  customerName: string;
  customerPhone: string;
  items: RequestItem[];
  pickupAddress: string;
  areaName: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions: string;
  status: string;
  paymentStatus: string;
  estimatedFee: number;
  finalFee: number | null;
  scheduledDate: string | null;
  scheduledTimeSlot: string;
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

const timeSlots = [
  "8:00 AM – 11:00 AM",
  "11:00 AM – 2:00 PM",
  "2:00 PM – 5:00 PM",
  "5:00 PM – 8:00 PM",
];

const PAGE_SIZE = 5;

const OperatorRequestsPage = () => {
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [success, setSuccess] = useState("");

  const [scheduling, setScheduling] = useState<PickupRequest | null>(null);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSlot, setScheduleSlot] = useState(timeSlots[0]);

  const [collecting, setCollecting] = useState<PickupRequest | null>(null);
  const [actualWeights, setActualWeights] = useState<Record<string, string>>(
    {},
  );
  const [proofImage, setProofImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [notes, setNotes] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const res = await apiFetch(`/api/operator/requests?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);

    apiFetch(`/api/operator/requests?${params.toString()}`)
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
  }, [search, status]);

  const sorted = [...requests].sort((a, b) => {
    if (sort === "oldest") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sort === "date") {
      return (
        new Date(a.preferredDate).getTime() -
        new Date(b.preferredDate).getTime()
      );
    }
    if (sort === "amount-high") {
      return (b.finalFee ?? b.estimatedFee) - (a.finalFee ?? a.estimatedFee);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const openSchedule = (request: PickupRequest) => {
    setScheduling(request);
    setScheduleDate(request.preferredDate.slice(0, 10));
    setScheduleSlot(request.preferredTimeSlot || timeSlots[0]);
    setActionError("");
    setSuccess("");
  };

  const handleSchedule = async () => {
    if (!scheduling) return;
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch(
        `/api/operator/requests/${scheduling._id}/schedule`,
        {
          method: "PATCH",
          body: JSON.stringify({
            scheduledDate: scheduleDate,
            scheduledTimeSlot: scheduleSlot,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to schedule");
      setSuccess(`Pickup ${scheduling.requestNumber} scheduled.`);
      toast.success("Pickup scheduled successfully.");
      setScheduling(null);
      await loadRequests();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to schedule pickup";
      setActionError(message);
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const openCollect = (request: PickupRequest) => {
    setCollecting(request);
    const weights: Record<string, string> = {};
    request.items.forEach((item) => {
      weights[item._id] = String(item.estimatedKg);
    });
    setActualWeights(weights);
    setProofImage("");
    setNotes("");
    setActionError("");
    setSuccess("");
  };

  const handleProofImage = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setActionError("Please select an image file");
      toast.error("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setActionError("Image must be smaller than 5 MB");
      toast.error("Image must be smaller than 5 MB.");
      return;
    }

    setUploadingImage(true);
    setActionError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        { method: "POST", body: formData },
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Image upload failed");
      }
      setProofImage(data.data.display_url || data.data.url);
      toast.success("Collection proof uploaded.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Image upload failed";
      setActionError(message);
      toast.error(message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCollect = async () => {
    if (!collecting) return;
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch(
        `/api/operator/requests/${collecting._id}/collect`,
        {
          method: "PATCH",
          body: JSON.stringify({
            items: collecting.items.map((item) => ({
              itemId: item._id,
              actualKg: Number(actualWeights[item._id]),
            })),
            collectionProofImage: proofImage,
            operatorNotes: notes,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to collect");
      setSuccess(
        `Request ${collecting.requestNumber} collected. Final amount ৳${data.finalFee}.`,
      );
      toast.success(`Collection recorded. Final amount ৳${data.finalFee}.`);
      setCollecting(null);
      await loadRequests();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to record collection";
      setActionError(message);
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const collectTotal = collecting
    ? collecting.items.reduce(
        (total, item) =>
          total + (Number(actualWeights[item._id]) || 0) * item.pricePerKg,
        0,
      )
    : 0;

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Operator
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Assigned Requests
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Schedule your pickups and record the actual collected weight.
      </p>

      {success && (
        <p className="mt-6 rounded-2xl bg-[#DCFCE7] px-6 py-4 text-[15px] font-medium text-[#166534]">
          {success}
        </p>
      )}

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
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search request number or customer..."
            className={`${inputClass} pl-11 dark:bg-[#2B1B14]`}
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} cursor-pointer lg:w-56 dark:bg-[#2B1B14]`}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="APPROVED">APPROVED</option>
          <option value="SCHEDULED">SCHEDULED</option>
          <option value="AWAITING_PAYMENT">AWAITING PAYMENT</option>
          <option value="PAID">PAID</option>
          <option value="COMPLETED">COMPLETED</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} cursor-pointer lg:w-56 dark:bg-[#2B1B14]`}
          aria-label="Sort requests"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="date">Pickup date</option>
          <option value="amount-high">Amount: high to low</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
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
      ) : sorted.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-[#E7D8C8] bg-white px-6 py-12 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <Truck
            size={38}
            className="mx-auto text-[#DFBFA0]"
            aria-hidden="true"
          />
          <p className="mt-4 font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
            No assigned requests
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
            When admin assigns a pickup to you, it will appear here.
          </p>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, sorted.length)} of{" "}
            {sorted.length} requests
          </p>
          <div className="mt-4 space-y-4">
            {paged.map((request) => (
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
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm text-[#6B5D54] md:grid-cols-2 dark:text-[#CBB8A6]">
                  <p className="flex items-center gap-2">
                    <UserRound size={15} aria-hidden="true" />
                    {request.customerName}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone size={15} aria-hidden="true" />
                    {request.customerPhone || "No phone"}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin size={15} aria-hidden="true" />
                    {request.pickupAddress}, {request.areaName}
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarClock size={15} aria-hidden="true" />
                    {request.scheduledDate
                      ? `Scheduled: ${new Date(
                          request.scheduledDate,
                        ).toLocaleDateString()}, ${request.scheduledTimeSlot}`
                      : `Preferred: ${new Date(
                          request.preferredDate,
                        ).toLocaleDateString()}, ${request.preferredTimeSlot}`}
                  </p>
                </div>

                <p className="mt-3 text-[15px] text-[#2B211C] dark:text-[#F7EFE6]">
                  {request.items
                    .map(
                      (item) =>
                        `${item.categoryName} (${
                          item.actualKg ?? item.estimatedKg
                        } kg)`,
                    )
                    .join(" · ")}
                </p>
                {request.instructions && (
                  <p className="mt-2 rounded-xl bg-[#F7EFE6] px-4 py-3 text-sm text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
                    Customer instructions: {request.instructions}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/operator/requests/${request._id}`}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#7A3E26] px-5 py-2.5 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:hover:bg-[#201511]"
                  >
                    <Eye size={16} aria-hidden="true" />
                    View Details
                  </Link>
                  {["APPROVED", "SCHEDULED"].includes(request.status) && (
                    <button
                      type="button"
                      onClick={() => openSchedule(request)}
                      className="cursor-pointer rounded-lg border border-[#0C45B0] px-5 py-2.5 text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:bg-[#DBEAFE] dark:border-[#8FB3FF] dark:text-[#8FB3FF]"
                    >
                      {request.status === "SCHEDULED"
                        ? "Change Schedule"
                        : "Confirm Schedule"}
                    </button>
                  )}
                  {request.status === "SCHEDULED" && (
                    <button
                      type="button"
                      onClick={() => openCollect(request)}
                      className="cursor-pointer rounded-lg bg-[#7A3E26] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
                    >
                      Record Collection
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E7D8C8] bg-white text-[#7A3E26] transition-colors duration-200 hover:bg-[#F7EFE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    aria-current={
                      pageNumber === currentPage ? "page" : undefined
                    }
                    className={`h-11 w-11 cursor-pointer rounded-lg text-sm font-bold transition-colors duration-200 ${
                      pageNumber === currentPage
                        ? "bg-[#0C45B0] text-white"
                        : "border border-[#E7D8C8] bg-white text-[#7A3E26] hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E7D8C8] bg-white text-[#7A3E26] transition-colors duration-200 hover:bg-[#F7EFE6] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}

      {scheduling && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setScheduling(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  Confirm Schedule
                </h2>
                <button
                  type="button"
                  onClick={() => setScheduling(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                {scheduling.requestNumber} · {scheduling.customerName} ·{" "}
                {scheduling.pickupAddress}, {scheduling.areaName}
              </p>

              {actionError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {actionError}
                </p>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="schedule-date"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Pickup date
                  </label>
                  <input
                    id="schedule-date"
                    type="date"
                    required
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="schedule-slot"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Time slot
                  </label>
                  <select
                    id="schedule-slot"
                    value={scheduleSlot}
                    onChange={(e) => setScheduleSlot(e.target.value)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSchedule}
                disabled={actionLoading || !scheduleDate}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {actionLoading ? "Saving..." : "Confirm Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}

      {collecting && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setCollecting(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  Record Collection
                </h2>
                <button
                  type="button"
                  onClick={() => setCollecting(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                {collecting.requestNumber} · Enter the actual weight you
                collected. The final amount is calculated automatically.
              </p>

              {actionError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {actionError}
                </p>
              )}

              <div className="mt-5 space-y-4">
                {collecting.items.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-2xl bg-[#F7EFE6] p-4 dark:bg-[#201511]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                        {item.categoryName}
                      </p>
                      <p className="text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                        ৳{item.pricePerKg}/kg · estimated {item.estimatedKg} kg
                      </p>
                    </div>
                    <label className="mt-3 block">
                      <span className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                        Actual weight (kg)
                      </span>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        required
                        value={actualWeights[item._id] || ""}
                        onChange={(e) =>
                          setActualWeights((prev) => ({
                            ...prev,
                            [item._id]: e.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </label>
                  </div>
                ))}

                <div>
                  <span className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Collection proof image (optional)
                  </span>
                  {proofImage ? (
                    <div className="relative overflow-hidden rounded-2xl">
                      <span className="relative block h-44 w-full">
                        <Image
                          src={proofImage}
                          alt="Collection proof"
                          fill
                          sizes="(max-width: 640px) 100vw, 448px"
                          className="object-cover"
                        />
                      </span>
                      <button
                        type="button"
                        onClick={() => setProofImage("")}
                        aria-label="Remove image"
                        className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2B211C]/70 text-white transition-colors duration-200 hover:bg-[#991B1B]"
                      >
                        <X size={17} aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <label
                      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#DFBFA0] bg-[#F7EFE6] px-6 py-8 text-center transition-colors duration-200 hover:border-[#7A3E26] dark:border-[#4A3328] dark:bg-[#201511] dark:hover:border-[#DFBFA0] ${
                        uploadingImage ? "pointer-events-none opacity-60" : ""
                      }`}
                    >
                      {uploadingImage ? (
                        <Loader2
                          size={28}
                          className="animate-spin text-[#7A3E26] dark:text-[#DFBFA0]"
                          aria-hidden="true"
                        />
                      ) : (
                        <ImagePlus
                          size={28}
                          className="text-[#7A3E26] dark:text-[#DFBFA0]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                        {uploadingImage
                          ? "Uploading to ImgBB..."
                          : "Click to upload proof image"}
                      </span>
                      <span className="text-xs text-[#6B5D54] dark:text-[#CBB8A6]">
                        JPG or PNG, up to 5 MB
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleProofImage(e.target.files?.[0])}
                      />
                    </label>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="operator-notes"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Notes (optional)
                  </label>
                  <textarea
                    id="operator-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Anything about this collection..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#F7EFE6] px-5 py-4 dark:bg-[#201511]">
                <span className="text-sm font-semibold text-[#6B5D54] dark:text-[#CBB8A6]">
                  Final amount
                </span>
                <span className="text-xl font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
                  ৳{collectTotal}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCollect}
                disabled={actionLoading || uploadingImage}
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {actionLoading ? "Saving..." : "Save Collection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperatorRequestsPage;
