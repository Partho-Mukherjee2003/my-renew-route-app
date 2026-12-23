import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Recycle } from "lucide-react";

const values = [
  {
    title: "Honesty first",
    description:
      "Clear prices, honest weight and no hidden charges — in every pickup, every time.",
  },
  {
    title: "Care for nature",
    description:
      "We treat waste as a resource. If it can be recycled or composted, it should not be dumped.",
  },
  {
    title: "Respect for people",
    description:
      "From our customers to our operators, everyone in the chain deserves fair and polite service.",
  },
  {
    title: "Open process",
    description:
      "You can follow your waste from your door to the recycling center, step by step.",
  },
];

const stats = [
  { value: "6", label: "Waste categories" },
  { value: "10", label: "Areas in Dhaka" },
  { value: "5", label: "Simple pickup steps" },
  { value: "100%", label: "Tracked collections" },
];

const photos = {
  workers:
    "https://i.ibb.co.com/rR5D8ZSs/jutta-gutberlet-NLp321g-U-V4-unsplash.jpg",
  facility:
    "https://i.ibb.co.com/gbr9PG6B/nathan-cima-HOd-W9-Br-Ydeo-unsplash.jpg",
  cleanup:
    "https://i.ibb.co.com/ccYCmztn/vitaly-gariev-SL4-NGT-XP1-I-unsplash.jpg",
  plant:
    "https://i.ibb.co.com/mCWPjJRQ/Stock-Cake-Recycling-Plant-Activity-994374-standard.jpg",
};

// Sections slide up as you scroll (only in browsers that support it)
const animations = `
@supports (animation-timeline: view()){
  .ab-reveal{animation:ab-up linear both;animation-timeline:view();animation-range:entry 0% entry 45%}
}
@keyframes ab-up{from{opacity:0;translate:0 40px}to{opacity:1;translate:0 0}}
.ab-badge{animation:ab-spin 18s linear infinite}
@keyframes ab-spin{to{rotate:360deg}}
@media (prefers-reduced-motion:reduce){.ab-reveal,.ab-badge{animation:none}}
`;

const Photo = ({
  src,
  alt,
  note,
  className,
}: {
  src: string;
  alt: string;
  note: string;
  className: string;
}) => (
  <figure
    className={`absolute bg-white p-2 pb-3 shadow-lg transition duration-300 hover:z-10 hover:rotate-0 hover:scale-105 motion-reduce:transition-none dark:bg-[#2B1B14] ${className}`}
  >
    <div className="relative aspect-[4/3]">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 34vw, 70vw"
        className="object-cover"
      />
    </div>
    <figcaption className="pt-2 text-center text-xs font-semibold text-[#7A3E26] sm:text-sm dark:text-[#DFBFA0]">
      {note}
    </figcaption>
  </figure>
);

