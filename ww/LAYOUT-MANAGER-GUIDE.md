# Guide du Layout Manager — INFOPHONE Professional

Version 1.0.0 — 2026-12-26

## 1. Principe

Le thème utilise **Blogger widget v2** et **Layouts v3**. Les sections nommées dans le XML apparaissent dans **Blogger → Mise en page (Layout)**. Les widgets HTML modifiables permettent de changer les textes et liens sans reconstruire le thème.

Le fichier `b:template-skin` améliore seulement l’aperçu administrateur. Il ne faut pas le confondre avec `b:skin`, qui contient le design public.

## 2. Carte des 12 sections et 17 widgets

| Section ID | Nom affiché | Widgets initiaux | Modification recommandée |
|---|---|---|---|
| `topbar` | Barre supérieure | `HTML1` | Téléphone, WhatsApp, adresse |
| `header` | En-tête / Logo | `Header1` | Verrouillé ; marque et titre du blog |
| `nav` | Menu de navigation | `HTML2` | Liens et libellés du menu |
| `home` | Accueil (Hero + Pôles) | `HTML3`, `HTML4` | Hero et quatre pôles ; 8 widgets max. |
| `main` | Contenu principal | `Blog1` | Articles natifs ; widget verrouillé |
| `sidebar` | Barre latérale | `HTML5`, `Label1`, `PopularPosts1`, `FeaturedPost1`, `HTML6` | Recherche, catégories, populaire, vedette, CTA |
| `postfooter` | Articles populaires (bas de page) | `PopularPosts2` | Trois articles populaires sur les posts |
| `footabout` | À propos (footer) | `HTML7` | Présentation et contacts sociaux confirmés |
| `footlinks` | Liens utiles | `HTML8` | Liens éditoriaux |
| `footcat` | Catégories (footer) | `Label2` | Labels natifs |
| `footcontact` | Contact (footer) | `HTML9` | Téléphone, WhatsApp, adresse |
| `attribution` | Attribution | `Attribution1` | Verrouillé ; crédit Blogger/thème |

`Blog1`, `Header1` et `Attribution1` sont verrouillés pour éviter une suppression accidentelle. Les autres widgets sont déverrouillés. Les sections `home`, `main`, `sidebar` et `postfooter` autorisent l’ajout d’éléments ; les zones structurelles principales ont `showaddelement="false"`.

## 3. Modifier les widgets HTML

Blogger exige des IDs numériques pour les widgets de type HTML. Les IDs `HTML1` à `HTML9` sont donc intentionnels ; utilisez leurs **titres affichés** et le tableau ci-dessus pour les identifier, sans les renommer en `HTMLNav`, `HTMLHero`, etc.

Dans **Mise en page**, cliquez sur **Modifier** pour le widget concerné :

- `HTML1` : barre d’annonce et coordonnées ;
- `HTML2` : navigation principale ;
- `HTML3` : titre, introduction, statistiques et compétences ;
- `HTML4` : quatre pôles ;
- `HTML5` : formulaire de recherche native ;
- `HTML6` : appel à l’action latéral ;
- `HTML7`, `HTML8`, `HTML9` : footer.

Conseils :

1. Faites une copie du thème avant une modification structurelle.
2. Conservez les attributs `data-i18n`, `data-i18n-aria` et `data-i18n-placeholder` si vous voulez garder la traduction.
3. Toute nouvelle clé de traduction doit être ajoutée dans les dictionnaires `fr`, `ar` et `en` en bas du XML.
4. Les URLs racine comme `/search/label/...` fonctionnent avec le domaine Blogspot ou un domaine personnalisé.
5. Blogger peut encoder le HTML lors de l’enregistrement du widget. C’est normal ; modifiez ces contenus via l’éditeur du widget plutôt que de coller du HTML rendu dans le template XML.

## 4. Widgets natifs

### 4.1 `Blog1`

Widget Blog natif et verrouillé. Il fournit :

- les cartes sur les pages multiples ;
- l’article complet sur une page individuelle ;
- les labels, dates, auteurs, URLs et corps d’articles ;
- la pagination native uniquement sur les vues multiples non vides, et les flux via `feedLinks` ;
- les commentaires standard ou threaded par délégation à `commentPicker`, sans renderer local.

Ne le remplacez pas par du HTML copié depuis le site public. Les réglages Blogger sont déclarés pour la compatibilité, mais le balisage personnalisé contrôle la présentation : certains interrupteurs génériques peuvent ne pas modifier tous les éléments personnalisés. Pour changer la structure des articles, modifiez les `b:includable` de `Blog1` dans une copie du XML.

