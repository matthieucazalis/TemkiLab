import { signOut } from "@/lib/auth";

// session d'un compte supprimé : efface le cookie
export async function GET() {
  await signOut({ redirectTo: "/login" });
}
