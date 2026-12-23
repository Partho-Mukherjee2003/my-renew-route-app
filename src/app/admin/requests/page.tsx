"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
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
  recyclableKg: number | null;
  nonRecyclableKg: number | null;
  pricePerKg: number;
  description: string;
  image: string;
  recyclingStatus: string;
};

type PickupRequest = {
  _id: string;
  requestNumber: string;
  customerName: string;
  customerEmail: string;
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
  operatorId: string | null;
  operatorName: string;
  rejectionReason: string;
  scheduledDate: string | null;
  scheduledTimeSlot: string;
  collectedAt: string | null;
  collectionProofImage: string;
  operatorNotes: string;
  recyclingCenterName: string;
  processingNotes: string;
  createdAt: string;
};

type Operator = {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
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

const PAGE_SIZE = 5;

const AdminRequestsPage = () => {
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [approving, setApproving] = useState<PickupRequest | null>(null);
  const [operatorId, setOperatorId] = useState("");
  const [rejecting, setRejecting] = useState<PickupRequest | null>(null);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState<PickupRequest | null>(null);
  const [viewing, setViewing] = useState<PickupRequest | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      if (paymentStatus) params.set("paymentStatus", paymentStatus);
      const res = await apiFetch(`/api/admin/requests?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load");
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus]);

  useEffect(() => {
    let ignore = false;
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);

    Promise.all([
      apiFetch(`/api/admin/requests?${params.toString()}`).then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      }),
      apiFetch("/api/admin/operators").then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      }),
    ])
      .then(([requestData, operatorData]) => {
        if (ignore) return;
        setRequests(requestData);
        setOperators(operatorData.filter((op: Operator) => op.isActive));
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
  }, [search, status, paymentStatus]);

  const sorted = [...requests].sort((a, b) => {
    if (sort === "oldest") {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sort === "amount-high") {
      return (b.finalFee ?? b.estimatedFee) - (a.finalFee ?? a.estimatedFee);
    }
    if (sort === "amount-low") {
      return (a.finalFee ?? a.estimatedFee) - (b.finalFee ?? b.estimatedFee);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = sorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const openApprove = (request: PickupRequest) => {
    setApproving(request);
    setOperatorId(request.operatorId || operators[0]?._id || "");
    setActionError("");
    setSuccess("");
  };

  const handleApprove = async () => {
    if (!approving) return;
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch(
        `/api/admin/requests/${approving._id}/approve`,
        {
          method: "PATCH",
          body: JSON.stringify({ operatorId }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to approve");
      setSuccess(`Request ${approving.requestNumber} approved and assigned.`);
      toast.success("Request approved and operator assigned.");
      setApproving(null);
      await loadRequests();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to approve request";
      setActionError(message);
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejecting) return;
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch(
        `/api/admin/requests/${rejecting._id}/reject`,
        {
          method: "PATCH",
          body: JSON.stringify({ reason }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to reject");
      setSuccess(`Request ${rejecting.requestNumber} rejected.`);
      toast.success("Request rejected.");
      setRejecting(null);
      setReason("");
      await loadRequests();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to reject request";
      setActionError(message);
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelling) return;
    setActionLoading(true);
    setActionError("");
    try {
      const res = await apiFetch(
        `/api/admin/requests/${cancelling._id}/cancel`,
        { method: "PATCH" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to cancel");
      setSuccess(`Request ${cancelling.requestNumber} cancelled.`);
      toast.success("Request cancelled.");
      setCancelling(null);
      await loadRequests();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to cancel request";
      setActionError(message);
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const inputClass =
    "rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Admin
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Collection Requests
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Approve requests, assign operators, or reject with a reason.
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
            className={`${inputClass} w-full pl-11`}
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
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
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} cursor-pointer`}
          aria-label="Filter by payment status"
        >
          <option value="">All payments</option>
          <option value="UNPAID">UNPAID</option>
          <option value="PENDING">PENDING</option>
          <option value="PAID">PAID</option>
          <option value="FAILED">FAILED</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} cursor-pointer`}
          aria-label="Sort requests"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="amount-high">Amount: high to low</option>
          <option value="amount-low">Amount: low to high</option>
        </select>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((item) => (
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
        <p className="mt-6 rounded-2xl bg-white px-6 py-12 text-center text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
          No collection requests found.
        </p>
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
                    <Mail size={15} aria-hidden="true" />
                    {request.customerEmail}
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
                    {new Date(
                      request.preferredDate,
                    ).toLocaleDateString()} · {request.preferredTimeSlot}
                  </p>
                  <p>
                    Operator:{" "}
                    <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                      {request.operatorName || "Not assigned"}
                    </strong>
                  </p>
                </div>

                <p className="mt-3 text-[15px] text-[#2B211C] dark:text-[#F7EFE6]">
                  {request.items
                    .map(
                      (item) =>
                        `${item.categoryName} (${item.actualKg ?? item.estimatedKg} kg)`,
                    )
                    .join(" · ")}
                </p>
                {request.instructions && (
                  <p className="mt-2 rounded-xl bg-[#F7EFE6] px-4 py-3 text-sm text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
                    Instructions: {request.instructions}
                  </p>
                )}
                {request.status === "REJECTED" && request.rejectionReason && (
                  <p className="mt-2 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]">
                    Rejection reason: {request.rejectionReason}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setViewing(request)}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#7A3E26] px-5 py-2.5 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:hover:bg-[#201511]"
                  >
                    <Eye size={16} aria-hidden="true" />
                    View Details
                  </button>
                  {["REQUESTED", "APPROVED", "SCHEDULED"].includes(
                    request.status,
                  ) && (
                    <>
                      <button
                        type="button"
                        onClick={() => openApprove(request)}
                        className="cursor-pointer rounded-lg bg-[#0C45B0] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
                      >
                        {request.operatorId
                          ? "Reassign Operator"
                          : "Approve & Assign"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRejecting(request);
                          setReason("");
                          setActionError("");
                          setSuccess("");
                        }}
                        className="cursor-pointer rounded-lg border border-[#FECACA] px-5 py-2.5 text-sm font-semibold text-[#991B1B] transition-colors duration-200 hover:bg-[#FEE2E2]"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCancelling(request);
                          setActionError("");
                          setSuccess("");
                        }}
                        className="cursor-pointer rounded-lg bg-[#FEE2E2] px-5 py-2.5 text-sm font-semibold text-[#991B1B] transition-colors duration-200 hover:bg-[#FECACA]"
                      >
                        Cancel Request
                      </button>
                    </>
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

      {viewing && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setViewing(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 dark:bg-[#2B1B14]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {viewing.requestNumber} · Details
                </h2>
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                <p>
                  <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                    Customer:
                  </strong>{" "}
                  {viewing.customerName} · {viewing.customerEmail} ·{" "}
                  {viewing.customerPhone || "No phone"}
                </p>
                <p>
                  <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                    Address:
                  </strong>{" "}
                  {viewing.pickupAddress}, {viewing.areaName}
                </p>
                <p>
                  <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                    Status:
                  </strong>{" "}
                  {viewing.status.replaceAll("_", " ")} · Payment:{" "}
                  {viewing.paymentStatus} · Amount: ৳
                  {viewing.finalFee ?? viewing.estimatedFee}
                </p>
                <p>
                  <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                    Operator:
                  </strong>{" "}
                  {viewing.operatorName || "Not assigned"}
                  {viewing.scheduledDate &&
                    ` · Scheduled: ${new Date(viewing.scheduledDate).toLocaleDateString()}, ${viewing.scheduledTimeSlot}`}
                  {viewing.collectedAt &&
                    ` · Collected: ${new Date(viewing.collectedAt).toLocaleDateString()}`}
                </p>

                <div className="space-y-3">
                  {viewing.items.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-2xl bg-[#F7EFE6] p-4 dark:bg-[#201511]"
                    >
                      <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                        {item.categoryName} · ৳{item.pricePerKg}/kg ·{" "}
                        {item.recyclingStatus}
                      </p>
                      <p className="mt-1">
                        Estimated {item.estimatedKg} kg
                        {item.actualKg != null &&
                          ` · Actual ${item.actualKg} kg`}
                        {item.recyclableKg != null &&
                          ` · Recyclable ${item.recyclableKg} kg`}
                        {item.nonRecyclableKg != null &&
                          ` · Non-recyclable ${item.nonRecyclableKg} kg`}
                      </p>
                      {item.description && (
                        <p className="mt-1">{item.description}</p>
                      )}
                      {item.image && (
                        <span className="relative mt-3 block h-44 w-full overflow-hidden rounded-2xl">
                          <Image
                            src={item.image}
                            alt={`${item.categoryName} waste`}
                            fill
                            sizes="(max-width: 640px) 100vw, 600px"
                            className="object-cover"
                          />
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {viewing.collectionProofImage && (
                  <div>
                    <p className="mb-2 font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                      Collection proof
                    </p>
                    <span className="relative block h-52 w-full overflow-hidden rounded-2xl">
                      <Image
                        src={viewing.collectionProofImage}
                        alt="Collection proof"
                        fill
                        sizes="(max-width: 640px) 100vw, 600px"
                        className="object-cover"
                      />
                    </span>
                  </div>
                )}
                {viewing.operatorNotes && (
                  <p>
                    <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                      Operator notes:
                    </strong>{" "}
                    {viewing.operatorNotes}
                  </p>
                )}
                {viewing.recyclingCenterName && (
                  <p>
                    <strong className="text-[#2B211C] dark:text-[#F7EFE6]">
                      Recycling center:
                    </strong>{" "}
                    {viewing.recyclingCenterName}
                    {viewing.processingNotes && ` · ${viewing.processingNotes}`}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {approving && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setApproving(null)}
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
                  Assign Operator
                </h2>
                <button
                  type="button"
                  onClick={() => setApproving(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                Request {approving.requestNumber} · {approving.customerName} ·{" "}
                {approving.areaName}
              </p>
              {actionError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {actionError}
                </p>
              )}
              {operators.length === 0 ? (
                <p className="mt-5 rounded-xl bg-[#FEF3C7] px-4 py-3 text-sm font-medium text-[#92400E]">
                  No active operators. Create an operator first.
                </p>
              ) : (
                <select
                  value={operatorId}
                  onChange={(e) => setOperatorId(e.target.value)}
                  className={`${inputClass} mt-5 w-full cursor-pointer dark:bg-[#201511]`}
                  aria-label="Select operator"
                >
                  {operators.map((operator) => (
                    <option key={operator._id} value={operator._id}>
                      {operator.name} ({operator.email})
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={handleApprove}
                disabled={actionLoading || operators.length === 0}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {actionLoading ? "Assigning..." : "Approve & Assign"}
              </button>
            </div>
          </div>
        </div>
      )}

      {rejecting && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setRejecting(null)}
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
                  Reject Request
                </h2>
                <button
                  type="button"
                  onClick={() => setRejecting(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                Request {rejecting.requestNumber}. The customer will see your
                reason.
              </p>
              {actionError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {actionError}
                </p>
              )}
              <textarea
                required
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why is this request being rejected?"
                className={`${inputClass} mt-5 w-full resize-none dark:bg-[#201511]`}
              />
              <button
                type="button"
                onClick={handleReject}
                disabled={actionLoading || !reason.trim()}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#991B1B] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {actionLoading ? "Rejecting..." : "Reject Request"}
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelling && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setCancelling(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md animate-[fadeUp_0.35s_ease_both] rounded-3xl bg-white p-7 dark:bg-[#2B1B14]"
            >
              <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                Cancel this request?
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                Request {cancelling.requestNumber} will be cancelled. The
                customer and operator will be notified.
              </p>
              {actionError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {actionError}
                </p>
              )}
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setCancelling(null)}
                  className="flex-1 cursor-pointer rounded-lg border border-[#E7D8C8] px-6 py-3.5 text-[15px] font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
                >
                  Keep Request
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={actionLoading}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#991B1B] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#7F1D1D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {actionLoading && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  {actionLoading ? "Cancelling..." : "Yes, Cancel"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRequestsPage;
