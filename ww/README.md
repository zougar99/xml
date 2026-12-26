# INFOPHONE Professional — Blogger Template

- **Version :** 1.0.0
- **Date :** 2026-12-26
- **Site cible :** https://formationmaintenancegsm-infophone.blogspot.com/
- **Langue initiale de l’interface :** français
- **État :** correctif de compatibilité validé statiquement ; **nouvel essai dans Blogger requis après l’erreur signalée sur la révision précédente ; aucun déploiement**.

## 1. Objet du projet

Ce dossier contient un nouveau thème Blogger autonome pour INFOPHONE, centre de formation à la maintenance GSM et smartphones à Agadir. Le thème propose une identité technique premium, une page d’accueil éditoriale, des articles avancés, une barre latérale native, un Layout Manager organisé, trois interfaces (FR/AR/EN), deux thèmes couleur et une prise en charge RTL.

Le fichier à installer est :

- [`infophone-professional-template.xml`](infophone-professional-template.xml)

Il s’agit d’un **nouveau template Blogger XML v2 / Layouts v3**, pas d’une conversion du HTML rendu en XML.

## 2. Contenu du dossier

| Fichier | Rôle |
|---|---|
| `infophone-professional-template.xml` | Thème complet à sauvegarder dans Blogger |
| `README.md` | Présentation, installation et limites |
| `DESIGN-SYSTEM.md` | Couleurs, typographie, grille, composants, RTL et accessibilité |
| `LAYOUT-MANAGER-GUIDE.md` | Sections, widgets et modification via Layout Manager |
| `CONFIGURATION-GUIDE.md` | Réglages du blog, navigation, langues, commentaires et SEO |
| `TEST-REPORT.md` | Résultats statiques, tests non exécutés et recette runtime |
| `CHANGELOG.md` | Historique de la version 1.0.0 |
| `reference/infophone-rendered-source.html` | Ancienne source HTML rendue, conservée uniquement comme référence de contenu |

## 3. Audit de la source et préservation du contenu

L’ancien fichier `ww` était un **HTML rendu par Blogger** (171 426 octets), pas le XML source du thème. Il a été déplacé vers `reference/infophone-rendered-source.html` pour libérer le nom de dossier `ww/`.

Aucun XML original INFOPHONE exploitable n’a été trouvé. Le nouveau thème utilise donc les données natives de Blogger :

- `data:posts`, `data:post.body`, `data:post.title` et `data:post.url` pour les articles ;
- `data:post.labels` et `data:label.url` pour les catégories ;
- les widgets natifs Blog, Label, PopularPosts et FeaturedPost ;
- les formulaires de commentaires Blogger standard et threaded.

**Aucune URL d’article n’est codée en dur dans le template. Aucun article, commentaire, label ou média n’a été importé, réécrit ou supprimé.** L’installation d’un thème ne constitue pas une sauvegarde des articles : faites une sauvegarde Blogger séparée avant toute manipulation.

Les deux labels réellement présents dans la référence sont utilisés dans la navigation :

- `FORMATION REPARATION TELEPHONE PORTABLE` ;
- `MAINTENANCE GSM`.

Les liens « Bibliothèque Technique » et « Outils Électronique » utilisent provisoirement les recherches `q=tutoriel` et `q=outil`. Leurs résultats dépendent du contenu existant ; voir [CONFIGURATION-GUIDE.md](CONFIGURATION-GUIDE.md).

Les coordonnées conservées sont celles trouvées dans la référence : **07 02 60 70 60 / +212 7 02 60 70 60**, WhatsApp `212702607060` et **N°129, bloc D, Hay Dakhla, Agadir**. Les adresses e-mail et comptes sociaux non confirmés ont été retirés.

## 4. Fonctionnalités principales

- Hero et quatre pôles : Formation Center, GSM Knowledge Base, Technical Library et Electronics Tools Center.
- Cartes d’articles pour les pages multiples et mise en page pleine largeur pour un article individuel.
- Image native `featuredImage`, labels, auteur, date, extrait, pagination et flux.
- Article avec breadcrumb, métadonnées, tags, partage, auteur, sommaire automatique et commentaires.
- Commentaires Blogger standard et threaded, avec le formulaire natif.
- Sidebar : recherche, labels, articles populaires, article en vedette et contact.
- Footer en quatre zones, attribution et retour en haut.
- Interface FR/AR/EN avec 71 clés par langue et préférence locale.
- Thème clair/sombre avec préférence locale et respect du système lors de la première visite.
- `dir="auto"` sur neuf zones de contenu, détection FR/AR par JavaScript et propriétés CSS logiques.
- Fallback `<noscript>` pour garder la navigation et le contenu accessibles.
- Variables Theme Designer et aperçu Layout Manager dans `b:template-skin`.
- Métadonnées Open Graph/Twitter, JSON-LD Organization et BlogPosting avec valeurs de repli.

