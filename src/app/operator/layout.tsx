"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Truck } from "lucide-react";
import OperatorSidebar from "@/Components/OperatorSidebar";
import { authClient } from "@/lib/auth-client";

const animations = `
.op-drive{animation:op-drive 2.4s ease-in-out infinite}
@keyframes op-drive{from{left:0}to{left:calc(100% - 40px)}}
.op-road{animation:op-road .6s linear infinite}
@keyframes op-road{to{background-position:-24px 0}}
.op-arm{transform-origin:left center;animation:op-drop .9s cubic-bezier(.4,1.6,.5,1) both}
@keyframes op-drop{from{rotate:-70deg}to{rotate:0deg}}
.op-lamp{animation:op-blink 1s steps(1) infinite}
@keyframes op-blink{50%{opacity:.25}}
.op-enter{animation:op-enter .45s ease-out backwards}
@keyframes op-enter{from{opacity:0;translate:0 12px}}
@media (prefers-reduced-motion:reduce){.op-drive,.op-road,.op-arm,.op-lamp,.op-enter{animation:none}}
`;

const Screen = ({ children }: { children: ReactNode }) => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7EFE6] px-4 py-10 text-center dark:bg-[#17100D]">
    <style>{animations}</style>
    {children}
  </main>
);

const OperatorLayout = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  if (isPending || !user) {
    return (
      <Screen>
        <div role="status" className="w-full max-w-xs">
          {/* truck driving along the road */}
          <div aria-hidden="true" className="relative h-12">
            <span className="op-drive absolute bottom-1 left-0 text-[#7A3E26] dark:text-[#DFBFA0]">
              <Truck size={40} />
            </span>
          </div>
          <div
            aria-hidden="true"
            className="op-road h-1 bg-[linear-gradient(90deg,#DFBFA0_50%,transparent_50%)] bg-[length:24px_100%] dark:bg-[linear-gradient(90deg,#4A3328_50%,transparent_50%)]"
          />
          <p className="mt-6 text-lg font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            Getting your route ready
          </p>
          <p className="mt-1 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
            Checking your sign-in...
          </p>
        </div>
      </Screen>
    );
  }

  if (user.role !== "operator") {
    return (
      <Screen>
        {/* road barrier */}
        <div aria-hidden="true" className="relative h-24 w-64">
          <span className="absolute bottom-0 left-4 h-16 w-4 rounded-t bg-[#2B211C] dark:bg-[#DFBFA0]" />
          <span className="op-lamp absolute left-[18px] top-4 h-3 w-3 rounded-full bg-[#B91C1C]" />
          <span className="op-arm absolute left-6 top-10 h-5 w-56 rounded-r bg-[repeating-linear-gradient(120deg,#7A3E26_0_18px,#fff_18px_36px)]" />
          <span className="absolute bottom-0 left-0 right-0 h-1 bg-[#DFBFA0] dark:bg-[#4A3328]" />
        </div>

        <h1 className="mt-8 text-4xl font-extrabold tracking-tight text-[#2B211C] dark:text-[#F7EFE6]">
          Operators only
        </h1>
        <p className="mt-3 max-w-sm text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
          This road is for our collection team. Your account doesn&apos;t have
          operator access.
        </p>
        <Link
          href="/"
          className="group mt-7 inline-flex items-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-[#5C2D1B] active:scale-95"
        >
          <ArrowLeft
            size={17}
            aria-hidden="true"
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to home
        </Link>
      </Screen>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7EFE6] lg:flex dark:bg-[#17100D]">
      <style>{animations}</style>
      <OperatorSidebar />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {/* each page eases in when you switch */}
        <div key={pathname} className="op-enter mx-auto w-full max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
};

export default OperatorLayout;
