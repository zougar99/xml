# INFOPHONE Professional — Design System

Version 1.0.0 — 2026-12-26

## 1. Direction visuelle

Le design system vise une **académie technique premium** : structure d’ingénierie, bleu profond, accents cyan/vert, surfaces claires, grille discrète et typographie technique. Il évite les effets décoratifs sans fonction et privilégie la lisibilité des articles FR/AR.

Principes :

1. **Hiérarchie** : une action principale claire, des titres compacts et des métadonnées secondaires.
2. **Caractère technique** : monospace pour les eyebrows, grille de fond et motifs de circuit.
3. **Contenu d’abord** : les articles natifs Blogger restent au centre de l’expérience.
4. **Adaptabilité** : grilles fluides, navigation mobile, images fluides et tableaux scrollables.
5. **Bilinguisme réel** : direction de l’interface séparée de la direction du contenu.

## 2. Couleurs

### 2.1 Palette claire

| Rôle | Variable CSS | Valeur |
|---|---|---|
| Fond | `--bg` | `#f4f7fb` |
| Surface | `--surface` | `#ffffff` |
| Surface secondaire | `--surface-2` | `#eef3f9` |
| Surface tertiaire | `--surface-3` | `#e4ebf4` |
| Texte | `--text` | `#0f1b2d` |
| Texte secondaire | `--text-soft` | `#46566c` |
| Texte discret | `--muted` | `#5b6a7d` |
| Bordure | `--border` | `#e1e8f1` |
| Bleu principal | `--primary` | `#0a2540` |
| Accent cyan | `--accent` | `#00738a` |
| Accent technique | `--accent-2` | `#0f766e` |

### 2.2 Palette sombre

| Rôle | Variable CSS | Valeur |
|---|---|---|
| Fond | `--bg` | `#0a1019` |
| Surface | `--surface` | `#101a29` |
| Surface secondaire | `--surface-2` | `#15233a` |
| Surface tertiaire | `--surface-3` | `#1b2c47` |
| Texte | `--text` | `#e7eef7` |
| Texte secondaire | `--text-soft` | `#aebccf` |
| Texte discret | `--muted` | `#8294ab` |
| Bordure | `--border` | `#1e2f49` |
| Bleu principal | `--primary` | `#0d2c4d` |
| Accent cyan | `--accent` | `#22d3ee` |
| Accent technique | `--accent-2` | `#2dd4bf` |

Couleurs fonctionnelles : avertissement `#f59e0b`, succès `#16a34a`, danger `#b91c1c` en clair et `#fca5a5` en sombre.

`--primary-600`, `--primary-700` et `--accent-strong` sont dérivées avec `color-mix()` dans la palette claire. Le sélecteur `:root[data-theme="dark"]` les remplace par des valeurs sombres dédiées. Les navigateurs anciens qui ne comprennent pas `color-mix()` peuvent perdre certaines variations ; un test navigateur reste nécessaire.

### 2.3 Variables Theme Designer

Les déclarations se trouvent dans le commentaire de variables de `b:skin`, et non comme éléments XML libres. Tous les attributs de `<Group>` et `<Variable>` utilisent des **guillemets doubles**, requis par le parseur de skin Blogger décrit dans les références de compatibilité. Les apostrophes présentes dans les piles de polices sont des caractères de valeur, pas des délimiteurs d’attribut. Les types `color`, `string` et `length` sont conservés.

| Variable | Défaut | Usage |
|---|---|---|
| `brand.primary` | `#0a2540` | Bleu de marque clair |
| `brand.accent` | `#00738a` | Accent cyan clair |
| `brand.accent2` | `#0f766e` | Accent vert clair |
| `body.background.color` | `#f4f7fb` | Fond clair |
| `body.text` | `#0f1b2d` | Texte clair |
| `surface.color` | `#ffffff` | Cartes claires |
| `border.color` | `#e1e8f1` | Bordures claires |
| `font.ui` | Inter, Tajawal, system-ui | Famille de l’interface |
| `font.head` | Space Grotesk, Inter, Tajawal | Famille des titres |
| `font.ar` | Tajawal, Cairo, Inter | Famille arabe |
| `body.font.size` | `16px` | Taille de base, 14–20 px |
| `layout.maxw` | `1200px` | Largeur du container, 960–1400 px |
| `layout.radius` | `16px` | Arrondi des cartes, 0–28 px |

Les couleurs personnalisées ci-dessus pilotent la palette **claire**. La règle sombre possède sa propre palette afin de préserver les contrastes sombres. Les variables de police, taille et layout restent communes.

## 3. Typographie

| Usage | Pile de polices |
|---|---|
| Interface | Inter, Tajawal, system-ui, sans-serif |
| Titres | Space Grotesk, Inter, Tajawal, sans-serif |
| Arabe | Tajawal, Cairo, Inter, sans-serif |
| Technique / monospace | JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace |

Google Fonts est chargé avec `display=swap`. Si le service est bloqué ou indisponible, les polices système de repli restent utilisables. Aucun script de police tiers n’est ajouté.

Échelle principale :

