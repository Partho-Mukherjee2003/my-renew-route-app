"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Recycle } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Profile = {
  name: string;
  email: string;
  phone: string;
  image: string;
  role: string;
  createdAt: string;
};

const animations = `
.pf-badge{transform-origin:top center;animation:pf-swing 1.6s ease-out both}
@keyframes pf-swing{0%{opacity:0;rotate:9deg;translate:0 -20px}25%{opacity:1;rotate:-6deg;translate:0 0}45%{rotate:4deg}65%{rotate:-2deg}85%{rotate:1deg}100%{rotate:0deg}}
.pf-row{animation:pf-in .5s ease-out backwards}
@keyframes pf-in{from{opacity:0;translate:0 10px}}
@media (prefers-reduced-motion:reduce){.pf-badge,.pf-row{animation:none}}
`;

const ProfilePage = () => {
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

  const joined = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  const details = profile
    ? [
        { label: "Full name", value: profile.name },
        { label: "Email", value: profile.email },
        { label: "Phone", value: profile.phone || "Not added yet" },
        {
          label: "Account type",
          value: profile.role.charAt(0).toUpperCase() + profile.role.slice(1),
        },
        { label: "Member since", value: joined },
      ]
    : [];

  return (
    <div>
      <style>{animations}</style>

      <h1 className="text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
        {profile
          ? `Good to see you, ${profile.name.split(" ")[0]}.`
          : "My profile"}
      </h1>
      <p className="mt-2 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
        Keep your details right so our operator can reach you.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg border-l-4 border-[#991B1B] bg-[#FEE2E2] px-5 py-4 text-[15px] font-medium text-[#991B1B]"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div
          role="status"
          aria-label="Loading profile"
          className="mt-10 grid gap-8 lg:grid-cols-[300px_1fr]"
        >
          <div className="mx-auto h-96 w-full max-w-[300px] animate-pulse rounded-2xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
          <div className="h-96 animate-pulse rounded-2xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
        </div>
      ) : profile ? (
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[300px_1fr]">
          {/* Member badge on a lanyard */}
          <div className="pf-badge mx-auto w-full max-w-[300px]">
            <div aria-hidden="true" className="mx-auto h-12 w-4 bg-[#0C45B0]" />
            <div
              aria-hidden="true"
              className="relative z-10 mx-auto -mb-3 h-6 w-12 rounded-md bg-[#DFBFA0]"
            />
            <div className="overflow-hidden rounded-2xl bg-[#7A3E26] text-center text-white shadow-lg">
              <p className="flex items-center justify-center gap-2 pb-3 pt-6 text-lg font-extrabold">
                <Recycle
                  size={19}
                  aria-hidden="true"
                  className="text-[#DFBFA0]"
                />
                RenewRoute
              </p>
              <div className="bg-[#F7EFE6] px-5 py-7 dark:bg-[#2B1B14]">
                {profile.image ? (
                  <Image
                    src={profile.image}
                    alt={profile.name}
                    width={128}
                    height={128}
                    className="mx-auto h-32 w-32 rounded-xl border-4 border-white object-cover dark:border-[#4A3328]"
                  />
                ) : (
                  <span className="mx-auto flex h-32 w-32 items-center justify-center rounded-xl bg-[#DFBFA0] text-5xl font-extrabold text-[#7A3E26]">
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <h2 className="mt-4 break-words text-2xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                  {profile.name}
                </h2>
                <p className="mt-1 text-sm font-semibold capitalize text-[#0C45B0] dark:text-[#8FB3FF]">
                  {profile.role}
                </p>
              </div>
              <p className="px-4 py-3 text-sm text-[#F0D9BE]">
                Member since {joined}
              </p>
            </div>
          </div>

          {/* Details sheet */}
          <div className="min-w-0 rounded-2xl border border-[#E7D8C8] bg-white p-5 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
            <dl>
              {details.map((item, i) => (
                <div
                  key={item.label}
                  className="pf-row grid gap-1 border-b border-dashed border-[#DFBFA0] py-4 first:pt-0 sm:grid-cols-[160px_1fr] sm:items-baseline dark:border-[#4A3328]"
                  style={{ animationDelay: `${0.15 + i * 0.08}s` }}
                >
                  <dt className="text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                    {item.label}
                  </dt>
                  <dd className="break-words text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {!profile.phone && (
              <p className="mt-5 rounded-lg bg-[#F7EFE6] px-4 py-3 text-sm text-[#7A3E26] dark:bg-[#201511] dark:text-[#F0D9BE]">
                Add your phone number so the operator can call you on pickup
                day.
              </p>
            )}

            <Link
              href="/dashboard/profile/update"
              className="group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#09388F] active:scale-95 sm:w-auto"
            >
              <Pencil
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:-rotate-12"
              />
              Update profile
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ProfilePage;
