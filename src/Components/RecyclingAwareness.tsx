import { Check, Leaf } from "lucide-react";

const facts = [
  {
    value: "450 years",
    text: "A single plastic bottle can take this long to break down in nature.",
  },
  {
    value: "Endlessly",
    text: "Glass can be recycled again and again without losing its quality.",
  },
  {
    value: "17 trees",
    text: "Recycling one ton of paper saves about this many trees from being cut.",
  },
];

const tips = [
  "Keep wet waste (food scraps) and dry waste (plastic, paper) in separate bags.",
  "Rinse bottles and containers lightly before handing them over.",
  "Keep batteries and old electronics aside — never mix them with household waste.",
  "Flatten cardboard boxes so they take less space during pickup.",
];

const RecyclingAwareness = () => {
  return (
    <section className="bg-[#F7EFE6] py-16 lg:py-24 dark:bg-[#17100D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: heading + tips */}
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
              Recycling Awareness
            </p>
            <h2 className="mt-3 text-4xl leading-tight font-extrabold tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
              Small habits,
              <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
                cleaner city.
              </span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
              Recycling starts at home. A little sorting before pickup makes a
              big difference — more of your waste gets recycled, and less ends
              up polluting our rivers and streets.
            </p>

            <ul className="mt-8 space-y-4">
              {tips.map((tip) => (
                <li key={tip} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0C45B0] text-white">
                    <Check size={14} aria-hidden="true" />
                  </span>
                  <span className="text-[15px] leading-7 text-[#2B211C] dark:text-[#F7EFE6]">
                    {tip}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: fact panel */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#7A3E26] p-8 sm:p-10 dark:bg-[#2B1B14]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#DFBFA0]">
                <Leaf size={21} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-2xl font-bold text-white">
                Why it matters
              </h3>

              <div className="mt-8 space-y-7">
                {facts.map((fact) => (
                  <div
                    key={fact.value}
                    className="border-b border-white/15 pb-7 last:border-b-0 last:pb-0"
                  >
                    <p className="text-3xl font-extrabold tracking-tight text-[#DFBFA0]">
                      {fact.value}
                    </p>
                    <p className="mt-1.5 max-w-md text-[15px] leading-7 text-white/85">
                      {fact.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RecyclingAwareness;
