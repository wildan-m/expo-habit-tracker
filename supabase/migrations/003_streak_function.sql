-- Database function to calculate streak data for all of a user's habits.
-- Computing streaks server-side avoids transferring the full log history
-- to the client and keeps the logic consistent across platforms.

create or replace function public.get_habit_streaks(p_user_id uuid)
returns table (
  habit_id uuid,
  current_streak int,
  longest_streak int,
  total_completions int
) as $$
begin
  return query
  with daily_logs as (
    -- Deduplicate to one entry per habit per calendar day
    select
      hl.habit_id,
      date(hl.completed_at at time zone 'UTC') as log_date
    from public.habit_logs hl
    where hl.user_id = p_user_id
    group by hl.habit_id, date(hl.completed_at at time zone 'UTC')
  ),
  streaks as (
    select
      dl.habit_id,
      dl.log_date,
      -- Group consecutive days by subtracting the row number from the date.
      -- Consecutive dates produce the same group value.
      dl.log_date - (row_number() over (
        partition by dl.habit_id order by dl.log_date
      ))::int as streak_group
    from daily_logs dl
  ),
  streak_lengths as (
    select
      s.habit_id,
      s.streak_group,
      count(*)::int as streak_len,
      max(s.log_date) as streak_end
    from streaks s
    group by s.habit_id, s.streak_group
  )
  select
    h.id as habit_id,
    coalesce(
      (select sl.streak_len
       from streak_lengths sl
       where sl.habit_id = h.id
         and sl.streak_end >= current_date - interval '1 day'
       order by sl.streak_end desc
       limit 1),
      0
    )::int as current_streak,
    coalesce(
      (select max(sl.streak_len) from streak_lengths sl where sl.habit_id = h.id),
      0
    )::int as longest_streak,
    (select count(*)::int from daily_logs dl where dl.habit_id = h.id) as total_completions
  from public.habits h
  where h.user_id = p_user_id
    and h.is_archived = false;
end;
$$ language plpgsql stable security definer;
