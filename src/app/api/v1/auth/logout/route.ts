import { clearAuthCookies } from "@/lib/auth";
import { success } from "@/lib/api";

export async function POST() {
  await clearAuthCookies();
  return success({ loggedOut: true });
}
