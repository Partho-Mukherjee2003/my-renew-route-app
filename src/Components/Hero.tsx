import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const steps = [
  { title: "You request", text: "Ask for a pickup from your home or business." },
  { title: "We collect", text: "We come to your doorstep and take it from there." },
  { title: "We recycle", text: "Waste is sorted, and what can be reused is recycled." },
];

const animations = `
.hero-rise{animation:hero-rise .7s cubic-bezier(.2,.7,.2,1) both}
.hero-line{stroke-dasharray:1;animation:hero-draw .9s .6s ease-out both}
@keyframes hero-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes hero-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.hero-rise,.hero-line{animation:none}}
`;

const Hero = () => {
  return (
    <section className="bg-[#F7EFE6] dark:bg-[#17100D]">
      <style>{animations}</style>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 py-12 lg:grid-cols-12 lg:gap-14 lg:py-20">
          {/* Text */}
          <div className="hero-rise lg:col-span-6">
            <p className="text-sm font-semibold text-[#7A3E26] dark:text-[#DFBFA0]">
              Smart waste collection &amp; recycling
            </p>

            <h1 className="mt-4 text-[42px] font-extrabold leading-[1.08] tracking-tight text-[#2B211C] sm:text-6xl xl:text-[68px] dark:text-[#F7EFE6]">
              Your waste, collected. Your city,{" "}
              <span className="relative inline-block text-[#7A3E26] dark:text-[#F0D9BE]">
                cleaner.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 14"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full"
                >
                  <path
                    className="hero-line"
                    pathLength={1}
                    d="M3 10 C50 3 130 2 197 7"
                    fill="none"
                    stroke="#0C45B0"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-7 text-[#6B5D54] sm:text-lg sm:leading-8 dark:text-[#CBB8A6]">
              RenewRoute picks up waste from your home or business, sorts it
              carefully and recycles what can be reused. Simple, safe and
              responsible.
            </p>

            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition duration-200 hover:bg-[#09388F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C45B0] active:scale-95"
              >
                Request waste pickup
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/services"
                className="self-center text-[15px] font-semibold text-[#2B211C] underline decoration-[#DFBFA0] decoration-2 underline-offset-8 transition-colors hover:decoration-[#7A3E26] dark:text-[#F7EFE6] dark:hover:decoration-[#DFBFA0]"
              >
                Explore services
              </Link>
            </div>
          </div>

          {/* Photo */}
          <div
            className="hero-rise lg:col-span-6"
            style={{ animationDelay: "0.15s" }}
          >
            <figure className="group overflow-hidden rounded-t-[120px] rounded-b-2xl sm:rounded-t-[200px]">
              <Image
                src="https://i.ibb.co.com/nNX83rdH/zibik-i-R4m-Clggz-EU-unsplash.jpg"
                alt="Waste collection and recycling"
                width={1024}
                height={1024}
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="h-[380px] w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-[500px] lg:h-[560px]"
              />
            </figure>
          </div>
        </div>

        {/* How it works: three stops on one route */}
        <div>
          <ol className="grid border-t border-[#DFBFA0] py-8 sm:grid-cols-3 sm:gap-8 dark:border-[#4A3328]">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="hero-rise relative flex gap-4 pb-7 last:pb-0 sm:block sm:pb-0"
                style={{ animationDelay: `${0.3 + i * 0.12}s` }}
              >
                {/* dashed route between stops */}
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-[17px] top-9 border-l-2 border-dashed border-[#DFBFA0] sm:-right-8 sm:bottom-auto sm:left-9 sm:top-[17px] sm:border-l-0 sm:border-t-2 dark:border-[#4A3328]"
                  />
                )}

                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A3E26] text-sm font-bold text-white dark:bg-[#DFBFA0] dark:text-[#2B211C]">
                  {i + 1}
                </span>

                <div className="sm:mt-4">
                  <h2 className="text-base font-bold text-[#2B211C] dark:text-[#F7EFE6]">
                    {step.title}
                  </h2>
                  <p className="mt-1 max-w-xs text-sm leading-6 text-[#6B5D54] dark:text-[#CBB8A6]">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Hero;