const AboutPage = () => {
  return (
    <main className="overflow-hidden bg-[#F7EFE6] dark:bg-[#17100D]">
      <style>{animations}</style>

      {/* Header */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
        <p className="text-sm font-semibold text-[#0C45B0] dark:text-[#8FB3FF]">
          About RenewRoute
        </p>
        <h1 className="mt-4 max-w-5xl text-[40px] font-extrabold leading-[1.08] tracking-tight text-[#2B211C] sm:text-6xl lg:text-7xl dark:text-[#F7EFE6]">
          We believe waste is not the end.{" "}
          <span className="text-[#7A3E26] dark:text-[#F0D9BE]">
            It is a new beginning.
          </span>
        </h1>

        <div className="mt-10 flex items-center justify-between gap-8 border-t-2 border-[#2B211C] pt-6 dark:border-[#DFBFA0]">
          <p className="max-w-2xl text-base leading-7 text-[#6B5D54] sm:text-lg sm:leading-8 dark:text-[#CBB8A6]">
            RenewRoute is a smart waste collection and recycling platform for
            homes and businesses in Dhaka. We collect your waste from your door,
            sort it by category, and make sure it is recycled or disposed of in
            the right way.
          </p>

          {/* rotating badge */}
          <div
            aria-hidden="true"
            className="relative hidden h-32 w-32 shrink-0 md:block"
          >
            <svg viewBox="0 0 120 120" className="ab-badge h-full w-full">
              <path id="ab-circle" d="M60 12a48 48 0 1 1-.1 0" fill="none" />
              <text className="fill-[#7A3E26] text-[11px] font-bold uppercase dark:fill-[#DFBFA0]">
                <textPath href="#ab-circle" textLength="298">
                  Collect • Sort • Recycle • Repeat •
                </textPath>
              </text>
            </svg>
            <Recycle
              size={34}
              className="absolute inset-0 m-auto text-[#0C45B0] dark:text-[#8FB3FF]"
            />
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="bg-white py-16 lg:py-24 dark:bg-[#201511]">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          {/* snapshots */}
          <div className="relative h-[430px] sm:h-[560px] lg:h-[580px]">
            <Photo
              src={photos.workers}
              alt="Recycling workers sorting collected waste"
              note="Sorting by hand, category by category"
              className="left-0 top-0 w-[78%] -rotate-3"
            />
            <Photo
              src={photos.facility}
              alt="Inside a waste sorting facility"
              note="Sorting facility"
              className="right-0 top-[34%] w-[56%] rotate-3"
            />
            <Photo
              src={photos.cleanup}
              alt="Volunteers cleaning a park together"
              note="Community clean-up"
              className="bottom-0 left-[4%] w-[58%] -rotate-2"
            />
          </div>

          <div className="ab-reveal">
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
              Started with a simple question
            </h2>
            <div className="mt-6 space-y-5 text-base leading-8 text-[#6B5D54] dark:text-[#CBB8A6]">
              <p>
                Every day, tons of plastic, paper, glass and metal from our
                homes end up on roadsides, in drains and in rivers. Yet most of
                this waste could be recycled into something useful again.
              </p>
              <p className="border-l-4 border-[#0C45B0] pl-5 text-xl font-semibold leading-8 text-[#2B211C] dark:border-[#8FB3FF] dark:text-[#F7EFE6]">
                The problem was never that people do not care. The problem was
                that doing the right thing was difficult.
              </p>
              <p>
                RenewRoute was built to change that: one simple pickup request,
                a trained operator at your door, honest weighing, online payment
                and a clear recycling report.
              </p>
              <p>
                Today we serve neighbourhoods across Dhaka, and we are growing
                area by area, with one goal: a cleaner city where nothing useful
                goes to waste.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission and vision: one block, two halves */}
      <section className="grid md:grid-cols-2">
        <div className="bg-[#7A3E26] px-6 py-14 text-white sm:px-10 lg:px-16 lg:py-20">
          <div className="ab-reveal ml-auto max-w-lg">
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Our mission
            </h2>
            <p className="mt-5 text-lg leading-8 text-[#F7EFE6]">
              To make waste collection simple, transparent and reliable for
              every home and business, and to send as much collected waste as
              possible back into recycling instead of landfills.
            </p>
          </div>
        </div>
        <div className="bg-[#0C45B0] px-6 py-14 text-white sm:px-10 lg:px-16 lg:py-20">
          <div className="ab-reveal max-w-lg">
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Our vision
            </h2>
            <p className="mt-5 text-lg leading-8 text-[#F7EFE6]">
              A Bangladesh where waste is treated as a resource, cities stay
              clean, and recycling is a normal part of everyday life for
              everyone.
            </p>
          </div>
        </div>
      </section>

      {/* Plant photo */}
      <figure className="relative h-72 sm:h-[460px]">
        <Image
          src={photos.plant}
          alt="Workers at a recycling plant processing waste"
          fill
          sizes="100vw"
          className="object-cover"
        />
        <figcaption className="absolute inset-x-4 bottom-4 max-w-xl rounded-xl bg-[#F7EFE6] p-5 text-lg font-semibold leading-8 text-[#2B211C] sm:bottom-8 sm:left-8 sm:right-auto sm:p-7 sm:text-xl dark:bg-[#201511] dark:text-[#F7EFE6]">
          Your waste does not disappear. With RenewRoute, it starts a new
          journey.
        </figcaption>
      </figure>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
          How we work,{" "}
          <span className="text-[#7A3E26] dark:text-[#F0D9BE]">every day.</span>
        </h2>

        <ul className="mt-10 border-t border-[#DFBFA0] dark:border-[#4A3328]">
          {values.map((value) => (
            <li
              key={value.title}
              className="ab-reveal group grid gap-2 border-b border-[#DFBFA0] py-7 transition-colors duration-300 hover:bg-white md:grid-cols-2 md:items-center md:gap-10 md:px-5 dark:border-[#4A3328] dark:hover:bg-[#2B1B14]"
            >
              <h3 className="text-2xl font-bold text-[#2B211C] transition duration-300 group-hover:translate-x-2 group-hover:text-[#7A3E26] motion-reduce:transition-none sm:text-3xl dark:text-[#F7EFE6] dark:group-hover:text-[#F0D9BE]">
                {value.title}
              </h3>
              <p className="max-w-lg text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                {value.description}
              </p>
            </li>
          ))}
        </ul>

        {/* Numbers */}
        <dl className="mt-16 grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="ab-reveal flex flex-col-reverse border-l-4 border-[#7A3E26] pl-5 dark:border-[#DFBFA0]"
            >
              <dt className="mt-1 text-sm font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
                {stat.label}
              </dt>
              <dd className="text-5xl font-extrabold tracking-tight text-[#2B211C] sm:text-6xl dark:text-[#F7EFE6]">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* CTA */}
        <div className="ab-reveal mt-16 flex flex-col gap-6 rounded-2xl border-2 border-dashed border-[#7A3E26] bg-white p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between dark:border-[#DFBFA0] dark:bg-[#2B1B14]">
          <div>
            <h2 className="text-2xl font-bold text-[#2B211C] sm:text-3xl dark:text-[#F7EFE6]">
              Ready to clear your waste the right way?
            </h2>
            <p className="mt-2 text-base text-[#6B5D54] dark:text-[#CBB8A6]">
              Create your account and request your first pickup today.
            </p>
          </div>
          <Link
            href="/dashboard/request-pickup"
            className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#09388F] active:scale-95"
          >
            Request waste pickup
            <ArrowRight
              size={17}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;

