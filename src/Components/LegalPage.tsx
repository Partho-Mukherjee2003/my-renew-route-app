import Link from "next/link";

export type LegalSection = {
  id: string;
  title: string;
  short: string;
  text: string[];
};

type Props = {
  title: string;
  accent: string;
  intro: string;
  sections: LegalSection[];
  other: { href: string; label: string };
};

const LegalPage = ({ title, accent, intro, sections, other }: Props) => {
  return (
    <main className="bg-[#F7EFE6] dark:bg-[#17100D]">
      <header className="bg-[#7A3E26] px-4 py-14 text-white sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-6xl">
            {title}
            <span className="block text-[#DFBFA0]">{accent}</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#F7EFE6] sm:text-lg">
            {intro}
          </p>
          <p className="mt-6 text-sm text-[#F0D9BE]">
            Last updated: December 2026
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[240px_1fr] lg:gap-14 lg:px-8 lg:py-16">
        {/* Contents */}
        <nav
          aria-label="On this page"
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <p className="mb-3 font-bold text-[#2B211C] dark:text-[#F7EFE6]">
            On this page
          </p>
          <ol className="border-l-2 border-[#DFBFA0] dark:border-[#4A3328]">
            {sections.map((section, i) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="-ml-0.5 block cursor-pointer border-l-2 border-transparent py-1.5 pl-4 text-sm text-[#6B5D54] transition-colors duration-200 hover:border-[#0C45B0] hover:text-[#0C45B0] dark:text-[#CBB8A6] dark:hover:border-[#8FB3FF] dark:hover:text-[#8FB3FF]"
                >
                  {i + 1}. {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Document sheet */}
        <article className="min-w-0 rounded-2xl border border-[#E7D8C8] bg-white px-5 sm:px-10 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          {sections.map((section, i) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 border-b border-dashed border-[#DFBFA0] py-9 last:border-b-0 dark:border-[#4A3328]"
            >
              <h2 className="flex items-baseline gap-3 text-xl font-bold text-[#2B211C] sm:text-2xl dark:text-[#F7EFE6]">
                <span className="text-[#7A3E26] tabular-nums dark:text-[#DFBFA0]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {section.title}
              </h2>

              <p className="mt-4 rounded-r-lg border-l-4 border-[#0C45B0] bg-[#F7EFE6] px-4 py-3 text-[15px] leading-7 font-semibold text-[#2B211C] dark:border-[#8FB3FF] dark:bg-[#201511] dark:text-[#F7EFE6]">
                In short: {section.short}
              </p>

              {section.text.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 max-w-2xl text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 pb-16 sm:flex-row sm:justify-end sm:px-6 lg:px-8">
        <a
          href="mailto:support@renewroute.com"
          className="cursor-pointer rounded-lg border border-[#7A3E26] px-5 py-3 text-center text-sm font-semibold text-[#7A3E26] transition-colors duration-200 hover:bg-[#7A3E26] hover:text-white dark:border-[#DFBFA0] dark:text-[#DFBFA0] dark:hover:bg-[#DFBFA0] dark:hover:text-[#2B211C]"
        >
          Ask us a question
        </a>
        <Link
          href={other.href}
          className="cursor-pointer rounded-lg bg-[#0C45B0] px-5 py-3 text-center text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#09388F]"
        >
          {other.label}
        </Link>
      </div>
    </main>
  );
};

export default LegalPage;
