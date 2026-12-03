-- TravelX, séance 5 : tables, sécurité et données de départ.
-- À coller en entier dans l'éditeur SQL de Supabase (menu « SQL Editor »), puis à exécuter avec le bouton « Run ».
-- Le script peut être relancé sans erreur : chaque objet est supprimé puis recréé (les données de départ sont
-- réinsérées sans doublon).

-- 1. Les profils : une ligne par utilisateur inscrit, liée au compte de Supabase Auth
create table if not exists public.profils (
  id uuid primary key references auth.users(id) on delete cascade, -- Même identifiant que le compte
  nom text not null,                                               -- Nom complet saisi à l'inscription
  telephone text not null,                                         -- Numéro saisi à l'inscription, sans espaces
  cree_le timestamptz not null default now()                       -- Date de création
);

-- 2. Les départs : ce que montrent l'Accueil, le Détail, le Formulaire et le Paiement
create table if not exists public.departs (
  id text primary key,                                                           -- d1, d2... (texte, comme dans l'application)
  compagnie text not null check (char_length(compagnie) >= 2),                   -- Agence : Mvan Voyages, Finexs Voyages...
  badge text check (badge in ('verifiee', 'premium')),                           -- Pastille de la compagnie (facultative)
  photo text not null default 'general' check (photo in ('mvan', 'finexs', 'general')), -- Photo de l'agence, choisie dans l'application
  ville text not null,                                                           -- Ville de départ
  destination text not null,                                                     -- Ville d'arrivée
  jour text not null,                                                            -- Jour du départ, déjà mis en forme
  heure text not null check (heure ~ '^[0-2][0-9]:[0-5][0-9]$'),                 -- HH:MM
  prix integer not null check (prix >= 50),                                      -- Prix en francs CFA, par personne
  classe text not null default '',                                               -- Standard, VIP Climatisé...
  gare_depart text not null default '',                                          -- Gare de départ
  gare_arrivee text not null default '',                                         -- Gare d'arrivée
  duree text not null default '',                                                -- Direct • 3h45m
  places_occupees integer[] not null default '{}',                               -- Numéros des places déjà prises (1 à 24)
  places_libres integer generated always as (24 - cardinality(places_occupees)) stored, -- Calculé par la base
  cree_le timestamptz not null default now()                                     -- Sert à trier du plus récent au plus ancien
);

-- 3. Les réservations : créées par l'écran Paiement, lues par l'onglet Billets
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),                                          -- Identifiant de la réservation
  client_id uuid not null default auth.uid() references public.profils(id) on delete cascade, -- Utilisateur connecté
  depart_id text not null references public.departs(id),                                  -- Départ réservé
  place integer not null check (place between 1 and 24),                                  -- Place choisie dans le bus
  nom_voyageur text not null check (char_length(nom_voyageur) >= 2),                      -- Écran Formulaire : même règle que Zod
  telephone_voyageur text not null check (telephone_voyageur ~ '^[0-9]{9}$'),             -- 9 chiffres, sans espaces
  bagages integer not null default 1 check (bagages between 0 and 4),                     -- Même plage que le schéma Zod
  operateur text not null check (operateur in ('mtn', 'orange')),                         -- Écran Paiement
  montant integer not null,                                                               -- Calculé par la base, jamais envoyé par l'application
  statut text not null default 'Confirmée' check (statut in ('Confirmée', 'Annulée')),    -- Étapes de la réservation
  cree_le timestamptz not null default now()                                              -- Date de la réservation
);

-- 4. Créer le profil automatiquement à chaque inscription, à partir des données envoyées par signUp
create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profils (id, nom, telephone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'telephone', '')
  );
  return new;
end;
$$;

drop trigger if exists apres_inscription on auth.users;
create trigger apres_inscription
  after insert on auth.users
  for each row execute procedure public.creer_profil();

-- 5. Compléter chaque réservation côté serveur : client, montant et statut ne viennent pas de l'application.
--    La place est réservée en même temps (aucune double réservation possible).
create or replace function public.completer_reservation()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  le_depart public.departs%rowtype;
begin
  select * into le_depart from public.departs where id = new.depart_id for update; -- Verrou : deux réservations simultanées s'alignent
  if not found then
    raise exception 'depart_introuvable';
  end if;
  if new.place = any (le_depart.places_occupees) then
    raise exception 'place_prise';
  end if;
  update public.departs set places_occupees = array_append(places_occupees, new.place) where id = new.depart_id;
  new.client_id := auth.uid();
  new.montant := le_depart.prix;
  new.statut := 'Confirmée';
  return new;
end;
$$;

