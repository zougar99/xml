# Rapport de tests — INFOPHONE Professional

- **Version XML :** 1.0.0, candidat correctif du 2026-12-26
- **Fichier :** `infophone-professional-template.xml`
- **Taille :** 95 949 octets
- **SHA-256 :** `0b03c3a67626c8ec7693b3d659d80a85f30a5673449341b81613d76ece58d740`

## 1. Verdict

Le fichier courant est bien formé et passe les validations statiques et les fixtures locales décrites ci-dessous : ElementTree, `blogger-hbs` 0.0.12, 172 assertions statiques, 430 assertions JavaScript/i18n/DOM et 100 contrôles de contraste.

**Limite essentielle :** une installation d’une révision précédente a échoué dans Blogger avec une `InvalidVariableException`. Le candidat corrige les erreurs statiques détectées, mais **il n’a pas été installé dans Blogger**. Ces résultats ne prouvent ni la disparition de cette exception, ni la résolution des dictionnaires/includables natifs, ni le rendu, les formulaires, le partage ou les métadonnées réelles. La recette sur blog de staging reste obligatoire avant production.

## 2. Environnement et méthode

- Python 3.11.2 : ElementTree, expressions régulières, JSON, décodage des URLs et calculs WCAG de luminance/contraste.
- Node.js 22.22.3 : `node --check`, `vm.Script` et tests ciblés avec jsdom 26.1.0 installé temporairement hors du dépôt.
- `blogger-hbs` 0.0.12 via `npx` : validateur tiers expérimental, non officiel Google et non embarqué dans le thème.
- Harnais personnalisés exécutés dans le sandbox : 172 assertions statiques, 430 assertions JavaScript/i18n/DOM et 100 assertions de contraste. Ce ne sont pas des validateurs officiels Blogger.
- Référence locale : `reference/infophone-rendered-source.html`, 171 426 octets.
- `xmllint`, Chromium et Firefox ne sont pas disponibles. Aucun rendu dans un véritable navigateur n’a été effectué.

Commande de validation tierce :

```sh
npx --yes blogger-hbs@0.0.12 validate ww/infophone-professional-template.xml
```

Résultat sur le fichier au hash ci-dessus : `✓ Validated`, code de sortie 0, sans erreur ni avertissement. `git diff --check` réussit également.

## 3. Incident Blogger signalé et correctif

### 3.1 Erreur exacte rapportée sur l’ancienne révision

L’ancienne révision de 91 716 octets, SHA-256 `849db6f93c908fbea66cfcd76fadf7a1a98ea09e49c1e249c8561a1a7a299f59`, a produit lors de son enregistrement :

```text
com.google.blogger.b2.layouts.framework.skin.InvalidVariableException:
Invalid variable declaration in page skin: This is not a valid type for a variable. Input:
```

La valeur après `Input:` était vide.

### 3.2 Constats et modifications

| Contrôle | Ancienne révision | Candidat courant |
|---|---|---|
| Attributs `<Group>` / `<Variable>` | Apostrophes ; 44 erreurs signalées par `blogger-hbs` | Guillemets doubles sur les 17 balises |
| IDs des neuf widgets HTML | `HTMLTop`, `HTMLNav`, etc. ; neuf erreurs | `HTML1` à `HTML9`, uniques avec suffixes numériques |
| Variables Theme Designer | 13 variables | 13 variables ; fond nommé `body.background.color` |
| Types de variables | 7 `color`, 3 `string`, 3 `length` | Identiques |
| Validation `blogger-hbs` 0.0.12 | 53 erreurs au total | Succès, zéro erreur/avertissement |
| Essai dans Blogger | Échec avec l’exception ci-dessus | **Pas encore exécuté sur ce candidat** |

L’`Input` vide est compatible avec un attribut `type` entre apostrophes non lu par le parseur de skin décrit par le validateur tiers et les sources consultées. Cette explication reste une cause probable, pas une confirmation du parseur propriétaire. Les IDs de widgets constituent des erreurs supplémentaires corrigées.

### 3.3 Statut du correctif

