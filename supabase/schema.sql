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

-- ============================================================================================================
-- MISE À JOUR : agences de voyage (écrans 13 à 22 de la maquette)
-- Un utilisateur s'inscrit soit comme voyageur, soit comme agence. L'agence vérifie son compte avec 2 documents,
-- puis publie ses départs, reçoit des réservations et suit ses revenus. Script relançable sans erreur.
-- ============================================================================================================

-- 9. Le rôle de chaque profil : choisi à l'inscription (écran 13. Choix du profil)
alter table public.profils add column if not exists role text not null default 'voyageur';
alter table public.profils drop constraint if exists profils_role_check;
alter table public.profils add constraint profils_role_check check (role in ('voyageur', 'agence'));

-- 10. Les agences : une ligne par agence inscrite (la ligne est créée par le trigger à l'inscription)
create table if not exists public.agences (
  id uuid primary key default gen_random_uuid(),                                       -- Identifiant de l'agence
  proprietaire_id uuid unique references public.profils(id) on delete cascade,         -- Compte propriétaire (une agence par compte)
  nom text not null check (char_length(nom) >= 2),                                     -- Nom affiché aux voyageurs
  email_pro text not null default '',                                                  -- E-mail professionnel (écran 14)
  telephone text not null default '',                                                  -- Téléphone de l'agence
  ville_siege text not null default '',                                                -- Ville du siège
  adresse text not null default '',                                                    -- Adresse (écran 18)
  description text not null default '',                                                -- Description courte (écran 18)
  villes_desservies text[] not null default '{}',                                      -- Villes desservies (pastilles de l'écran 18)
  statut text not null default 'en_attente' check (statut in ('en_attente', 'verifiee')), -- Devient « verifiee » après l'envoi des 2 documents
  cree_le timestamptz not null default now()
);

-- 11. Les documents de vérification (écran 15) : le registre de commerce et la pièce d'identité du gérant
create table if not exists public.documents_agence (
  id uuid primary key default gen_random_uuid(),
  agence_id uuid not null references public.agences(id) on delete cascade,
  type text not null check (type in ('rccm', 'piece_identite')),                       -- Registre de commerce, pièce d'identité
  nom_fichier text not null,                                                           -- RCCM_Mvan.pdf
  taille_octets integer not null check (taille_octets > 0),                            -- Taille affichée en Mo
  statut text not null default 'envoye' check (statut in ('envoye', 'valide')),
  cree_le timestamptz not null default now(),
  unique (agence_id, type)                                                             -- Un seul document de chaque type
);

-- 12. Le trigger d'inscription lit maintenant le rôle et crée aussi l'agence
create or replace function public.creer_profil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  le_role text := case when new.raw_user_meta_data ->> 'role' = 'agence' then 'agence' else 'voyageur' end;
  la_ville text := coalesce(new.raw_user_meta_data ->> 'ville_siege', '');
begin
  insert into public.profils (id, nom, telephone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(new.raw_user_meta_data ->> 'telephone', ''),
    le_role
  );
  if le_role = 'agence' then
    insert into public.agences (proprietaire_id, nom, email_pro, telephone, ville_siege, villes_desservies)
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'nom', ''),
      coalesce(new.raw_user_meta_data ->> 'email_pro', ''),
      coalesce(new.raw_user_meta_data ->> 'telephone', ''),
      la_ville,
      case when la_ville = '' then '{}'::text[] else array[la_ville] end
    );
  end if;
  return new;
end;
$$;
revoke execute on function public.creer_profil() from public, anon, authenticated;

-- 13. Les départs appartiennent à une agence, ont une capacité, un statut et une date
alter table public.departs add column if not exists agence_id uuid references public.agences(id) on delete set null;
alter table public.departs add column if not exists statut text not null default 'publie';
alter table public.departs drop constraint if exists departs_statut_check;
alter table public.departs add constraint departs_statut_check check (statut in ('publie', 'brouillon'));
alter table public.departs add column if not exists capacite integer not null default 24;
alter table public.departs drop constraint if exists departs_capacite_check;
alter table public.departs add constraint departs_capacite_check check (capacite between 1 and 100);
alter table public.departs add column if not exists date_depart date;                  -- Date du départ (les départs d'origine n'en ont pas)
alter table public.departs alter column id set default 'd' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);
alter table public.departs drop column if exists places_libres;
alter table public.departs add column places_libres integer generated always as (capacite - cardinality(places_occupees)) stored;

-- 14. Les réservations : jusqu'à 100 places, statut « En attente » possible
alter table public.reservations drop constraint if exists reservations_place_check;
alter table public.reservations add constraint reservations_place_check check (place between 1 and 100);
alter table public.reservations drop constraint if exists reservations_statut_check;
alter table public.reservations add constraint reservations_statut_check check (statut in ('Confirmée', 'En attente', 'Annulée'));

create or replace function public.completer_reservation()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  le_depart public.departs%rowtype;
begin
  select * into le_depart from public.departs where id = new.depart_id for update;
  if not found or le_depart.statut <> 'publie' then
    raise exception 'depart_introuvable';
  end if;
  if new.place > le_depart.capacite then
    raise exception 'place_inexistante';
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
revoke execute on function public.completer_reservation() from public, anon, authenticated;

