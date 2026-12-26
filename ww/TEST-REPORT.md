# Rapport de tests — INFOPHONE Professional

- **Version :** 1.0.0, révision corrective du 2026-12-26
- **Fichier :** `infophone-professional-template.xml`
- **Taille :** 91 673 octets
- **SHA-256 :** `7c6cf54c935e755d358a07f3ca87c79a7adaa20013ddbda35b2481f55e607e66`

## 1. Verdict

Le fichier actuel est **bien formé et complet comme livrable XML Blogger candidat** ; tous les contrôles statiques exécutés dans le sandbox réussissent, y compris le validateur tiers `blogger-hbs` 0.0.12.

**Limite essentielle :** une installation de la révision précédente a été tentée dans Blogger par l’utilisateur et a échoué avec une `InvalidVariableException`. La révision actuelle corrige les erreurs détectées, mais **elle n’a pas encore été retestée dans Blogger**. La validation statique ne prouve donc ni la résolution de cette exception, ni le rendu runtime, ni l’envoi de commentaires, ni le comportement SEO/social. Une recette sur blog de staging reste obligatoire avant production.

## 2. Environnement et méthode

- Python 3.11.2 : `xml.etree.ElementTree`, expressions régulières, `json` et décodage des URLs pour comparer les labels.
- Node.js 22.22.3 : `node --check` et tests unitaires dans `vm`.
- `blogger-hbs` 0.0.12, exécuté temporairement avec `npx` : validateur tiers expérimental qui reproduit des règles observées de Blogger ; **ce n’est pas un validateur officiel Google** et il n’est pas embarqué dans le thème.
- Référence locale : `reference/infophone-rendered-source.html`, 171 426 octets.
- `xmllint` n’est pas installé ; il n’a pas été utilisé.
- Audit personnalisé de 348 assertions statiques et 233 assertions JavaScript/i18n : ces audits ne sont **pas des validateurs officiels Blogger**.

Commande de validation tierce exécutée sur le fichier actuel :

```sh
npx --yes blogger-hbs@0.0.12 validate ww/infophone-professional-template.xml
```

Résultat : `✓ Validated`, code de sortie 0, aucune erreur ni avertissement affiché.

## 3. Incident Blogger signalé et correctif

### 3.1 Erreur exacte rapportée sur l’ancienne révision

L’ancienne révision avait une taille de 91 716 octets et le SHA-256 `849db6f93c908fbea66cfcd76fadf7a1a98ea09e49c1e249c8561a1a7a299f59`. Lors de son enregistrement, l’utilisateur a rapporté :

```text
com.google.blogger.b2.layouts.framework.skin.InvalidVariableException:
Invalid variable declaration in page skin: This is not a valid type for a variable. Input:
```

La valeur après `Input:` était vide.

### 3.2 Constats et modifications

| Contrôle | Ancienne révision | Révision actuelle |
|---|---|---|
| Attributs `<Group>` / `<Variable>` | Apostrophes ; 44 erreurs signalées par `blogger-hbs` | Guillemets doubles sur les 17 balises ; aucune erreur de citation |
| IDs des neuf widgets HTML | `HTMLTop`, `HTMLNav`, etc. ; neuf erreurs | `HTML1` à `HTML9`, uniques et numériques |
| Variables Theme Designer | 13 variables | 13 variables conservées |
| Types de variables | 7 `color`, 3 `string`, 3 `length` | Identiques ; aucun type valide supprimé |
| Validation `blogger-hbs` 0.0.12 | 53 erreurs au total | Succès, zéro erreur signalée |
| Essai dans Blogger | Échec avec l’exception ci-dessus | **Pas encore exécuté** |

L’`Input` vide est compatible avec un attribut `type` entre apostrophes non lu par le parseur de skin décrit par le validateur tiers et les sources de référence. Cette explication reste une **cause probable**, pas une confirmation du parseur propriétaire. Les IDs de widgets constituent des erreurs supplémentaires corrigées avant le nouvel essai.

### 3.3 Statut du correctif

**Correctif statique réussi ; résolution Blogger non confirmée.** Il faut retéléverser exactement le fichier dont le hash figure en tête de ce rapport, puis consigner le résultat de RT-01. Ne pas marquer l’incident comme résolu sans ce retest.

## 4. Résultats statiques finaux

**348 assertions réussies — 0 échec.**

