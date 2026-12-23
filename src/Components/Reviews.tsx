"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  Loader2,
  Star,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export type Review = {
  _id?: string;
  name: string;
  image?: string;
  area: string;
  rating: number;
  message: string;
};

const notes = [
  {
    card: "border-[#E7D8C8] bg-[#F7EFE6] text-[#2B211C] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#F7EFE6]",
    muted: "text-[#6B5D54] dark:text-[#CBB8A6]",
    star: "fill-[#0C45B0] text-[#0C45B0] dark:fill-[#8FB3FF] dark:text-[#8FB3FF]",
    avatar: "bg-[#DFBFA0] text-[#7A3E26]",
  },
  {
    card: "border-[#7A3E26] bg-[#7A3E26] text-white",
    muted: "text-[#F0D9BE]",
    star: "fill-[#F0D9BE] text-[#F0D9BE]",
    avatar: "bg-[#F7EFE6] text-[#7A3E26]",
  },
  {
    card: "border-[#0C45B0] bg-[#0C45B0] text-white",
    muted: "text-[#D6E3FF]",
    star: "fill-white text-white",
    avatar: "bg-white text-[#0C45B0]",
  },
];

const Card = ({ review, tone }: { review: Review; tone: number }) => {
  const note = notes[tone % notes.length];
  return (
    <article
      className={`relative flex h-full flex-col rounded-xl border p-6 ${note.card}`}
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 left-8 h-6 w-16 -rotate-6 bg-[#DFBFA0]/80"
      />
      <div className="flex items-center gap-3.5">
        {review.image ? (
          <Image
            src={review.image}
            alt={review.name}
            width={52}
            height={52}
            className="h-[52px] w-[52px] shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full text-lg font-extrabold ${note.avatar}`}
          >
            {review.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-extrabold">{review.name}</p>
          <p className={`truncate text-sm ${note.muted}`}>
            {review.area || "Dhaka"}
          </p>
        </div>
      </div>
      <div
        className="mt-4 flex gap-0.5"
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
      <blockquote className="mt-3 flex-1 text-[15px] leading-7 break-words">
        {review.message}
      </blockquote>
    </article>
  );
};

const Reviews = () => {
  const { data: session } = authClient.useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [area, setArea] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews`);
      const data = await res.json();
      if (res.ok) setReviews(data);
    } catch {
      // keep empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews`)
      .then(async (res) => {
        const data = await res.json();
        return res.ok ? data : [];
      })
      .then((data) => {
        if (!ignore) setReviews(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (paused || reviews.length < 2) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % reviews.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [paused, reviews.length]);

  const goTo = (index: number) => {
    if (reviews.length === 0) return;
    setActive(((index % reviews.length) + reviews.length) % reviews.length);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({ rating, message, area }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to save review");
      setSuccess(
        rating >= 4
          ? "Thank you! Your review is now showing above."
          : "Thank you for your feedback. We will use it to improve.",
      );
      setMessage("");
      setArea("");
      setRating(5);
      setActive(0);
      await loadReviews();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save review");
    } finally {
      setSaving(false);
    }
  };

  const visible =
    reviews.length === 0
      ? []
      : reviews.length === 1
        ? [{ review: reviews[0], position: 0, index: 0 }]
        : [
            {
              review: reviews[(active - 1 + reviews.length) % reviews.length],
              position: -1,
              index: (active - 1 + reviews.length) % reviews.length,
            },
            { review: reviews[active], position: 0, index: active },
            {
              review: reviews[(active + 1) % reviews.length],
              position: 1,
              index: (active + 1) % reviews.length,
            },
          ];

  const inputClass =
    "w-full rounded-xl border border-[#E7D8C8] bg-white px-4 py-3.5 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/60 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:focus:border-[#8FB3FF]";

  return (
    <section className="overflow-hidden bg-white py-16 lg:py-24 dark:bg-[#201511]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-4xl leading-tight font-extrabold tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
          Notes from
          <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
            our doorsteps.
          </span>
        </h2>
      </div>

      {loading ? (
        <div className="mx-auto mt-12 h-64 max-w-md animate-pulse rounded-xl bg-[#DFBFA0]/40 dark:bg-[#4A3328]/50" />
      ) : reviews.length === 0 ? (
        <p className="mt-10 px-4 text-center text-[#6B5D54] dark:text-[#CBB8A6]">
          No reviews yet. Be the first to share your experience.
        </p>
      ) : (
        <div
          className="mx-auto mt-12 max-w-6xl px-4"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="flex items-stretch justify-center gap-5">
            {visible.map(({ review, position, index }) => (
              <div
                key={`${review._id || review.name}-${position}`}
                onClick={() => position !== 0 && goTo(index)}
                className={`w-full max-w-[420px] transition-all duration-500 ease-out ${
                  position === 0
                    ? "z-10 scale-100 opacity-100"
                    : "hidden scale-90 cursor-pointer opacity-40 blur-[1.5px] hover:opacity-60 md:block"
                }`}
              >
                <Card review={review} tone={index} />
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label="Previous review"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E7D8C8] bg-white text-[#7A3E26] transition-colors duration-200 hover:bg-[#7A3E26] hover:text-white dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <div className="flex gap-2">
              {reviews.map((review, index) => (
                <button
                  key={review._id || index}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Go to review ${index + 1}`}
                  className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                    index === active
                      ? "w-8 bg-[#0C45B0]"
                      : "w-2.5 bg-[#DFBFA0] hover:bg-[#7A3E26]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label="Next review"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E7D8C8] bg-white text-[#7A3E26] transition-colors duration-200 hover:bg-[#7A3E26] hover:text-white dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#DFBFA0]"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto mt-14 max-w-2xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#E7D8C8] bg-[#F7EFE6] p-6 sm:p-8 dark:border-[#4A3328] dark:bg-[#2B1B14]">
          <h3 className="text-2xl font-extrabold text-[#2B211C] dark:text-[#F7EFE6]">
            Used RenewRoute?
          </h3>
          <p className="mt-1.5 text-[15px] text-[#6B5D54] dark:text-[#CBB8A6]">
            Tell your neighbours how it went.
          </p>

          {success && (
            <p className="mt-5 flex items-center gap-2.5 rounded-2xl bg-[#DCFCE7] px-5 py-4 text-[15px] font-medium text-[#166534]">
              <CircleCheckBig size={19} aria-hidden="true" />
              {success}
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-2xl bg-[#FEE2E2] px-5 py-4 text-[15px] font-medium text-[#991B1B]"
            >
              {error}
            </p>
          )}

          {session?.user ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <p className="mb-2 text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]">
                  Your rating
                </p>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} star`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="cursor-pointer p-0.5 transition-transform duration-150 hover:scale-110"
                    >
                      <Star
                        size={30}
                        aria-hidden="true"
                        className={
                          star <= (hoverRating || rating)
                            ? "fill-[#0C45B0] text-[#0C45B0] dark:fill-[#8FB3FF] dark:text-[#8FB3FF]"
                            : "text-[#DFBFA0]"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label
                  htmlFor="review-area"
                  className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                >
                  Your area
                </label>
                <input
                  id="review-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Mirpur, Dhaka"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="review-message"
                  className="mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]"
                >
                  Your review
                </label>
                <textarea
                  id="review-message"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Pickup was on time and the operator was polite..."
                  className={`${inputClass} resize-none`}
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {saving ? "Posting..." : "Post Review"}
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="mt-6 flex cursor-pointer items-center justify-center rounded-lg bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#0C45B0]"
            >
              Login to write a review
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
