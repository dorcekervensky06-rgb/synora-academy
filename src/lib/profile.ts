import { getDb } from "@/lib/db";

type AuthUser = { id: string; email: string; name?: string | null };

export async function syncStudentProfile(user: AuthUser) {
  const sql = getDb();
  const fullName = user.name?.trim() || user.email.split("@")[0];
  const rows = await sql`
    INSERT INTO profiles (auth_user_id, email, full_name, status)
    VALUES (${user.id}, ${user.email}, ${fullName}, 'active')
    ON CONFLICT (auth_user_id)
    DO UPDATE SET email = EXCLUDED.email,
                  full_name = EXCLUDED.full_name,
                  updated_at = NOW()
    RETURNING id
  `;
  const profileId = rows[0]?.id;
  if (!profileId) throw new Error("Unable to synchronize the student profile.");
  await sql`
    INSERT INTO profile_roles (profile_id, role_id)
    SELECT ${profileId}, id FROM roles WHERE code = 'student'
    ON CONFLICT DO NOTHING
  `;

  // The first trusted admin is granted explicitly through a server environment variable.
  // Never promote a user based on a request parameter or client-side form value.
  const bootstrapAdminEmail = process.env.SYNORA_BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  if (bootstrapAdminEmail && user.email.trim().toLowerCase() === bootstrapAdminEmail) {
    await sql`
      INSERT INTO profile_roles (profile_id, role_id)
      SELECT ${profileId}, id FROM roles WHERE code = 'super_admin'
      ON CONFLICT DO NOTHING
    `;
  }
  return profileId as string;
}
