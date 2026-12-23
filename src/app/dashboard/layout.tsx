"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import DashboardSidebar from "@/Components/DashboardSidebar";
import { authClient } from "@/lib/auth-client";

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      router.push("/login");
    }
  }, [isPending, user, router]);

  if (isPending || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7EFE6] dark:bg-[#17100D]">
        <div className="w-full max-w-md space-y-4 px-4">
          <div className="h-8 animate-pulse rounded-xl bg-[#DFBFA0]/50 dark:bg-[#4A3328]/60" />
          <div className="h-40 animate-pulse rounded-3xl bg-[#DFBFA0]/50 dark:bg-[#4A3328]/60" />
          <div className="h-40 animate-pulse rounded-3xl bg-[#DFBFA0]/50 dark:bg-[#4A3328]/60" />
        </div>
      </main>
    );
  }

  if (user.role && user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7EFE6] px-4 dark:bg-[#17100D]">
        <div className="w-full max-w-md rounded-3xl border border-[#E7D8C8] bg-white p-8 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B]">
            <ShieldAlert size={26} aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
            Access Denied
          </h1>
          <p className="mt-2 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
            This dashboard is for customers only. Your account role is{" "}
            <strong>{user.role}</strong>.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#7A3E26] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7EFE6] lg:flex dark:bg-[#17100D]">
      <DashboardSidebar />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </div>
  );
};

export default DashboardLayout;
