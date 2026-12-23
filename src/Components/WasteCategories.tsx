"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
};

const WasteCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/categories`,
        );
        if (!res.ok) throw new Error("Failed to load categories");
        const data = await res.json();
        setCategories(data);
      } catch {
        setError("Categories could not be loaded. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const activeCategory = categories[active];

  return (
    <section className="bg-white py-16 lg:py-24 dark:bg-[#201511]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
              Waste Categories
            </p>
            <h2 className="mt-3 text-4xl leading-tight font-extrabold tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
              What can you hand
              <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
                over to us?
              </span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
            From plastic bottles to old electronics, each type is recycled or
            disposed of in the right way. Prices are per kilogram, weighed at
            your doorstep.
          </p>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12">
            <div className="hidden h-[560px] animate-pulse rounded-2xl bg-[#DFBFA0]/40 lg:col-span-5 lg:block dark:bg-[#4A3328]/50" />
            <div className="space-y-4 lg:col-span-7">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-2xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
                />
              ))}
            </div>
          </div>
        ) : error ? (
          <p
            role="alert"
            className="mt-10 rounded-2xl bg-[#FEE2E2] px-6 py-5 text-[15px] font-medium text-[#991B1B] lg:mt-14"
          >
            {error}
          </p>
        ) : categories.length === 0 ? (
          <p className="mt-10 rounded-2xl bg-[#F7EFE6] px-6 py-5 text-[15px] text-[#6B5D54] lg:mt-14 dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
            No categories available right now.
          </p>
        ) : (
          <>
            <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12">
              {/* Large photo, changes with the selected row (desktop) */}
              <div className="hidden lg:col-span-5 lg:block">
                <div className="sticky top-24 h-[560px] overflow-hidden rounded-2xl bg-[#F7EFE6] dark:bg-[#2B1B14]">
                  {categories.map((category, i) => (
                    <Image
                      key={category._id}
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(min-width: 1024px) 40vw, 1px"
                      aria-hidden={active !== i}
                      className={`object-cover transition duration-700 motion-reduce:transition-none ${
                        active === i
                          ? "scale-100 opacity-100"
                          : "scale-105 opacity-0"
                      }`}
                    />
                  ))}

                  <div className="absolute bottom-5 left-5 rounded-2xl border border-[#E7D8C8] bg-white/95 px-4 py-3 dark:border-[#4A3328] dark:bg-[#2B1B14]/95">
                    <p className="text-sm font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                      {activeCategory.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B5D54] dark:text-[#CBB8A6]">
                      {activeCategory.acceptedExamples.join(" · ")} — ৳
                      {activeCategory.pricePerKg}/kg
                    </p>
                  </div>
                </div>
              </div>

              {/* Rate list */}
              <ul className="border-t-2 border-[#2B211C] lg:col-span-7 dark:border-[#DFBFA0]">
                {categories.map((category, i) => {
                  const selected = active === i;
                  return (
                    <li
                      key={category._id}
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      className={`relative cursor-pointer border-b border-[#E7D8C8] transition-colors duration-300 dark:border-[#4A3328] ${
                        selected ? "lg:bg-[#F7EFE6] dark:lg:bg-[#2B1B14]" : ""
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-0 left-0 hidden h-full w-[3px] bg-[#7A3E26] transition-opacity duration-300 lg:block dark:bg-[#DFBFA0] ${
                          selected ? "opacity-100" : "opacity-0"
                        }`}
                      />

                      <div className="flex gap-4 py-5 lg:px-5">
                        {/* Small photo (mobile and tablet) */}
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-28 lg:hidden">
                          <Image
                            src={category.image}
                            alt=""
                            fill
                            sizes="112px"
                            className="object-cover"
                          />
                        </div>

                        <span
                          aria-hidden="true"
                          className={`hidden pt-1 text-sm font-bold tabular-nums lg:block ${
                            selected
                              ? "text-[#0C45B0] dark:text-[#8FB3FF]"
                              : "text-[#DFBFA0] dark:text-[#4A3328]"
                          }`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <h3 className="text-lg font-bold text-[#2B211C] sm:text-2xl dark:text-[#F7EFE6]">
                              <button
                                type="button"
                                onClick={() => setActive(i)}
                                aria-pressed={selected}
                                className="cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0C45B0]"
                              >
                                {category.name}
                              </button>
                            </h3>
                            <p className="text-lg font-extrabold tabular-nums text-[#0C45B0] sm:text-2xl dark:text-[#8FB3FF]">
                              ৳{category.pricePerKg}
                              <span className="text-sm font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
                                {" "}
                                / kg
                              </span>
                            </p>
                          </div>

                          <p className="mt-1 text-sm text-[#7A3E26] dark:text-[#DFBFA0]">
                            <span className="font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
                              Accepted:{" "}
                            </span>
                            {category.acceptedExamples.join(" · ")}
                          </p>

                          {/* Details: always on small screens, opens on desktop */}
                          <div
                            className={`grid transition-all duration-300 motion-reduce:transition-none ${
                              selected
                                ? "lg:visible lg:grid-rows-[1fr] lg:opacity-100"
                                : "lg:invisible lg:grid-rows-[0fr] lg:opacity-0"
                            }`}
                          >
                            <div className="overflow-hidden">
                              <p className="mt-3 max-w-xl text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                                {category.description}
                              </p>
                              <Link
                                href="/waste-categories"
                                aria-label={`Learn more about ${category.name}`}
                                className="group mt-2 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF] dark:hover:text-[#F0D9BE]"
                              >
                                Learn more
                                <ArrowRight
                                  size={16}
                                  aria-hidden="true"
                                  className="transition-transform group-hover:translate-x-1"
                                />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-10 flex flex-col items-center justify-between gap-5 lg:flex-row">
              <p className="text-center text-[15px] text-[#6B5D54] lg:text-left dark:text-[#CBB8A6]">
                Not sure which category your waste falls into?{" "}
                <Link
                  href="/waste-categories"
                  className="cursor-pointer font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF] dark:hover:text-[#F0D9BE]"
                >
                  See the full guide
                </Link>{" "}
                — or just request a pickup and our operator will sort it out.
              </p>

              <Link
                href="/waste-categories"
                className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#5C2D1B]"
              >
                View all categories
                <ArrowRight
                  size={17}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default WasteCategories;
