"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Mail, Phone, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Profile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  role: string;
  createdAt: string;
};

const ProfileView = ({ updateHref }: { updateHref: string }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    apiFetch("/api/profile")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load");
        return data;
      })
      .then((data) => {
        if (!ignore) setProfile(data);
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load profile",
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
        <div className="h-32 animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <p
        role="alert"
        className="rounded-2xl bg-[#FEE2E2] px-6 py-5 text-[15px] font-medium text-[#991B1B]"
      >
        {error || "Profile not found"}
      </p>
    );
  }

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border border-[#E7D8C8] bg-white dark:border-[#4A3328] dark:bg-[#2B1B14]">
        <div className="bg-[#7A3E26] px-6 py-8 sm:px-8">
          <div className="flex flex-wrap items-center gap-5">
            {profile.image ? (
              <span className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-[#DFBFA0]">
                <Image
                  src={profile.image}
                  alt={profile.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </span>
            ) : (
              <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-[#DFBFA0] bg-[#DFBFA0] text-4xl font-extrabold text-[#7A3E26]">
                {profile.name.charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <h1 className="text-3xl font-extrabold text-white">
                {profile.name}
              </h1>
              <span className="mt-2 inline-block rounded-full bg-[#DFBFA0] px-3 py-1 text-xs font-bold text-[#7A3E26] uppercase">
                {profile.role}
              </span>
            </div>
            <Link
              href={updateHref}
              className="ml-auto cursor-pointer rounded-lg bg-[#0C45B0] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
            >
              Update Profile
            </Link>
          </div>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
          <div className="rounded-2xl bg-[#F7EFE6] p-5 dark:bg-[#201511]">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7A3E26] dark:text-[#DFBFA0]">
              <Mail size={16} aria-hidden="true" /> Email
            </p>
            <p className="mt-2 font-medium break-all text-[#2B211C] dark:text-[#F7EFE6]">
              {profile.email}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7EFE6] p-5 dark:bg-[#201511]">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7A3E26] dark:text-[#DFBFA0]">
              <Phone size={16} aria-hidden="true" /> Phone
            </p>
            <p className="mt-2 font-medium text-[#2B211C] dark:text-[#F7EFE6]">
              {profile.phone || "Not added"}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7EFE6] p-5 dark:bg-[#201511]">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7A3E26] dark:text-[#DFBFA0]">
              <ShieldCheck size={16} aria-hidden="true" /> Role
            </p>
            <p className="mt-2 font-medium capitalize text-[#2B211C] dark:text-[#F7EFE6]">
              {profile.role}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7EFE6] p-5 dark:bg-[#201511]">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#7A3E26] dark:text-[#DFBFA0]">
              <CalendarDays size={16} aria-hidden="true" /> Member since
            </p>
            <p className="mt-2 font-medium text-[#2B211C] dark:text-[#F7EFE6]">
              {new Date(profile.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
