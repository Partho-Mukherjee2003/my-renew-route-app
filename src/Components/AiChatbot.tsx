"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Check,
  Copy,
  Leaf,
  MapPin,
  MessageCircle,
  Recycle,
  RotateCcw,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  error?: "login" | "failed";
  retry?: string;
};

const welcome: ChatMessage = {
  role: "assistant",
  text: "Hello! Not sure which bin something goes in, or how pickup works? Ask me.",
};

const suggestions = [
  { label: "Plastic bottle", ask: "Which category is a plastic bottle?" },
  { label: "Booking a pickup", ask: "How does pickup work?" },
  { label: "Old batteries", ask: "How should I hand over old batteries?" },
  { label: "Sorting tips", ask: "Give me waste sorting tips" },
];

const animations = `
.cb-panel{transform-origin:bottom right;animation:cb-open .35s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes cb-open{from{opacity:0;scale:.85;translate:0 16px}}
.cb-msg{animation:cb-in .3s ease-out backwards}
@keyframes cb-in{from{opacity:0;translate:0 8px}}
.cb-turn{animation:cb-turn 1.1s linear infinite}
@keyframes cb-turn{to{rotate:360deg}}
.cb-nudge{animation:cb-nudge 6s ease-in-out 2s infinite}
@keyframes cb-nudge{0%,88%,100%{rotate:0deg}91%{rotate:-12deg}94%{rotate:10deg}97%{rotate:-5deg}}
.cb-dot{animation:cb-dot 1.2s ease-in-out infinite}
.cb-dot:nth-child(2){animation-delay:.15s}
.cb-dot:nth-child(3){animation-delay:.3s}
@keyframes cb-dot{0%,60%,100%{translate:0 0;opacity:.4}30%{translate:0 -4px;opacity:1}}
.cb-route{background-image:linear-gradient(90deg,#DFBFA0 55%,transparent 45%);background-size:14px 2px;background-repeat:repeat-x;animation:cb-route 1.2s linear infinite}
@keyframes cb-route{to{background-position-x:14px}}
@media (prefers-reduced-motion:reduce){.cb-panel,.cb-msg,.cb-turn,.cb-nudge,.cb-dot,.cb-route{animation:none}}
`;

const AiChatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatId = useRef(0);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending, open]);

  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const sendMessage = async (text: string) => {
    const message = text.trim();
    if (!message || sending) return;

    const id = chatId.current;
    const history = messages
      .slice(1)
      .filter((m) => !m.error)
      .map(({ role, text }) => ({ role, text }));
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setInput("");
    setSending(true);

    let reply: ChatMessage;
    try {
      const res = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message, history }),
      });
      if (res.status === 401) {
        reply = {
          role: "assistant",
          text: "Please log in first to chat with me.",
          error: "login",
        };
      } else {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "AI assistant failed");
        reply = { role: "assistant", text: data.reply };
      }
    } catch (err) {
      reply = {
        role: "assistant",
        text:
          err instanceof Error ? err.message : "Sorry, something went wrong.",
        error: "failed",
        retry: message,
      };
    }

    if (id !== chatId.current) return;
    setMessages((prev) => [...prev, reply]);
    setSending(false);
  };

  const newChat = () => {
    chatId.current += 1;
    setMessages([welcome]);
    setSending(false);
    setInput("");
    setCopied(-1);
  };

  const copy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(index);
      setTimeout(() => setCopied(-1), 1500);
    } catch {
      // clipboard not allowed
    }
  };

  const headerButton =
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white";

  return (
    <>
      <style>{animations}</style>

      {open && (
        <div
          role="dialog"
          aria-label="RenewRoute help desk"
          className="cb-panel fixed inset-x-2 bottom-24 z-[80] flex h-[min(620px,calc(100dvh-112px))] flex-col overflow-hidden rounded-[28px] border border-[#E7D8C8] bg-[#F7EFE6] shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[400px] dark:border-[#4A3328] dark:bg-[#201511]"
        >
          {/* header */}
          <div className="relative overflow-hidden bg-[#7A3E26] px-5 pt-5 pb-6 text-white">
            <span
              aria-hidden="true"
              className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#DFBFA0]/20"
            />
            <span
              aria-hidden="true"
              className="absolute right-16 -bottom-12 h-24 w-24 rounded-full bg-[#0C45B0]/25"
            />
            <div className="relative flex items-start gap-3.5">
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F7EFE6] text-[#7A3E26]">
                <Recycle size={24} aria-hidden="true" />
                <span className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-full border-2 border-[#7A3E26] bg-[#2F7D4F]" />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <h2 className="text-lg leading-tight font-extrabold">
                  RenewRoute Help Desk
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#F0D9BE]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7BD88F]" />
                  Online · AI assistant, it can make mistakes
                </p>
              </div>
              <button
                type="button"
                onClick={newChat}
                aria-label="Start a new chat"
                title="New chat"
                className={headerButton}
              >
                <RotateCcw size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className={headerButton}
              >
                <X size={19} aria-hidden="true" />
              </button>
            </div>
            <div className="relative mt-4 flex items-center gap-2 text-[11px] font-semibold tracking-wide text-[#F0D9BE] uppercase">
              <MapPin size={13} aria-hidden="true" className="text-[#8FB3FF]" />
              <span>Your door</span>
              <span
                aria-hidden="true"
                className="cb-route h-0.5 flex-1 opacity-70"
              />
              <Leaf size={13} aria-hidden="true" className="text-[#7BD88F]" />
              <span>Recycling</span>
            </div>
          </div>

          {/* messages */}
          <div
            ref={scrollRef}
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5"
          >
            {messages.map((message, index) => {
              const mine = message.role === "user";
              return (
                <div
                  key={index}
                  className={`cb-msg flex gap-2.5 ${mine ? "flex-row-reverse" : ""}`}
                >
                  {!mine && (
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7A3E26] text-[#F7EFE6]">
                      <Recycle size={16} aria-hidden="true" />
                    </span>
                  )}
                  <div
                    className={`flex max-w-[82%] flex-col ${mine ? "items-end" : "items-start"}`}
                  >
                    <p
                      className={`rounded-2xl px-4 py-3 text-sm leading-6 break-words whitespace-pre-wrap ${
                        mine
                          ? "rounded-br-md bg-[#0C45B0] text-white"
                          : message.error
                            ? "rounded-bl-md border border-[#991B1B]/30 bg-[#FEE2E2] text-[#991B1B]"
                            : "rounded-bl-md border border-[#E7D8C8] bg-white text-[#2B211C] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#F7EFE6]"
                      }`}
                    >
                      {message.text}
                    </p>

                    {message.error === "login" && (
                      <Link
                        href="/login"
                        onClick={() => setOpen(false)}
                        className="mt-1.5 text-sm font-semibold text-[#0C45B0] underline underline-offset-4 dark:text-[#8FB3FF]"
                      >
                        Go to login
                      </Link>
                    )}
                    {message.retry && index === messages.length - 1 && (
                      <button
                        type="button"
                        onClick={() => sendMessage(message.retry!)}
                        className="mt-1.5 cursor-pointer text-sm font-semibold text-[#0C45B0] underline underline-offset-4 dark:text-[#8FB3FF]"
                      >
                        Try again
                      </button>
                    )}
                    {!mine && !message.error && index > 0 && (
                      <button
                        type="button"
                        onClick={() => copy(message.text, index)}
                        className="mt-1.5 flex cursor-pointer items-center gap-1 text-xs font-medium text-[#6B5D54] hover:text-[#7A3E26] dark:text-[#CBB8A6] dark:hover:text-[#F0D9BE]"
                      >
                        {copied === index ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <Copy size={13} aria-hidden="true" />
                        )}
                        {copied === index ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="cb-msg flex gap-2.5">
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7A3E26] text-[#F7EFE6]">
                  <Recycle size={16} aria-hidden="true" className="cb-turn" />
                </span>
                <p className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#E7D8C8] bg-white px-4 py-3.5 text-sm text-[#6B5D54] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:text-[#CBB8A6]">
                  Sorting out an answer
                  <span aria-hidden="true" className="flex gap-1">
                    <span className="cb-dot h-1.5 w-1.5 rounded-full bg-[#7A3E26] dark:bg-[#DFBFA0]" />
                    <span className="cb-dot h-1.5 w-1.5 rounded-full bg-[#7A3E26] dark:bg-[#DFBFA0]" />
                    <span className="cb-dot h-1.5 w-1.5 rounded-full bg-[#7A3E26] dark:bg-[#DFBFA0]" />
                  </span>
                </p>
              </div>
            )}

            {messages.length === 1 && (
              <div className="pt-1 pl-10">
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-[#6B5D54] uppercase dark:text-[#CBB8A6]">
                  People often ask about
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((s, i) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => sendMessage(s.ask)}
                      className="cb-msg cursor-pointer rounded-full border border-[#7A3E26]/40 bg-white px-4 py-2.5 text-sm font-semibold text-[#7A3E26] transition-colors hover:border-[#7A3E26] hover:bg-[#7A3E26] hover:text-white dark:border-[#DFBFA0]/40 dark:bg-[#2B1B14] dark:text-[#DFBFA0] dark:hover:bg-[#DFBFA0] dark:hover:text-[#2B211C]"
                      style={{ animationDelay: `${0.15 + i * 0.07}s` }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="m-3 mt-1 flex items-center gap-2 rounded-full border border-[#E7D8C8] bg-white p-1.5 pl-5 shadow-sm focus-within:border-[#0C45B0] dark:border-[#4A3328] dark:bg-[#2B1B14] dark:focus-within:border-[#8FB3FF]"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              aria-label="Your question"
              placeholder="Ask about waste or recycling..."
              className="min-w-0 flex-1 bg-transparent py-2 text-base text-[#2B211C] outline-none placeholder:text-[#6B5D54]/70 sm:text-sm dark:text-[#F7EFE6]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0C45B0] text-white transition hover:bg-[#09388F] active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp size={19} aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close help desk" : "Open help desk"}
        aria-expanded={open}
        className="fixed right-4 bottom-4 z-[80] flex h-14 cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#F7EFE6] bg-[#7A3E26] px-5 font-semibold text-white shadow-xl transition hover:bg-[#5C2D1B] active:scale-95 sm:right-6 sm:bottom-6"
      >
        {open ? (
          <X size={23} aria-hidden="true" />
        ) : (
          <>
            <span className="relative">
              <MessageCircle
                size={23}
                aria-hidden="true"
                className="cb-nudge"
              />
              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-[#7A3E26] bg-[#7BD88F]" />
            </span>
            <span className="text-sm">Ask us</span>
          </>
        )}
      </button>
    </>
  );
};

export default AiChatbot;