**Correctif statique réussi ; résolution Blogger non confirmée.** Il faut téléverser exactement le fichier dont le hash figure en tête de ce rapport, puis consigner RT-01. Ne pas marquer l’incident comme résolu sans ce retest.

## 4. Résultats statiques

**172 assertions réussies — 0 échec.**

| Contrôle | Résultat mesuré |
|---|---|
| Well-formedness XML avec ElementTree | Réussi |
| Racine Blogger v2 / widgets v2 / Layouts v3 | Réussi ; `expr:lang='data:blog.locale.language'` et `expr:dir='data:blog.languageDirection'`, sans attributs statiques redondants |
| Meta theme-color | Une balise statique `#0a2540` avec `id='meta-theme-color'`, disponible pour les mises à jour JavaScript |
| Widgets / sections / includables | 17 / 12 / 28 |
| IDs de widgets et sections uniques | Réussi |
| IDs des widgets HTML | `HTML1` à `HTML9` |
| Un includable `main` par widget | Réussi |
| Sections peuplées et limites `maxwidgets` | Réussi |
| Appels `b:include` explicites | 16 : 9 locaux, 6 natifs et 1 `super` |
| Inclusions natives revues | `all-head-content`, `commentPicker`, `feedLinks`, `noContentPlaceholder`, `postMetadataJSON`, `postPagination` |
| Pagination structurelle | Un seul appel, dans un `nav` nommé, sous `not data:posts.empty` **et** `data:view.isMultipleItems` |
| Blocs CDATA | 13 : 9 contenus HTML, 2 JavaScript, `b:skin` et `b:template-skin` ; aucun tag `data:` dans ces blocs |
| Fragments HTML des widgets | 9 fragments équilibrés |
| JSON-LD local | 1 structure EducationalOrganization valide après substitution des tags runtime par `TEST` |
| JSON-LD article | Délégué à `postMetadataJSON` ; sortie runtime non comptée comme JSON local |
| Variables Theme Designer | 13 déclarées ; toutes les références CSS `$()` résolues |
| Citation/types de skin | 17 déclarations en guillemets doubles ; 7 `color`, 3 `string`, 3 `length` |
| Images statiques du template | 5, toutes avec `alt`/`expr:alt` |
| Ancres statiques et fragments HTML | 50, toutes avec `href`/`expr:href` ; aucune cible vide, `#` seul ou `javascript:` |
| Liens et nouveaux onglets | Chemins relatifs contrôlés, fragments/ARIA résolus et `noopener` sur les ancres `target='_blank'` |
| Boutons statiques et fragments HTML | 8, tous avec `type` explicite |
| IDs et références ARIA/fragments statiques | Uniques et résolus |
| Landmarks statiques | Un `main` focusable, trois `nav` nommés, une sidebar `aside` |
| Accolades CSS | 288 paires équilibrées |
| Labels contre la référence | 2 cibles réelles après décodage des URLs |
| Exclusion de l’article courant | 3 boucles filtrées : FeaturedPost et deux PopularPosts |
| États vides filtrés | 3 gardes `data:posts any (...)` ; chaque boucle filtrée a son ancêtre non vide |
| Réglages Label | `LIST` deux fois, `main var='this'` et boucles `data:labels` sur les deux widgets ; pas de comparaison runtime en majuscules |
| Réglages natifs | Label `showType=ALL` deux fois ; mappings PopularPosts/FeaturedPost présents |
| URLs d’articles codées en dur | Aucune |
| Apps Script / Firebase / script externe ajouté | Aucun |
| Fallbacks RTL/no-JS | 9 zones `dir='auto'` ; liens sociaux conservés sans JS, seule la copie est masquée |
| Fragments du sommaire | Compteur `Object.create(null)`, collision d’IDs et `encodeURIComponent(heads[k].id)` présents ; fixtures dynamiques détaillées plus bas |