drop trigger if exists avant_reservation on public.reservations;
create trigger avant_reservation
  before insert on public.reservations
  for each row execute procedure public.completer_reservation();

-- 5 bis. Les fonctions des triggers ne servent qu'aux triggers : on retire le droit de les appeler par l'API (/rest/v1/rpc/...)
revoke execute on function public.creer_profil() from public, anon, authenticated;
revoke execute on function public.completer_reservation() from public, anon, authenticated;

-- 6. Sécurité au niveau des lignes (RLS) : sans politique, aucune ligne n'est accessible
alter table public.profils enable row level security;
alter table public.departs enable row level security;
alter table public.reservations enable row level security;

drop policy if exists "Lire son profil" on public.profils;
create policy "Lire son profil" on public.profils
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Lire les departs" on public.departs;
create policy "Lire les departs" on public.departs
  for select to authenticated
  using (true);

drop policy if exists "Lire ses reservations" on public.reservations;
create policy "Lire ses reservations" on public.reservations
  for select to authenticated
  using ((select auth.uid()) = client_id);

drop policy if exists "Passer ses reservations" on public.reservations;
create policy "Passer ses reservations" on public.reservations
  for insert to authenticated
  with check ((select auth.uid()) = client_id);

-- 7. Autoriser l'API de Supabase à atteindre les tables : depuis 2026, une nouvelle table n'est accessible
--    qu'après un GRANT explicite
grant select on public.profils to authenticated;
grant select on public.departs to authenticated;
grant select, insert on public.reservations to authenticated;

-- 8. Données de départ : les départs de la séance 4, plus quelques autres pour la pagination
insert into public.departs
  (id, compagnie, badge, photo, ville, destination, jour, heure, prix, classe, gare_depart, gare_arrivee, duree, places_occupees, cree_le)
values
  ('d1', 'Mvan Voyages', 'verifiee', 'mvan', 'Yaoundé', 'Douala', 'Mardi 12 novembre', '07:30', 5000, 'par personne', 'Gare de Mvan', 'Bonabéri', 'Direct • 3h45m', '{1,2,4,5,9,10,12,14,17,18,21,24}', now() - interval '1 minutes'),
  ('d2', 'Finexs Voyages', 'premium', 'finexs', 'Yaoundé', 'Douala', 'Mardi 12 novembre', '08:30', 6000, 'VIP Climatisé', 'Mvan', 'Akwa', 'Direct • 3h30m', '{1,2,3,5,6,9,10,11,13,14,17,18,19,21,22,23}', now() - interval '2 minutes'),
  ('d4', 'General Express', null, 'general', 'Yaoundé', 'Douala', 'Mardi 12 novembre', '09:15', 4500, 'Standard', 'Nsam', 'Bassa', 'Direct • 4h00m', '{2,5,9,10,14,17,18,21,22}', now() - interval '3 minutes'),
  ('d3', 'General Express', null, 'general', 'Yaoundé', 'Bafoussam', 'Mardi 12 novembre', '08:15', 7000, 'Standard', 'Nsam', 'Gare de Bafoussam', 'Direct • 4h30m', '{1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24}', now() - interval '4 minutes'),
  ('d5', 'Mvan Voyages', 'verifiee', 'mvan', 'Douala', 'Kribi', 'Mardi 12 novembre', '09:00', 5000, 'par personne', 'Bonabéri', 'Gare de Kribi', 'Direct • 3h00m', '{1,2,9,10}', now() - interval '5 minutes'),
  ('d6', 'Finexs Voyages', 'premium', 'finexs', 'Douala', 'Limbé', 'Mardi 12 novembre', '10:30', 3000, 'VIP Climatisé', 'Akwa', 'Gare de Limbé', 'Direct • 1h30m', '{1,2,4,5,6,9,10,11,12,13,14,16,17,18,19,21,22,23,24}', now() - interval '6 minutes'),
  ('d7', 'Touristique Express', null, 'general', 'Yaoundé', 'Ngaoundéré', 'Mardi 12 novembre', '19:30', 12000, 'Couchettes', 'Mvan', 'Gare de Ngaoundéré', 'Direct • 9h00m', '{1,2,5,6,9,13,14,17,21,22}', now() - interval '7 minutes'),
  ('d8', 'Touristique Express', null, 'general', 'Ngaoundéré', 'Garoua', 'Mercredi 13 novembre', '07:00', 6500, 'Grand Nord', 'Gare de Ngaoundéré', 'Gare de Garoua', 'Direct • 4h30m', '{3,4,7,8,11,12}', now() - interval '8 minutes')
on conflict (id) do nothing;
