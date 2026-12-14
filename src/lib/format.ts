const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatCurrency(value: number | string | bigint): string {
  const num =
    typeof value === "bigint"
      ? Number(value)
      : typeof value === "string"
        ? Number(value || 0)
        : value;
  return currency.format(Number.isFinite(num) ? num : 0);
}

export function formatDate(value: Date | string, withTime = true): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
  }).format(date);
}

export function formatNumber(value: number | string | bigint): string {
  const num =
    typeof value === "bigint"
      ? Number(value)
      : typeof value === "string"
        ? Number(value || 0)
        : value;
  return new Intl.NumberFormat("en-US").format(Number.isFinite(num) ? num : 0);
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}
