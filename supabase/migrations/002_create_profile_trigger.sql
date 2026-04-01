-- Automatically create a profile row when a new user signs up via Supabase Auth.
-- This ensures that every authenticated user has a corresponding profile
-- without requiring a separate API call from the client.

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
