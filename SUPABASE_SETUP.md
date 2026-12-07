# Configuration Supabase — SMART POOL

1. Ouvrir le projet Supabase PSM4.
2. Dans SQL Editor, exécuter le fichier `supabase/schema.sql`.
3. Dans Authentication > Users, créer le premier utilisateur administrateur.
4. Copier son UUID et insérer son profil à l'aide de la requête commentée à la fin du schéma SQL.
5. Les valeurs de configuration web sont le Project URL et la clé publique anon/publishable.

Ne jamais partager le mot de passe ni la clé `service_role`. Cette dernière ne doit jamais être intégrée dans le navigateur.

Le dépôt contient le schéma et les instructions, mais l'interface n'est pas encore branchée à Supabase. Il faut encore développer et tester l'authentification, les lectures/écritures et les autorisations RLS avant une utilisation réelle multi-utilisateurs.
