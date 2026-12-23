"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";

type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
};

const WasteCategoriesPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selected, setSelected] = useState<Category | null>(null);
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

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, []);

  return (
    <main className="bg-white dark:bg-[#201511]">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8 lg:pt-24">
        <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
          Waste Categories
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl leading-tight font-extrabold tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
          Know your waste,
          <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
            earn from it
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
          Click any category to see what we accept and how much you earn per
          kilogram. Sorting at home makes pickup faster for everyone.
        </p>
      </section>

      {/* Category cards */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-[380px] animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
              />
            ))}
          </div>
        ) : error ? (
          <p
            role="alert"
            className="rounded-2xl bg-[#FEE2E2] px-6 py-5 text-[15px] font-medium text-[#991B1B]"
          >
            {error}
          </p>
        ) : categories.length === 0 ? (
          <p className="rounded-2xl bg-[#F7EFE6] px-6 py-5 text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
            No categories available right now.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, i) => (
              <article
                key={category._id}
                className="group flex animate-[fadeUp_0.7s_ease_both] flex-col overflow-hidden rounded-3xl border border-[#E7D8C8] bg-[#F7EFE6] transition-colors duration-200 hover:border-[#DFBFA0] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:hover:border-[#7A3E26]"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <button
                  type="button"
                  onClick={() => setSelected(category)}
                  className="relative block h-52 w-full cursor-pointer overflow-hidden text-left"
                  aria-label={`View details of ${category.name}`}
                >
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-[#7A3E26] px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                      {category.name}
                    </h2>
                    <p className="shrink-0 text-lg font-extrabold text-[#0C45B0] dark:text-[#8FB3FF]">
                      ৳{category.pricePerKg}
                      <span className="text-sm font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
                        {" "}
                        / kg
                      </span>
                    </p>
                  </div>
                  <p className="mt-2 line-clamp-3 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                    {category.description}
                  </p>
                  <p className="mt-3 text-sm text-[#7A3E26] dark:text-[#DFBFA0]">
                    <span className="font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
                      Accepted:{" "}
                    </span>
                    {category.acceptedExamples.join(" · ")}
                  </p>

                  <div className="mt-auto flex gap-3 pt-6">
                    <button
                      type="button"
                      onClick={() => setSelected(category)}
                      className="flex-1 cursor-pointer rounded-lg border border-[#7A3E26] px-4 py-3 text-[15px] font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#7A3E26] hover:text-white dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:hover:bg-[#DFBFA0] dark:hover:text-[#2B211C]"
                    >
                      View Details
                    </button>
                    <Link
                      href="/dashboard/request-pickup"
                      className="group/btn inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0C45B0] px-4 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
                    >
                      Request Pickup
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover/btn:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Details modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#2B211C]/60 p-0 sm:items-center sm:p-6"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.name} details`}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl animate-[fadeUp_0.35s_ease_both] overflow-y-auto rounded-t-3xl bg-white sm:rounded-3xl dark:bg-[#2B1B14]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 sm:h-72">
              <Image
                src={selected.image}
                alt={selected.name}
                fill
                sizes="(min-width: 640px) 672px, 100vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#2B211C] transition-colors duration-200 hover:bg-[#DFBFA0]"
              >
                <X size={20} aria-hidden="true" />
              </button>
              <span className="absolute bottom-4 left-5 rounded-full bg-white/95 px-3.5 py-1.5 text-sm font-bold text-[#7A3E26] dark:bg-[#2B1B14]/95 dark:text-[#DFBFA0]">
                ৳{selected.pricePerKg} per kg
              </span>
            </div>

            <div className="p-6  sm:p-8">
              <h2 className="text-2xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
                {selected.name}
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                {selected.description}
              </p>

              <h3 className="mt-6 text-sm font-bold tracking-wide text-[#7A3E26] uppercase dark:text-[#F0D9BE]">
                What we accept
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {selected.acceptedExamples.map((example) => (
                  <li
                    key={example}
                    className="flex items-center gap-2.5 rounded-xl bg-[#F7EFE6] px-4 py-3 text-sm font-medium text-[#2B211C] dark:bg-[#201511] dark:text-[#F7EFE6]"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0C45B0] text-white">
                      <Check size={12} aria-hidden="true" />
                    </span>
                    {example}
                  </li>
                ))}
              </ul>

              <p className="mt-6 rounded-xl border border-[#E7D8C8] px-4 py-3 text-sm leading-6 text-[#6B5D54] dark:border-[#4A3328] dark:text-[#CBB8A6]">
                Keep this waste separate and dry if possible. Our operator will
                weigh it at your door and the final amount will be calculated
                from the actual weight.
              </p>

              <Link
                href="/dashboard/request-pickup"
                className="group  mt-6 flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
              >
                Request Pickup for {selected.name}
                <ArrowRight
                  size={17}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default WasteCategoriesPage;