### 4.2 `Label1` et `Label2`

Réglages initiaux :

- affichage `LIST` ;
- nombres d’articles affichés ;
- tri `ALPHA`.

Les labels et URLs viennent de Blogger via `data:labels`. Les deux widgets utilisent `main var='this'` et le réglage natif `showFreqNumbers`. Pour renommer une catégorie, modifiez le label dans les articles, pas uniquement son titre dans le widget.

Le réglage Layout est `LIST` ou `CLOUD` en majuscules ; le runtime natif compare `list`/`cloud` en minuscules. Testez **Label1 et Label2 dans les deux modes**, avec et sans nombres d’articles. Ce pattern est source-confirmé, mais pas encore validé par un rendu Blogger du candidat.

### 4.3 `PopularPosts1` et `PopularPosts2`

| Réglage | Sidebar `PopularPosts1` | Bas de page `PopularPosts2` |
|---|---:|---:|
| Nombre d’articles | 4 | 3 |
| Miniatures | Oui | Oui |
| Extraits | Non | Non |
| Période | `ALL_TIME` | `ALL_TIME` |

La sélection et le classement sont ceux du widget natif Blogger. `PopularPosts1`, `PopularPosts2` et `FeaturedPost1` excluent `data:view.postId` avec le motif natif `data:posts where (p => p.id != data:view.postId)`. `PopularPosts2` est en outre limité à `data:view.isPost` et ne constitue pas un moteur de recommandations par similarité.

Chacun de ces trois rendus possède une garde `data:posts any (p => p.id != data:view.postId)` : titre, liste et grille sont masqués si l’exclusion ne laisse aucun article. Sur un post, cela peut réduire le nombre affiché à N−1. Si une liste attendue est vide, vérifiez les statistiques/autorisations et la configuration dans Layout.

### 4.4 `FeaturedPost1`

Configuration initiale :

- article le plus récent : `useMostRecentPost=true` ;
- titre et première image activés ;
- extrait désactivé ;
- `postId=0` tant que le mode « plus récent » est utilisé.

Pour choisir un article précis, ouvrez le widget dans Layout, sélectionnez l’article dans l’interface Blogger et désactivez le mode « article le plus récent ». Évitez d’inventer un ID dans le XML.

Le composant reste lisible avec ou sans image : le titre est placé sous l’image plutôt que dans un overlay. Comme pour PopularPosts, l’article courant est exclu et tout le contenu personnalisé est masqué si le filtre ne laisse aucun article.

### 4.5 `Header1` et `Attribution1`

`Header1` affiche la marque INFOPHONE et utilise le titre du blog comme info-bulle. `Attribution1` conserve le crédit natif. Les deux sont verrouillés ; modifiez leur markup uniquement si vous acceptez de maintenir ce code.

## 5. Comportement conditionnel

| Élément | Condition |
|---|---|
| Hero `HTML3` | `data:view.isHomepage` |
| Quatre pôles `HTML4` | `data:view.isHomepage` |
| Cartes d’articles | `data:view.isMultipleItems` |
| Article complet | Page individuelle, branche contraire des pages multiples |
| Breadcrumb | Dans l’includable de l’article individuel |
| `PopularPosts2` | `data:view.isPost` |
| Pagination | `not data:posts.empty` et `data:view.isMultipleItems` |
| Commentaires | `commentPicker` natif avec `data='post'` sur la branche individuelle ; affichage selon Blogger |
| Flux | `feedLinks` natif, présentation locale dans `feedLinksBody var='links'` |

Le Hero ne doit donc pas apparaître sur les labels, recherches ou archives, même si ceux-ci utilisent une vue de type index dans certaines versions de Blogger.

## 6. Réorganiser la page

1. Ouvrez **Mise en page**.
2. Glissez-déposez les widgets déverrouillés dans leur section.
3. Respectez `maxwidgets` et ne déplacez pas `Blog1` hors d’une section Blog valide.
4. Enregistrez, puis testez homepage, label, recherche, article FR, article AR et mobile.
5. Si la mise en page casse, restaurez la copie du thème plutôt que d’empiler les correctifs.

## 7. Personnalisation avancée

Pour modifier les `b:includable`, les IDs ou les conditions :

1. dupliquez le fichier XML ;
2. travaillez sur la copie ;
3. conservez des IDs de widgets uniques et un seul includable `main` par widget ;
4. utilisez `data=` pour transmettre le contexte à un `b:include` ;
5. validez le XML et répétez les contrôles de [TEST-REPORT.md](TEST-REPORT.md).

Ne copiez pas les widgets ou le design WeRList99 dans ce projet.
