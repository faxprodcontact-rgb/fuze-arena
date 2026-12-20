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
--  passe par les fonctions b24_* ci-dessous, qui vérifient le mot de passe, la
--  session et les règles. Les tables elles-mêmes sont fermées en écriture.
--
--  Déconnecter tout le monde (chacun devra retaper prénom + mot de passe) :
--    update b24_reglages set session = encode(extensions.gen_random_bytes(6), 'hex');
--
--  Pour tout effacer après le week-end :
--    drop table b24_votes, b24_activites, b24_comptes, b24_reglages cascade;
--    drop function b24_compte, b24_session_ok, b24_login, b24_ajouter_idee, b24_effacer_idee,
--      b24_donner_voix, b24_cocher, b24_proposer, b24_supprimer, b24_voter;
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
  ('guillaume','Guillaume','gars', 5, extensions.crypt('guillaume2026', extensions.gen_salt('bf'))),
  ('loic',     'Loïc',     'gars', 5, extensions.crypt('loic2026',      extensions.gen_salt('bf'))),
  ('simon',    'Simon',    'gars', 5, extensions.crypt('simon2026',     extensions.gen_salt('bf'))),
  ('romane',   'Romane',   'fille',3, extensions.crypt('romane2026',    extensions.gen_salt('bf'))),
  ('sarah',    'Sarah',    'fille',3, extensions.crypt('sarah2026',     extensions.gen_salt('bf'))),
  ('ilona',    'Ilona',    'fille',3, extensions.crypt('ilona2026',     extensions.gen_salt('bf')))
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

-- Session commune : la changer déconnecte tout le monde (voir en bas).
create table if not exists b24_reglages (
  id int primary key default 1 check (id = 1),
  session text not null
);
alter table b24_reglages enable row level security;   -- aucune règle : illisible depuis la page
insert into b24_reglages (id, session) values (1, encode(extensions.gen_random_bytes(6), 'hex'))
on conflict (id) do nothing;

-- Vérifie prénom + mot de passe, renvoie le compte (ou une erreur). Interne.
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

-- Vérifie la session. Interne.
create or replace function b24_session_ok(p_session text) returns void
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p_session is distinct from (select session from b24_reglages where id = 1) then
    raise exception 'Session expirée : reconnecte-toi';
  end if;
end $$;
revoke all on function b24_session_ok(text) from public, anon, authenticated;

drop function if exists b24_login(text, text);
create function b24_login(p_key text, p_pass text)
returns table (key text, name text, role text, max_props int, session text)
language plpgsql stable security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  return query select c.key, c.name, c.role, c.max_props, (select r.session from b24_reglages r where r.id = 1);
end $$;

