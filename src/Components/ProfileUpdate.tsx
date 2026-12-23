"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const ProfileUpdate = ({ backHref }: { backHref: string }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/profile")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (ignore) return;
        setName(data.name || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
        setImage(data.image || "");
      })
      .catch((err) => {
        if (!ignore)
          setError(
            err instanceof Error ? err.message : "Failed to load profile",
          );
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleImage = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      toast.error("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB");
      toast.error("Image must be smaller than 5 MB.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
        { method: "POST", body: formData },
      );
      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.error?.message || "Image upload failed");
      setImage(data.data.display_url || data.data.url);
      toast.success("Profile picture uploaded.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Image upload failed";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await apiFetch("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ name, phone, image }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update");
      await authClient.getSession();
      setSuccess("Profile updated successfully.");
      toast.success("Profile updated successfully.");
      setTimeout(() => router.push(backHref), 1000);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update profile";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 focus:border-[#0C45B0] disabled:opacity-60 dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  if (loading) {
    return (
      <div className="h-96 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
        Update Profile
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Change your name, phone number and profile picture.
      </p>
      {success && (
        <p className="mt-6 rounded-2xl bg-[#DCFCE7] px-6 py-4 text-[15px] font-medium text-[#166534]">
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
      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-5 rounded-3xl border border-[#E7D8C8] bg-white p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]"
      >
        <div>
          <span className="mb-2 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
            Profile picture
          </span>
          {image ? (
            <div className="relative w-36 overflow-hidden rounded-2xl">
              <span className="relative block h-36 w-36">
                <Image
                  src={image}
                  alt="Profile"
                  fill
                  sizes="144px"
                  className="object-cover"
                />
              </span>
              <button
                type="button"
                onClick={() => setImage("")}
                aria-label="Remove image"
                className="absolute top-2 right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#2B211C]/70 text-white transition-colors duration-200 hover:bg-[#991B1B]"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <label
              className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#DFBFA0] bg-[#F7EFE6] px-6 py-8 text-center transition-colors duration-200 hover:border-[#7A3E26] dark:border-[#4A3328] dark:bg-[#201511] ${uploading ? "pointer-events-none opacity-60" : ""}`}
            >
              {uploading ? (
                <Loader2 size={28} className="animate-spin text-[#7A3E26]" />
              ) : (
                <ImagePlus size={28} className="text-[#7A3E26]" />
              )}
              <span className="text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                {uploading ? "Uploading..." : "Click to upload picture"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImage(e.target.files?.[0])}
              />
            </label>
          )}
        </div>
        <div>
          <label
            htmlFor="profile-name"
            className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
          >
            Full name
          </label>
          <input
            id="profile-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
          >
            Email
          </label>
          <input
            id="profile-email"
            disabled
            value={email}
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-[#6B5D54] dark:text-[#CBB8A6]">
            Email cannot be changed.
          </p>
        </div>
        <div>
          <label
            htmlFor="profile-phone"
            className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
          >
            Phone
          </label>
          <input
            id="profile-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={saving || uploading}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && <Loader2 size={17} className="animate-spin" />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
};

export default ProfileUpdate;