Les anciens contextes invalides et renderers locaux ont été retirés : `blog.canonicalUrl`, `blog.canonicalHomepageUrl`, `blog.searchLabel`, `blog.pageType`, `post.snippet`, `post.thumbnailUrl`, `post.href`, `data:comments`, ancien `nextprev`, ainsi que les surcharges locales de `commentPicker`, `comments`, `commentList`, `commentItem`, `addComments` et des formulaires threaded. Leur absence statique ne prouve pas la résolution runtime des includables natifs qui les remplacent.

Le partage utilise des ancres réelles : `appendParams` pour Facebook/X et `params` parenthésé pour le texte WhatsApp composé du titre et de l’URL canonique. La syntaxe est contrôlée ; l’encodage et les redirections réelles restent à tester dans Blogger et les réseaux concernés.

## 5. Résultats JavaScript, i18n et DOM ciblés

**430 assertions réussies — 0 échec.**

| Famille de tests | Couverture exécutée |
|---|---|
| Syntaxe | Deux blocs JavaScript validés avec `node --check` et `vm.Script` |
| Dictionnaires | 71 clés FR, 71 AR, 71 EN ; valeurs non vides et ensembles identiques |
| Utilisation des traductions | 68 hooks de balisage + 3 clés dynamiques = 71 clés utilisées ; aucune clé manquante ou inutilisée |
| Pré-peinture native | Défaut FR, AR/RTL natif, EN et variante régionale, préférence enregistrée prioritaire, thème système |
| Stockage invalide ou bloqué | Repli sur la langue native prise en charge ; restauration du `lang` complet et du `dir` natif en cas d’exception |
| Échec `matchMedia` | Exception contenue, thème `light`, conservation/restauration de la langue et direction natives |
| Script final | Reprise AR/EN native sans préférence, priorité au choix enregistré, correction d’une valeur invalide et combinaison pré-peinture/script final |
| Direction du contenu | AR, FR, majorités AR/latine, égalité déterministe et texte numérique sans fausse langue |
| Langue et thème | FR → AR → EN, état `aria-pressed`, direction racine, persistance et métadonnée theme-color |
| Menu | Ouverture, clic sur lien, resize mobile/desktop, Échap et restauration du focus |
| Copie | Clipboard résolue/rejetée, repli `execCommand`, contexte non sécurisé, exception, feedback dans la langue courante et restauration après 1 600 ms |
| Sommaire | Cas simple, IDs existants, collisions internes/externes, IDs avec accent/deux-points/`%`/`__proto__`/`constructor`, fragments encodés puis décodés vers le bon titre, direction arabe, moins de deux titres et idempotence |
| Retour en haut | Seuil de 400 px, défilement fluide et variante `prefers-reduced-motion` |
| Robustesse | Éléments optionnels absents, stockage bloqué et absence de double ouverture des liens sociaux |

Ces tests utilisent des fixtures jsdom et des mocks. Ils ne simulent ni le moteur de templates Blogger, ni un vrai presse-papiers, ni une navigation réseau, ni la mise en page d’un navigateur.

## 6. Contrastes et accessibilité statique

**100 assertions de contraste réussies — 0 échec.** Les variables CSS et les `color-mix()` utilisés sont résolus pour les thèmes clair et sombre.

- textes courants, textes secondaires/discrets, accents et danger : seuil calculé d’au moins **4,5:1** sur `--bg`, `--surface`, `--surface-2` et `--surface-3` ;
- texte sur accent, boutons, marque, CTA et footer : seuil d’au moins **4,5:1** aux extrémités de dégradé contrôlées ;
- coches sur leur fond teinté : seuil d’au moins **3:1**.

Le source contient aussi un `main` focusable, des landmarks nommés, un skip link, des focus visibles, des icônes de commandes masquées aux technologies d’assistance, une région live pour la copie, la restauration du focus du menu et la prévention des collisions d’IDs du sommaire.

**Ces calculs ne sont ni un audit Lighthouse, ni une certification WCAG, ni un test de navigateur/lecteur d’écran.**

## 7. Isolation et intégrité du workspace

