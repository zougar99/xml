# Changelog — INFOPHONE Professional

Le format suit les principes de [Keep a Changelog](https://keepachangelog.com/). Le thème demeure en version XML `1.0.0` ; les lignes ci-dessous décrivent des checkpoints de travail, pas des déploiements.

## [1.0.0] — 2026-12-26

### Added

- Template Blogger autonome XML v2 / Layouts v3 dans `infophone-professional-template.xml`.
- Identité technique responsive, palettes claire/sombre, Hero, quatre pôles, cartes d’articles, sidebar et footer.
- Widgets natifs Blog, Label, PopularPosts et FeaturedPost ; neuf widgets HTML `HTML1`–`HTML9`.
- Article avec breadcrumb, bylines configurables, image native, tags, partage, carte auteur, sommaire et commentaires délégués.
- Interface FR/AR/EN avec 71 clés par langue, préférence locale et neuf zones `dir="auto"`.
- Treize variables Theme Designer, aperçu Layout Manager et fallback `<noscript>`.
- Head natif `all-head-content`, JSON-LD Organization local et métadonnées article via `postMetadataJSON`.
- Six documents de projet et conservation de l’ancien HTML rendu dans `reference/infophone-rendered-source.html`.

### Content

- Utilisation des deux labels attestés dans la référence : `FORMATION REPARATION TELEPHONE PORTABLE` et `MAINTENANCE GSM`.
- Conservation des coordonnées confirmées : téléphone/WhatsApp `+212702607060` et adresse à Hay Dakhla, Agadir.
- Aucune URL d’article codée en dur ; aucun article, commentaire, label ou média importé, réécrit ou supprimé.
- Coordonnées e-mail/sociales non confirmées et affirmations commerciales non vérifiées retirées.

### Fixed — candidat courant

- Correction de l’ancien conflit de direction : la racine utilise désormais `data:blog.locale.language` et `data:blog.languageDirection`. Une préférence FR/AR/EN valide reste prioritaire ; sans préférence, AR/EN natifs sont repris et les autres langues utilisent FR. Les erreurs de stockage/média restaurent le `lang`/`dir` natif au lieu de forcer FR/LTR.
- Pagination `postPagination` entourée de `not data:posts.empty` et `data:view.isMultipleItems`, conformément au `main` Blog natif consulté ; suppression du commentaire qui annonçait à tort des liens sur les vues individuelles.
- Gardes non vides sur FeaturedPost et les deux PopularPosts après exclusion de l’article courant, afin d’éviter titres/listes/grilles vides.
- Fragments du sommaire encodés avec `encodeURIComponent` et compteur d’IDs `Object.create(null)` ; tests de collisions avec des IDs hors article, accents, deux-points, `%`, `__proto__` et `constructor`.
- Rétablissement de la meta statique `theme-color` nécessaire aux mises à jour JavaScript, avec assertion dédiée.
- Renforcement des contrôles de liens : cibles vides/`javascript:`, chemins relatifs ambigus, fragments, ARIA et `noopener` sur les nouveaux onglets.
- Délégation des commentaires à `commentPicker`, des flux à `feedLinks`/`feedLinksBody`, de la pagination et du placeholder vide aux includables natifs ; suppression des anciens renderers et alias locaux non prouvés.
- Partage Facebook/X avec `appendParams` et WhatsApp avec l’opérateur `params` parenthésé. Leur résolution et leur encodage runtime restent à tester.
- Palette et premiers plans ajustés ; 100 calculs de contraste statiques passent sur les combinaisons contrôlées.
- Correction des déclarations skin et des IDs HTML signalés lors de l’ancien échec Blogger : guillemets doubles sur les 17 balises `<Group>`/`<Variable>` et IDs `HTML1`–`HTML9`.

### Validation du candidat courant

- **95 949 octets**, SHA-256 `0b03c3a67626c8ec7693b3d659d80a85f30a5673449341b81613d76ece58d740`.
- **172/172 assertions statiques**, **430/430 assertions JavaScript/i18n/DOM** et **100/100 contrôles de contraste**.
- 17 widgets, 12 sections, 28 includables et 16 appels `b:include` explicites : 9 locaux, 6 natifs et 1 `super`.
- ElementTree, 13 blocs CDATA, deux extraits JavaScript, `node --check`, fragments HTML et références statiques : succès.
- `blogger-hbs` 0.0.12 : succès sans erreur ni avertissement ; `git diff --check` : succès.
- 71 clés FR/AR/EN, 68 hooks de balisage et 71 clés statiques/dynamiques utilisées.

Ces résultats sont des contrôles statiques et des fixtures jsdom. Ils ne constituent ni une installation Blogger ni une validation navigateur.

### Checkpoints historiques — ne pas utiliser comme validation courante

- `3f7a27e` : première implémentation du template et des six documents.
- `c6a5557` : checkpoint commité de 91 673 octets, SHA-256 `7c6cf54c935e755d358a07f3ca87c79a7adaa20013ddbda35b2481f55e607e66`, avec à l’époque 348 contrôles statiques et 233 contrôles JavaScript. Ces compteurs et ce hash décrivent uniquement ce commit, pas le candidat courant.
- L’ancienne révision `849db6f…f59` a produit dans Blogger une `InvalidVariableException` avec `Input:` vide. Les corrections statiques associées sont conservées, mais leur efficacité dans Blogger n’est pas confirmée.

### Security and isolation

- Aucun Apps Script, Firebase, backend personnel ou framework JavaScript ajouté au thème.
- `blogger-hbs` et jsdom sont uniquement des outils de test externes, non embarqués.
- Livrables limités à `ww/` ; aucun fichier WeRList99 modifié ou réutilisé.
- Liens de partage externes avec `noopener,noreferrer`.

### Not performed

- Le candidat courant n’a pas été installé dans Blogger ; l’`InvalidVariableException` n’est donc pas déclarée résolue.
- RT-01 à RT-20 n’ont pas été exécutés : aucun rendu Blogger/réel navigateur, commentaire, partage, crawl, Rich Results, Lighthouse ou lecteur d’écran validé.
- Aucun merge ou déploiement. Le travail est destiné à la branche `arena/4b62b0fa-xml` et à la PR #6.

## Versioning

Ne pas marquer une version comme « runtime-validée » avant d’avoir consigné les résultats RT-01 à RT-20 de [TEST-REPORT.md](TEST-REPORT.md), en commençant par l’installation du fichier au hash courant et la recherche de l’erreur Blogger exacte.
