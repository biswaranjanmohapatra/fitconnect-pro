-- Makes sign-up and sign-in work on a fresh Supabase project, and closes a hole
-- that let any signed-in user make themselves an admin. Safe to run more than once.

-- 1. Accounts are set up by the database, not the browser.
--    With email confirmation on, a new user has no session yet, so the browser's
--    inserts into user_roles / trainer_profiles were rejected and the account was
--    left without a role. This trigger runs whether or not there is a session.
--    'admin' is never accepted from sign-up data.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _name TEXT := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
  _is_trainer BOOLEAN := COALESCE(NEW.raw_user_meta_data->>'account_type', '') = 'trainer';
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, _name)
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, CASE WHEN _is_trainer THEN 'trainer'::public.app_role ELSE 'user'::public.app_role END)
  ON CONFLICT (user_id, role) DO NOTHING;

  IF _is_trainer THEN
    INSERT INTO public.trainer_profiles (user_id, name, specialty, experience)
    VALUES (
      NEW.id,
      _name,
      COALESCE(NEW.raw_user_meta_data->>'specialty', ''),
      COALESCE(NEW.raw_user_meta_data->>'experience', '')
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- 2. Nobody picks their own role any more (this policy allowed role = 'admin').
DROP POLICY IF EXISTS "Users can insert own role" ON public.user_roles;

-- 3. If an account ever has several roles, use the highest one.
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY role DESC
  LIMIT 1
$$;

-- 4. Repair accounts created before this migration.
INSERT INTO public.profiles (user_id, full_name)
SELECT u.id, COALESCE(u.raw_user_meta_data->>'full_name', '')
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT u.id, 'user'::public.app_role
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = u.id)
ON CONFLICT (user_id, role) DO NOTHING;

-- 5. Bookings store a date and a time slot ("2026-12-28 09:00 AM") and are searched
--    as text. A DATE column drops the slot and rejects the search.
ALTER TABLE public.trainer_bookings
  ALTER COLUMN booking_date TYPE TEXT USING booking_date::TEXT;

-- 6. Members confirm their own booking after checkout.
DROP POLICY IF EXISTS "Users can update own bookings" ON public.trainer_bookings;
CREATE POLICY "Users can update own bookings"
ON public.trainer_bookings
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 7. New Supabase projects no longer expose tables to the API automatically, so
--    access has to be granted. Row level security still decides which rows.
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.user_roles,
  public.trainer_profiles,
  public.trainer_bookings,
  public.payments,
  public.subscriptions
TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;