- Tous les livrables et la référence sont sous `ww/`.
- L’ancien fichier suivi `ww` est conservé comme `ww/reference/infophone-rendered-source.html`.
- Les révisions sont destinées à `arena/4b62b0fa-xml` dans la PR #6, limitée à `ww/`.
- Aucun fichier WeRList99 n’est modifié ou réutilisé ; `aa.xml`, `inox.xml` et les autres références protégées restent inchangés.
- Aucun merge ou déploiement effectué.

## 8. Tests non exécutés

Les éléments suivants ne sont **pas** couverts par les résultats ci-dessus :

- acceptation de ce candidat par Blogger et disparition effective de l’exception signalée ;
- résolution réelle des dictionnaires `data:` et des includables natifs Blog, Label, PopularPosts, FeaturedPost, commentaires, flux, pagination et JSON-LD ;
- rendu des articles FR/AR existants et préservation de leur HTML ;
- envoi, modération, réponse, suppression et popup de commentaires standard/threaded ;
- URLs de redirection Facebook/X, encodage WhatsApp et vrai presse-papiers dans un navigateur ;
- duplication ou absence de canonical, description, Open Graph, Twitter et JSON-LD dans le HTML servi ;
- navigation tactile, responsive/RTL et persistance `localStorage` sur le domaine final ;
- validation Rich Results, Open Graph/Twitter et exploration des URLs ;
- Lighthouse, performance, poids réseau, audit lecteur d’écran et zoom réel ;
- compatibilité des anciens navigateurs, notamment pour `color-mix()` ;
- comportement des caches Blogger/CDN et des images externes.

## 9. Recette runtime obligatoire

À exécuter sur un **blog de staging** après sauvegarde, avec le fichier au SHA-256 `0b03c3a67626c8ec7693b3d659d80a85f30a5673449341b81613d76ece58d740` :

| ID | Test | Résultat attendu |
|---|---|---|
| RT-01 | Installer le XML via Thème → Restaurer | Aucun message d’erreur ; consigner explicitement si l’`InvalidVariableException` a disparu |
| RT-02 | Ouvrir la homepage en navigation privée | Langue initiale conforme à la section RT-08, Hero, quatre pôles et cartes ; landmarks sans duplication et pagination seulement si la vue multiple non vide la fournit |
| RT-03 | Ouvrir les deux labels réels | Bonnes URLs/cartes/pagination, pas de Hero ; tester **Label1 et Label2 en LIST puis CLOUD**, avec/sans fréquences, et les flux du blog |
| RT-04 | Ouvrir recherche, archive, page 404 et une liste vide | Messages natifs sans double statut ; aucun `nav` de pagination vide ; pas de Hero |
| RT-05 | Ouvrir un article FR puis varier les bylines | Une colonne ; auteur, date, labels, commentaires, partage **et carte auteur** suivent `allBylineItems` ; flux de commentaires de l’article |
| RT-06 | Ouvrir un article AR avec interface FR puis AR | Contenu inchangé et RTL ; direction du contenu indépendante de l’interface |
| RT-07 | Ouvrir une page statique | Titre/corps natifs, pas de BlogPosting réservé aux posts, pas de pagination individuelle et aucun filtre PopularPosts en erreur |
| RT-08 | Tester la matrice de langue | Sans `ip_lang` : AR natif → AR/RTL, EN ou variante → EN/LTR, FR/autre → FR/LTR ; préférence valide prioritaire ; valeur invalide reprise sur le natif ; stockage bloqué et `matchMedia` en échec sans FR/LTR forcé |
| RT-09 | Basculer clair/sombre puis recharger | Préférence conservée, textes et boutons lisibles dans les deux thèmes |
| RT-10 | Tester 360, 768, 1024 et 1440 px, en LTR et RTL | Pas de débordement horizontal ; menu, tableaux, images et iframes utilisables |
| RT-11 | Clavier : Tab, Enter, Échap | Skip link, focus visible, menu avec focus restauré et liens du sommaire utilisables, y compris titres accentués/caractères spéciaux |
| RT-12 | Désactiver JavaScript | `lang`/`dir` racine natifs cohérents, contenu/navigation et ancres sociales accessibles ; copie et commandes dynamiques inactives masquées ; `dir='auto'` conservé |
| RT-13 | Commentaire standard | Formulaire natif unique, envoi/modération/suppression et lien de compteur/popup testés avec un compte de test |
| RT-14 | Commentaire threaded | Réponses et formulaire natifs, scripts Blogger sans erreur et absence de double formulaire |
| RT-15 | PopularPosts et FeaturedPost | Réglages titre/image/date/auteur/extrait respectés ; article courant exclu ; conteneur masqué si aucun article ne reste ; cas N−1 et vues homepage/label/recherche/archive/page sans erreur |
| RT-16 | Partage et copie en HTTPS | Cibles Facebook/X correctes, titre+URL WhatsApp encodés y compris AR/caractères spéciaux, feedback de copie et aucune double ouverture ; tester aussi sans JS |
| RT-17 | Code source, Rich Results et inspecteur d’URL | Canonical/title/description intentionnels sans doublon ; héritage OG/Twitter, images de repli et Organization/BlogPosting valides |
| RT-18 | Crawl des liens et fragments | Aucun 404 sur navigation, labels, pagination, contact et flux blog/article ; chaque ancre du sommaire atteint son titre après décodage |
| RT-19 | Lecteur d’écran et zoom 200 % | Ordre de lecture, landmarks, noms accessibles, région live et iframes de commentaires utilisables |
| RT-20 | Sauvegarde/restauration et Layout | Retour arrière fonctionnel ; widgets, contenus HTML, modes LIST/CLOUD et réglages persistent après réenregistrement |

