import Link from "next/link";
import { LockKeyhole } from "lucide-react";

const UnauthorizedPage = () => (
  <section className="flex min-h-[70vh] items-center justify-center bg-[#F7EFE6] px-4 py-16 dark:bg-[#17100D]">
    <div className="w-full max-w-md rounded-3xl border border-[#E7D8C8] bg-white p-8 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FEF3C7] text-[#92400E]">
        <LockKeyhole size={30} aria-hidden="true" />
      </span>
      <p className="mt-5 text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
        401 · Unauthorized
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
        Please login first
      </h1>
      <p className="mt-3 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
        This page is only for logged-in users. Login to continue to your
        dashboard.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/login"
          className="flex-1 cursor-pointer rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          Go to Login
        </Link>
        <Link
          href="/"
          className="flex-1 cursor-pointer rounded-lg border border-[#E7D8C8] px-6 py-3.5 text-[15px] font-semibold text-[#2B211C] transition-colors duration-200 hover:bg-[#F7EFE6] dark:border-[#4A3328] dark:text-[#F7EFE6] dark:hover:bg-[#201511]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  </section>
);

export default UnauthorizedPage;
