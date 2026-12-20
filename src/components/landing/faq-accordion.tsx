"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How do I check my monthly dues status and club balance?",
    answer:
      "Go to the Information section above, select the Member ID tab, and enter your registered Member ID (for example, EC-2026-001). You will immediately see the live cash balance, 12-month cashflow, and dues status.",
  },
  {
    question: "How does BPU oversight differ from Treasurer access?",
    answer:
      "BPU officers sign in with their email and password to audit all transactions, receipts, and audit logs in read-only mode, and can submit expense or data correction proposals. Only the Treasurer (protected by 2FA TOTP) can record or void transactions.",
  },
  {
    question: "Are member phone numbers or personal details publicly visible?",
    answer:
      "No. Public treasury recaps strictly sanitize personal data—phone numbers, officer emails, and raw receipt URLs are never exposed on the member portal.",
  },
  {
    question: "What happens if a transaction is edited after a book closing?",
    answer:
      "There is no hard lockout. If the Treasurer edits or voids a transaction within a closed period, the system automatically flags that closing record as Revised and logs the change permanently.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="overflow-hidden rounded-[24px] border border-slate-200/90 bg-white/90 transition-colors hover:border-[#1E3A8A]/35"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
            >
              <span className="font-display text-sm font-semibold text-[#0F172A] sm:text-base">
                {item.question}
              </span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 transition-transform duration-300 ${
                  isOpen ? "rotate-180 bg-[#0F172A] text-white" : "bg-slate-50 text-[#0F172A]"
                }`}
              >
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>
            {isOpen ? (
              <div className="border-t border-slate-100 px-6 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
