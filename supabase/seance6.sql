-- TravelX, séance 6 : photos (profil, logo d'agence, documents de vérification) dans Supabase Storage.
-- À exécuter APRÈS schema.sql, dans l'éditeur SQL de Supabase (SQL Editor), avec le bouton Run.
-- Le script peut être relancé sans erreur : rien n'est créé deux fois.

-- 1. Les dossiers (buckets). « avatars » et « logos » sont publics : une photo s'affiche par son adresse, sans jeton.
--    « documents-agence » est privé : seule l'agence propriétaire lit ses pièces. Chaque fichier est limité en taille et en type.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('logos', 'logos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('documents-agence', 'documents-agence', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. Le nom du fichier de chaque photo (chemin dans le bucket, par exemple <identifiant-utilisateur>/1730000000000.jpg) ;
--    vide tant qu'aucune photo n'a été importée. L'adresse complète est calculée par l'application.
alter table public.profils add column if not exists avatar text;
alter table public.agences add column if not exists logo text;

-- 3. Droits : chacun ne modifie que sa propre photo (colonne par colonne, comme au schéma de la séance 5)
drop policy if exists "Modifier son profil" on public.profils;
create policy "Modifier son profil" on public.profils
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

grant update (avatar) on public.profils to authenticated;
grant update (logo) on public.agences to authenticated;

-- 4. Un départ créé hors ligne reçoit son identifiant sur le téléphone : si l'envoi est répété, la base refuse le doublon
grant insert (id) on public.departs to authenticated;

-- 5. Politiques de Storage : on ne dépose, ne remplace et ne supprime que dans son propre dossier (le premier
--    niveau du chemin est l'identifiant de l'utilisateur). Les logos sont réservés aux comptes qui ont une agence.
drop policy if exists "Deposer son avatar" on storage.objects;
create policy "Deposer son avatar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Supprimer son avatar" on storage.objects;
create policy "Supprimer son avatar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Deposer son logo" on storage.objects;
create policy "Deposer son logo" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.agences where proprietaire_id = (select auth.uid()))
  );

drop policy if exists "Supprimer son logo" on storage.objects;
create policy "Supprimer son logo" on storage.objects
  for delete to authenticated
  using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Deposer ses documents" on storage.objects;
create policy "Deposer ses documents" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'documents-agence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.agences where proprietaire_id = (select auth.uid()))
  );

drop policy if exists "Lire ses documents en fichier" on storage.objects;
create policy "Lire ses documents en fichier" on storage.objects
  for select to authenticated
  using (bucket_id = 'documents-agence' and (storage.foldername(name))[1] = (select auth.uid())::text);
