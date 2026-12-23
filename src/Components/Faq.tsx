"use client";

import { useState } from "react";
import { Mail, Plus } from "lucide-react";

const faqs = [
  {
    topic: "Pricing",
    question: "How much does a pickup cost?",
    answer:
      "The price depends on the type and weight of your waste. Each category has a price per kilogram, shown in the waste categories section. The final amount is calculated from the actual weight measured at your doorstep, and you pay online after collection.",
  },
  {
    topic: "Pricing",
    question: "How do I pay for the collection?",
    answer:
      "After the operator collects and weighs your waste, the final fee appears in your dashboard. You can pay securely online, and the payment status updates automatically.",
  },
  {
    topic: "Pricing",
    question: "Why can the final amount differ from my estimate?",
    answer:
      "The weight you enter in the request is only an estimate. Your operator weighs the waste in front of you, and the final amount is based on that actual weight.",
  },
  {
    topic: "Preparing",
    question: "Do I need to sort my waste before pickup?",
    answer:
      "Sorting helps, but it is not mandatory. If you can keep wet waste and dry waste in separate bags, more of it can be recycled. Our operator can also guide you during the pickup.",
  },
  {
    topic: "Preparing",
    question: "How should I get recyclables ready?",
    answer:
      "Empty bottles, jars and cans and give them a quick rinse. Flatten cartons and boxes, and keep paper dry and away from food and oil.",
  },
  {
    topic: "Preparing",
    question: "How do I hand over broken glass safely?",
    answer:
      "Wrap it in thick paper or put it in a sturdy box, label it as broken glass and tell the operator before they pick it up.",
  },
  {
    topic: "Preparing",
    question: "What should I do before giving away old devices?",
    answer:
      "Back up what you need, sign out of your accounts and erase your data. Keep loose batteries separate and cover their terminals with tape. Do not hand over swollen or leaking batteries without telling the operator first.",
  },
  {
    topic: "Pickup",
    question: "What types of waste do you accept?",
    answer:
      "We accept plastic, paper and cardboard, glass, metal, e-waste such as cables and batteries, and organic waste like food scraps. You can see the full list in the waste categories section.",
  },
  {
    topic: "Pickup",
    question: "Can a business request a pickup too?",
    answer:
      "Yes. RenewRoute collects from both homes and businesses across Dhaka. Choose your categories, estimated weight, address and preferred time when you send the request.",
  },
  {
    topic: "Recycling",
    question: "What happens to my waste after collection?",
    answer:
      "Collected waste is sorted by category. Recyclable material goes to recycling centers, organic waste goes for composting, and the rest is disposed of safely. You can see the recycling summary in your dashboard.",
  },
];

const Contact = () => (
  <>
    <p className="text-lg font-bold">Still not sure?</p>
    <p className="mt-1 text-sm leading-6 text-[#F0D9BE]">
      Send us your question and we will get back to you.
    </p>
    <a
      href="mailto:support@renewroute.com"
      className="mt-4 inline-flex max-w-full items-center gap-2 break-all rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#7A3E26] transition-colors hover:bg-[#F0D9BE]"
    >
      <Mail size={16} aria-hidden="true" className="shrink-0" />
      support@renewroute.com
    </a>
  </>
);

const topics = ["All", "Pricing", "Preparing", "Pickup", "Recycling"];

const Faq = () => {
  const [topic, setTopic] = useState("All");
  const [open, setOpen] = useState(faqs[0].question);

  const visible = faqs.filter((faq) => topic === "All" || faq.topic === topic);

  const chooseTopic = (next: string) => {
    setTopic(next);
    const first = faqs.find((faq) => next === "All" || faq.topic === next);
    setOpen(first?.question ?? "");
  };

  return (
    <section className="bg-[#F7EFE6] py-16 lg:py-24 dark:bg-[#17100D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-[#2B211C] sm:text-5xl dark:text-[#F7EFE6]">
              Before we
              <span className="block text-[#7A3E26] dark:text-[#F0D9BE]">
                knock on your door.
              </span>
            </h2>
            <p className="mt-5 max-w-sm text-base leading-7 text-[#6B5D54] dark:text-[#CBB8A6]">
              What people need to know about price, preparation and pickup.
            </p>

            {/* Contact card (below the list on small screens) */}
            <div className="mt-8 hidden rounded-2xl bg-[#7A3E26] p-6 text-white lg:block">
              <Contact />
            </div>
          </div>

          <div className="lg:col-span-8">
            {/* Topic filter */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 border-b-2 border-[#E7D8C8] dark:border-[#4A3328]">
              {topics.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => chooseTopic(name)}
                  aria-pressed={topic === name}
                  className={`-mb-0.5 cursor-pointer border-b-2 py-2.5 text-[15px] font-semibold transition-colors ${
                    topic === name
                      ? "border-[#0C45B0] text-[#0C45B0] dark:border-[#8FB3FF] dark:text-[#8FB3FF]"
                      : "border-transparent text-[#6B5D54] hover:text-[#2B211C] dark:text-[#CBB8A6] dark:hover:text-[#F7EFE6]"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>

            <ul className="mt-5 space-y-3">
              {visible.map((faq, i) => {
                const isOpen = open === faq.question;
                return (
                  <li
                    key={faq.question}
                    className={`rounded-xl border transition-colors duration-300 ${
                      isOpen
                        ? "border-[#DFBFA0] bg-white shadow-sm dark:border-[#7A3E26] dark:bg-[#2B1B14]"
                        : "border-transparent hover:bg-white/60 dark:hover:bg-[#2B1B14]/60"
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? "" : faq.question)}
                        aria-expanded={isOpen}
                        className="flex w-full cursor-pointer items-center gap-3 px-3 py-4 text-left sm:gap-5 sm:px-5"
                      >
                        <span className="w-7 shrink-0 text-sm font-bold tabular-nums text-[#7A3E26] dark:text-[#DFBFA0]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1 text-base font-bold text-[#2B211C] sm:text-lg dark:text-[#F7EFE6]">
                          {faq.question}
                        </span>
                        <Plus
                          size={20}
                          aria-hidden="true"
                          className={`shrink-0 text-[#0C45B0] transition-transform duration-300 motion-reduce:transition-none dark:text-[#8FB3FF] ${
                            isOpen ? "rotate-45" : ""
                          }`}
                        />
                      </button>
                    </h3>
                    <div
                      className={`grid transition-all duration-300 motion-reduce:transition-none ${
                        isOpen
                          ? "visible grid-rows-[1fr] opacity-100"
                          : "invisible grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-2xl pb-5 pl-[52px] pr-4 text-[15px] leading-7 text-[#6B5D54] sm:pl-[68px] dark:text-[#CBB8A6]">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 rounded-2xl bg-[#7A3E26] p-6 text-white lg:hidden">
              <Contact />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
