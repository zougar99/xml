# Design System — INFOPHONE Professional

- **Date :** 2026-12-26
- **Candidat :** 246 384 octets, SHA-256 `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **Preuve :** 402 contrôles de contraste/marqueurs PASS ; rendu Blogger et certification WCAG non effectués

## 1. Direction

Une **académie technique** : bleu profond, accents cyan/vert, grille discrète, titres compacts et surfaces lisibles. La hiérarchie sert le contenu de formation ; les effets décoratifs ne remplacent ni information ni action. Les articles FR/AR restent au centre et leur direction est indépendante de l’interface.

Principes : contenu d’abord, action principale identifiable, textes secondaires lisibles, grilles fluides, focus visible, mouvement réduit et progressive enhancement.

## 2. Jetons de couleur

### Palettes principale

| Rôle | Clair | Sombre |
|---|---|---|
| `--bg` | `#f4f7fb` | `#0a1019` |
| `--surface` | `#ffffff` | `#101a29` |
| `--surface-2` | `#eef3f9` | `#15233a` |
| `--surface-3` | `#e4ebf4` | `#1b2c47` |
| `--text` | `#0f1b2d` | `#e7eef7` |
| `--text-soft` | `#46566c` | `#aebccf` |
| `--muted` | `#5b6a7d` | `#8294ab` |
| `--border` | `#e1e8f1` | `#1e2f49` |
| `--control-border` | `var(--muted)` | `var(--muted)` |
| `--primary` | `#0a2540` | `#0d2c4d` |
| `--accent` | `#00738a` | `#22d3ee` |
| `--accent-2` | `#0f766e` | `#2dd4bf` |
| `--warn` | `#b45309` | `#fbbf24` |
| `--ok` | `#15803d` | `#4ade80` |
| `--danger` | `#b91c1c` | `#fca5a5` |

`--primary-600`, `--primary-700` et `--accent-strong` ont des replis statiques. Un bloc `@supports` active leurs dérivations `color-mix()` dans le thème clair ; le thème sombre possède des valeurs dédiées. Les autres fonctions modernes peuvent être ignorées par d’anciens navigateurs sans supprimer le contenu, mais leur rendu reste à tester sur les cibles supportées.

Le contraste renforcé utilise des surfaces noir/blanc, un texte noir/blanc et des accents bleu `#0000cc` ou jaune `#ffff00` selon le thème. Les boutons et cartes reçoivent alors des bordures explicites et les liens sont soulignés.

### Bandes sombres et focus

Topbar, footer et carte CTA utilisent un focus cyan `#9becff`. Le header sticky compose `--surface` à 96 % sur le fond. Les boutons principaux sont vérifiés aux deux extrémités de leur dégradé ; le texte du CTA est vérifié sur `--primary-700` et `--primary-600`.

## 3. Theme Designer

Les déclarations se trouvent dans le commentaire de variables de `b:skin`. Les 17 balises `<Group>`/`<Variable>` utilisent des guillemets doubles. Treize variables exposent couleurs, polices, taille de corps, largeur maximale et rayons.

| Variable | Défaut | Usage |
|---|---|---|
| `brand.primary` | `#0a2540` | Bleu principal clair |
| `brand.accent` | `#00738a` | Cyan clair |
| `brand.accent2` | `#0f766e` | Vert technique clair |
| `body.background.color` | `#f4f7fb` | Fond clair |
| `body.text` | `#0f1b2d` | Texte clair |
| `surface.color` | `#ffffff` | Surfaces |
| `border.color` | `#e1e8f1` | Bordures décoratives |
| `font.ui` | Inter, Tajawal, system-ui | Interface |
| `font.head` | Space Grotesk, Inter, Tajawal | Titres |
| `font.ar` | Tajawal, Cairo, Inter | Arabe |
| `body.font.size` | `16px`, 14–20 px | Taille de base |
| `layout.maxw` | `1200px`, 960–1400 px | Container |
| `layout.radius` | `16px`, 0–28 px | Cartes |

Ces variables pilotent surtout la palette claire. Toute personnalisation doit relancer les 402 contrôles et une revue visuelle : le script ne peut pas garantir tous les couples choisis par un éditeur.

## 4. Typographie

- Interface : Inter, Tajawal, system UI, sans-serif.
- Titres : Space Grotesk, Inter, Tajawal, sans-serif.
- Arabe : Tajawal, Cairo, Inter, sans-serif.
- Technique : pile monospace système.

