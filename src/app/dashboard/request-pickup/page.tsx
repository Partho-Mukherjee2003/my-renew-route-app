"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheckBig, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";

type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
};

type Area = {
  _id: string;
  name: string;
  city: string;
  description: string;
};

type SelectedItem = {
  estimatedKg: string;
  description: string;
  image: string;
};

const timeSlots = [
  "8:00 AM – 11:00 AM",
  "11:00 AM – 2:00 PM",
  "2:00 PM – 5:00 PM",
  "5:00 PM – 8:00 PM",
];

const RequestPickupPage = () => {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Record<string, SelectedItem>>({});
  const [uploadingId, setUploadingId] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(timeSlots[0]);
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories`).then((res) =>
        res.json(),
      ),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/areas`).then((res) =>
        res.json(),
      ),
    ])
      .then(([categoryData, areaData]) => {
        if (ignore) return;
        setCategories(categoryData);
        setAreas(areaData);
        if (areaData.length > 0) setAreaId(areaData[0]._id);
      })
      .catch(() => {
        if (!ignore)
          setError("Failed to load form data. Is the server running?");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const toggleCategory = (category: Category) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[category._id]) {
        delete next[category._id];
      } else {
        next[category._id] = { estimatedKg: "", description: "", image: "" };
      }
      return next;
    });
  };

  const updateItem = (id: string, field: keyof SelectedItem, value: string) => {
    setSelected((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  };

  const uploadWasteImage = async (id: string, file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      toast.error("Image must be smaller than 5 MB.");
      return;
    }
    setError("");
    setUploadingId(id);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        { method: "POST", body: formData },
      );
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error("Image upload failed");
      updateItem(id, "image", data.data.display_url || data.data.url);
      toast.success("Waste photo uploaded.");
    } catch {
      setError("Image upload failed. Please try again.");
      toast.error("Image upload failed. Please try again.");
    } finally {
      setUploadingId("");
    }
  };

  const selectedCategories = categories.filter((c) => selected[c._id]);
  const estimatedFee = selectedCategories.reduce((total, category) => {
    const kg = Number(selected[category._id]?.estimatedKg) || 0;
    return total + kg * category.pricePerKg;
  }, 0);
  const selectedArea = areas.find((area) => area._id === areaId);
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (selectedCategories.length === 0) {
      setError("Select at least one waste category.");
      toast.error("Select at least one waste category.");
      return;
    }
    for (const category of selectedCategories) {
      const kg = Number(selected[category._id]?.estimatedKg);
      if (!kg || kg <= 0) {
        const message = `Enter estimated kg for ${category.name}.`;
        setError(message);
        toast.error(message);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/customer/requests", {
        method: "POST",
        body: JSON.stringify({
          items: selectedCategories.map((category) => ({
            categoryId: category._id,
            estimatedKg: Number(selected[category._id].estimatedKg),
            description: selected[category._id].description,
            image: selected[category._id].image,
          })),
          pickupAddress,
          areaId,
          preferredDate,
          preferredTimeSlot,
          instructions,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit request");
      const message = `Request ${data.requestNumber} submitted successfully. We will notify you after approval.`;
      setSuccess(message);
      toast.success("Pickup request submitted successfully!");
      setTimeout(() => router.push("/dashboard/requests"), 1800);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to submit request";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-10 w-72 animate-pulse rounded-xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
        <div className="h-64 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
        <div className="h-64 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
      </div>
    );
  }

  return (
    <div className="animate-[fadeUp_0.6s_ease_both]">
      <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        Customer Dashboard
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        Request Waste Pickup
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Choose your waste, tell us where and when — we handle the rest.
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

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <h2 className="flex items-center gap-3 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7A3E26] text-sm font-bold text-white">
              1
            </span>
            What waste do you have?
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {categories.map((category) => {
              const isSelected = !!selected[category._id];
              const item = selected[category._id];
              return (
                <div
                  key={category._id}
                  className={`rounded-2xl border-2 p-4 transition-colors duration-200 ${
                    isSelected
                      ? "border-[#0C45B0] bg-[#F7EFE6] dark:bg-[#201511]"
                      : "border-[#E7D8C8] dark:border-[#4A3328]"
                  }`}
                >
                  <label className="flex cursor-pointer items-center gap-3.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleCategory(category)}
                      className="h-5 w-5 shrink-0 cursor-pointer accent-[#0C45B0]"
                    />
                    <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                        {category.name}
                      </span>
                      <span className="block text-sm font-semibold text-[#0C45B0] dark:text-[#8FB3FF]">
                        ৳{category.pricePerKg}/kg
                      </span>
                    </span>
                  </label>

                  {isSelected && item && (
                    <div className="mt-4 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-[130px_1fr]">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#6B5D54] dark:text-[#CBB8A6]">
                            Estimated kg
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={item.estimatedKg}
                            onChange={(e) =>
                              updateItem(
                                category._id,
                                "estimatedKg",
                                e.target.value,
                              )
                            }
                            placeholder="e.g. 5"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#6B5D54] dark:text-[#CBB8A6]">
                            Description (optional)
                          </label>
                          <input
                            value={item.description}
                            onChange={(e) =>
                              updateItem(
                                category._id,
                                "description",
                                e.target.value,
                              )
                            }
                            placeholder="e.g. Mostly bottles"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      {item.image ? (
                        <div className="relative overflow-hidden rounded-2xl">
                          <Image
                            src={item.image}
                            alt={`${category.name} waste`}
                            width={640}
                            height={360}
                            className="h-40 w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(category._id, "image", "")
                            }
                            aria-label="Remove waste photo"
                            className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2B211C]/70 text-white transition-colors duration-200 hover:bg-[#991B1B]"
                          >
                            <X size={18} aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#DFBFA0] bg-white px-4 py-4 text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:border-[#0C45B0] hover:text-[#0C45B0] dark:bg-[#2B1B14] dark:text-[#DFBFA0]">
                          {uploadingId === category._id ? (
                            <Loader2
                              size={18}
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <ImagePlus size={18} aria-hidden="true" />
                          )}
                          {uploadingId === category._id
                            ? "Uploading to ImgBB..."
                            : "Add a photo of your waste (optional)"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) uploadWasteImage(category._id, file);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <h2 className="flex items-center gap-3 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7A3E26] text-sm font-bold text-white">
              2
            </span>
            Pickup details
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                Pickup address
              </label>
              <input
                required
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="House, road, block..."
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                Service area
              </label>
              <select
                required
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                {areas.map((area) => (
                  <option key={area._id} value={area._id}>
                    {area.name}, {area.city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                Preferred date
              </label>
              <input
                required
                type="date"
                min={today}
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className={`${inputClass} cursor-pointer`}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                Preferred time slot
              </label>
              <select
                value={preferredTimeSlot}
                onChange={(e) => setPreferredTimeSlot(e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                Instructions (optional)
              </label>
              <input
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Call before arriving"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <h2 className="flex items-center gap-3 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7A3E26] text-sm font-bold text-white">
              3
            </span>
            Review your request
          </h2>

          {selectedCategories.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-[#F7EFE6] px-5 py-4 text-[15px] text-[#6B5D54] dark:bg-[#201511] dark:text-[#CBB8A6]">
              Select a category above to see your estimated amount.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {selectedCategories.map((category) => {
                const kg = Number(selected[category._id]?.estimatedKg) || 0;
                return (
                  <div
                    key={category._id}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-[#F7EFE6] px-5 py-3.5 dark:bg-[#201511]"
                  >
                    <p className="text-[15px] font-medium text-[#2B211C] dark:text-[#F7EFE6]">
                      {category.name}
                      <span className="text-[#6B5D54] dark:text-[#CBB8A6]">
                        {" "}
                        · {kg} kg × ৳{category.pricePerKg}
                      </span>
                    </p>
                    <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                      ৳{kg * category.pricePerKg}
                    </p>
                  </div>
                );
              })}
              <div className="flex items-center justify-between gap-4 px-5 pt-2">
                <p className="font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                  Estimated amount
                </p>
                <p className="text-xl font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
                  ৳{estimatedFee}
                </p>
              </div>
              <p className="px-5 text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                Final amount is calculated from the actual weight at collection.
                {selectedArea &&
                  ` Pickup from ${selectedArea.name}${
                    preferredDate
                      ? ` on ${new Date(preferredDate).toLocaleDateString()}`
                      : ""
                  }, ${preferredTimeSlot}.`}
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={submitting || !!success || uploadingId !== ""}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 size={17} className="animate-spin" />}
              {submitting ? "Submitting..." : "Submit Pickup Request"}
            </button>
            <Link
              href="/dashboard"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#E7D8C8] px-6 py-3.5 text-[15px] font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
            >
              Cancel
            </Link>
          </div>
        </section>
      </form>
    </div>
  );
};

export default RequestPickupPage;
