ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS professional_title TEXT,
  ADD COLUMN IF NOT EXISTS bio TEXT,
  ADD COLUMN IF NOT EXISTS expertise TEXT,
  ADD COLUMN IF NOT EXISTS qualifications TEXT;

CREATE OR REPLACE FUNCTION public.prevent_profile_name_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.full_name IS DISTINCT FROM OLD.full_name THEN
    RAISE EXCEPTION 'Le nom du compte ne peut pas être modifié après l’inscription.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_name_immutable ON public.profiles;
CREATE TRIGGER profiles_name_immutable
BEFORE UPDATE OF full_name ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_profile_name_change();
