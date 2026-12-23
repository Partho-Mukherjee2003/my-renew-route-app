"use client";

import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  ClipboardList,
  CreditCard,
  Recycle,
  Truck,
} from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    title: "You request a pickup",
    description:
      "Choose your waste categories, estimated weight, address and a time that suits you.",
    yourPart: true,
  },
  {
    icon: BadgeCheck,
    title: "We approve & assign",
    description:
      "Our admin checks your request and assigns a trained operator near your area.",
  },
  {
    icon: Truck,
    title: "Operator collects",
    description:
      "The operator arrives, weighs the waste in front of you and takes it away.",
  },
  {
    icon: CreditCard,
    title: "You pay online",
    description:
      "Pay the final amount based on the actual weight, securely from your dashboard.",
    yourPart: true,
  },
  {
    icon: Recycle,
    title: "Sorted & recycled",
    description:
      "Your waste is sorted, recycled where possible and the rest disposed of safely.",
  },
];

const HowItWorks = () => {
  const routeRef = useRef<HTMLOListElement>(null);
  // how far down the route the truck has driven, in px
  const [travel, setTravel] = useState(24);
  const [reached, setReached] = useState(1);

  useEffect(() => {
    const drive = () => {
      const route = routeRef.current;
      if (!route) return;
      const stops = Array.from(route.querySelectorAll<HTMLLIElement>("li"));
      const end = stops[stops.length - 1].offsetTop + 24;
      const scrolled =
        window.innerHeight * 0.65 - route.getBoundingClientRect().top;
      const next = Math.min(Math.max(scrolled, 24), end);
      setTravel(next);
      setReached(stops.filter((stop) => stop.offsetTop + 24 <= next).length);
    };

    drive();
    window.addEventListener("scroll", drive, { passive: true });
    window.addEventListener("resize", drive);
    return () => {
      window.removeEventListener("scroll", drive);
      window.removeEventListener("resize", drive);
    };
  }, []);

  return (
    <section className="bg-white py-16 lg:py-24 dark:bg-[#201511]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl md:mx-auto md:text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#0C45B0] dark:text-[#8FB3FF]">
            How It Works
          </p>
          <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
            From your door
            <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
              to a new life.
            </span>
          </h2>
          <p className="mt-4 text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
            Five simple steps. You only do the first and the fourth — we handle
            everything in between.
          </p>
        </div>

        <ol ref={routeRef} className="relative mt-14 space-y-10 md:space-y-6">
          {/* Road: the driven part turns blue, the truck leads it */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-6 top-0 w-2 -translate-x-1/2 rounded-full bg-[#E7D8C8] md:left-1/2 dark:bg-[#4A3328]"
          >
            <span
              className="block w-full rounded-full bg-[#0C45B0] transition-[height] duration-300 ease-out motion-reduce:transition-none"
              style={{ height: travel }}
            />
            <span
              className="absolute left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0C45B0] text-white transition-[top] duration-300 ease-out motion-reduce:transition-none"
              style={{ top: travel }}
            >
              <Truck size={18} />
            </span>
          </div>

          {steps.map(({ icon: Icon, title, description, yourPart }, i) => {
            const done = i < reached;
            const left = i % 2 === 0;
            return (
              <li key={title} className="relative min-h-28">
                {/* stop on the road */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white transition-colors duration-300 md:left-1/2 md:-translate-x-1/2 dark:border-[#201511] ${
                    done
                      ? "bg-[#7A3E26] text-white dark:bg-[#DFBFA0] dark:text-[#2B211C]"
                      : "bg-[#F7EFE6] text-[#7A3E26] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
                  }`}
                >
                  <Icon size={20} />
                </span>

                <div
                  className={`pl-16 md:w-1/2 ${
                    left
                      ? "md:pl-0 md:pr-14 md:text-right"
                      : "md:ml-auto md:pl-14"
                  }`}
                >
                  <p className="text-sm font-semibold text-[#7A3E26] dark:text-[#DFBFA0]">
                    Stop {i + 1}
                    {yourPart && (
                      <span className="ml-2 rounded bg-[#DFBFA0] px-2 py-0.5 text-xs text-[#2B211C]">
                        Your part
                      </span>
                    )}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                    {title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                    {description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
