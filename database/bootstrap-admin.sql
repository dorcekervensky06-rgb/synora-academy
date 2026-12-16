-- Run this once AFTER the founder has created an account using this email.
-- This grants the founder super-administrator access; do not expose this file as a public API.
INSERT INTO profile_roles (profile_id, role_id)
SELECT p.id, r.id
FROM profiles p
JOIN roles r ON r.code = 'super_admin'
WHERE p.email = 'dorcekervensky06@gmail.com'
ON CONFLICT DO NOTHING;
