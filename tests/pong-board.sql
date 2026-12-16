-- Run with supabase db query --linked --file tests/pong-board.sql
begin;
set local role anon;
do $$
declare
  first_guest uuid := gen_random_uuid();
  second_guest uuid := gen_random_uuid();
  other_guest uuid := gen_random_uuid();
begin
  begin
    perform owner_hash from pong_private.best;
    raise exception 'Direct guest read permitted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.pong_board(first_guest, 'Test', 4, 6);
    raise exception 'An unfinished round was accepted';
  exception when check_violation then null;
  end;
  perform public.pong_board(first_guest, 'Test', 6, 8);
  perform public.pong_board(first_guest, 'Test', 6, 7);
  perform public.pong_board(first_guest, 'Test', 5, 10);
  perform public.pong_board(second_guest, 'Test', 6, 7);
  if (select count(*) from public.pong_board(first_guest) where mine and hits = 6 and throws = 7) <> 1 then
    raise exception 'Best result did not survive a worse round';
  end if;
  if (select place from public.pong_board(first_guest) where mine)
    <> (select place from public.pong_board(second_guest) where mine) then
    raise exception 'Matching results should tie';
  end if;
  for i in 1..10 loop
    perform public.pong_board(gen_random_uuid(), 'Test', 6, 6);
  end loop;
  if (select count(*) from public.pong_board(other_guest)) <> 10 or
    (select count(*) from public.pong_board(first_guest) where mine and place > 10) <> 1 then
    raise exception 'Top ten or personal ranking missing';
  end if;
  perform public.pong_board(first_guest, withdraw => true);
  if exists(select from public.pong_board(first_guest) where mine) or
    not exists(select from public.pong_board(second_guest) where mine) then
    raise exception 'A withdrawal affected the wrong guest';
  end if;
end $$;
rollback;