- corps : 16 px par défaut, interligne 1,65 ;
- article : 1,04 rem, interligne 1,85 ;
- titre d’article : `clamp(1.6rem, 3.6vw, 2.4rem)` ;
- Hero : `clamp(2rem, 4.4vw, 3.25rem)` ;
- petits textes/métadonnées : environ 0,74–0,92 rem selon le composant.

## 4. Grille, espacement et formes

- Container maximal : 1200 px, padding inline 20 px.
- Layout principal desktop : `1fr 340px`, gap 34 px.
- Feed d’articles : deux colonnes ; article individuel : une colonne via `.post-feed-single`.
- Quatre pôles : quatre colonnes, puis deux à 1024 px, puis une à 760 px.
- Footer : quatre zones, deux à 1024 px, une à 760 px.
- Rayon des cartes : 16 px ; boutons : 12 px ; Hero card : 22 px.
- Ombres : `--shadow` et `--shadow-sm`, réduites en mode sombre si nécessaire par la palette.
- Section éditoriale : padding vertical 54 px ; layout principal : 46 px en haut et 60 px en bas.

Points de rupture :

| Largeur | Adaptation |
|---|---|
| `max-width: 1024px` | Hero sur une colonne, sidebar sous le contenu, pôles/footer sur deux colonnes |
| `max-width: 760px` | Menu mobile, feed/pôles/articles populaires/footer sur une colonne, tableaux scrollables |
| `max-width: 480px` | Texte de marque masqué si nécessaire pour préserver les commandes |
| `max-width: 420px` | Container à 15 px et statistiques compactées |

## 5. Composants

- **Topbar** : centre, téléphone, WhatsApp et adresse.
- **Header sticky** : marque INFOPHONE, switch FR/AR/EN, thème et menu.
- **Navigation** : deux labels réels, deux recherches configurables, contact et CTA WhatsApp.
- **Hero** : titre dégradé, introduction, deux actions, trois faits et carte de compétences.
- **Pôles** : quatre cartes avec icône, texte et lien.
- **Post card** : image 16:9, labels, titre, extrait, métadonnées et lecture.
- **Article** : breadcrumb, titre/méta, image, corps natif, tags, partage, auteur et commentaires.
- **Sommaire** : généré depuis les `h2`/`h3` si au moins deux titres existent.
- **Sidebar** : recherche, labels, populaire, vedette et CTA.
- **Footer** : à propos, liens, catégories et contact.
- **Utilitaires** : pagination, flux, retour en haut et skip link.

Le bloc « Articles populaires » sous l’article utilise le widget natif PopularPosts. Il ne prétend pas calculer des articles similaires par label.

## 6. RTL et langues

Trois mécanismes complémentaires sont utilisés :

1. `expr:lang='data:blog.locale.language'` et `expr:dir='data:blog.languageDirection'` sur `<html>` pour le rendu natif/no-JS. Avec JavaScript, une préférence FR/AR/EN valide est prioritaire ; sans préférence, AR/EN natifs sont repris et les autres langues utilisent le repli FR. Les erreurs de stockage/média restaurent la direction native.
2. Propriétés logiques CSS : `margin-inline`, `padding-inline`, `inset-inline`, `border-inline`, etc. Les origines physiques de transformation ont leurs contreparties RTL explicites.
3. `dir="auto"` sur neuf zones de contenu, puis une heuristique JavaScript qui compare les caractères arabes et latins pour fixer `dir` et `lang` sur les titres, extraits, corps et autres zones marquées.

Ainsi, une interface française peut afficher un article arabe en RTL sans traduire ni réécrire celui-ci. Pour un article fortement mixte, l’heuristique ne remplace pas un balisage éditorial explicite : utiliser `dir="rtl" lang="ar"` ou `dir="ltr" lang="fr"` sur les sections concernées.

## 7. Accessibilité et mouvement

Fonctionnalités intégrées :

- skip link vers `#main-content` ;
- attributs `aria-label`, `aria-pressed` et `aria-expanded` sur les commandes ;
- focus visible sur liens, boutons et champs ;
- texte alternatif dynamique sur les images d’articles ;
- boutons avec `type` explicite ;
- navigation utilisable au clavier et fermeture du menu avec Échap ;
- `prefers-reduced-motion` pour les transitions CSS et le retour en haut ;
- fallback `<noscript>` qui affiche la navigation et masque les commandes de langue, thème, menu, retour en haut ainsi que le seul bouton de copie, tout en conservant les ancres sociales ;
- sommaire avec prévention des collisions d’IDs et fragments encodés ;
- pagination limitée aux vues multiples non vides et conteneurs PopularPosts/FeaturedPost masqués lorsque leur filtre ne laisse aucun article.

Le candidat passe 100 calculs de contraste statiques sur les combinaisons contrôlées (texte courant >= 4,5:1 et coches >= 3:1). Ces mesures ne constituent **pas une certification WCAG**. Contrastes, lecteurs d’écran, zoom, navigation clavier complète et comportement des iframes Blogger doivent être testés dans le runtime.

## 8. Layout Manager

`b:template-skin` contient uniquement des styles de prévisualisation pour l’administrateur : zones délimitées, fonds clairs et footer en colonnes. Ces règles ne changent pas l’apparence publique du site. Le design public est dans `b:skin`.
