# Changelog — INFOPHONE Professional

Le thème demeure en version XML `1.0.0`. Les checkpoints ci-dessous décrivent des états de travail, pas des déploiements.

## Checkpoint ECC élargi — 2026-12-26

- **Candidat :** 246 384 octets
- **SHA-256 :** `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **État :** local PASS ; Blogger RT-01–RT-20 NON EFFECTUÉS ; aucun déploiement.

### Added

- Structure native organisée en 18 sections et 25 widgets, avec 36 includables et 16 appels `b:include`.
- Parcours de lecture, base de connaissances, bibliothèque, annuaire prudent, calculateurs, favoris/historique local, contact/FAQ et palette de commandes.
- Recherche et articles liés same-origin avec cache borné, exclusion de l’article courant et construction DOM sans injection HTML.
- Quatre calculateurs pédagogiques avec validation, unités, formules et avertissements ; les formules restent visibles sans JavaScript sans simuler de calcul.
- Panneau accessibilité : échelle de texte bornée, contraste renforcé, mouvement réduit, persistance et réinitialisation.
- Harnais persistants : audit statique, deux suites DOM, fixture wrapped, Chromium/axe, contrastes, gate RED à mutations, cohérence des rapports et scan à sortie masquée.
- Documentation `ARCHITECTURE.md`, `SECURITY-REPORT.md`, `ECC-SKILLS-MAP.md` et manifeste ECC épinglé.

### Fixed

- Wrappers natifs et collisions de classes/IDs, padding des sections, cartes sidebar et liens de widgets.
- Header sticky mesuré avec `syncNavHeight()`/`ResizeObserver`, prise en charge du chargement des polices et préservation de la position d’un fragment visible après rendu asynchrone.
- Fallback no-JS ciblé : navigation/contenu/ancres sociales/formules conservés, commandes inactives et faux chargements masqués.
- Échap coordonné : le premier ferme le mega-menu et restaure son `summary`, le second ferme le menu parent et restaure `#menu-toggle`.
- RT-08 : détection AR/EN native et variantes régionales, priorité à la préférence valide, repli sur le natif pour une valeur invalide, erreurs stockage/`matchMedia` indépendantes sans FR/LTR forcé.
- Contrastes : `--control-border`, statuts clair/sombre, focus des bandes sombres et CTA, opacité du header, liens de statut soulignés et libellés Hero en `--text-soft`.
- Confidentialité du contact : le formulaire ne stocke pas le message, tandis que les préférences/favoris/historique locaux sont explicitement documentés ; aucun envoi WhatsApp automatique.
- Flux : texte extrait une seule fois par entrée avant troncature pour extrait et recherche.

### Validation du candidat courant

- **191/191** contrôles statiques, incluant XML, structure, liens/ARIA/i18n/sécurité et trois syntaxes Node.
- **153/153** assertions DOM complètes et **52/52** legacy avec jsdom 26.1.0.
- **402/402** contrôles de ratios de contraste et marqueurs CSS ; marge minimale 4,522:1.
- **391/391** assertions dans Chromium 141.0.7390.0 ; 13 états axe 4.11.0 avec zéro violation.
- **707 résultats axe `incomplete`** classés et documentés ; ils ne sont ni des violations ni des preuves de conformité. Le run axe no-JS est explicitement sauté.
- `blogger-hbs` 0.0.12 : `Validated`, code 0. Validateur tiers expérimental, pas acceptation Blogger.
- Gate élargi : **26/26 cibles et 26/26 mutations détectées** ; référence originale et périmètre `ww/` intacts.
- Scan à sortie masquée limité : **24 fichiers, zéro résultat**, sans erreur de lecture ; historique Git non scanné.
- Budgets indicatifs : 30 513 octets gzip pour la somme des scripts compressés séparément et 10 830 pour `b:skin`. Aucun LCP/INP/CLS/Lighthouse mesuré.

### Limites et acceptation cible

- La fixture wrapped n’est pas un rendu Blogger ; posts/labels/flux sont des représentants et `commentPicker` n’est pas simulé.
- Aucune installation Blogger, aucun commentaire, aucune redirection sociale réelle, aucun Rich Results, aucun lecteur d’écran et aucune mesure Core Web Vitals.
- L’ancienne `InvalidVariableException` n’est pas déclarée résolue sans RT-01 sur le hash exact.
- Aucun déploiement ou téléversement Blogger n’est associé à ce checkpoint ; les opérations Git autorisées sont consignées dans l’historique de branche.

## Checkpoint ECC précédent — historique non courant

- **101 856 octets**, SHA-256 `551ca2ed03659cd81468c7fdd7c80d6f71a6fb98804020701a00f12f1bc1e8a9`.
- À cette révision : 30 contrôles statiques ciblés, 43 assertions DOM et 10 contrastes. Ces compteurs ne décrivent pas le candidat actuel.
- Corrections initiales des déclarations skin, IDs HTML, libellés, focus, images, polices et garde reduced-motion.

## Historique antérieur — ne pas utiliser comme preuve courante

- Checkpoint `0b03c3a…d740` : anciens résultats 172 statiques/430 JS-i18n-DOM/100 contrastes, uniquement historiques.
- Révision `849db6f…f59` : `InvalidVariableException` Blogger avec `Input:` vide signalée par l’utilisateur. Cause probable liée au parsing des déclarations, jamais confirmée par le parseur propriétaire.
- Les anciens compteurs et hashes ne doivent pas être additionnés aux résultats du checkpoint courant.

## Versioning et déploiement

Ne pas marquer une version « runtime-validée » avant d’avoir consigné RT-01–RT-20 dans `TEST-REPORT.md`, en commençant par l’installation du fichier au hash courant sur un staging autorisé. Toute modification du XML impose de relancer les suites, de régénérer `tests/LAST-RUN.json` et de mettre à jour le hash dans tous les documents.
