type BadgeVariant =
  | "LUNAS"
  | "SEBAGIAN"
  | "BELUM_BAYAR"
  | "DIBEBASKAN"
  | "REVISED"
  | "CLOSED"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "ACTIVE"
  | "INACTIVE"
  | "VOIDED"
  | "INCOME"
  | "EXPENSE";

const STYLES: Record<BadgeVariant, { label: string; bg: string; text: string }> = {
  LUNAS: { label: "Paid", bg: "bg-[#DCFCE7]", text: "text-[#14532D]" },
  SEBAGIAN: { label: "Partial", bg: "bg-[#FEF3C7]", text: "text-[#78350F]" },
  BELUM_BAYAR: { label: "Unpaid", bg: "bg-[#FEE2E2]", text: "text-[#7F1D1D]" },
  DIBEBASKAN: { label: "Exempt", bg: "bg-slate-100", text: "text-slate-700" },
  REVISED: { label: "Revised", bg: "bg-[#FEF3C7]", text: "text-[#78350F]" },
  CLOSED: { label: "Final", bg: "bg-[#DCFCE7]", text: "text-[#14532D]" },
  PENDING: { label: "Pending", bg: "bg-[#FEF3C7]", text: "text-[#78350F]" },
  APPROVED: { label: "Approved", bg: "bg-[#DCFCE7]", text: "text-[#14532D]" },
  REJECTED: { label: "Rejected", bg: "bg-[#FEE2E2]", text: "text-[#7F1D1D]" },
  ACTIVE: { label: "Active", bg: "bg-[#DCFCE7]", text: "text-[#14532D]" },
  INACTIVE: { label: "Inactive", bg: "bg-slate-100", text: "text-slate-700" },
  VOIDED: { label: "Voided", bg: "bg-[#FEE2E2]", text: "text-[#7F1D1D]" },
  INCOME: { label: "Income", bg: "bg-[#DCFCE7]", text: "text-[#14532D]" },
  EXPENSE: { label: "Expense", bg: "bg-[#FEE2E2]", text: "text-[#7F1D1D]" },
};

export function StatusBadge({
  status,
  customLabel,
}: {
  status: BadgeVariant;
  customLabel?: string;
}) {
  const style = STYLES[status] ?? {
    label: status,
    bg: "bg-slate-100",
    text: "text-slate-800",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide ${style.bg} ${style.text}`}
    >
      {customLabel ?? style.label}
    </span>
  );
}
