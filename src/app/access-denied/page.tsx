import Link from "next/link";
import { ShieldAlert } from "lucide-react";

const AccessDeniedPage = () => (
  <section className="flex min-h-[70vh] items-center justify-center bg-[#F7EFE6] px-4 py-16 dark:bg-[#17100D]">
    <div className="w-full max-w-md rounded-3xl border border-[#E7D8C8] bg-white p-8 text-center dark:border-[#4A3328] dark:bg-[#2B1B14]">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B]">
        <ShieldAlert size={30} aria-hidden="true" />
      </span>
      <p className="mt-5 text-sm font-semibold tracking-wide text-[#991B1B] uppercase">
        403 · Access Denied
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
        This area is not for your role
      </h1>
      <p className="mt-3 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
        Your account does not have permission to open this page. Go back to your
        own dashboard.
      </p>
      <Link
        href="/"
        className="mt-7 inline-block cursor-pointer rounded-lg bg-[#7A3E26] px-8 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
      >
        Back to Home
      </Link>
    </div>
  </section>
);

export default AccessDeniedPage;
