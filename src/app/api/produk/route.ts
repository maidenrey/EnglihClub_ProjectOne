import { failure } from "@/lib/api";

export const runtime = "nodejs";
export const GET = async () => failure("GONE", "Kasir lama telah diganti. Gunakan /api/v1.", 410);
export const POST = GET;
