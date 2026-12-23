"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  acceptedExamples: string[];
};

const ServicesPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/categories`,
        );
        if (!res.ok) throw new Error("Failed to load services");
        const data = await res.json();
        setCategories(data);
      } catch {
        setError("Services could not be loaded. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  return (
    <main className="bg-[#F7EFE6] dark:bg-[#17100D]">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8 lg:pt-24">
        <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
          Our Services
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl leading-tight font-extrabold tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
          Pickup services for
          <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
            every type of waste
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
          One request, many categories. Add everything you have, we weigh it at
          your door, and you earn for every kilogram.
        </p>
      </section>

      {/* Service cards */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-[420px] animate-pulse rounded-3xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50"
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
          <p className="rounded-2xl bg-white px-6 py-5 text-[15px] text-[#6B5D54] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
            No services available right now.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, i) => (
              <article
                key={category._id}
                className="group flex animate-[fadeUp_0.7s_ease_both] flex-col overflow-hidden rounded-3xl border border-[#E7D8C8] bg-white transition-colors duration-200 hover:border-[#DFBFA0] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:hover:border-[#7A3E26]"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-4 right-4 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-[#7A3E26] dark:bg-[#2B1B14]/95 dark:text-[#DFBFA0]">
                    ৳{category.pricePerKg}/kg
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                    {category.name} Pickup
                  </h2>
                  <p className="mt-2 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                    {category.description}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {category.acceptedExamples.slice(0, 4).map((example) => (
                      <li
                        key={example}
                        className="flex items-center gap-2 text-sm text-[#6B5D54] dark:text-[#CBB8A6]"
                      >
                        <Check
                          size={15}
                          className="shrink-0 text-[#0C45B0] dark:text-[#8FB3FF]"
                          aria-hidden="true"
                        />
                        {example}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/dashboard/request-pickup"
                    className="group/btn mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-5 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] mt-auto"
                  >
                    Request Pickup
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/btn:translate-x-0.5"
                    />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-3xl bg-[#7A3E26] px-7 py-8 sm:flex-row dark:bg-[#2B1B14]">
          <div>
            <h2 className="text-2xl font-extrabold text-white">
              Have more than one type?
            </h2>
            <p className="mt-1 text-[15px] text-white/85">
              Add them all in a single pickup request. One visit, one payment.
            </p>
          </div>
          <Link
            href="/waste-categories"
            className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-[15px] font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#DFBFA0]"
          >
            See waste categories
            <ArrowRight
              size={17}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ServicesPage;
