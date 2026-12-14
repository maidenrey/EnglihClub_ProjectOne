import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableHead, Td, Th } from "@/components/ui/table";
import { sampleCustomers } from "@/lib/sample-data";

export default function PelangganPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Pelanggan</h2>
        <p className="text-sm text-slate-500">Data pelanggan terdaftar.</p>
      </div>

      <Card>
        <CardHeader>Daftar pelanggan</CardHeader>
        <CardBody className="p-0">
          <Table>
            <TableHead>
              <tr>
                <Th className="px-5">Nama</Th>
                <Th>Telepon</Th>
                <Th>Email</Th>
              </tr>
            </TableHead>
            <TableBody>
              {sampleCustomers.map((customer) => (
                <tr key={customer.id}>
                  <Td className="px-5 font-medium">{customer.name}</Td>
                  <Td>{customer.phone ?? "-"}</Td>
                  <Td>{customer.email ?? "-"}</Td>
                </tr>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </div>
  );
}