| Contrôle | Résultat |
|---|---|
| Well-formedness XML avec ElementTree | Réussi |
| Racine Blogger v2 / widgets v2 / Layouts v3 | Réussi |
| Widgets / sections / includables | 17 / 12 / 31 |
| IDs de widgets et sections uniques | Réussi |
| IDs des widgets HTML | `HTML1` à `HTML9`, format numérique valide |
| Un includable `main` par widget | Réussi |
| Sections peuplées et limites `maxwidgets` | Réussi |
| Un widget natif `Blog1` | Réussi |
| Inclusions locales/globales et contextes `data=` | 15 inclusions locales vérifiées |
| Fragments HTML des widgets CDATA | 9 fragments équilibrés |
| Blocs JSON-LD | 2 structures JSON valides après substitution des tags runtime par `TEST` |
| Variables Theme Designer | 13 déclarées ; toutes les références CSS résolues |
| Citation des déclarations de skin | 17 balises `<Group>`/`<Variable>` en guillemets doubles |
| Types et valeurs de skin | Types reconnus ; couleurs, longueurs et bornes contrôlés |
| Validation tierce `blogger-hbs` 0.0.12 | Réussie sur le fichier actuel |
| `b:template-skin` Layout Manager | Présent |
| Images du template avec texte alternatif | 6 vérifiées |
| Ancres avec `href`/`expr:href` | 50 vérifiées |
| Boutons avec `type` explicite | 11 vérifiés, y compris le CDATA |
| Accolades CSS | 249 paires équilibrées |
| Labels du template contre la référence | 2 cibles réelles correspondantes après décodage des URLs |
| URLs d’articles codées en dur | Aucune |
| Apps Script / Firebase | Aucun |
| Fallbacks RTL/no-JS | 9 zones `dir="auto"` et `<noscript>` présents |

Les tokens obsolètes ou contextes invalides suivants sont absents : anciennes vignettes `thumbnail`, `post.href`, `isFeatured`, `numComments`, `commentLabel`, `hasComments`, `data:comments`, ancien avatar de commentaire, `blog.feedLinks.posts`, `homepageUrl.canonical`, `blog.year`, fermetures `</b:else>` et `</b:nav>` invalides.

Le template utilise notamment :

- `data:post.featuredImage` et `data:post.author.name` ;
- `data:post.comments`, `authorAvatarSrc` et `timestamp` pour les commentaires standard ;
- `commentHtml`, `commentSrc`, `commentJso`, `commentMsgs`, `commentConfig` et `initThreadedComments` pour le mode threaded ;
- `BLOG_CMT_createIframe` et `data:post.cmtfpIframe` pour le formulaire natif ;
- `<b:include data='blog' name='all-head-content'/>`.

## 5. Résultats JavaScript et i18n

**233 assertions réussies — 0 échec.**

| Test | Résultat |
|---|---|
| Syntaxe du script de pré-peinture CDATA | `node --check` et `vm.Script` réussis |
| Syntaxe du script principal CDATA | `node --check` et `vm.Script` réussis |
| Dictionnaire français | 71 clés, valeurs non vides |
| Dictionnaire arabe | 71 clés, mêmes clés que FR |
| Dictionnaire anglais | 71 clés, mêmes clés que FR |
| Clés utilisées par les attributs statiques | 70 clés, toutes présentes dans FR/AR/EN |
| Direction arabe | `rtl` — réussi |
| Direction française | `ltr` — réussi |
| Direction anglaise | `ltr` — réussi |
| Texte vide | direction vide — réussi |
| Texte uniquement numérique | direction vide — réussi |
| Contenus mixtes à majorité arabe/latine | `rtl`/`ltr` — réussis |
| Pré-peinture par défaut | FR / LTR / clair — réussi |
| Préférence enregistrée AR + sombre | AR / RTL / sombre — réussi |
| Valeurs locales invalides + système sombre | FR / LTR / sombre — réussi |
| `localStorage` bloqué | repli FR / LTR / clair — réussi |

Le script Blogger threaded contient des tags de données runtime ; il n’a pas été exécuté comme JavaScript autonome. Seule sa structure XML et la présence des appels natifs ont été contrôlées statiquement.

## 6. Isolation et intégrité du workspace

- Tous les livrables et la référence sont sous `ww/`.
- L’ancien fichier suivi `ww` a été déplacé dans `ww/reference/infophone-rendered-source.html`.
- Les révisions sont commitées et poussées sur `arena/4b62b0fa-xml` dans la PR #6, dont le périmètre est limité à `ww/`.
- Aucun des fichiers WeRList99 n’apparaît dans les modifications Git et aucun de leurs widgets/design n’a été réutilisé.
- `aa.xml`, `inox.xml` et les autres références protégées sont restés inchangés.
- Aucun merge ou déploiement effectué.

## 7. Tests non exécutés

Les éléments suivants ne sont **pas** couverts par les résultats ci-dessus :

- acceptation de **cette révision corrigée** par Blogger et disparition effective de l’exception signalée ;
- rendu réel des `data:` dans les widgets Blog, Label, PopularPosts et FeaturedPost ;
- affichage des articles FR/AR existants et préservation visuelle de leur HTML ;
- envoi, modération, réponse et suppression de commentaires standard/threaded ;
- navigation mobile et tactile sur appareils réels ;
- partage, presse-papiers, WhatsApp et ouvertures de popup dans un navigateur ;
- persistance `localStorage` sur le domaine final ;
- validation Rich Results, Open Graph/Twitter et exploration des URLs ;
- Lighthouse, performance, poids réseau, contrastes et audit lecteur d’écran ;
- compatibilité des anciens navigateurs, notamment pour `color-mix()` ;
- comportement des caches Blogger/CDN et des images externes.

