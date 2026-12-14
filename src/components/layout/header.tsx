interface HeaderProps {
  title?: string;
}

export function Header({ title = "System Kas" }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
      <div>
        <h1 className="text-base font-semibold">{title}</h1>
        <p className="text-xs text-slate-500">Kelola penjualan toko Anda</p>
      </div>
      <div className="hidden text-sm text-slate-500 sm:block">Hari ini</div>
    </header>
  );
}
