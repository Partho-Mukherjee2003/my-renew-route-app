"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  CircleCheckBig,
  MapPin,
  Recycle,
  Truck,
  UserRound,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type RequestItem = {
  _id: string;
  categoryName: string;
  categoryImage: string;
  pricePerKg: number;
  estimatedKg: number;
  actualKg: number | null;
  recyclableKg: number | null;
  nonRecyclableKg: number | null;
  description: string;
  image: string;
  recyclingStatus: string;
};

type PickupRequest = {
  _id: string;
  requestNumber: string;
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
  operatorName: string;
  scheduledDate: string | null;
  scheduledTimeSlot: string;
  collectedAt: string | null;
  collectionProofImage: string;
  operatorNotes: string;
  rejectionReason: string;
  recyclingCenterName: string;
  processingNotes: string;
  timeline: { status: string; note: string; at: string }[];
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

const RequestDetailsPage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = use(params);
  const [request, setRequest] = useState<PickupRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    apiFetch(`/api/customer/requests/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setRequest(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load request",
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
        <div className="h-48 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
        <div className="h-48 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="rounded-3xl border border-[#E7D8C8] bg-white px-6 py-12 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
        <p className="font-semibold text-[#991B1B]">
          {error || "Request not found"}
        </p>
        <Link
          href="/dashboard/requests"
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#7A3E26] px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to My Requests
        </Link>
      </div>
    );
  }

  const totalActualKg = request.items.reduce(
    (total, item) => total + (item.actualKg || 0),
    0,
  );
  const totalRecyclableKg = request.items.reduce(
    (total, item) => total + (item.recyclableKg || 0),
    0,
  );

  return (
    <div>
      <Link
        href="/dashboard/requests"
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF] dark:hover:text-[#F0D9BE]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to My Requests
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
          {request.requestNumber}
        </h1>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            statusStyles[request.status] || "bg-[#F7EFE6] text-[#6B5D54]"
          }`}
        >
          {request.status.replaceAll("_", " ")}
        </span>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
          Payment: {request.paymentStatus}
        </span>
      </div>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Requested on {new Date(request.createdAt).toLocaleDateString()}
      </p>

      {request.status === "REJECTED" && request.rejectionReason && (
        <p className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-4 text-[15px] font-medium text-[#991B1B]">
          Rejection reason: {request.rejectionReason}
        </p>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
            <h2 className="text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
              Waste Items
            </h2>
            <div className="mt-5 space-y-4">
              {request.items.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl bg-[#F7EFE6] p-4 dark:bg-[#201511]"
                >
                  <div className="flex gap-4">
                    {item.categoryImage && (
                      <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl">
                        <Image
                          src={item.categoryImage}
                          alt={item.categoryName}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                          {item.categoryName}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            item.recyclingStatus === "PROCESSED"
                              ? "bg-[#DCFCE7] text-[#166534]"
                              : "bg-[#FEF3C7] text-[#92400E]"
                          }`}
                        >
                          Recycling: {item.recyclingStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                        Estimated {item.estimatedKg} kg
                        {item.actualKg !== null &&
                          ` · Actual ${item.actualKg} kg`}
                        {item.recyclableKg !== null &&
                          ` · Recyclable ${item.recyclableKg} kg`}
                        {item.nonRecyclableKg !== null &&
                          ` · Non-recyclable ${item.nonRecyclableKg} kg`}
                        {" · "}৳{item.pricePerKg}/kg
                      </p>
                      {item.description && (
                        <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                      ৳{(item.actualKg ?? item.estimatedKg) * item.pricePerKg}
                    </p>
                  </div>
                  {item.image && (
                    <span className="relative mt-4 block h-52 w-full overflow-hidden rounded-2xl">
                      <Image
                        src={item.image}
                        alt={`Your ${item.categoryName}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 700px"
                        className="object-cover"
                      />
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-dashed border-[#DFBFA0] pt-5 dark:border-[#4A3328]">
              <div className="flex justify-between text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
                <span>Estimated amount</span>
                <span>৳{request.estimatedFee}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                <span>Final amount</span>
                <span className="text-[#0C45B0] dark:text-[#8FB3FF]">
                  {request.finalFee !== null
                    ? `৳${request.finalFee}`
                    : "After collection"}
                </span>
              </div>
            </div>

            {request.status === "AWAITING_PAYMENT" && (
              <Link
                href={`/dashboard/payments?request=${request._id}`}
                className="mt-6 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
              >
                Pay ৳{request.finalFee} Now
              </Link>
            )}
          </section>

          <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
            <h2 className="text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
              Pickup Information
            </h2>
            <div className="mt-5 space-y-3.5 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
              <p className="flex items-start gap-2.5">
                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-[#7A3E26] dark:text-[#DFBFA0]"
                  aria-hidden="true"
                />
                {request.pickupAddress}, {request.areaName}
              </p>
              <p className="flex items-start gap-2.5">
                <CalendarClock
                  size={18}
                  className="mt-0.5 shrink-0 text-[#7A3E26] dark:text-[#DFBFA0]"
                  aria-hidden="true"
                />
                Preferred:{" "}
                {new Date(request.preferredDate).toLocaleDateString()},{" "}
                {request.preferredTimeSlot}
                {request.scheduledDate &&
                  ` · Scheduled: ${new Date(
                    request.scheduledDate,
                  ).toLocaleDateString()}, ${request.scheduledTimeSlot}`}
                {request.collectedAt &&
                  ` · Collected: ${new Date(
                    request.collectedAt,
                  ).toLocaleDateString()}`}
              </p>
              <p className="flex items-start gap-2.5">
                <UserRound
                  size={18}
                  className="mt-0.5 shrink-0 text-[#7A3E26] dark:text-[#DFBFA0]"
                  aria-hidden="true"
                />
                Operator: {request.operatorName || "Not assigned yet"}
              </p>
              {request.instructions && (
                <p className="rounded-2xl bg-[#F7EFE6] px-5 py-3.5 dark:bg-[#201511]">
                  Your instructions: {request.instructions}
                </p>
              )}
              {request.operatorNotes && (
                <p className="rounded-2xl bg-[#F7EFE6] px-5 py-3.5 dark:bg-[#201511]">
                  Operator notes: {request.operatorNotes}
                </p>
              )}
              {request.collectionProofImage && (
                <div>
                  <p className="mb-2 font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                    Collection proof
                  </p>
                  <span className="relative block h-56 w-full overflow-hidden rounded-2xl">
                    <Image
                      src={request.collectionProofImage}
                      alt="Collection proof"
                      fill
                      sizes="(max-width: 640px) 100vw, 700px"
                      className="object-cover"
                    />
                  </span>
                </div>
              )}
            </div>
          </section>

          {(totalActualKg > 0 || request.recyclingCenterName) && (
            <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
              <h2 className="flex items-center gap-2.5 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                <Recycle
                  size={21}
                  className="text-[#7A3E26] dark:text-[#DFBFA0]"
                  aria-hidden="true"
                />
                Recycling Summary
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#F7EFE6] p-5 text-center dark:bg-[#201511]">
                  <p className="text-2xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                    {totalActualKg} kg
                  </p>
                  <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    Collected
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F7EFE6] p-5 text-center dark:bg-[#201511]">
                  <p className="text-2xl font-extrabold text-[#166534]">
                    {totalRecyclableKg} kg
                  </p>
                  <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    Recyclable
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F7EFE6] p-5 text-center dark:bg-[#201511]">
                  <p className="text-2xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                    {totalActualKg - totalRecyclableKg} kg
                  </p>
                  <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    Non-recyclable
                  </p>
                </div>
              </div>
              {request.recyclingCenterName && (
                <p className="mt-4 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
                  Recycling center: {request.recyclingCenterName}
                </p>
              )}
              {request.processingNotes && (
                <p className="mt-2 rounded-2xl bg-[#F7EFE6] px-5 py-3.5 text-[15px] text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
                  {request.processingNotes}
                </p>
              )}
            </section>
          )}
        </div>

        <aside className="h-fit rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 xl:sticky xl:top-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            <Truck
              size={21}
              className="text-[#7A3E26] dark:text-[#DFBFA0]"
              aria-hidden="true"
            />
            Status Timeline
          </h2>
          <ol className="mt-6 space-y-0">
            {request.timeline.map((event, index) => (
              <li
                key={`${event.status}-${index}`}
                className="relative flex gap-4 pb-7 last:pb-0"
              >
                {index < request.timeline.length - 1 && (
                  <span className="absolute top-7 left-[13px] h-[calc(100%-28px)] w-0.5 bg-[#DFBFA0] dark:bg-[#4A3328]" />
                )}
                <span
                  className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    index === request.timeline.length - 1
                      ? "bg-[#0C45B0] text-white"
                      : "bg-[#DFBFA0] text-[#7A3E26]"
                  }`}
                >
                  <CircleCheckBig size={15} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                    {event.status.replaceAll("_", " ")}
                  </p>
                  {event.note && (
                    <p className="mt-0.5 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                      {event.note}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs text-[#6B5D54] dark:text-[#CBB8A6]">
                    {new Date(event.at).toLocaleString()}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
};

export default RequestDetailsPage;
