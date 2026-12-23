"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type RequestItem = {
  _id: string;
  categoryName: string;
  estimatedKg: number;
  actualKg: number | null;
  pricePerKg: number;
  description: string;
  image: string;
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
};

const OperatorRequestDetailsPage = ({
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
    apiFetch(`/api/operator/requests/${id}`)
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
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-2xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
        <div className="h-72 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div>
        <Link
          href="/operator/requests"
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#0C45B0] dark:text-[#8FB3FF]"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to Assigned Requests
        </Link>
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-5 text-[15px] font-medium text-[#991B1B]"
        >
          {error || "Request not found"}
        </p>
      </div>
    );
  }

  return (
    <div>
      <Link
        href="/operator/requests"
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#09388F] dark:text-[#8FB3FF]"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back to Assigned Requests
      </Link>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
          {request.requestNumber}
        </h1>
        <span className="rounded-full bg-[#DBEAFE] px-3 py-1 text-xs font-bold text-[#0C45B0]">
          {request.status.replaceAll("_", " ")}
        </span>
        <span className="rounded-full bg-[#F7EFE6] px-3 py-1 text-xs font-bold text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
          Payment: {request.paymentStatus}
        </span>
        <span className="ml-auto text-xl font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
          ৳{request.finalFee ?? request.estimatedFee}
        </span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
            Customer Information
          </h2>
          <div className="mt-4 space-y-3 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            <p className="flex items-center gap-2">
              <UserRound size={16} aria-hidden="true" /> {request.customerName}
            </p>
            <p className="flex items-center gap-2">
              <Phone size={16} aria-hidden="true" />{" "}
              {request.customerPhone || "No phone"}
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={16} aria-hidden="true" /> {request.pickupAddress},{" "}
              {request.areaName}
            </p>
            <p className="flex items-center gap-2">
              <CalendarClock size={16} aria-hidden="true" />
              Preferred: {new Date(
                request.preferredDate,
              ).toLocaleDateString()}, {request.preferredTimeSlot}
            </p>
            {request.scheduledDate && (
              <p className="flex items-center gap-2">
                <CalendarClock size={16} aria-hidden="true" />
                Scheduled:{" "}
                {new Date(request.scheduledDate).toLocaleDateString()},{" "}
                {request.scheduledTimeSlot}
              </p>
            )}
          </div>
          {request.instructions && (
            <p className="mt-4 rounded-xl bg-[#F7EFE6] px-4 py-3 text-sm text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
              Customer instructions: {request.instructions}
            </p>
          )}
          <Link
            href="/operator/requests"
            className="mt-6 inline-block cursor-pointer rounded-lg bg-[#7A3E26] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
          >
            Schedule / Record Collection
          </Link>
        </section>

        <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <h2 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
            Waste Categories
          </h2>
          <div className="mt-4 space-y-3">
            {request.items.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl bg-[#F7EFE6] p-4 dark:bg-[#201511]"
              >
                <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                  {item.categoryName} · ৳{item.pricePerKg}/kg
                </p>
                <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                  Estimated {item.estimatedKg} kg
                  {item.actualKg != null && ` · Actual ${item.actualKg} kg`}
                </p>
                {item.description && (
                  <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    {item.description}
                  </p>
                )}
                {item.image && (
                  <span className="relative mt-3 block h-44 w-full overflow-hidden rounded-2xl">
                    <Image
                      src={item.image}
                      alt={`${item.categoryName} waste`}
                      fill
                      sizes="(max-width: 640px) 100vw, 500px"
                      className="object-cover"
                    />
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default OperatorRequestDetailsPage;
