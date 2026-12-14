"use client";

import type { ChangeEvent } from "react";

interface CurrencyInputProps {
  value: string;
  onChange: (rawDigits: string) => void;
  placeholder?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function CurrencyInput({
  value,
  onChange,
  placeholder = "0",
  id,
  required,
  disabled,
  className = "",
}: CurrencyInputProps) {
  const digits = value.replace(/\D/g, "");
  const formatted = digits
    ? new Intl.NumberFormat("id-ID").format(Number(digits))
    : "";

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextDigits = e.target.value.replace(/\D/g, "").slice(0, 15);
    onChange(nextDigits);
  };

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={formatted}
        onChange={handleChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={`tabular-nums w-full rounded-xl border border-slate-200 bg-white/90 py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/15 disabled:opacity-60 ${className}`}
      />
    </div>
  );
}
