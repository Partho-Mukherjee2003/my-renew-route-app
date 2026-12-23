"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

const ErrorPage = ({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => (
  <section className="flex min-h-[70vh] items-center justify-center bg-[#F7EFE6] px-4 py-16 dark:bg-[#17100D]">
    <div className="w-full max-w-md rounded-3xl border border-[#E7D8C8] bg-white p-8 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFEDD5] text-[#9A3412]">
        <TriangleAlert size={30} aria-hidden="true" />
      </span>
      <p className="mt-5 text-sm font-semibold tracking-wide text-[#9A3412] uppercase">
        500 · Something went wrong
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
        We hit a bump on the route
      </h1>
      <p className="mt-3 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
        An unexpected error happened. Please try again, or go back home.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          <RotateCcw size={17} aria-hidden="true" />
          Try Again
        </button>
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

export default ErrorPage;
