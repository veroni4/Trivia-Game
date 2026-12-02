alter table public.scores
  drop constraint if exists scores_category_check;

alter table public.scores
  add constraint scores_category_check
  check (category in ('history', 'geography', 'science', 'music', 'general', 'art'));
