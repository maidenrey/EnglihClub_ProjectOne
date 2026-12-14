import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableHead, Td, Th } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { sampleProducts } from "@/lib/sample-data";

export default function ProdukPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Produk</h2>
        <p className="text-sm text-slate-500">Data contoh — akan dibaca dari database setelah seeding.</p>
      </div>

      <Card>
        <CardHeader>Daftar produk</CardHeader>
        <CardBody className="p-0">
          <Table>
            <TableHead>
              <tr>
                <Th className="px-5">Nama</Th>
                <Th>SKU</Th>
                <Th>Stok</Th>
                <Th className="text-right">Harga</Th>
              </tr>
            </TableHead>
            <TableBody>
              {sampleProducts.map((product) => (
                <tr key={product.id}>
                  <Td className="px-5 font-medium">{product.name}</Td>
                  <Td>{product.sku}</Td>
                  <Td>{product.stock}</Td>
                  <Td className="text-right">{formatCurrency(product.price)}</Td>
                </tr>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