## 8. Recette runtime obligatoire

À exécuter sur un **blog de staging** après sauvegarde, en commençant par le fichier au SHA-256 `7c6cf54c935e755d358a07f3ca87c79a7adaa20013ddbda35b2481f55e607e66` :

| ID | Test | Résultat attendu |
|---|---|---|
| RT-01 | Installer le XML corrigé via Thème → Restaurer | Aucun message d’erreur Blogger ; consigner explicitement si l’`InvalidVariableException` a disparu |
| RT-02 | Ouvrir la homepage en navigation privée | Interface FR, Hero et quatre pôles, cartes d’articles |
| RT-03 | Ouvrir les deux labels réels | Bonnes URLs, cartes et pagination, pas de Hero |
| RT-04 | Ouvrir une recherche et une archive | Résultats natifs, pas de Hero, pagination correcte |
| RT-05 | Ouvrir un article FR | Article sur une colonne, image/titre/corps/tags/partage |
| RT-06 | Ouvrir un article AR | Contenu inchangé, direction RTL, interface toujours FR si choisie |
| RT-07 | Ouvrir une page statique | Titre/corps natif, pas de BlogPosting schema réservé aux posts |
| RT-08 | Basculer FR → AR → EN | Textes de l’interface traduits, articles non traduits |
| RT-09 | Basculer clair/sombre puis recharger | Préférence conservée, contenu lisible |
| RT-10 | Tester 360, 768, 1024 et 1440 px | Pas de débordement horizontal ; menu utilisable |
| RT-11 | Clavier : Tab, Enter, Échap | Skip link, focus visible, menu ouvrable/fermable |
| RT-12 | Désactiver JavaScript | Contenu et navigation restent accessibles ; commandes dynamiques masquées |
| RT-13 | Commentaire standard | Formulaire affiché, envoi/modération testés avec compte de test |
| RT-14 | Commentaire threaded | Réponses et formulaire natifs testés avec compte de test |
| RT-15 | PopularPosts et FeaturedPost | Articles configurés visibles, avec et sans image |
| RT-16 | Partage et copie en HTTPS | Bonnes URLs, popup autorisée, feedback de copie |
| RT-17 | Rich Results et inspecteur d’URL | JSON-LD/métadonnées sans erreur de substitution Blogger |
| RT-18 | Crawl des liens | Aucun 404 sur navigation, labels, pagination et contact |
| RT-19 | Lecteur d’écran et zoom 200 % | Ordre de lecture, noms accessibles et contenu utilisable |
| RT-20 | Sauvegarde/restauration | Retour arrière fonctionnel vers le thème précédent |

Consignez pour chaque test : URL, navigateur/appareil, résultat, capture et message Blogger exact en cas d’échec.

## 9. Limites connues du livrable

| Limite | Conséquence / action |
|---|---|
| Traduction limitée à l’interface | Les articles ne sont pas traduits ; pas d’URLs linguistiques ni `hreflang` automatiques |
| Détection de direction heuristique | Les passages fortement mixtes peuvent demander `dir`/`lang` manuels |
| Préférences locales | `localStorage` est propre au navigateur ; pas de réglage serveur par visiteur |
| Recherches Bibliothèque/Outils | Résultats dépendants du contenu ; remplacer par de vrais labels/pages si nécessaire |
| PopularPosts sous l’article | Articles populaires natifs, pas une similarité sémantique ou par label |
| Balisage Blog personnalisé | Certains interrupteurs génériques du widget peuvent ne pas contrôler tous les éléments personnalisés |
| Google Fonts | Dépendance réseau externe ; fallback système prévu |
| JavaScript | Thème/langue/menu dynamique/TOC/partage nécessitent JS ; fallback no-JS limité à la lecture/navigation |
| Presse-papiers | Repli `execCommand` ancien et potentiellement bloqué |
| CSS moderne | `color-mix()` et autres fonctions peuvent dégrader l’affichage sur anciens navigateurs |
| Commentaires et JSON-LD | Structures natives présentes, mais comportement runtime non vérifié |
| Coordonnées sociales | Seuls téléphone, WhatsApp et adresse confirmés sont inclus ; ajouter les autres seulement après confirmation |
| Validation tierce | `blogger-hbs` est expérimental et ne remplace pas le parseur propriétaire Blogger |

## 10. Conclusion

Le livrable local corrigé est prêt à être **soumis à un nouveau test d’installation Blogger**. L’ancienne exception est documentée et les erreurs statiques associées ont été corrigées, mais il ne faut pas la considérer comme résolue ni le thème comme « vérifié en production » tant que RT-01 à RT-20 n’ont pas été exécutés.