## 5. Installation

> **Recommandation :** effectuez d’abord l’installation sur un blog de staging. Le présent dossier n’a pas été déployé.

1. Dans Blogger, exportez une copie du thème actuel et sauvegardez séparément les articles.
2. Ouvrez **Thème**, puis le menu à côté de **Personnaliser**.
3. Choisissez **Restaurer**, puis **Téléverser** et sélectionnez `infophone-professional-template.xml`.
   - Selon la version de l’interface Blogger, vous pouvez aussi ouvrir **Modifier le HTML**, remplacer tout le contenu par le fichier XML, puis enregistrer.
4. Ouvrez **Mise en page** et vérifiez les widgets décrits dans [LAYOUT-MANAGER-GUIDE.md](LAYOUT-MANAGER-GUIDE.md).
5. Configurez l’article en vedette, les articles populaires, les liens HTML et les commentaires via [CONFIGURATION-GUIDE.md](CONFIGURATION-GUIDE.md).
6. Exécutez la recette runtime de [TEST-REPORT.md](TEST-REPORT.md) avant une éventuelle mise en production.

## 6. Validation et limites

Validation du fichier corrigé :

- SHA-256 : `7c6cf54c935e755d358a07f3ca87c79a7adaa20013ddbda35b2481f55e607e66` ;
- taille : 91 673 octets ;
- **348 assertions statiques réussies, 0 échec** ;
- validateur tiers `blogger-hbs` 0.0.12 : **succès, aucune erreur signalée** ;
- **233 assertions JavaScript/i18n réussies, 0 échec** ;
- deux blocs JavaScript CDATA validés avec `node --check` sous Node.js 22.22.3 ;
- 71 clés FR, 71 clés AR et 71 clés EN, sans clé manquante ;
- sept cas unitaires de direction et quatre cas de préférences pré-peinture réussis.

### Incident Blogger et correctif en attente de retest

Sur la révision précédente (SHA-256 `849db6f93c908fbea66cfcd76fadf7a1a98ea09e49c1e249c8561a1a7a299f59`), l’utilisateur a signalé lors de l’enregistrement dans Blogger :

> `InvalidVariableException: Invalid variable declaration in page skin: This is not a valid type for a variable. Input:` avec une valeur `Input` vide.

Le validateur tiers a relevé sur cette ancienne révision **53 erreurs** : 44 attributs de `<Group>`/`<Variable>` entre apostrophes, que le parseur Blogger ne lit pas selon les références consultées, et neuf IDs de widgets HTML non numériques. Le fichier actuel uniformise les 17 balises de déclaration avec des guillemets doubles et remplace ces IDs par `HTML1` à `HTML9`. Les 13 variables et leurs types `color`, `string` et `length` sont conservés. La même validation ne signale ensuite **aucune erreur**.

**Statut : correctif validé statiquement, mais non confirmé par Blogger.** Il faut retéléverser le fichier au hash ci-dessus et exécuter RT-01 avant de considérer l’exception comme résolue.

Ces contrôles ne remplacent pas l’acceptation du fichier par les serveurs Blogger, le rendu réel des articles, l’envoi d’un commentaire ou les outils SEO. Les limites et le protocole de test runtime sont détaillés dans [TEST-REPORT.md](TEST-REPORT.md).

Le switch FR/AR/EN traduit **l’interface du thème**, pas les articles. Il ne crée ni URLs séparées par langue ni balises `hreflang`. Le contenu arabe reste dans sa langue d’origine et reçoit une direction RTL automatique ; les articles mixtes peuvent nécessiter un balisage `dir` manuel.

## 7. Dépendances et isolation

- Aucun Google Apps Script, backend externe, base de données externe ou API d’IA.
- Aucune bibliothèque JavaScript tierce ajoutée **au template** ; `blogger-hbs` est seulement un outil de validation externe, non embarqué.
- Dépendances externes possibles : Blogger natif, Google Fonts et liens de partage/WhatsApp. Des polices système de repli sont prévues.
- Tous les livrables sont dans `ww/`.
- Les fichiers WeRList99 (`werlist99 personl.xml`, `werlist99-hub-template.xml`, `theme-8569182472375395076.xml` et `aa.xml`) n’ont été ni modifiés ni réutilisés.
- Les révisions sont poussées sur `arena/4b62b0fa-xml` dans la [PR #6](https://github.com/zougar99/xml/pull/6), limitée à `ww/` ; aucun merge ou déploiement n’a été effectué.

**Note Git :** l’ancien fichier suivi `ww` est conservé comme `reference/infophone-rendered-source.html` dans le dossier `ww/`. Ce déplacement et les six documents accompagnent le template dans la PR.
