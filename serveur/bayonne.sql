-- =====================================================================
--  « 24 h à Bayonne » (page bayonne/) : propositions et votes entre potes.
--  Tables à part, sans lien avec le jeu.
--
--  6 comptes fixes (connexion : prénom + « prénom2026 », sans accent) :
--    - les gars (Guillaume, Loïc, Simon) : 4 propositions maximum ;
--    - les filles (Romane, Sarah, Ilona) : 2 propositions maximum.
--  Tout le monde peut voter une fois pour chaque idée.
--
--  Tout le monde peut LIRE. Pour ÉCRIRE (proposer, voter, supprimer), la page
--  passe par les fonctions b24_* ci-dessous, qui vérifient le mot de passe et
--  les règles. Les tables elles-mêmes sont fermées en écriture.
--
--  Pour tout effacer après le week-end :
--    drop table b24_votes, b24_activites, b24_comptes cascade;
--    drop function b24_compte, b24_login, b24_proposer, b24_supprimer, b24_voter;
-- =====================================================================

-- Comptes
create table if not exists b24_comptes (
  key        text primary key,            -- prénom en minuscules sans accent
  name       text not null,               -- prénom affiché
  role       text not null check (role in ('gars','fille')),
  max_props  int  not null,
  pass_hash  text not null
);
alter table b24_comptes enable row level security;   -- aucune règle : illisible depuis la page

insert into b24_comptes (key, name, role, max_props, pass_hash) values
  ('guillaume','Guillaume','gars', 4, extensions.crypt('guillaume2026', extensions.gen_salt('bf'))),
  ('loic',     'Loïc',     'gars', 4, extensions.crypt('loic2026',      extensions.gen_salt('bf'))),
  ('simon',    'Simon',    'gars', 4, extensions.crypt('simon2026',     extensions.gen_salt('bf'))),
  ('romane',   'Romane',   'fille',2, extensions.crypt('romane2026',    extensions.gen_salt('bf'))),
  ('sarah',    'Sarah',    'fille',2, extensions.crypt('sarah2026',     extensions.gen_salt('bf'))),
  ('ilona',    'Ilona',    'fille',2, extensions.crypt('ilona2026',     extensions.gen_salt('bf')))
on conflict (key) do update set name = excluded.name, role = excluded.role, max_props = excluded.max_props;

-- Idées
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
alter table b24_activites enable row level security;
drop trigger if exists b24_max_props on b24_activites;
drop function if exists b24_max_props();
drop policy if exists b24_act_ajout on b24_activites;
drop policy if exists b24_act_suppr on b24_activites;
drop policy if exists b24_act_lire on b24_activites;
create policy b24_act_lire on b24_activites for select to anon, authenticated using (true);

-- Votes : une ligne par (personne, idée)
drop table if exists b24_votes;
create table b24_votes (
  voter        text not null references b24_comptes(key) on delete cascade,
  activity_id  text not null references b24_activites(id) on delete cascade,
  at           timestamptz not null default now(),
  primary key (voter, activity_id)
);
alter table b24_votes enable row level security;
create policy b24_vote_lire on b24_votes for select to anon, authenticated using (true);

-- Vérifie prénom + mot de passe, renvoie le compte (ou une erreur).
create or replace function b24_compte(p_key text, p_pass text) returns b24_comptes
language plpgsql stable security definer set search_path = public, extensions as $$
declare c b24_comptes;
begin
  select * into c from b24_comptes where key = lower(p_key);
  if c.key is null or c.pass_hash <> crypt(lower(p_pass), c.pass_hash) then
    raise exception 'Prénom ou mot de passe incorrect';
  end if;
  return c;
end $$;
revoke all on function b24_compte(text, text) from public, anon, authenticated;

create or replace function b24_login(p_key text, p_pass text)
returns table (key text, name text, role text, max_props int)
language plpgsql stable security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  return query select c.key, c.name, c.role, c.max_props;
end $$;

create or replace function b24_proposer(p_key text, p_pass text, p_id text, p_title text,
                                         p_dur numeric, p_moment text, p_note text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform pg_advisory_xact_lock(hashtext('b24:' || c.key));
  if (select count(*) from b24_activites where author_key = c.key) >= c.max_props then
    raise exception 'Maximum % propositions pour toi', c.max_props;
  end if;
  insert into b24_activites (id, title, dur, moment, note, author, author_key)
  values (p_id, trim(p_title), p_dur, p_moment, coalesce(trim(p_note), ''), c.name, c.key);
end $$;

create or replace function b24_supprimer(p_key text, p_pass text, p_id text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  delete from b24_activites where id = p_id and author_key = c.key;
  if not found then raise exception 'Tu ne peux supprimer que tes propres idées'; end if;
end $$;

create or replace function b24_voter(p_key text, p_pass text, p_id text, p_on boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  if p_on then
    insert into b24_votes (voter, activity_id) values (c.key, p_id) on conflict do nothing;
  else
    delete from b24_votes where voter = c.key and activity_id = p_id;
  end if;
end $$;

grant execute on function b24_login(text,text), b24_proposer(text,text,text,text,numeric,text,text),
  b24_supprimer(text,text,text), b24_voter(text,text,text,boolean) to anon, authenticated;

-- Synchro en direct.
do $$ begin
  begin alter publication supabase_realtime add table b24_activites; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table b24_votes; exception when duplicate_object then null; end;
end $$;
