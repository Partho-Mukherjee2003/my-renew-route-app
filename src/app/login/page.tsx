"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ClipboardList,
  Eye,
  EyeOff,
  Loader2,
  Recycle,
  Truck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const steps = [
  { icon: ClipboardList, title: "You request", text: "Tell us what you have" },
  { icon: Truck, title: "We collect", text: "From your doorstep" },
  { icon: Recycle, title: "It recycles", text: "Waste becomes resource" },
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

const getDashboardHref = (role?: string | null) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "operator") return "/operator/dashboard";
  return "/dashboard";
};

const LoginPage = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const rememberMe = formData.get("remember") === "on";

    setLoading(true);
    const { error } = await authClient.signIn.email({
      email,
      password,
      rememberMe,
    });

    if (error) {
      setLoading(false);
      setError(error.message || "Login failed. Please try again.");
      return;
    }

    const { data } = await authClient.getSession();
    setLoading(false);
    setSuccess("Login successful. Taking you to your dashboard...");
    router.push(getDashboardHref(data?.user?.role));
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
          className={`grid overflow-hidden rounded-3xl border border-[#E7D8C8] bg-white shadow-[0_24px_60px_-30px_rgba(12,69,176,0.35)] lg:grid-cols-2 dark:border-[#4A3328] dark:bg-[#2B1B14] ${fadeUp}`}
        >
          {/* Form — left side */}
          <div className="flex flex-col justify-center p-7 sm:p-12">
            <div className={fadeUp} style={{ animationDelay: "100ms" }}>
              <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-[#7A3E26] uppercase dark:text-[#F0D9BE]">
                <span className="h-[2px] w-8 rounded-full bg-[#DFBFA0]" />
                Login
              </p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#2B211C] sm:text-4xl dark:text-[#F7EFE6]">
                Good to see
                <span className="text-[#0C45B0] dark:text-[#8FB3FF]">
                  {" "}
                  you again
                </span>
              </h1>
              <p className="mt-3 text-[15px] leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
                Your pickups missed you. Login and see where your waste went.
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

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div className={fadeUp} style={{ animationDelay: "200ms" }}>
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

              <div className={fadeUp} style={{ animationDelay: "300ms" }}>
                <label htmlFor="password" className={labelClass}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Your password"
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

              <div
                className={`flex items-center justify-between ${fadeUp}`}
                style={{ animationDelay: "400ms" }}
              >
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#6B5D54] dark:text-[#CBB8A6]">
                  <input
                    type="checkbox"
                    name="remember"
                    className="h-4 w-4 cursor-pointer accent-[#0C45B0]"
                  />
                  Remember me
                </label>
                <span className="text-sm font-medium text-[#6B5D54] dark:text-[#CBB8A6]">
                  Forgot password?
                </span>
              </div>

              {/* Login button with glowing light moving on the border */}
              <div
                className={`relative overflow-hidden rounded-lg p-[2px] ${fadeUp}`}
                style={{ animationDelay: "500ms" }}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2 animate-[borderGlow_3s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_260deg,#DFBFA0_320deg,#7A3E26_360deg)]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[#0C45B0] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#09388F] disabled:cursor-not-allowed disabled:opacity-70"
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
                  {loading ? "Logging in..." : "Login to RenewRoute"}
                </button>
              </div>
            </form>

            <div
              className={`my-6 flex items-center gap-4 ${fadeUp}`}
              style={{ animationDelay: "600ms" }}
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
              style={{ animationDelay: "700ms" }}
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
              style={{ animationDelay: "800ms" }}
            >
              New to RenewRoute?{" "}
              <Link
                href="/register"
                className="cursor-pointer font-semibold text-[#7A3E26] transition-colors duration-200 hover:text-[#0C45B0] dark:text-[#F0D9BE] dark:hover:text-[#8FB3FF]"
              >
                Create an account
              </Link>
            </p>
          </div>

          {/* Picture — right side */}
          <div className="relative hidden overflow-hidden lg:block">
            <Image
              src="https://i.ibb.co.com/ccYCmztn/vitaly-gariev-SL4-NGT-XP1-I-unsplash.jpg"
              alt="Volunteers cleaning a park together"
              width={1200}
              height={1400}
              className="absolute inset-0 h-full w-full animate-[slowZoom_18s_ease-in-out_infinite_alternate] object-cover"
            />
            <div className="absolute inset-0 bg-[#2B211C]/50" />

            <div className="relative flex h-full flex-col justify-end p-10">
              <h2
                className={`text-3xl leading-tight font-extrabold text-white ${fadeUp}`}
                style={{ animationDelay: "200ms" }}
              >
                One route.
                <span className="block text-[#DFBFA0]">
                  Zero waste left behind.
                </span>
              </h2>

              <div className="relative mt-8">
                <span
                  aria-hidden="true"
                  className="absolute top-5 bottom-5 left-5 border-l-2 border-dotted border-[#DFBFA0]/70"
                />
                <ul className="space-y-5">
                  {steps.map((step, i) => (
                    <li
                      key={step.title}
                      className={`relative flex items-center gap-4 ${fadeUp}`}
                      style={{ animationDelay: `${350 + i * 150}ms` }}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7A3E26] text-white ring-4 ring-white/15">
                        <step.icon size={18} aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block text-[15px] font-bold text-white">
                          {step.title}
                        </span>
                        <span className="block text-sm text-white/80">
                          {step.text}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
