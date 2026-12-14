import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableHead, Td, Th } from "@/components/ui/table";
import { sampleCategories } from "@/lib/sample-data";

export default function KategoriPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Kategori</h2>
        <p className="text-sm text-slate-500">Kelompok produk yang tersedia.</p>
      </div>

      <Card>
        <CardHeader>Daftar kategori</CardHeader>
        <CardBody className="p-0">
          <Table>
            <TableHead>
              <tr>
                <Th className="px-5">Nama</Th>
                <Th>Slug</Th>
              </tr>
            </TableHead>
            <TableBody>
              {sampleCategories.map((category) => (
                <tr key={category.id}>
                  <Td className="px-5 font-medium">{category.name}</Td>
                  <Td>{category.slug}</Td>
                </tr>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
