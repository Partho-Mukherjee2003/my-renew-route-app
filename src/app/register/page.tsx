"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff, Loader2, MapPin } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const slides = [
  {
    src: "https://i.ibb.co.com/9HVNwr9h/srv1.png",
    alt: "Waste collection worker at a customer's doorstep",
    caption: "Pickup from your door",
  },
  
  {
    src: "https://i.ibb.co.com/MyHvy3qG/images.jpg",
    alt: "Person sorting recycling at home",
    caption: "Sorted at home, recycled by us",
  },
];

const benefits = [
  "Pickup from your door, at your time",
  "Honest weight, clear price per kilogram",
  "Track your waste until it is recycled",
];

const GoogleIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2.1 3.7-5.1 3.7-8.8z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"
    />
    <path
      fill="#EA4335"
      d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"
    />
  </svg>
);

const inputClass =
  "w-full rounded-lg border border-[#E7D8C8] bg-white px-4 py-3 text-[15px] text-[#2B211C] outline-none transition-colors duration-200 placeholder:text-[#6B5D54]/70 focus:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:placeholder:text-[#CBB8A6]/60 dark:focus:border-[#8FB3FF]";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-[#2B211C] dark:text-[#F7EFE6]";

const fadeUp = "animate-[fadeUp_0.7s_ease_both]";

const RegisterPage = () => {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const password = formData.get("password") as string;

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);
    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      phone,
    });
    setLoading(false);

    if (error) {
      setError(error.message || "Registration failed. Please try again.");
      return;
    }

    setSuccess("Account created successfully. Welcome to RenewRoute!");
    form.reset();
    router.push("/");
    router.refresh();
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    });
    if (error) {
      setGoogleLoading(false);
      setError(error.message || "Google sign in failed. Please try again.");
    }
  };

  return (
    <main className="bg-[#F7EFE6] py-12 lg:py-20 dark:bg-[#17100D]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className={`grid overflow-hidden rounded-3xl border border-[#E7D8C8] bg-white shadow-[0_24px_60px_-30px_rgba(122,62,38,0.35)] lg:grid-cols-2 dark:border-[#4A3328] dark:bg-[#2B1B14] ${fadeUp}`}
        >
          {/* Left panel with changing pictures */}
          <div className="relative hidden overflow-hidden lg:block">
            {slides.map((slide, i) => (
              <Image
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                width={1200}
                height={1400}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                  i === activeSlide
                    ? "animate-[slowZoom_6s_ease-out_both] opacity-100"
                    : "opacity-0"
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-[#2B211C]/55" />

            <div className="relative flex h-full flex-col justify-between p-10">
              <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white uppercase">
                <MapPin size={13} aria-hidden="true" />
                Now serving Dhaka
              </p>

              <div>
                <h2
                  className={`text-4xl leading-tight font-extrabold text-white ${fadeUp}`}
                  style={{ animationDelay: "150ms" }}
                >
                  Waste today.
                  <span className="block text-[#DFBFA0]">
                    Resource tomorrow.
                  </span>
                </h2>
                <p
                  className={`mt-4 max-w-sm text-[15px] leading-7 text-white/85 ${fadeUp}`}
                  style={{ animationDelay: "300ms" }}
                >
                  The bottle you throw away today can be a new bottle again. We
                  just make sure it gets there.
                </p>

                <ul className="mt-7 space-y-3">
                  {benefits.map((benefit, i) => (
                    <li
                      key={benefit}
                      className={`flex items-center gap-2.5 text-[15px] text-white/90 ${fadeUp}`}
                      style={{ animationDelay: `${450 + i * 150}ms` }}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0C45B0] text-white">
                        <Check size={12} aria-hidden="true" />
                      </span>
                      {benefit}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex items-center justify-between">
                  <p
                    key={activeSlide}
                    className={`text-sm font-medium text-[#DFBFA0] ${fadeUp}`}
                  >
                    {slides[activeSlide].caption}
                  </p>
                  <div className="flex items-center gap-2">
                    {slides.map((slide, i) => (
                      <button
                        key={slide.src}
                        type="button"
                        onClick={() => setActiveSlide(i)}
                        aria-label={`Show picture ${i + 1}`}
                        className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                          i === activeSlide
                            ? "w-7 bg-[#DFBFA0]"
                            : "w-2 bg-white/40 hover:bg-white/70"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-7 sm:p-10">
            <div className={fadeUp} style={{ animationDelay: "100ms" }}>
              <p className="text-sm font-semibold tracking-wide text-[#0C45B0] uppercase dark:text-[#8FB3FF]">
                Create Account
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#2B211C] dark:text-[#F7EFE6]">
                Start your first pickup
              </h1>
              <p className="mt-2 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                Two minutes to register. Then we come to your door.
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-lg bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
              >
                {error}
              </p>
            )}
            {success && (
              <p
                role="status"
                className="mt-5 rounded-lg bg-[#DCFCE7] px-4 py-3 text-sm font-medium text-[#166534]"
              >
                {success}
              </p>
            )}

            <form onSubmit={handleRegister} className="mt-7 space-y-5">
              <div className={fadeUp} style={{ animationDelay: "200ms" }}>
                <label htmlFor="name" className={labelClass}>
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Your full name"
                  className={inputClass}
                />
              </div>

              <div className={fadeUp} style={{ animationDelay: "300ms" }}>
                <label htmlFor="email" className={labelClass}>
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              <div className={fadeUp} style={{ animationDelay: "400ms" }}>
                <label htmlFor="phone" className={labelClass}>
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  placeholder="01XXXXXXXXX"
                  className={inputClass}
                />
              </div>

              <div className={fadeUp} style={{ animationDelay: "500ms" }}>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="At least 8 characters"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#6B5D54] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#CBB8A6] dark:hover:text-[#F0D9BE]"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Register button with glowing light moving on the border */}
              <div
                className={`relative overflow-hidden rounded-lg p-[2px] ${fadeUp}`}
                style={{ animationDelay: "600ms" }}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-[borderGlow_3s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_260deg,#DFBFA0_320deg,#0C45B0_360deg)]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[#7A3E26] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#5C2D1B] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <Loader2
                      size={17}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowRight
                      size={17}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  )}
                  {loading ? "Creating account..." : "Create Account"}
                </button>
              </div>
            </form>

            <div
              className={`my-6 flex items-center gap-4 ${fadeUp}`}
              style={{ animationDelay: "700ms" }}
            >
              <span className="h-px flex-1 bg-[#E7D8C8] dark:bg-[#4A3328]" />
              <span className="text-xs font-medium tracking-wide text-[#6B5D54] uppercase dark:text-[#CBB8A6]">
                Or continue with
              </span>
              <span className="h-px flex-1 bg-[#E7D8C8] dark:bg-[#4A3328]" />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              className={`flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-[#E7D8C8] bg-white px-6 py-3.5 text-[15px] font-semibold text-[#2B211C] transition-colors duration-200 hover:border-[#DFBFA0] hover:bg-[#F7EFE6] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#4A3328] dark:bg-[#201511] dark:text-[#F7EFE6] dark:hover:bg-[#2B1B14] ${fadeUp}`}
              style={{ animationDelay: "800ms" }}
            >
              {googleLoading ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </button>

            <p
              className={`mt-7 text-center text-sm text-[#6B5D54] dark:text-[#CBB8A6] ${fadeUp}`}
              style={{ animationDelay: "900ms" }}
            >
              Already have an account?{" "}
              <Link
                href="/login"
                className="cursor-pointer font-semibold text-[#0C45B0] transition-colors duration-200 hover:text-[#7A3E26] dark:text-[#8FB3FF] dark:hover:text-[#F0D9BE]"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default RegisterPage;
