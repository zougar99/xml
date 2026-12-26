# ECC Skills Map — INFOPHONE

- **Date :** 2026-12-26
- **Candidat :** `infophone-professional-template.xml`, 246 384 octets
- **SHA-256 :** `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **Source de référence :** `affaan-m/ECC`, commit `88e768f5966094ce7ee163d205ce61c0a566ae31` (2026-12-23T12:51:01Z)
- **Vérification :** 18 blobs de skills et 16 fichiers de gouvernance relevés dans `reference/ecc-manifest.tsv` ; manifeste SHA-256 `796314b6dcd36bb08b28e5d1f3ab472699e61cd297b208c2d5fcebd8a0a0abe5`

## 1. Mode d’utilisation

Les skills ECC ont servi de **checklists de revue manuelles**. Aucun hook, installateur, agent autonome, sous-agent ou script ECC n’a été exécuté ou embarqué dans le thème. Le XML livrable ne dépend pas d’ECC. Les chemins `/tmp` ayant servi à la revue ne sont pas des dépendances runtime.

Le manifeste conserve les identifiants de blobs Git, pas des hash SHA-256 de fichiers. Il permet de rattacher la revue au commit épinglé ; il ne prouve pas que chaque recommandation est applicable à Blogger.

## 2. Correspondance skills → implémentation → preuves

| Skill épinglé | Application dans ce candidat | Preuve locale et limite |
|---|---|---|
| `accessibility` | Landmarks, labels, skip link, focus, noms ARIA, alternatives, fallback no-JS | 191 contrôles statiques, 391 assertions Chromium, 13 états axe ; pas de certification WCAG ni test lecteur d’écran |
| `autonomous-loops` | Non activé : boucle de travail manuelle et bornée | Aucun agent/hook autonome installé ; aucune réussite autonome revendiquée |
| `browser-qa` | Matrice viewport/langue/thème, clavier, ancres, contenu dynamique, presse-papiers réel | Chromium 141.0.7390.0 ; fixture locale, pas un rendu Blogger |
| `coding-standards` | XML bien formé, CDATA, JavaScript sans framework, fonctions et gardes explicites | ElementTree, trois `node --check`, `blogger-hbs` 0.0.12 ; validateur Blogger tiers expérimental |
| `deep-research` | Contenu limité à la référence locale et aux deux labels attestés | Aucun centre, cours, tarif, diplôme, statistique ou compte social inventé ; recherche sur l’environnement d’exécution non effectuée |
| `design-system` | Jetons clair/sombre/high-contrast, grille, composants, breakpoints et RTL | `DESIGN-SYSTEM.md`, 402 calculs de contraste ; rendu sur vrais contenus reste à recette |
| `e2e-testing` | Parcours locaux recherche/related/contact/calculateurs/favoris/clavier | Les parcours Blogger RT-01–RT-20 ne sont **pas exécutés** ; pas de bout-en-bout production |
| `frontend-a11y` | Revue des contrastes, focus dialogue/menu, Échap priorisé, texte agrandi, mouvement réduit | axe ne retourne aucune violation dans les états testés, mais 707 résultats `incomplete` sont classés séparément ; no-JS axe sauté |
| `frontend-design-direction` | Direction « académie technique », bleu/cyan/vert, hiérarchie éditoriale | Revue de fixture uniquement ; pas d’approbation visuelle Blogger |
| `frontend-patterns` | Progressive enhancement, widgets/includables natifs, DOM créé sans injection HTML | Structure statique et fixtures ; résolution propriétaire Blogger non prouvée |
| `i18n-sync` | Dictionnaires FR/AR/EN, préférence, langue native et direction de contenu indépendante | 153 + 52 assertions DOM et six cas Chromium RT-08 ; traductions éditoriales non fournies |
| `make-interfaces-feel-better` | Focus restauré, statuts honnêtes, compensation d’ancre après contenu asynchrone | Tests clavier et cinq configurations d’ancre ; pas de test utilisateur |
| `motion-foundations` | Transitions transform/opacity, `requestAnimationFrame`, listeners passifs, reduced motion | Contrôles statiques et états Chromium ; mesure de fluidité production non faite |
| `security-review` | Allowlist d’URL, texte inerte, stockage validé, contact sans envoi automatique | `SECURITY-REPORT.md`, fixtures XSS et scan à motifs avec sortie masquée ; pas de pentest |
| `seo` | Head natif, métadonnées article déléguées, JSON-LD EducationalOrganization stable | Parsing local seulement ; Rich Results, canonical servi et Search Console non testés |
| `strategic-compact` | État de travail et preuves externalisés dans le workspace | Aucun hook de compaction installé ; ce document ne change pas le runtime |
| `tdd-workflow` | Gate RED élargi et tests de régression avant validation | 26 cibles avec 26 mutations détectées ; présence ne remplace pas les tests comportementaux, couverture non mesurée |
| `verification-loop` | Rapports liés au même hash, scan avec sortie masquée, revue du diff et acceptation cible séparée | `tests/verify_reports.py`, `tests/LAST-RUN.json`, `tests/acceptance_audit.py` ; staging NON EFFECTUÉ |

## 3. Gouvernance associée

Les 16 fichiers de gouvernance (`agents`, `rules`, `commands`) ont été lus comme références de revue architecture, accessibilité, performance, sécurité, SEO, planification et revue de code. Ils n’ont pas déclenché leurs commandes et aucun agent nommé dans ces fichiers n’a été lancé.

Les budgets ECC indicatifs appliqués localement sont : JavaScript de la page d’accueil < 150 Kio gzip et CSS < 30 Kio gzip. Les mesures courantes sont 30 513 octets gzip pour la somme des trois scripts compressés séparément et 10 830 octets pour `b:skin`. Ce ne sont ni des mesures réseau Blogger ni des Core Web Vitals.

## 4. Verdict

La traçabilité de la revue locale est établie pour le hash ci-dessus. **Le candidat n’est pas déployé et n’est pas accepté par Blogger.** RT-01 doit d’abord être exécuté sur un blog de staging autorisé, puis RT-02–RT-20. Tout changement du XML impose de relancer les suites et de remplacer le hash dans tous les rapports.
