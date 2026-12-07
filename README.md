# SMART POOL — Pool Secondaire MALUKU 4

Première version de la plateforme de gestion administrative, pédagogique et statistique du Pool Secondaire MALUKU 4.

## Modules
- Tableau de bord.
- Établissements scolaires.
- Élèves et répartition filles/garçons.
- Personnel.
- Examens et affectations : surveillants, conseillers d'orientation scolaire et professionnelle (COSP), chefs et secrétaires de centre.
- Recherche, modification, suppression et export CSV.
- Sauvegarde JSON complète.

## Déploiement
Le site est publié par GitHub Actions depuis la branche main. Il peut être ajouté à l'écran d'accueil d'un téléphone Android depuis Chrome.

## Limite importante
Cette version initiale stocke encore les données dans le navigateur (localStorage). Elle n'est pas synchronisée entre appareils et ne comporte pas encore de connexion utilisateur. Ne pas saisir de données personnelles réelles ou confidentielles avant la mise en place de l'authentification et des autorisations Supabase.

Le schéma SQL et le guide Supabase sont fournis dans le dossier supabase/. Le raccordement effectif de l'interface à la base de données reste à réaliser et à tester.
