import { Star } from "lucide-react";

export type Review = {
  name: string;
  area: string;
  rating: number;
  message: string;
};

// three note colours that repeat
const notes = [
  {
    card: "border-[#E7D8C8] bg-[#F7EFE6] text-[#2B211C] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#F7EFE6]",
    muted: "text-[#6B5D54] dark:text-[#CBB8A6]",
    star: "fill-[#0C45B0] text-[#0C45B0] dark:fill-[#8FB3FF] dark:text-[#8FB3FF]",
  },
  {
    card: "border-[#7A3E26] bg-[#7A3E26] text-white",
    muted: "text-[#F0D9BE]",
    star: "fill-[#F0D9BE] text-[#F0D9BE]",
  },
  {
    card: "border-[#0C45B0] bg-[#0C45B0] text-white",
    muted: "text-[#D6E3FF]",
    star: "fill-white text-white",
  },
];

const animations = `
.rv-track{animation:rv-move var(--rv-time) linear infinite}
.rv-reverse{animation-direction:reverse}
.rv-row:hover .rv-track,.rv-row:focus-within .rv-track,.rv-row:active .rv-track,.rv:has(.rv-pause:checked) .rv-track{animation-play-state:paused}
@keyframes rv-move{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){
  .rv-track{animation:none}
  .rv-row{overflow-x:auto}
  .rv-copy,.rv-control{display:none}
}
`;

const Card = ({ review, tone }: { review: Review; tone: number }) => {
  const note = notes[tone % notes.length];
  return (
    <article
      className={`relative flex h-full w-[280px] flex-col rounded-xl border p-6 sm:w-[360px] ${note.card}`}
    >
      {/* paper tape */}
      <span
        aria-hidden="true"
        className="absolute -top-3 left-8 h-6 w-16 -rotate-6 bg-[#DFBFA0]/80"
      />
      <div
        className="flex gap-0.5"
        role="img"
        aria-label={`Rated ${review.rating} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            aria-hidden="true"
            className={star <= review.rating ? note.star : "opacity-30"}
          />
        ))}
      </div>
      <blockquote className="mt-4 flex-1 break-words text-[15px] leading-7">
        {review.message}
      </blockquote>
      <div className="mt-5 border-t border-dashed border-[#DFBFA0]/70 pt-4">
        <p className="font-bold">{review.name}</p>
        <p className={`text-sm ${note.muted}`}>{review.area}</p>
      </div>
    </article>
  );
};

const Row = ({ items, reverse }: { items: Review[]; reverse?: boolean }) => {
  // repeat short lists so the moving row has no gap
  const repeat = Math.max(1, Math.ceil(6 / items.length));
  const filled = Array.from({ length: repeat }, () => items).flat();

  return (
    <div
      tabIndex={0}
      aria-label="Customer reviews"
      className="rv-row overflow-hidden pb-3 pt-4"
    >
      <div
        className={`rv-track flex w-max ${reverse ? "rv-reverse" : ""}`}
        style={{ ["--rv-time" as string]: `${filled.length * 8}s` }}
      >
        {/* second copy makes the loop seamless */}
        {[...filled, ...filled].map((review, i) => (
          <div
            key={i}
            aria-hidden={i >= items.length}
            className={`pr-5 ${i >= items.length ? "rv-copy" : ""}`}
          >
            <Card
              review={review}
              tone={(i % filled.length) + (reverse ? 1 : 0)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

const Reviews = ({ reviews = [] }: { reviews?: Review[] }) => {
  const twoRows = reviews.length >= 6;
  const first = twoRows ? reviews.filter((_, i) => i % 2 === 0) : reviews;
  const second = twoRows ? reviews.filter((_, i) => i % 2 === 1) : [];

  return (
    <section className="rv overflow-hidden bg-white py-16 lg:py-24 dark:bg-[#201511]">
      <style>{animations}</style>

      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
          Notes from
          <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
            our doorsteps.
          </span>
        </h2>

        {reviews.length > 0 && (
          <label className="rv-control cursor-pointer rounded-lg border border-[#E7D8C8] px-4 py-2 text-sm font-semibold text-[#7A3E26] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#0C45B0] has-[:checked]:bg-[#7A3E26] has-[:checked]:text-white dark:border-[#4A3328] dark:text-[#DFBFA0]">
            <input type="checkbox" className="rv-pause sr-only" />
            Pause reviews
          </label>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-10 px-4 text-center text-[#6B5D54] dark:text-[#CBB8A6]">
          No reviews yet.
        </p>
      ) : (
        <div className="mt-8 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
          <Row items={first} />
          {twoRows && <Row items={second} reverse />}
        </div>
      )}
    </section>
  );
};

export default Reviews;
