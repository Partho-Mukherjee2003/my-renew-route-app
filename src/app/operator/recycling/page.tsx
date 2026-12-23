"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CircleCheckBig,
  Loader2,
  MapPin,
  Recycle,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";

type RequestItem = {
  _id: string;
  categoryName: string;
  actualKg: number | null;
  recyclableKg: number | null;
  nonRecyclableKg: number | null;
  recyclingStatus: string;
};

type PickupRequest = {
  _id: string;
  requestNumber: string;
  customerName: string;
  pickupAddress: string;
  areaName: string;
  items: RequestItem[];
  status: string;
  finalFee: number | null;
  recyclingCenterName: string;
  processingNotes: string;
};

type RecyclingCenter = {
  _id: string;
  name: string;
  address: string;
  areaName: string;
};

const RecyclingPage = () => {
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [recycling, setRecycling] = useState<PickupRequest | null>(null);
  const [weights, setWeights] = useState<
    Record<string, { recyclable: string; nonRecyclable: string }>
  >({});
  const [centerId, setCenterId] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [requestRes, centerRes] = await Promise.all([
        apiFetch("/api/operator/recycling"),
        apiFetch("/api/recycling-centers"),
      ]);
      const requestData = await requestRes.json();
      const centerData = await centerRes.json();
      if (!requestRes.ok) throw new Error(requestData.message || "Failed");
      if (!centerRes.ok) throw new Error(centerData.message || "Failed");
      setRequests(requestData);
      setCenters(centerData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      apiFetch("/api/operator/recycling").then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed");
        return data;
      }),
      apiFetch("/api/recycling-centers").then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed");
        return data;
      }),
    ])
      .then(([requestData, centerData]) => {
        if (ignore) return;
        setRequests(requestData);
        setCenters(centerData);
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : "Failed to load");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const openRecycling = (request: PickupRequest) => {
    setRecycling(request);
    const initial: Record<
      string,
      { recyclable: string; nonRecyclable: string }
    > = {};
    request.items.forEach((item) => {
      initial[item._id] = {
        recyclable: String(item.actualKg ?? 0),
        nonRecyclable: "0",
      };
    });
    setWeights(initial);
    setCenterId(centers[0]?._id || "");
    setNotes("");
    setFormError("");
    setSuccess("");
  };

  const updateWeight = (
    itemId: string,
    field: "recyclable" | "nonRecyclable",
    value: string,
  ) => {
    setWeights((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], [field]: value },
    }));
  };

  const handleSave = async () => {
    if (!recycling) return;
    setSaving(true);
    setFormError("");
    try {
      const res = await apiFetch(
        `/api/operator/requests/${recycling._id}/recycling`,
        {
          method: "PATCH",
          body: JSON.stringify({
            items: recycling.items.map((item) => ({
              itemId: item._id,
              recyclableKg: Number(weights[item._id]?.recyclable),
              nonRecyclableKg: Number(weights[item._id]?.nonRecyclable),
            })),
            recyclingCenterId: centerId || undefined,
            processingNotes: notes,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save");
      setSuccess(
        `Request ${recycling.requestNumber} recycling complete. Status: COMPLETED.`,
      );
      toast.success("Recycling recorded. Request completed!");
      setRecycling(null);
      await loadData();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  const waiting = requests.filter((r) => r.status === "PAID");
  const completed = requests.filter((r) => r.status === "COMPLETED");

  const renderRequest = (request: PickupRequest) => (
    <article
      key={request._id}
      className="rounded-3xl border border-[#E7D8C8] bg-white p-6 dark:border-[#4A3328] dark:bg-[#2B1B14]"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-lg font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
          {request.requestNumber}
        </h3>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            request.status === "COMPLETED"
              ? "bg-[#DCFCE7] text-[#166534]"
              : "bg-[#DBEAFE] text-[#0C45B0]"
          }`}
        >
          {request.status}
        </span>
        <span className="ml-auto text-lg font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
          ৳{request.finalFee}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
        <span className="flex items-center gap-1.5">
          <UserRound size={15} aria-hidden="true" />
          {request.customerName}
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin size={15} aria-hidden="true" />
          {request.pickupAddress}, {request.areaName}
        </span>
        {request.recyclingCenterName && (
          <span className="flex items-center gap-1.5">
            <Recycle size={15} aria-hidden="true" />
            {request.recyclingCenterName}
          </span>
        )}
      </div>
      <div className="mt-4 space-y-2">
        {request.items.map((item) => (
          <p
            key={item._id}
            className="rounded-xl bg-[#F7EFE6] px-4 py-3 text-sm text-[#2B211C] dark:bg-[#201511] dark:text-[#F7EFE6]"
          >
            <strong>{item.categoryName}</strong> · Collected {item.actualKg} kg
            {item.recyclableKg !== null &&
              ` · Recyclable ${item.recyclableKg} kg · Non-recyclable ${item.nonRecyclableKg} kg`}
            {" · "}
            <span className="font-semibold">{item.recyclingStatus}</span>
          </p>
        ))}
      </div>
      {request.processingNotes && (
        <p className="mt-3 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
          Notes: {request.processingNotes}
        </p>
      )}
      {request.status === "PAID" && (
        <button
          type="button"
          onClick={() => openRecycling(request)}
          className="mt-5 cursor-pointer rounded-lg bg-[#7A3E26] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
        >
          Record Recycling
        </button>
      )}
    </article>
  );

  return (
    <div>
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Operator
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Recycling
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Record how much of each collected waste was recycled.
      </p>

      {success && (
        <p className="mt-6 flex items-center gap-2.5 rounded-2xl bg-[#DCFCE7] px-6 py-4 text-[15px] font-medium text-[#166534]">
          <CircleCheckBig size={19} aria-hidden="true" />
          {success}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-6 rounded-2xl bg-[#FEE2E2] px-6 py-4 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-8 space-y-4">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
            />
          ))}
        </div>
      ) : (
        <>
          <h2 className="mt-10 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Waiting for Recycling ({waiting.length})
          </h2>
          {waiting.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white px-6 py-8 text-center text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
              No paid requests waiting for recycling.
            </p>
          ) : (
            <div className="mt-4 space-y-4">{waiting.map(renderRequest)}</div>
          )}

          <h2 className="mt-10 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Completed ({completed.length})
          </h2>
          {completed.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white px-6 py-8 text-center text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
              Completed recycling records will appear here.
            </p>
          ) : (
            <div className="mt-4 space-y-4">{completed.map(renderRequest)}</div>
          )}
        </>
      )}

      {recycling && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2B211C]/60"
          onClick={() => setRecycling(null)}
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
                  Record Recycling
                </h2>
                <button
                  type="button"
                  onClick={() => setRecycling(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F7EFE6] text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0] dark:bg-[#201511] dark:text-[#F7EFE6]"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                {recycling.requestNumber} · Recyclable + non-recyclable must
                equal the collected weight.
              </p>

              {formError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {formError}
                </p>
              )}

              <div className="mt-5 space-y-4">
                {recycling.items.map((item) => {
                  const recyclable = Number(weights[item._id]?.recyclable) || 0;
                  const nonRecyclable =
                    Number(weights[item._id]?.nonRecyclable) || 0;
                  const total = recyclable + nonRecyclable;
                  const matches =
                    Math.abs(total - (item.actualKg || 0)) <= 0.01;
                  return (
                    <div
                      key={item._id}
                      className="rounded-2xl bg-[#F7EFE6] p-4 dark:bg-[#201511]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                          {item.categoryName}
                        </p>
                        <p
                          className={`text-sm font-semibold ${
                            matches ? "text-[#166534]" : "text-[#991B1B]"
                          }`}
                        >
                          {total} / {item.actualKg} kg
                        </p>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                            Recyclable (kg)
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={weights[item._id]?.recyclable || ""}
                            onChange={(e) =>
                              updateWeight(
                                item._id,
                                "recyclable",
                                e.target.value,
                              )
                            }
                            className={inputClass}
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                            Non-recyclable (kg)
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={weights[item._id]?.nonRecyclable || ""}
                            onChange={(e) =>
                              updateWeight(
                                item._id,
                                "nonRecyclable",
                                e.target.value,
                              )
                            }
                            className={inputClass}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}

                <div>
                  <label
                    htmlFor="recycling-center"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Recycling center (optional)
                  </label>
                  <select
                    id="recycling-center"
                    value={centerId}
                    onChange={(e) => setCenterId(e.target.value)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="">No center</option>
                    {centers.map((center) => (
                      <option key={center._id} value={center._id}>
                        {center.name} — {center.address}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="processing-notes"
                    className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                  >
                    Processing notes (optional)
                  </label>
                  <textarea
                    id="processing-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="How was the waste processed?"
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {saving ? "Saving..." : "Complete Recycling"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecyclingPage;