-- 15. À chaque départ créé par une agence : son nom, son identifiant, et publication réservée aux agences vérifiées
create or replace function public.completer_depart()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  l_agence public.agences%rowtype;
begin
  if auth.uid() is null then
    return new; -- Script d'administration (données de départ) : aucune vérification
  end if;
  select * into l_agence from public.agences where proprietaire_id = auth.uid();
  if not found then
    raise exception 'agence_introuvable';
  end if;
  if tg_op = 'INSERT' then
    new.agence_id := l_agence.id;
    new.compagnie := l_agence.nom;
    new.photo := 'general';
    new.badge := case when l_agence.statut = 'verifiee' then 'verifiee' else null end;
    new.places_occupees := '{}';
  end if;
  if new.statut = 'publie' and l_agence.statut <> 'verifiee' then
    raise exception 'agence_non_verifiee';
  end if;
  return new;
end;
$$;
revoke execute on function public.completer_depart() from public, anon, authenticated;

drop trigger if exists avant_depart on public.departs;
create trigger avant_depart
  before insert or update of statut on public.departs
  for each row execute procedure public.completer_depart();

-- 16. Vérification de l'agence : les 2 documents envoyés, la validation est automatique (mode test de la maquette)
create or replace function public.soumettre_verification()
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  l_agence_id uuid;
begin
  select id into l_agence_id from public.agences where proprietaire_id = auth.uid();
  if l_agence_id is null then
    raise exception 'agence_introuvable';
  end if;
  if (select count(distinct type) from public.documents_agence where agence_id = l_agence_id) < 2 then
    raise exception 'documents_manquants';
  end if;
  update public.documents_agence set statut = 'valide' where agence_id = l_agence_id;
  update public.agences set statut = 'verifiee' where id = l_agence_id;
end;
$$;
revoke execute on function public.soumettre_verification() from public, anon;
grant execute on function public.soumettre_verification() to authenticated;

-- 17. Sécurité au niveau des lignes
alter table public.agences enable row level security;
alter table public.documents_agence enable row level security;

drop policy if exists "Lire les agences" on public.agences;
create policy "Lire les agences" on public.agences
  for select to authenticated
  using (statut = 'verifiee' or (select auth.uid()) = proprietaire_id);

drop policy if exists "Modifier son agence" on public.agences;
create policy "Modifier son agence" on public.agences
  for update to authenticated
  using ((select auth.uid()) = proprietaire_id)
  with check ((select auth.uid()) = proprietaire_id);

drop policy if exists "Lire ses documents" on public.documents_agence;
create policy "Lire ses documents" on public.documents_agence
  for select to authenticated
  using (agence_id in (select id from public.agences where proprietaire_id = (select auth.uid())));

drop policy if exists "Envoyer ses documents" on public.documents_agence;
create policy "Envoyer ses documents" on public.documents_agence
  for insert to authenticated
  with check (agence_id in (select id from public.agences where proprietaire_id = (select auth.uid())));

-- Départs : les voyageurs voient les départs publiés, une agence voit aussi ses brouillons
drop policy if exists "Lire les departs" on public.departs;
create policy "Lire les departs" on public.departs
  for select to authenticated
  using (statut = 'publie' or agence_id in (select id from public.agences where proprietaire_id = (select auth.uid())));

drop policy if exists "Creer ses departs" on public.departs;
create policy "Creer ses departs" on public.departs
  for insert to authenticated
  with check (agence_id in (select id from public.agences where proprietaire_id = (select auth.uid())));

drop policy if exists "Modifier ses departs" on public.departs;
create policy "Modifier ses departs" on public.departs
  for update to authenticated
  using (agence_id in (select id from public.agences where proprietaire_id = (select auth.uid())))
  with check (agence_id in (select id from public.agences where proprietaire_id = (select auth.uid())));

-- Réservations : une agence lit celles de ses départs
drop policy if exists "Lire les reservations de son agence" on public.reservations;
create policy "Lire les reservations de son agence" on public.reservations
  for select to authenticated
  using (depart_id in (
    select d.id from public.departs d
    join public.agences a on a.id = d.agence_id
    where a.proprietaire_id = (select auth.uid())
  ));

-- 18. Droits d'accès de l'API : colonnes limitées, l'agence ne touche ni au statut de vérification ni aux places occupées.
--     Supabase accorde par défaut tous les droits aux rôles anon et authenticated : on les retire d'abord, puis on rend
--     seulement ceux dont l'application a besoin (la sécurité au niveau des lignes ne suffit pas pour limiter les colonnes).
revoke all on public.profils, public.departs, public.reservations, public.agences, public.documents_agence from anon, authenticated;
grant select on public.profils to authenticated;
grant select on public.departs to authenticated;
grant select, insert on public.reservations to authenticated;
grant select on public.agences to authenticated;
grant update (nom, email_pro, telephone, ville_siege, adresse, description, villes_desservies) on public.agences to authenticated;
grant select, insert on public.documents_agence to authenticated;
grant insert (ville, destination, jour, heure, prix, classe, gare_depart, gare_arrivee, duree, capacite, statut, date_depart)
  on public.departs to authenticated;
grant update (statut) on public.departs to authenticated;
