# EVO Fitness - Gym Management Platform

A modern gym management platform featuring AI workouts, custom training split builder, diet plans, trainer bookings, and integrated progress tracking.

## Run it

```bash
npm install
npm run dev
```

## Connect Supabase

1. **Keys.** In `.env`, set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `VITE_SUPABASE_PROJECT_ID` from the project's API settings. Use the publishable key only, never the secret or service role key.
2. **Tables.** Run every file in `supabase/migrations`, oldest first, in the SQL editor (or `supabase link` then `supabase db push`).
3. **Email links.** Under Authentication, URL Configuration, set the Site URL to the live address and add these redirect URLs for each address you use:
   `/user-login`, `/trainer-login` and `/reset-password`.
4. **Email sending.** Supabase's built-in email only reaches members of your Supabase team. Before the public can sign up, add your own email service under Authentication, SMTP. While testing, you can turn off Confirm email instead.
5. **First admin.** Admins can't sign up from the site. Create a normal account, then run:

```sql
update public.user_roles set role = 'admin'
where user_id = (select id from auth.users where email = 'you@example.com');
```

## Landing page

All copy is in `src/content/landing.ts`. The 3D barbell is drawn in code (`src/components/landing/barbellScene.ts`); its scroll timing is in `barbellTimeline.ts`.
