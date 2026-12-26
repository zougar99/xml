# Rapport de tests — INFOPHONE Professional

- **Version testée :** 1.0.0
- **Date :** 2026-12-26
- **Fichier :** `infophone-professional-template.xml`
- **Taille :** 91 716 octets
- **SHA-256 :** `849db6f93c908fbea66cfcd76fadf7a1a98ea09e49c1e249c8561a1a7a299f59`

## 1. Verdict

Le fichier final est **bien formé et complet comme livrable XML Blogger**, et tous les contrôles statiques exécutés dans le sandbox réussissent.

**Limite essentielle :** aucun thème n’a été téléversé dans Blogger. La validation statique ne prouve ni l’acceptation par le parseur propriétaire Blogger, ni le rendu runtime, ni l’envoi de commentaires, ni le comportement SEO/social. Une recette sur blog de staging reste obligatoire avant production.

## 2. Environnement et méthode

- Python 3.11.2 : `xml.etree.ElementTree`, expressions régulières et `json`.
- Node.js 22.22.3 : `node --check` et petits tests unitaires dans `vm`.
- Référence locale : `reference/infophone-rendered-source.html`, 171 426 octets.
- `xmllint` n’est pas installé ; il n’a pas été utilisé.
- Audit personnalisé de 104 assertions : ce n’est **pas un validateur officiel Blogger**.

## 3. Résultats statiques finaux

**104 assertions réussies — 0 échec.**

| Contrôle | Résultat |
|---|---|
| Well-formedness XML avec ElementTree | Réussi |
| Widgets / sections / includables | 17 / 12 / 31 |
| IDs de widgets et sections uniques | Réussi |
| Un includable `main` par widget | Réussi |
| Sections peuplées et limites `maxwidgets` | Réussi |
| Un widget natif `Blog1` | Réussi |
| Inclusions locales/globales et contextes `data=` | 15 inclusions vérifiées |
| Fragments HTML des widgets CDATA | 9 fragments équilibrés |
| Blocs JSON-LD | 2 structures JSON valides après substitution des tags runtime par `TEST` |
| Variables Theme Designer | 13 déclarées ; toutes les références CSS résolues |
| `b:template-skin` Layout Manager | Présent |
| Images du template avec texte alternatif | 6 vérifiées |
| Ancres avec `href`/`expr:href` | Réussi |
| Boutons avec `type` explicite | Réussi |
| Accolades CSS | 249 paires équilibrées |
| Labels du template contre la référence | 2 cibles réelles correspondantes |
| URLs d’articles codées en dur | Aucune |
| Apps Script / Firebase | Aucun |
| Fallbacks RTL/no-JS | 9 zones `dir="auto"` et `<noscript>` présents |

Les tokens obsolètes ou contexts invalides suivants sont absents : anciennes vignettes `thumbnail`, `post.href`, `isFeatured`, `numComments`, `commentLabel`, `hasComments`, `data:comments`, ancien avatar de commentaire, `blog.feedLinks.posts`, `homepageUrl.canonical`, `blog.year`, fermetures `</b:else>` et `</b:nav>` invalides.

Le template utilise notamment :

- `data:post.featuredImage` et `data:post.author.name` ;
- `data:post.comments`, `authorAvatarSrc` et `timestamp` pour les commentaires standard ;
- `commentHtml`, `commentSrc`, `commentJso`, `commentMsgs`, `commentConfig` et `initThreadedComments` pour le mode threaded ;
- `BLOG_CMT_createIframe` et `data:post.cmtfpIframe` pour le formulaire natif ;
- `<b:include data='blog' name='all-head-content'/>`.

## 4. Résultats JavaScript et i18n

| Test | Résultat |
|---|---|
| Syntaxe du script de pré-peinture CDATA | `node --check` réussi |
| Syntaxe du script principal CDATA | `node --check` réussi |
| Dictionnaire français | 71 clés, 0 manquante |
| Dictionnaire arabe | 71 clés, 0 manquante |
| Dictionnaire anglais | 71 clés, 0 manquante |
| Direction arabe | `rtl` — réussi |
| Direction française | `ltr` — réussi |
| Direction anglaise | `ltr` — réussi |
| Texte vide | direction vide — réussi |
| Texte uniquement numérique | direction vide — réussi |
| Pré-peinture par défaut | FR / LTR / clair — réussi |
| Préférence enregistrée AR + sombre | AR / RTL / sombre — réussi |
| Valeurs locales invalides + système sombre | FR / LTR / sombre — réussi |

Le script Blogger threaded contient des tags de données runtime ; il n’a pas été exécuté comme JavaScript autonome. Seule sa structure XML et la présence des appels natifs ont été contrôlées statiquement.

## 5. Isolation et intégrité du workspace

- Tous les nouveaux livrables sont sous `ww/`.
- L’ancien fichier suivi `ww` a été déplacé dans `ww/reference/infophone-rendered-source.html`.
- `git diff --name-only` ne signale que l’ancien chemin `ww` pour ce déplacement ; les nouveaux fichiers sont non suivis tant qu’aucun commit n’est autorisé.
- Aucun des fichiers WeRList99 n’apparaît dans les modifications Git et aucun de leurs widgets/design n’a été réutilisé.
- Aucun commit, push, merge ou déploiement effectué.

## 6. Tests non exécutés

Les éléments suivants ne sont **pas** couverts par les résultats ci-dessus :

- acceptation du XML par Blogger et messages éventuels du parseur propriétaire ;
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

## 7. Recette runtime obligatoire

À exécuter sur un **blog de staging** après sauvegarde :

| ID | Test | Résultat attendu |
|---|---|---|
| RT-01 | Installer le XML via Thème → Restaurer | Aucun message d’erreur Blogger |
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

## 8. Limites connues du livrable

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

## 9. Conclusion

Le livrable local est prêt à être **soumis à un test d’installation Blogger**. Il ne faut pas le considérer comme « vérifié en production » tant que RT-01 à RT-20 ne sont pas exécutés. Les résultats statiques et les limites ci-dessus doivent accompagner toute livraison ou installation ultérieure.