create or replace function b24_ajouter_idee(p_key text, p_pass text, p_session text, p_id text, p_title text,
                                             p_dur numeric, p_moment text, p_note text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  perform pg_advisory_xact_lock(hashtext('b24:' || c.key));
  if (select count(*) from b24_activites where author_key = c.key) >= c.max_props then
    raise exception 'Maximum % propositions pour toi', c.max_props;
  end if;
  insert into b24_activites (id, title, dur, moment, note, author, author_key)
  values (p_id, trim(p_title), p_dur, p_moment, coalesce(trim(p_note), ''), c.name, c.key);
end $$;

create or replace function b24_effacer_idee(p_key text, p_pass text, p_session text, p_id text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  delete from b24_activites where id = p_id and author_key = c.key;
  if not found then raise exception 'Tu ne peux supprimer que tes propres idées'; end if;
end $$;

create or replace function b24_donner_voix(p_key text, p_pass text, p_session text, p_id text, p_on boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  if p_on then
    insert into b24_votes (voter, activity_id) values (c.key, p_id) on conflict do nothing;
  else
    delete from b24_votes where voter = c.key and activity_id = p_id;
  end if;
end $$;

-- Programme : cocher une idée comme faite (heure enregistrée par la base) en classant
-- 1 à 3 gars du plus impactant au moins impactant (podium = ['loic','simon','guillaume'], 1er d'abord).
alter table b24_activites add column if not exists done_at timestamptz;
alter table b24_activites add column if not exists done_by text;
alter table b24_activites add column if not exists podium text[];
drop function if exists b24_cocher(text,text,text,text,boolean);
create or replace function b24_cocher(p_key text, p_pass text, p_session text, p_id text, p_done boolean, p_podium text[] default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  if p_done then
    -- 1 à 3 gars, sans doublon (un gars qui n'a rien fait peut ne pas être classé)
    if coalesce(cardinality(p_podium), 0) not between 1 and 3
       or not (p_podium <@ array['guillaume','loic','simon'])
       or (select count(distinct x) from unnest(p_podium) x) <> cardinality(p_podium) then
      raise exception 'Classe au moins 1 gars (Guillaume, Loïc, Simon) pour valider';
    end if;
    update b24_activites set done_at = coalesce(done_at, now()), done_by = coalesce(done_by, c.name), podium = p_podium
    where id = p_id;
  else
    update b24_activites set done_at = null, done_by = null, podium = null where id = p_id;
  end if;
  if not found then raise exception 'Activité introuvable'; end if;
end $$;
grant execute on function b24_cocher(text,text,text,text,boolean,text[]) to anon, authenticated;

-- Anciens noms (pages ouvertes avant le 19/12/2026) : refusent tout.
create or replace function b24_proposer(p_key text, p_pass text, p_id text, p_title text,
                                         p_dur numeric, p_moment text, p_note text)
returns void language plpgsql as $$ begin raise exception 'ancienne version de la page. Ferme-la complètement et rouvre-la, ou ouvre faxprodcontact-rgb.github.io/fuze-arena/bayonne/?v=3'; end $$;
create or replace function b24_supprimer(p_key text, p_pass text, p_id text)
returns void language plpgsql as $$ begin raise exception 'ancienne version de la page. Ferme-la complètement et rouvre-la, ou ouvre faxprodcontact-rgb.github.io/fuze-arena/bayonne/?v=3'; end $$;
create or replace function b24_voter(p_key text, p_pass text, p_id text, p_on boolean)
returns void language plpgsql as $$ begin raise exception 'ancienne version de la page. Ferme-la complètement et rouvre-la, ou ouvre faxprodcontact-rgb.github.io/fuze-arena/bayonne/?v=3'; end $$;

grant execute on function b24_login(text,text),
  b24_ajouter_idee(text,text,text,text,text,numeric,text,text),
  b24_effacer_idee(text,text,text,text),
  b24_donner_voix(text,text,text,text,boolean),
  b24_proposer(text,text,text,text,numeric,text,text), b24_supprimer(text,text,text), b24_voter(text,text,text,boolean)
  to anon, authenticated;

-- Synchro en direct.
do $$ begin
  begin alter publication supabase_realtime add table b24_activites; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table b24_votes; exception when duplicate_object then null; end;
end $$;
-- =====================================================================
-- Photos, compteur, modification des idées (20/12/2026)
-- =====================================================================
-- Compteur facultatif (ex. 15 bières) : compteur = total, compteur_fait = déjà fait.
alter table b24_activites add column if not exists compteur int check (compteur between 1 and 999);
alter table b24_activites add column if not exists compteur_fait int not null default 0;

-- Ajouter une idée (avec compteur facultatif)
drop function if exists b24_ajouter_idee(text,text,text,text,text,numeric,text,text);
create or replace function b24_ajouter_idee(p_key text, p_pass text, p_session text, p_id text, p_title text,
                                             p_dur numeric, p_moment text, p_note text, p_compteur int default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  perform pg_advisory_xact_lock(hashtext('b24:' || c.key));
  if (select count(*) from b24_activites where author_key = c.key) >= c.max_props then
    raise exception 'Maximum % propositions pour toi', c.max_props;
  end if;
  insert into b24_activites (id, title, dur, moment, note, author, author_key, compteur)
  values (p_id, trim(p_title), p_dur, p_moment, coalesce(trim(p_note), ''), c.name, c.key, nullif(p_compteur, 0));
end $$;
grant execute on function b24_ajouter_idee(text,text,text,text,text,numeric,text,text,int) to anon, authenticated;

-- Modifier une idée (tout le monde peut modifier toutes les idées ; les votes restent). Le compteur garde ce qui a déjà été fait.
create or replace function b24_modifier_idee(p_key text, p_pass text, p_session text, p_id text, p_title text,
                                              p_moment text, p_note text, p_compteur int default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  update b24_activites set title = trim(p_title), moment = p_moment, note = coalesce(trim(p_note), ''),
    compteur = nullif(p_compteur, 0), compteur_fait = least(compteur_fait, coalesce(nullif(p_compteur, 0), 0))
  where id = p_id;
  if not found then raise exception 'Idée introuvable'; end if;
end $$;
grant execute on function b24_modifier_idee(text,text,text,text,text,text,text,int) to anon, authenticated;

-- Compteur : -1 (une de faite) ou +1 (annuler), entre 0 et le total. Tout le monde peut.
create or replace function b24_compter(p_key text, p_pass text, p_session text, p_id text, p_delta int)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  if p_delta not in (-1, 1) then raise exception 'Valeur invalide'; end if;
  update b24_activites set compteur_fait = greatest(0, least(compteur, compteur_fait + p_delta))
  where id = p_id and compteur is not null;
  if not found then raise exception 'Pas de compteur sur cette idée'; end if;
end $$;
grant execute on function b24_compter(text,text,text,text,int) to anon, authenticated;

-- Photos des activités faites. Fichiers dans le stockage public « b24-photos »,
-- sous « <ticket>/<nom>.jpg » : le ticket (donné par b24_ticket_photo, valable 30 min)
-- prouve que l'envoi vient d'un compte connecté.
create table if not exists b24_photos (
  id          bigint generated always as identity primary key,
  activity_id text not null references b24_activites(id) on delete cascade,
  path        text not null unique,
  author      text not null,
  author_key  text not null,
  at          timestamptz not null default now()
);
alter table b24_photos enable row level security;
drop policy if exists b24_photo_lire on b24_photos;
create policy b24_photo_lire on b24_photos for select to anon, authenticated using (true);

create table if not exists b24_tickets (
  ticket     text primary key,
  author_key text not null,
  expires    timestamptz not null
);
alter table b24_tickets enable row level security;   -- aucune règle : illisible depuis la page

create or replace function b24_ticket_ok(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from b24_tickets where ticket = split_part(p_name, '/', 1) and expires > now());
$$;
grant execute on function b24_ticket_ok(text) to anon, authenticated;

create or replace function b24_ticket_photo(p_key text, p_pass text, p_session text, p_id text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass); t text := encode(gen_random_bytes(12), 'hex');
begin
  perform b24_session_ok(p_session);
  if not exists (select 1 from b24_activites where id = p_id and done_at is not null) then
    raise exception 'Valide d''abord l''activité pour ajouter des photos';
  end if;
  delete from b24_tickets where expires < now() - interval '1 day';
  insert into b24_tickets (ticket, author_key, expires) values (t, c.key, now() + interval '30 minutes');
  return t;
end $$;
grant execute on function b24_ticket_photo(text,text,text,text) to anon, authenticated;

create or replace function b24_ajouter_photo(p_key text, p_pass text, p_session text, p_id text, p_path text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  if not exists (select 1 from b24_tickets where ticket = split_part(p_path, '/', 1) and author_key = c.key) then
    raise exception 'Photo refusée';
  end if;
  if not exists (select 1 from storage.objects where bucket_id = 'b24-photos' and name = p_path) then
    raise exception 'Photo introuvable';
  end if;
  if not exists (select 1 from b24_activites where id = p_id and done_at is not null) then
    raise exception 'Activité pas encore faite';
  end if;
  if (select count(*) from b24_photos where activity_id = p_id) >= 100 then
    raise exception 'Maximum 100 photos par activité';
  end if;
  insert into b24_photos (activity_id, path, author, author_key) values (p_id, p_path, c.name, c.key)
  on conflict (path) do nothing;
end $$;
grant execute on function b24_ajouter_photo(text,text,text,text,text) to anon, authenticated;

create or replace function b24_effacer_photo(p_key text, p_pass text, p_session text, p_photo bigint)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  delete from b24_photos where id = p_photo and author_key = c.key;
  if not found then raise exception 'Tu ne peux supprimer que tes propres photos'; end if;
end $$;
grant execute on function b24_effacer_photo(text,text,text,bigint) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('b24-photos', 'b24-photos', true, 6291456, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists b24_photos_envoi on storage.objects;
create policy b24_photos_envoi on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'b24-photos' and public.b24_ticket_ok(name));
drop policy if exists b24_photos_voir on storage.objects;
create policy b24_photos_voir on storage.objects for select to anon, authenticated
  using (bucket_id = 'b24-photos');

do $$ begin
  begin alter publication supabase_realtime add table b24_photos; exception when duplicate_object then null; end;
end $$;
-- =====================================================================
-- Défis surprises + points d'équipe + notifications (20/12/2026)
-- =====================================================================
-- Défis : programmés à l'avance (appear_at), invisibles depuis la page avant leur heure.
-- On a 30 min pour accepter ; une fois accepté, duree_min pour le réussir (+gain) sinon -perte.
create table if not exists b24_defis (
  id          int primary key,
  titre       text not null,
  detail      text not null default '',
  duree_min   int  not null check (duree_min between 5 and 240),
  gain        int  not null check (gain between 0 and 500),
  perte       int  not null check (perte between 0 and 500),
  appear_at   timestamptz not null,
  notified_at timestamptz,
  etat        text not null default 'propose' check (etat in ('propose','accepte','reussi','rate','refuse')),
  accepte_at  timestamptz,
  accepte_par text,
  fini_at     timestamptz,
  fini_par    text
);
alter table b24_defis enable row level security;
drop policy if exists b24_defi_lire on b24_defis;
create policy b24_defi_lire on b24_defis for select to anon, authenticated using (appear_at <= now());

create or replace function b24_defi_repondre(p_key text, p_pass text, p_session text, p_defi int, p_ok boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  update b24_defis set etat = case when p_ok then 'accepte' else 'refuse' end,
    accepte_at = case when p_ok then now() end, accepte_par = c.name
  where id = p_defi and etat = 'propose' and now() between appear_at and appear_at + interval '30 minutes';
  if not found then raise exception 'Trop tard : ce défi n''est plus disponible'; end if;
end $$;

-- Fin d'un défi accepté : réussi ou raté. On peut corriger jusqu'à 10 min après la fin du chrono.
create or replace function b24_defi_fin(p_key text, p_pass text, p_session text, p_defi int, p_ok boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  update b24_defis set etat = case when p_ok then 'reussi' else 'rate' end, fini_at = now(), fini_par = c.name
  where id = p_defi and etat in ('accepte','reussi','rate')
    and (now() <= accepte_at + make_interval(mins => duree_min + 10) or (not p_ok and etat = 'accepte'));
  if not found then raise exception 'Trop tard : le chrono de ce défi est fini'; end if;
end $$;

-- Photos des défis (même stockage que les activités)
alter table b24_photos add column if not exists defi_id int references b24_defis(id) on delete cascade;
alter table b24_photos alter column activity_id drop not null;
do $$ begin
  alter table b24_photos add constraint b24_photo_cible check (activity_id is not null or defi_id is not null);
exception when duplicate_object then null; end $$;

create or replace function b24_ticket_defi(p_key text, p_pass text, p_session text, p_defi int)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass); t text := encode(gen_random_bytes(12), 'hex');
begin
  perform b24_session_ok(p_session);
  if not exists (select 1 from b24_defis where id = p_defi and etat in ('accepte','reussi','rate')) then
    raise exception 'Accepte d''abord le défi pour ajouter des photos';
  end if;
  insert into b24_tickets (ticket, author_key, expires) values (t, c.key, now() + interval '30 minutes');
  return t;
end $$;

create or replace function b24_photo_defi(p_key text, p_pass text, p_session text, p_defi int, p_path text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  if not exists (select 1 from b24_tickets where ticket = split_part(p_path, '/', 1) and author_key = c.key) then
    raise exception 'Photo refusée';
  end if;
  if not exists (select 1 from storage.objects where bucket_id = 'b24-photos' and name = p_path) then
    raise exception 'Photo introuvable';
  end if;
  if (select count(*) from b24_photos where defi_id = p_defi) >= 100 then
    raise exception 'Maximum 100 photos par défi';
  end if;
  insert into b24_photos (defi_id, path, author, author_key) values (p_defi, p_path, c.name, c.key)
  on conflict (path) do nothing;
end $$;

-- Notifications sur les téléphones (Web Push). Abonnements illisibles depuis la page.
create table if not exists b24_push (
  endpoint text primary key,
  sub      jsonb not null,
  compte   text not null,
  at       timestamptz not null default now()
);
alter table b24_push enable row level security;
alter table b24_reglages add column if not exists vapid_public text;
alter table b24_reglages add column if not exists vapid_prive text;

create or replace function b24_push_abonner(p_key text, p_pass text, p_session text, p_sub jsonb)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare c b24_comptes := b24_compte(p_key, p_pass);
begin
  perform b24_session_ok(p_session);
  if coalesce(p_sub->>'endpoint', '') not like 'https://%' then raise exception 'Abonnement invalide'; end if;
  insert into b24_push (endpoint, sub, compte) values (p_sub->>'endpoint', p_sub, c.key)
  on conflict (endpoint) do update set sub = excluded.sub, compte = excluded.compte, at = now();
  -- notification de bienvenue, pour vérifier que ça marche
  perform net.http_post(url := 'https://wikrrdtmxckgyfgyvvhr.supabase.co/functions/v1/b24-push',
    body := jsonb_build_object('test', p_sub->>'endpoint'), headers := '{"Content-Type":"application/json"}'::jsonb);
end $$;

grant execute on function b24_defi_repondre(text,text,text,int,boolean), b24_defi_fin(text,text,text,int,boolean),
  b24_ticket_defi(text,text,text,int), b24_photo_defi(text,text,text,int,text),
  b24_push_abonner(text,text,text,jsonb) to anon, authenticated;

-- Chaque minute : s'il y a un défi qui vient d'apparaître, on prévient les téléphones.
select cron.unschedule('b24-defis') where exists (select 1 from cron.job where jobname = 'b24-defis');
select cron.schedule('b24-defis', '* * * * *', $cron$
  select net.http_post(url := 'https://wikrrdtmxckgyfgyvvhr.supabase.co/functions/v1/b24-push',
    body := '{}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb)
  where exists (select 1 from public.b24_defis where appear_at <= now() and notified_at is null)
$cron$);

do $$ begin
  begin alter publication supabase_realtime add table b24_defis; exception when duplicate_object then null; end;
end $$;
-- La liste des défis (titre, détail, heure d'apparition…) est insérée directement dans b24_defis,
-- pas dans le dépôt, pour garder la surprise. Les clés des notifications (vapid_public / vapid_prive)
-- sont dans b24_reglages, illisibles depuis la page. La fonction qui envoie les notifications est
-- dans serveur/b24-push/index.ts (fonction Supabase « b24-push », sans vérification de jeton).
