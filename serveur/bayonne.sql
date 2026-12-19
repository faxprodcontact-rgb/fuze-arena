-- =====================================================================
--  « 24 h à Bayonne » (page bayonne/) : propositions et votes entre potes.
--  Deux tables à part, sans lien avec le jeu. Pas de compte : toute personne
--  qui a le lien peut lire, proposer et voter (clé « anon » publique).
--  Pour tout effacer après le week-end :
--    drop table b24_votes; drop table b24_activites;
-- =====================================================================
create table if not exists b24_activites (
  id          text primary key check (char_length(id) between 4 and 40),
  title       text not null check (char_length(title) between 1 and 80),
  dur         numeric not null check (dur > 0 and dur <= 24),
  moment      text not null default 'Peu importe'
              check (moment in ('Peu importe','Matin','Midi','Après-midi','Soir','Nuit')),
  note        text not null default '' check (char_length(note) <= 240),
  author      text not null check (char_length(author) between 1 and 20),
  author_key  text not null check (char_length(author_key) between 1 and 20),
  at          timestamptz not null default now()
);

create table if not exists b24_votes (
  voter  text primary key check (char_length(voter) between 1 and 20),
  name   text not null check (char_length(name) between 1 and 20),
  picks  text[] not null default '{}' check (cardinality(picks) <= 6),
  at     timestamptz not null default now()
);

-- 4 propositions maximum par personne (vérifié aussi côté serveur).
create or replace function b24_max_props() returns trigger
language plpgsql set search_path = public as $$
begin
  if (select count(*) from b24_activites where author_key = new.author_key) >= 4 then
    raise exception 'Maximum 4 propositions par personne';
  end if;
  return new;
end $$;
drop trigger if exists b24_max_props on b24_activites;
create trigger b24_max_props before insert on b24_activites
  for each row execute function b24_max_props();

alter table b24_activites enable row level security;
alter table b24_votes enable row level security;

drop policy if exists b24_act_lire on b24_activites;
drop policy if exists b24_act_ajout on b24_activites;
drop policy if exists b24_act_suppr on b24_activites;
create policy b24_act_lire  on b24_activites for select to anon, authenticated using (true);
create policy b24_act_ajout on b24_activites for insert to anon, authenticated with check (true);
create policy b24_act_suppr on b24_activites for delete to anon, authenticated using (true);

drop policy if exists b24_vote_lire on b24_votes;
drop policy if exists b24_vote_ajout on b24_votes;
drop policy if exists b24_vote_modif on b24_votes;
create policy b24_vote_lire  on b24_votes for select to anon, authenticated using (true);
create policy b24_vote_ajout on b24_votes for insert to anon, authenticated with check (true);
create policy b24_vote_modif on b24_votes for update to anon, authenticated using (true) with check (true);

-- Synchro en direct.
do $$ begin
  begin alter publication supabase_realtime add table b24_activites; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table b24_votes; exception when duplicate_object then null; end;
end $$;
