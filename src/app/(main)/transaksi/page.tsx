import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableHead, Td, Th } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";
import { sampleTransactions } from "@/lib/sample-data";

export default function TransaksiPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Transaksi</h2>
        <p className="text-sm text-slate-500">Riwayat penjualan.</p>
      </div>

      <Card>
        <CardHeader>Riwayat transaksi</CardHeader>
        <CardBody className="p-0">
          <Table>
            <TableHead>
              <tr>
                <Th className="px-5">Kode</Th>
                <Th>Waktu</Th>
                <Th>Item</Th>
                <Th>Metode</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </TableHead>
            <TableBody>
              {sampleTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <Td className="px-5 font-medium">{transaction.code}</Td>
                  <Td>{formatDate(transaction.createdAt)}</Td>
                  <Td>{transaction.items.length} item</Td>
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
