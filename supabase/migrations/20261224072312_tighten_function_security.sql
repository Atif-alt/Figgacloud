/*
# Tighten trigger function security

1. Security changes
- Set a fixed search_path on `set_updated_at` (fixes mutable search_path warning).
- Revoke EXECUTE on `handle_new_user` from authenticated too; only the auth trigger needs it.

2. Notes
- No table or policy changes.
*/
ALTER FUNCTION public.set_updated_at() SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
