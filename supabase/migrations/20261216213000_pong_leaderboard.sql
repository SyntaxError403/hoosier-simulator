-- A browser owns one best result. The random guest key never appears in
-- a response or in the public multiplayer presence payload.
create schema pong_private;
revoke all on schema pong_private from public, anon, authenticated;
create table pong_private.best (
  owner_hash bytea primary key,
  nickname text not null check (char_length(nickname) between 1 and 20),
  cups smallint not null check (cups between 0 and 6),
  shots smallint not null check (shots between 6 and 10 and (cups = 6 or shots = 10)),
  achieved_at timestamptz not null default now()
);
alter table pong_private.best enable row level security;
revoke all on pong_private.best from public, anon, authenticated;
create index best_order on pong_private.best (cups desc, shots, achieved_at, owner_hash);

-- Return ten players plus the requester's personal standing if outside
-- the top ten. Only cups and throws break ties, then display in time order.
create function public.pong_board(
  guest uuid,
  nickname text default null,
  cups integer default null,
  shots integer default null,
  withdraw boolean default false
)
returns table (place bigint, player text, hits smallint, throws smallint, mine boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  digest bytea := sha256(convert_to(guest::text, 'UTF8'));
begin
  if guest is null then raise exception 'Missing guest'; end if;
  if withdraw then
    delete from pong_private.best b where b.owner_hash = digest;
  elsif nickname is not null or cups is not null or shots is not null then
    if nickname is null or btrim(nickname) = '' or
       nickname ~ '[[:cntrl:]]' or nickname ~ U&'[\200B-\200F\202A-\202E\2066-\2069\FEFF]' then
      raise exception 'Invalid nickname';
    end if;
    insert into pong_private.best as b (owner_hash, nickname, cups, shots)
      values (digest, btrim(nickname), cups, shots)
      on conflict (owner_hash) do update
      set nickname = excluded.nickname, cups = excluded.cups, shots = excluded.shots,
          achieved_at = case when b.cups = excluded.cups and b.shots = excluded.shots
                             then b.achieved_at else now() end
      where excluded.cups > b.cups or (excluded.cups = b.cups and excluded.shots <= b.shots);
  end if;

  return query
    with leaders as (
      select b.* from pong_private.best b
      order by b.cups desc, b.shots, b.achieved_at, b.owner_hash limit 10
    )
    select rank() over (order by l.cups desc, l.shots), l.nickname, l.cups, l.shots, l.owner_hash = digest
    from leaders l
    union all
    select 1 + (select count(*) from pong_private.best b where b.cups > m.cups
                 or (b.cups = m.cups and b.shots < m.shots)),
           m.nickname, m.cups, m.shots, true
    from pong_private.best m
    where m.owner_hash = digest and not exists (select 1 from leaders l where l.owner_hash = digest)
    order by 1;
end
$$;
revoke execute on function public.pong_board(uuid,text,integer,integer,boolean) from public;
grant execute on function public.pong_board(uuid,text,integer,integer,boolean) to anon, authenticated;