Google Fonts charge Inter, Space Grotesk et Tajawal avec `display=swap`. La troisième famille est justifiée par le support arabe ; le monospace reste système. Les replis assurent la lecture si le service est bloqué. Corps 16 px par défaut, interligne 1,65 ; article 1,04 rem/1,85 ; Hero `clamp(2rem, 4.4vw, 3.25rem)`. Le panneau accessibilité ajuste une variable de lecture bornée de 0,85 à 1,60.

## 5. Grille et responsive

Container maximal 1200 px, padding inline 20 px ; layout desktop `1fr 340px`, gap 34 px. Cartes rayon 16 px, boutons 12 px, Hero card 22 px. Sections éditoriales avec padding vertical 54 px.

| Seuil | Adaptation principale |
|---|---|
| `max-width:1024px` | Navigation mobile, Hero/site-layout sur une colonne, pôles/footer sur deux, parcours/related sur deux |
| `max-width:760px` | Feed, pôles, outils, lecteur, contact, related et footer sur une colonne ; mega-panel statique ; tableaux scrollables |
| `max-width:480px` | Marque texte masquée, langage compact, calculateurs sur une colonne et paddings réduits |
| `max-width:420px` | Container 15 px, statistiques et Hero card compacts |
| `max-width:360px` | Container 12 px, commandes pleine largeur si nécessaire, titres/cartes adaptés |
| `hover:none` | Suppression des translations au survol |
| `prefers-reduced-motion:reduce` | Défilement et animations/transitions fortement réduits |

Chromium couvre 320–1440 px dans les états listés dans `TEST-REPORT.md`. Cela ne remplace pas les appareils et iframes Blogger de RT-10/RT-19.

## 6. Composants

- Topbar, header sticky, navigation et mega-menu, skip link et commandes FR/AR/EN/thème/accessibilité.
- Hero, quatre pôles, parcours, ressources, annuaire prudent et CTA.
- Cartes d’articles, article complet, breadcrumb, bylines, tags, partage, auteur, sommaire et commentaires natifs.
- Recherche same-origin, articles liés, populaire/vedette natifs et pagination conditionnelle.
- Quatre calculateurs avec formules, unités, validation et avertissement pédagogique.
- Favoris/historique locaux, panneau accessibilité, palette de commandes `<dialog>` et progression de lecture.
- Contact/FAQ, footer quatre zones, flux, retour en haut et emplacement de monétisation vide.

Les images déclarées ont `alt`/`expr:alt`, dimensions et `decoding="async"`. Seule l’image d’article individuel est eager/high priority ; les quatre autres déclarations sont lazy. Les icônes décoratives sont `aria-hidden` et les commandes porteuses de sens ont un nom accessible.

## 7. RTL et langues

1. La racine native utilise `data:blog.locale.language` et `data:blog.languageDirection`.
2. Avec JavaScript, une préférence FR/AR/EN valide est prioritaire ; sans préférence valide, AR/EN natifs sont repris et les autres langues utilisent FR. Les erreurs stockage/média sont indépendantes et ne forcent pas FR/LTR.
3. Les propriétés CSS logiques gèrent la direction ; `data-auto-dir` applique ensuite une heuristique arabe/latine aux contenus marqués.

Une interface FR peut afficher un article AR en RTL sans le traduire. Les textes fortement mixtes demandent `dir`/`lang` éditoriaux explicites. Le switch ne crée ni URLs linguistiques ni `hreflang`.

## 8. Accessibilité et mouvement

Skip link et cible focusable, landmarks nommés, labels explicites, groupes ARIA, `aria-pressed`/`aria-expanded`, focus visible, dialogue avec Tab/Shift+Tab et restitution du focus, Échap priorisé, régions live, texte agrandi, contraste renforcé et mouvement réduit.

Le fallback no-JS conserve navigation, contenu, ancres sociales et formules ; il masque les commandes inactives et les faux états de chargement. Les liens dans les statuts/messages sont soulignés pour ne pas dépendre uniquement de la couleur.

`tests/contrast_audit.py` exécute **402 contrôles de ratios et marqueurs** sur quatre palettes. La marge minimale courante est 4,522:1. axe rapporte zéro violation dans 13 états mais 707 résultats `incomplete` documentés dans `TEST-REPORT.md` ; le run no-JS axe est sauté. **Aucun de ces résultats n’est une certification WCAG.**

## 9. Layout Manager et impression

`b:template-skin` stylise uniquement l’aperçu administrateur ; `b:skin` contient le design public. Le slot de monétisation vide n’a aucune boîte publique. Les styles print masquent navigation/commandes/sidebar et conservent un article noir sur blanc avec liens soulignés. Le rendu print réel reste à vérifier sur staging.
