import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  Leaf,
  Recycle,
  Scale,
  Truck,
} from "lucide-react";

const reasons = [
  {
    icon: Truck,
    title: "Pickup from your door",
    description:
      "No need to carry heavy waste anywhere. Our operator comes to your home or business at the time you choose.",
  },
  {
    icon: Scale,
    title: "Honest weight, clear price",
    description:
      "Waste is weighed in front of you and the price per kilogram is shown before you confirm. No hidden charges.",
  },
  {
    icon: ClipboardCheck,
    title: "Track every step",
    description:
      "From request to collection to recycling, you can see the status of your pickup from your dashboard anytime.",
  },
  {
    icon: Leaf,
    title: "Recycled, not dumped",
    description:
      "Collected waste is sorted and sent for recycling or safe disposal, so less of it ends up in landfills and rivers.",
  },
];

const WhyChooseUs = () => {
  return (
    <section className="bg-[#F7EFE6] py-16 lg:py-24 dark:bg-[#17100D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: heading */}
          <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
            <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
              Why Choose Us
            </p>
            <h2 className="mt-3 text-4xl leading-tight font-extrabold tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
              Waste pickup,
              <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
                without the hassle.
              </span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
              Most household waste in our cities ends up on roadsides and in
              drains. RenewRoute makes the right thing the easy thing — you
              request, we collect, and your waste goes where it should.
            </p>

            <Link
              href="/dashboard/request-pickup"
              className="group mt-8 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
            >
              Request Waste Pickup
              <ArrowRight
                size={17}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <p className="mt-4 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
              Serving homes and businesses across Dhaka.
            </p>
          </div>

          {/* Right: reasons, styled as a pickup slip */}
          <div className="relative lg:col-span-7">
            {/* second sheet peeking out behind */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rotate-2 rounded-2xl bg-[#DFBFA0] dark:bg-[#4A3328]"
            />

            <div className="relative rounded-2xl bg-white shadow-sm dark:bg-[#2B1B14]">
              <div className="flex items-center justify-between gap-4 rounded-t-2xl bg-[#7A3E26] px-5 py-4 text-white sm:px-8">
                <p className="text-lg font-bold">Your pickup slip</p>
                <p className="text-sm text-[#F0D9BE]">RenewRoute, Dhaka</p>
              </div>

              <ul className="px-5 sm:px-8">
                {reasons.map(({ icon: Icon, title, description }) => (
                  <li
                    key={title}
                    className="group flex gap-4 border-b-2 border-dashed border-[#E7D8C8] py-6 last:border-b-0 sm:gap-6 dark:border-[#4A3328]"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#7A3E26] text-[#7A3E26] transition duration-300 group-hover:-rotate-12 group-hover:bg-[#7A3E26] group-hover:text-white motion-reduce:transition-none dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:group-hover:bg-[#DFBFA0] dark:group-hover:text-[#2B211C]">
                      <Icon size={21} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-[#2B211C] sm:text-xl dark:text-[#F7EFE6]">
                        {title}
                      </h3>
                      <p className="mt-1.5 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                        {description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* tear line with punched notches */}
              <div aria-hidden="true" className="relative h-6 overflow-hidden">
                <span className="absolute inset-x-6 top-1/2 border-t-2 border-dashed border-[#DFBFA0] dark:border-[#4A3328]" />
                <span className="absolute -left-3 top-0 h-6 w-6 rounded-full bg-[#F7EFE6] dark:bg-[#17100D]" />
                <span className="absolute -right-3 top-0 h-6 w-6 rounded-full bg-[#F7EFE6] dark:bg-[#17100D]" />
              </div>

              <div className="flex items-center justify-between gap-4 px-5 pb-6 pt-3 sm:px-8">
                <p className="text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                  Request, collect, recycle.
                  <br />
                  That&apos;s the whole route.
                </p>

                {/* rubber stamp */}
                <span className="flex shrink-0 -rotate-12 items-center gap-1.5 rounded-md border-[3px] border-double border-[#0C45B0] px-3 py-1.5 text-sm font-extrabold uppercase tracking-wider text-[#0C45B0] dark:border-[#8FB3FF] dark:text-[#8FB3FF]">
                  <Recycle size={16} aria-hidden="true" />
                  Recycled
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;

