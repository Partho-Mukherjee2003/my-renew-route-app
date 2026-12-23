"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  ImagePlus,
  Loader2,
  MapPin,
  Phone,
  UserRound,
  X,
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

const timeSlots = [
  "8:00 AM – 11:00 AM",
  "11:00 AM – 2:00 PM",
  "2:00 PM – 5:00 PM",
  "5:00 PM – 8:00 PM",
];

const OperatorRequestDetailsPage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = use(params);
  const [request, setRequest] = useState<PickupRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSlot, setScheduleSlot] = useState(timeSlots[0]);
  const [actualWeights, setActualWeights] = useState<Record<string, string>>(
    {},
  );
  const [proofImage, setProofImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [notes, setNotes] = useState("");

  const loadRequest = async () => {
    const res = await apiFetch(`/api/operator/requests/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load");
    setRequest(data);
    setScheduleDate((data.scheduledDate || data.preferredDate).slice(0, 10));
    setScheduleSlot(
      data.scheduledTimeSlot || data.preferredTimeSlot || timeSlots[0],
    );
    const weights: Record<string, string> = {};
    data.items.forEach((item: RequestItem) => {
      weights[item._id] = String(item.actualKg ?? item.estimatedKg);
    });
    setActualWeights(weights);
  };

  useEffect(() => {
    let ignore = false;
    apiFetch(`/api/operator/requests/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (ignore) return;
        setRequest(data);
        setScheduleDate(
          (data.scheduledDate || data.preferredDate).slice(0, 10),
        );
        setScheduleSlot(
          data.scheduledTimeSlot || data.preferredTimeSlot || timeSlots[0],
        );
        const weights: Record<string, string> = {};
        data.items.forEach((item: RequestItem) => {
          weights[item._id] = String(item.actualKg ?? item.estimatedKg);
        });
        setActualWeights(weights);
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

  const handleSchedule = async () => {
    if (!request) return;
    setActionLoading(true);
    setActionError("");
    setSuccess("");
    try {
      const res = await apiFetch(
        `/api/operator/requests/${request._id}/schedule`,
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
      setSuccess("Pickup schedule confirmed.");
      await loadRequest();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to schedule");
    } finally {
      setActionLoading(false);
    }
  };

  const handleProofImage = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setActionError("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setActionError("Image must be smaller than 5 MB");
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
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Image upload failed",
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCollect = async () => {
    if (!request) return;
    setActionLoading(true);
    setActionError("");
    setSuccess("");
    try {
      const res = await apiFetch(
        `/api/operator/requests/${request._id}/collect`,
        {
          method: "PATCH",
          body: JSON.stringify({
            items: request.items.map((item) => ({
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
      setSuccess(`Collection recorded. Final amount ৳${data.finalFee}.`);
      await loadRequest();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to record collection",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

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

  const collectTotal = request.items.reduce(
    (total, item) =>
      total + (Number(actualWeights[item._id]) || 0) * item.pricePerKg,
    0,
  );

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

      {success && (
        <p className="mt-6 rounded-2xl bg-[#DCFCE7] px-6 py-4 text-[15px] font-medium text-[#166534]">
          {success}
        </p>
      )}
      {actionError && (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-4 text-[15px] font-medium text-[#991B1B]"
        >
          {actionError}
        </p>
      )}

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

          {["APPROVED", "SCHEDULED"].includes(request.status) && (
            <div className="mt-6 border-t border-dashed border-[#DFBFA0] pt-5 dark:border-[#4A3328]">
              <h3 className="font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                Confirm Pickup Schedule
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className={inputClass}
                  aria-label="Pickup date"
                />
                <select
                  value={scheduleSlot}
                  onChange={(e) => setScheduleSlot(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                  aria-label="Time slot"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleSchedule}
                disabled={actionLoading || !scheduleDate}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {request.status === "SCHEDULED"
                  ? "Update Schedule"
                  : "Confirm Schedule"}
              </button>
            </div>
          )}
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
                {request.status === "SCHEDULED" && (
                  <label className="mt-3 block">
                    <span className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                      Actual weight (kg)
                    </span>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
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
                )}
              </div>
            ))}
          </div>

          {request.status === "SCHEDULED" && (
            <div className="mt-5 space-y-4">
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
                        sizes="(max-width: 640px) 100vw, 500px"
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
                    className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#DFBFA0] bg-[#F7EFE6] px-6 py-7 text-center transition-colors duration-200 hover:border-[#7A3E26] dark:border-[#4A3328] dark:bg-[#201511] ${
                      uploadingImage ? "pointer-events-none opacity-60" : ""
                    }`}
                  >
                    {uploadingImage ? (
                      <Loader2
                        size={26}
                        className="animate-spin text-[#7A3E26] dark:text-[#DFBFA0]"
                        aria-hidden="true"
                      />
                    ) : (
                      <ImagePlus
                        size={26}
                        className="text-[#7A3E26] dark:text-[#DFBFA0]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                      {uploadingImage
                        ? "Uploading to ImgBB..."
                        : "Click to upload proof image"}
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
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Collection notes (optional)"
                className={`${inputClass} resize-none`}
              />
              <div className="flex items-center justify-between rounded-2xl bg-[#F7EFE6] px-5 py-4 dark:bg-[#201511]">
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
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                Record Collection
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default OperatorRequestDetailsPage;
