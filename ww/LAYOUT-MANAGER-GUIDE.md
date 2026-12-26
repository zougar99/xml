# Guide du Layout Manager — INFOPHONE Professional

- **Date :** 2026-12-26
- **Candidat :** 246 384 octets, SHA-256 `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **Structure :** Blogger widget v2 / Layouts v3, **18 sections et 25 widgets**
- **Validation :** structure locale PASS ; réenregistrement et persistance Blogger RT-20 NON EFFECTUÉS

## 1. Principe

Les sections nommées dans le XML apparaissent dans **Blogger → Mise en page**. Les widgets HTML modifiables permettent de changer textes et liens sans reconstruire le thème. `b:template-skin` stylise seulement l’aperçu administrateur ; `b:skin` contient le design public.

`Header1`, `Blog1` et `Attribution1` sont verrouillés. Les autres widgets sont déverrouillés et visibles dans le candidat. Conservez une sauvegarde avant toute réorganisation.

## 2. Carte courante des sections et widgets

| Section ID | Nom affiché | Widgets initiaux | `showaddelement` / `maxwidgets` |
|---|---|---|---|
| `topbar` | Barre supérieure | `HTML1` | false / 1 |
| `header` | En-tête / Logo | `Header1` | false / 1 |
| `nav` | Menu de navigation | `HTML2` | false / 1 |
| `home` | Accueil (Hero + Pôles) | `HTML3`, `HTML4` | true / 8 |
| `learning` | Parcours de lecture | `HTML10` | true / 2 |
| `academy` | Académie et annuaire | `HTML11`, `HTML12`, `HTML13` | true / 4 |
| `main` | Contenu principal | `Blog1` | true / non fixée |
| `sidebar` | Barre latérale | `HTML5`, `Label1`, `PopularPosts1`, `FeaturedPost1`, `HTML6` | true / non fixée |
| `tools` | Outils et calculateurs | `HTML14` | true / 3 |
| `reading` | Favoris et historique local | `HTML15` | true / 2 |
| `postfooter` | Articles populaires (bas de page) | `PopularPosts2` | true / non fixée |
| `contact` | Contact et FAQ | `HTML16` | true / 2 |
| `footabout` | À propos (footer) | `HTML7` | false / 1 |
| `footlinks` | Liens utiles | `HTML8` | false / 1 |
| `footcat` | Catégories (footer) | `Label2` | false / 1 |
| `footcontact` | Contact (footer) | `HTML9` | false / 1 |
| `attribution` | Attribution | `Attribution1` | false / 1 |
| `monetization` | Monétisation (optionnelle, vide) | `HTML17` | false / 1 |

Cette carte est extraite du candidat courant. Elle remplace l’ancien inventaire de 12 sections/17 widgets.

## 3. Modifier les widgets HTML

Les IDs `HTML1` à `HTML17` sont intentionnels et numériques. Utilisez leurs titres affichés et la carte ci-dessus ; ne les renommez pas en `HTMLNav`, `HTMLHero`, etc.

- `HTML1` : barre supérieure et coordonnées ;
- `HTML2` : navigation principale et mega-menu ;
- `HTML3`, `HTML4` : Hero et quatre pôles, conditions `data:view.isHomepage` ;
- `HTML5`, `HTML6` : recherche latérale et CTA ;
- `HTML7`, `HTML8`, `HTML9` : footer ;
- `HTML10` : parcours de lecture ;
- `HTML11`, `HTML12`, `HTML13` : academy, ressources et annuaire ;
- `HTML14` : calculateurs ;
- `HTML15` : favoris/historique ;
- `HTML16` : contact et FAQ ;
- `HTML17` : monétisation optionnelle, vide par défaut.

Conseils :

1. Conservez `data-i18n`, `data-i18n-aria` et `data-i18n-placeholder` pour garder la traduction.
2. Ajoutez toute nouvelle clé dans les dictionnaires `fr`, `ar` et `en`, puis vérifiez leur synchronisation.
3. Conservez les URLs relatives et les fragments existants. Les quatre chemins d’articles éditoriaux sont limités à ceux de la référence ; n’en inventez pas.
4. Considérez tout HTML administrateur ajouté comme du contenu de confiance et soumettez-le à une revue : scripts, iframes, formulaires et liens externes changent le modèle de menaces.
5. Modifiez les contenus via l’éditeur de widget plutôt que de coller du HTML public rendu dans le XML.

## 4. Widgets natifs

### 4.1 `Blog1`

Widget Blog verrouillé : cartes sur vues multiples, article complet sur vue individuelle, labels/dates/auteurs/URLs/corps, pagination native sur vues multiples non vides, flux via `feedLinks`, et commentaires délégués à `commentPicker` avec le contexte `post`.

Ne le remplacez pas par du HTML copié depuis le site public. Les bylines personnalisées doivent être testées avec leurs réglages réels dans RT-05. La présence des includables ne prouve pas leur résolution par Blogger.

### 4.2 `Label1` et `Label2`

Les labels et URLs viennent de `data:labels`. Les deux widgets utilisent `main var='this'` et les réglages natifs d’affichage/fréquence. Le réglage Layout est `LIST` ou `CLOUD` en majuscules ; le runtime natif compare `list`/`cloud` en minuscules.

Testez **les deux widgets dans les deux modes**, avec et sans nombres d’articles (RT-03/RT-20). Pour renommer une catégorie, modifiez son label dans les articles, pas seulement son titre dans le widget.

### 4.3 `PopularPosts1` et `PopularPosts2`

La sélection et le classement sont natifs. Les deux PopularPosts et `FeaturedPost1` excluent `data:view.postId` avec `data:posts where (p => p.id != data:view.postId)`. `PopularPosts2` est en outre limité à `data:view.isPost` ; il ne constitue pas un moteur de similarité sémantique.

Chaque rendu possède une garde `data:posts any (p => p.id != data:view.postId)` afin de masquer titre/liste/grille si l’exclusion ne laisse aucun article. Testez le cas N−1 et les vues homepage/label/recherche/archive/page/article en RT-15.

### 4.4 `FeaturedPost1`

Configuration initiale : article le plus récent, titre et première image activés, extrait désactivé, `postId=0`. Pour choisir un article précis, utilisez l’interface Blogger et désactivez le mode « plus récent » ; n’inventez pas d’ID dans le XML.

Le titre est placé sous l’image plutôt que dans un overlay. Comme pour PopularPosts, l’article courant est exclu et le contenu personnalisé est masqué si le filtre ne laisse aucun article.

### 4.5 `Header1` et `Attribution1`

`Header1` affiche la marque INFOPHONE ; `Attribution1` conserve le crédit natif. Ils sont verrouillés. Ne modifiez leur balisage que si vous acceptez d’en assurer la maintenance et les tests.

## 5. Comportement conditionnel

| Élément | Condition |
|---|---|
| Hero `HTML3` et pôles `HTML4` | `data:view.isHomepage` |
| Cartes d’articles | `data:view.isMultipleItems` |
| Article complet | Branche individuelle contraire |
| `PopularPosts2` | `data:view.isPost` |
| Pagination | Ancêtre `not data:posts.empty` et condition `data:view.isMultipleItems` |
| Commentaires | `commentPicker` natif avec `data='post'` sur branche individuelle |
| Flux | `feedLinks` natif, présentation locale dans `feedLinksBody var='links'` |
| Monétisation | Aucun contenu public tant que `HTML17` est vide |

Le Hero ne doit pas apparaître sur labels, recherches ou archives. Ce comportement conditionnel reste à confirmer sur le runtime Blogger.

## 6. Réorganiser et revenir en arrière

1. Exportez le thème et ouvrez **Mise en page**.
2. Déplacez uniquement les widgets déverrouillés, en respectant `maxwidgets` et les sections natives valides.
3. Enregistrez, puis testez homepage, label, recherche, article FR/AR, page statique, mobile et no-JS.
4. Vérifiez que les contenus HTML et réglages LIST/CLOUD persistent après réenregistrement (RT-20).
5. En cas de problème, restaurez la copie du thème plutôt que d’empiler des correctifs.

## 7. Personnalisation avancée

Pour modifier includables, IDs ou conditions : dupliquez le XML, travaillez sur la copie, conservez des IDs uniques et un seul includable `main` par widget, transmettez le contexte avec `data=`, puis relancez tous les contrôles de `TEST-REPORT.md`. Ne copiez pas les widgets ou le design WeRList99 dans ce projet.
