# INFOPHONE Professional — Blogger Template

- **Version XML :** 1.0.0, checkpoint ECC du 2026-12-26
- **Site cible :** https://formationmaintenancegsm-infophone.blogspot.com/
- **Candidat :** `infophone-professional-template.xml`, **246 384 octets**
- **SHA-256 :** `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **État :** validations locales PASS ; **installation Blogger et RT-01–RT-20 NON EFFECTUÉES ; aucun déploiement**

## 1. Objet

Thème Blogger autonome XML v2 / widgets v2 / Layouts v3 pour INFOPHONE, centre de formation à la maintenance GSM et smartphones à Agadir. Il combine contenu Blogger natif, interface FR/AR/EN, direction RTL, palettes claire/sombre, contraste renforcé et amélioration progressive JavaScript.

Le fichier à sauvegarder puis tester sur staging est [`infophone-professional-template.xml`](infophone-professional-template.xml). Ce n’est pas une conversion du HTML public en XML.

## 2. Documents et preuves

| Fichier | Rôle |
|---|---|
| `ARCHITECTURE.md` | Frontières Blogger, flux de données, initialisation RT-08, navigation et fixtures |
| `DESIGN-SYSTEM.md` | Jetons, typographie, grilles, composants, RTL et accessibilité |
| `CONFIGURATION-GUIDE.md` | Réglages, navigation, contenus confirmés, langues, commentaires et SEO |
| `LAYOUT-MANAGER-GUIDE.md` | Carte courante des 18 sections et 25 widgets |
| `SECURITY-REPORT.md` | Threat model, contrôles, données locales, dépendances et risques résiduels |
| `ECC-SKILLS-MAP.md` | Commit ECC épinglé et correspondance skills/preuves/limites |
| `TEST-REPORT.md` | Résultats courants, revue axe `incomplete`, performances et RT-01–RT-20 |
| `CHANGELOG.md` | Changements du checkpoint et historique non courant |
| `tests/LAST-RUN.json` | Synthèse de 3 169 octets liée au hash candidat |
| `tests/` | Audits statiques, DOM, Chromium/axe, contrastes, gate RED et scan à sortie masquée |
| `reference/infophone-rendered-source.html` | Ancien HTML rendu, conservé à l’identique comme référence de contenu |
| `reference/ecc-manifest.tsv` | 18 skills + 16 fichiers de gouvernance épinglés par IDs de blobs Git |

## 3. Contenu attesté et limites éditoriales

Les deux labels confirmés sont :

- `FORMATION REPARATION TELEPHONE PORTABLE` ;
- `MAINTENANCE GSM`.

Quatre chemins d’articles déjà présents dans la référence sont utilisés pour des liens éditoriaux relatifs ; aucune nouvelle publication n’a été inventée. Les cartes, corps, labels, populaire/vedette, pagination, commentaires et métadonnées dynamiques restent délégués aux données natives Blogger.

Coordonnées conservées : **+212 7 02 60 70 60**, WhatsApp `212702607070`, **N°129, bloc D, Hay Dakhla, Agadir**. Aucun e-mail, compte social, centre partenaire, cours, tarif, diplôme, téléchargement ou statistique non validé n’a été ajouté.

L’installation d’un thème ne sauvegarde pas les articles. Exportez séparément le thème et les contenus avant toute manipulation.

## 4. Fonctionnalités principales

- Hero et quatre pôles sur la homepage, parcours de lecture, base de connaissances et annuaire limité aux informations confirmées.
- Cartes natives sur vues multiples, article complet sur vue individuelle, bylines, labels, image, partage, sommaire et `commentPicker` natif.
- Recherche same-origin et articles liés par labels/titres, avec texte inerte et URLs validées.
- Calculateurs pédagogiques Ohm, puissance, résistances et batterie, avec formules visibles sans JavaScript mais sans faux calcul no-JS.
- Favoris (100) et historique (50) locaux, préférences d’accessibilité, recherche de commandes et progression de lecture.
- Contact/FAQ : le formulaire prépare un message WhatsApp de 10–1 000 caractères ; il ne l’enregistre pas et ne l’envoie pas automatiquement.
- Navigation sticky mesurée, compensation des ancres après contenu asynchrone et Échap priorisé mega-menu/menu mobile.
- Skip link, focus de dialogue, cibles de commandes de 44 px dans les états testés, mouvement réduit et fallback no-JS.
- Slot de monétisation `HTML17` vide, sans réseau publicitaire connecté.

## 5. Installation sur staging

> N’installez pas directement en production sur la foi des tests locaux.

1. Exportez le thème actuel et sauvegardez séparément les articles/pages.
2. Dans Blogger, ouvrez **Thème**, le menu près de **Personnaliser**, puis **Restaurer → Téléverser**.
3. Sélectionnez exactement le XML dont le SHA-256 figure en tête de ce document.
4. Consignez le résultat RT-01 et le message Blogger exact, notamment toute `InvalidVariableException`.
5. Vérifiez **Mise en page** avec `LAYOUT-MANAGER-GUIDE.md`, puis configurez les widgets natifs et commentaires.
6. Exécutez RT-02–RT-20 dans `TEST-REPORT.md` avant toute décision de production.

## 6. Validation courante

| Contrôle | Résultat |
|---|---:|
| Audit statique, incluant trois syntaxes Node | **191/191** |
| DOM complet / legacy, jsdom 26.1.0 | **153/153 / 52/52** |
| Contrastes et marqueurs CSS | **402/402** |
| Chromium 141.0.7390.0 | **391/391** |
| axe 4.11.0 | **13 états, 0 violation ; 707 `incomplete` documentés** |
| `blogger-hbs` 0.0.12 | **Validated** |
| Gate élargi | **26/26 cibles, 26/26 mutations détectées** |

Les dictionnaires historiques de 71 clés FR/AR/EN sont conservés ; les dictionnaires étendus contiennent **172 clés synchronisées par langue**. RT-08 est couvert localement pour AR/EN natifs, variantes régionales, préférence valide/invalide, stockage bloqué et échec `matchMedia`.

Ces résultats utilisent une fixture wrapped, pas un rendu Blogger. axe `incomplete` n’est ni une violation ni une preuve de conformité ; le run axe no-JS est sauté. Aucun Rich Results, Lighthouse, Core Web Vitals, lecteur d’écran ou test de commentaires n’est revendiqué. Voir `TEST-REPORT.md` pour les commandes et limites.

## 7. Langues et confidentialité

Le switch traduit **l’interface**, pas les articles. Sans préférence valide, AR et EN natifs sont repris, y compris une variante EN ; FR et les autres langues utilisent le repli FR avec JavaScript. Une préférence valide est prioritaire. Les erreurs de stockage/média ne forcent plus FR/LTR. Sans JavaScript, le `lang`/`dir` natif demeure.

Aucun compte, cloud ou synchronisation n’est fourni. Les clés locales sont limitées à la langue, au thème, à l’accessibilité, aux favoris et à l’historique. Google Fonts, Blogger et les destinations WhatsApp/partage ont leurs propres traitements réseau ; voir `SECURITY-REPORT.md`.

## 8. Dépendances et état Git

- Runtime : Blogger, CSS/JavaScript natif et Google Fonts avec replis système ; aucune bibliothèque JS tierce ajoutée au thème.
- Tests : jsdom, Playwright, Chromium, axe et `blogger-hbs` restent des outils de développement externes.
- Branche de travail : `arena/4b62b0fa-xml`.
- L’ancien **fichier** suivi `ww` est remplacé dans l’arbre de travail par un **dossier** `ww/` ; Git affiche donc `D ww` et les nouveaux chemins `??` tant que ce remplacement n’est pas indexé/commité.
- La référence HTML originale est inchangée, SHA-256 `0ab2b34ca38300cece259b812296754aa2180eb754b223cc3e916eb746db578b`.
- L’état pré-intégration de la PR #6 (tête `d845a63`, trois commits distants d’avance) et la comparaison des arbres sont consignés dans `TEST-REPORT.md` ; consulter l’historique Git pour la tête effectivement publiée.
- Aucun déploiement ou téléversement Blogger n’est associé à ces validations ; les opérations Git autorisées sont consignées dans l’historique de branche.
