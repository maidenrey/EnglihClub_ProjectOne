import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableHead, Td, Th } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { sampleProducts } from "@/lib/sample-data";

export default function LaporanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Laporan</h2>
        <p className="text-sm text-slate-500">Ringkasan penjualan per produk.</p>
      </div>

      <Card>
        <CardHeader>Produk terjual</CardHeader>
        <CardBody className="p-0">
          <Table>
            <TableHead>
              <tr>
                <Th className="px-5">Produk</Th>
                <Th className="text-right">Omzet (contoh)</Th>
              </tr>
            </TableHead>
            <TableBody>
              {sampleProducts.map((product) => (
                <tr key={product.id}>
                  <Td className="px-5 font-medium">{product.name}</Td>
                  <Td className="text-right">{formatCurrency(product.price * 2)}</Td>
                </tr>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