Consigner pour chaque test : URL, navigateur/appareil, résultat, capture et message Blogger exact en cas d’échec. Corriger toute anomalie puis recalculer le hash et recommencer les contrôles affectés.

## 10. Limites connues du livrable

| Limite | Conséquence / action |
|---|---|
| Traduction limitée à l’interface | Articles non traduits ; pas d’URLs linguistiques ni `hreflang` automatiques |
| Langues d’interface prises en charge | FR/AR/EN ; autre langue native = repli FR avec JavaScript, tandis que le no-JS conserve le natif |
| Préférence locale | `localStorage` est propre au navigateur ; la langue active est enregistrée, y compris lors de l’initialisation |
| Direction heuristique | Les passages fortement mixtes peuvent demander `dir`/`lang` manuels ; l’heuristique de contenu distingue AR et latin/FR, pas toutes les langues |
| Recherches Bibliothèque/Outils | Résultats dépendants du contenu ; remplacer par de vrais labels/pages si nécessaire |
| PopularPosts/FeaturedPost | Articles natifs, pas une similarité sémantique ; exclusion de l’article courant et masque si le filtre ne laisse aucun résultat |
| Balisage Blog personnalisé | Les bylines principales sont câblées, mais leur comportement réel dans Blogger reste à vérifier |
| Partage natif et WhatsApp | Opérateurs documentés utilisés ; redirections et encodage runtime à valider |
| Google Fonts | Dépendance réseau externe ; fallback système prévu |
| JavaScript | Thème/langue/menu/TOC/copie nécessitent JS ; navigation, contenu et ancres sociales restent prévus sans JS |
| Presse-papiers | Repli `execCommand` ancien et potentiellement bloqué |
| CSS moderne | `color-mix()` et autres fonctions peuvent dégrader l’affichage sur anciens navigateurs |
| Commentaires, flux et JSON-LD natifs | Délégation en place, mais résolution et comportement runtime non vérifiés |
| Coordonnées sociales | Seuls téléphone, WhatsApp et adresse confirmés sont inclus |
| Validation tierce | `blogger-hbs` est expérimental et ne remplace pas le parseur propriétaire Blogger |

## 11. Conclusion

Le candidat local est prêt à être **soumis à un test d’installation Blogger**. L’ancienne exception est documentée et les erreurs statiques associées ont été corrigées, mais il ne faut la considérer ni comme résolue ni comme validée en production tant que RT-01 à RT-20 n’ont pas été exécutés et consignés.
