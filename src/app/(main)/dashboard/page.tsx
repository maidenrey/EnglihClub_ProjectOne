import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableHead, Td, Th } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";
import { sampleTransactions } from "@/lib/sample-data";

const stats = [
  { label: "Penjualan hari ini", value: formatCurrency(60000), helper: "2 transaksi", icon: "wallet" as const },
  { label: "Produk aktif", value: "5", helper: "2 kategori", icon: "box" as const },
  { label: "Pelanggan", value: "2", helper: "terdaftar", icon: "users" as const },
  { label: "Transaksi", value: "2", helper: "selesai", icon: "receipt" as const },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Dashboard</h2>
        <p className="text-sm text-slate-500">Ringkasan aktivitas toko Anda.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <Card>
        <CardHeader>Transaksi terakhir</CardHeader>
        <CardBody className="p-0">
          <Table>
            <TableHead>
              <tr>
                <Th className="px-5">Kode</Th>
                <Th>Waktu</Th>
                <Th>Metode</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </TableHead>
            <TableBody>
              {sampleTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <Td className="px-5 font-medium">{transaction.code}</Td>
                  <Td>{formatDate(transaction.createdAt)}</Td>
                  <Td className="capitalize">{transaction.paymentMethod}</Td>
                  <Td className="text-right font-semibold">{formatCurrency(transaction.total)}</Td>
                </tr>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
