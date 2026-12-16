import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { getDb } from "@/lib/db";

export async function requireAdmin() {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) redirect("/auth/sign-in");
  const sql = getDb();
  const rows = await sql`
    SELECT r.code
    FROM profiles p
    JOIN profile_roles pr ON pr.profile_id = p.id
    JOIN roles r ON r.id = pr.role_id
    WHERE p.auth_user_id = ${user.id}
      AND p.status = 'active'
      AND r.code IN ('admin', 'super_admin')
    LIMIT 1
  `;
  if (!rows.length) redirect("/student");
  return user;
}
