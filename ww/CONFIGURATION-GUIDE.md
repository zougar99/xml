# Guide de configuration — INFOPHONE Professional

Version 1.0.0 — candidat du 2026-12-26

- **Taille :** 246 384 octets
- **SHA-256 :** `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **État :** validations locales PASS ; Blogger RT-01–RT-20 NON EFFECTUÉS

> Installer d’abord sur un blog de staging et exporter le thème actuel. Les contrôles statiques ne confirment pas l’acceptation par Blogger ni le rendu des données natives.

## 1. Configuration initiale recommandée

1. Dans **Paramètres**, vérifiez le titre, la description, la langue, le fuseau horaire et le domaine.
2. Dans **Thème → Personnaliser**, contrôlez les couleurs, polices et largeurs exposées par Theme Designer.
3. Dans **Mise en page**, ouvrez `FeaturedPost1`, `PopularPosts1`, `PopularPosts2`, `Label1` et `Label2`.
4. Vérifiez `HTML2`, `HTML3`, `HTML4` et les widgets de contact du footer.
5. Dans les paramètres des commentaires, choisissez le mode souhaité et testez-le avec un compte de test.
6. Publiez ou ouvrez un article FR et un article AR, puis suivez la recette de [TEST-REPORT.md](TEST-REPORT.md).

Le thème ne modifie pas les paramètres du blog et ne remplace pas une sauvegarde des articles.

## 2. Titre, description et métadonnées sociales

### Titre et description

Le `<title>` local utilise `data:view.title.escaped`. `all-head-content` reste présent pour le head natif Blogger. Si `data:blog.metaDescription` est absent, le thème ajoute une description à partir de `data:view.description`, puis une description française INFOPHONE si celle-là est également absente.

Pour de meilleurs résultats :

- renseignez la description du blog dans Blogger ;
- remplissez **Description de recherche** pour chaque article ;
- gardez un titre d’article unique et descriptif ;
- ne supprimez pas `all-head-content`.

L’existence d’exemples natifs avec un `<title>` local ne prouve pas le HTML produit par ce candidat. Inspectez le code servi pour vérifier qu’il n’y a ni titre/description dupliqués ni description manquante.

### Open Graph, Twitter et JSON-LD

La surcharge `openGraphMetaData` appelle d’abord `super.openGraphMetaData`, puis ajoute notamment `og:site_name`, `og:type`, `og:locale`, les métadonnées Twitter et des textes alternatifs d’image. Si `data:view.featuredImage` existe, elle sert à `twitter:image`. Sinon, une image Blogger statique n’est ajoutée que si aucun article de `data:widgets.Blog.first.posts` ne possède de `featuredImage`.

Le JSON-LD Organization local est dans le `<head>` ; le JSON-LD article est délégué à `postMetadataJSON` uniquement sur `data:view.isPost`.

Pour changer l’image de repli, remplacez son URL HTTPS dans le `<head>` et dans le JSON-LD Organization par une image que vous contrôlez. Conservez les conditions et les attributs `property`/`name`.

**À vérifier dans le HTML rendu :** héritage et ordre de la surcharge Common, éventuels doublons `og:image`/`og:type`/`og:locale`, présence de `twitter:image` sur les index, canonical, description et JSON-LD. Les validateurs statiques ne résolvent pas ces métadonnées.

## 3. Navigation et labels

### Liens réels déjà configurés

| Élément | Cible |
|---|---|
| Centre de Formation | `/search/label/FORMATION%20REPARATION%20TELEPHONE%20PORTABLE` |
| Maintenance GSM | `/search/label/MAINTENANCE%20GSM` |
| Contact & accès (navigation) | `#footcontact` |
| Contact & FAQ (mega-menu) | `#contact-faq` |
| Outils Électronique | `#electronics-tools` |
| WhatsApp | `https://wa.me/212702607060` |
| Téléphone | `tel:+212702607060` |

Ces deux labels existent dans la référence HTML. Les URLs racine restent valides avec un domaine personnalisé. Quatre chemins d’articles déjà présents dans cette référence sont également utilisés comme liens éditoriaux relatifs : `/2025/05/maitrisez-le-diagnostic-avance-des.html`, `/2024/12/blog-post.html`, `/2024/06/session-ete-2024.html` et `/2022/08/seances-gratuit-tout-au-long-de-la.html`. L’audit refuse tout autre chemin d’article statique ou URL Blogspot absolue ; cela ne dispense pas du crawl RT-18. Les audits vérifient les cibles statiques, les fragments et l’absence de liens vides, `javascript:` ou de chemins relatifs ambigus ; seul un crawl réel peut détecter un 404 Blogger.

### Bibliothèque Technique et Outils Électronique

La Bibliothèque Technique utilise `/search?q=tutoriel`, une recherche Blogger qui peut retourner peu ou pas de résultats. Les Outils Électronique utilisent le fragment local `#electronics-tools` et ne dépendent pas d’une recherche générique.

Pour utiliser une vraie catégorie pour la bibliothèque, classez du contenu réel, relevez l’URL générée par le widget Label, remplacez la cible dans `HTML2`, `HTML4` et `HTML8` selon l’emplacement, puis testez la page. Ne créez pas de faux articles pour remplir ces sections.

### Widgets Label

`Label1` et `Label2` utilisent `main var='this'`, `data:labels`, `data:label.url`, `data:label.cssSize` et `data:this.showFreqNumbers`. Le réglage enregistré est `LIST` ou `CLOUD` en majuscules ; les comparaisons runtime natives utilisent `list`/`cloud` en minuscules.

Testez **les deux widgets dans les deux modes**. Le pattern est confirmé au niveau source, mais son rendu dans ce thème personnalisé n’a pas été exécuté dans Blogger.

## 4. Coordonnées et liens externes

Coordonnées issues de la référence :

- téléphone affiché : `+212 7 02 60 70 60` ;
- lien téléphone : `tel:+212702607060` ;
- WhatsApp : `https://wa.me/212702607060` ;
- adresse : `N°129, bloc D, Hay Dakhla, Agadir`.

N’ajoutez Facebook, YouTube, Instagram ou une adresse e-mail que si leur URL est confirmée par le propriétaire. Modifiez les widgets HTML appropriés dans Layout et conservez `rel="noopener noreferrer"` sur les nouveaux onglets externes.

Le thème ne transmet aucun formulaire de contact à un backend personnel. Le formulaire valide 10–1 000 caractères, ne stocke pas le message et prépare seulement un lien WhatsApp ; le visiteur doit l’ouvrir et confirmer l’envoi dans WhatsApp. Les préférences, favoris et historique locaux sont documentés séparément.

## 5. Français, arabe, anglais et direction native

### Initialisation et préférence

- Sans JavaScript, `<html>` reçoit `expr:lang='data:blog.locale.language'` et `expr:dir='data:blog.languageDirection'`.
- Avec JavaScript, une valeur `ip_lang` valide (`fr`, `ar` ou `en`) est prioritaire.
- Sans préférence valide, une langue native `ar` ou `en`, y compris une variante comme `en-GB`, initialise l’interface dans cette langue. Le français natif et les langues non prises en charge utilisent le repli `fr`.
- AR applique `dir='rtl'` ; FR et EN appliquent `ltr` à l’interface.
- Les lectures de langue et de thème sont indépendantes : un stockage bloqué conserve le repli natif supporté ; un échec de `matchMedia` donne le thème clair sans forcer FR/LTR.
- Le script final applique les traductions et enregistre la langue active sous `ip_lang`.

Le switch agit sur les éléments `data-i18n`, `data-i18n-aria` et `data-i18n-placeholder`. Les dictionnaires historiques contiennent 71 clés dans chacune des langues `fr`, `ar` et `en` ; les dictionnaires étendus en contiennent 172 par langue, avec les mêmes ensembles de clés.

Les messages natifs Blogger — dates, commentaires, flux et pagination — dépendent de la langue du blog et ne sont pas tous traduits par ce dictionnaire.

### Réinitialiser les préférences

Effacez les données locales du site ou les clés `ip_lang`, `ip_theme` et `ip_a11y_v1` pour revenir à l’initialisation native/système. Les favoris et l’historique ont leurs propres boutons d’effacement (`ip_bookmarks_v1`, `ip_history_v1`). Les préférences sont propres au navigateur et à l’origine ; il n’existe pas de préférence serveur par visiteur.

### Limite SEO

Le switch ne crée pas de versions `/fr/`, `/ar/` ou `/en/`, ne traduit pas les articles ou leurs métadonnées et n’ajoute pas de `hreflang`. Pour un vrai site multilingue, définissez une stratégie de contenu et d’URLs séparée.

## 6. Direction des articles FR/AR

Neuf zones portent `data-auto-dir="true" dir="auto"` : breadcrumb, titres, extraits, corps d’article et zones PopularPosts/FeaturedPost concernées.

- Sans JavaScript, le navigateur utilise `dir="auto"`.
- Avec JavaScript, une heuristique compare les caractères arabes et latins puis fixe `dir` et `lang` (`ar` ou `fr`) lorsque le texte contient des lettres.
- Le changement de langue de l’interface ne relance pas cette heuristique et ne force pas la direction des articles.
- Un texte uniquement numérique conserve `dir="auto"` sans langue artificielle.

Pour les passages mixtes mal détectés, conservez le HTML éditorial et ajoutez si nécessaire :

```html
<div dir="rtl" lang="ar">Section arabe…</div>
<div dir="ltr" lang="fr">Section française…</div>
```

## 7. Thème clair et sombre

- Première visite : préférence système `prefers-color-scheme` si aucun choix valide n’est enregistré.
- Choix suivant : bouton lune/soleil, clé locale `ip_theme`.
- Valeurs acceptées : `light` et `dark` ; toute autre valeur est ignorée.
- En cas d’échec du stockage ou de l’API média, le repli **du thème** est `light` ; cela ne réinitialise pas la langue ni la direction.
- La balise `meta[name="theme-color"]` est mise à jour par le script final.

Les variables Theme Designer pilotent principalement la palette claire ; le mode sombre possède des valeurs dédiées. Testez les deux modes après toute personnalisation.

## 8. Commentaires Blogger

Le thème ne contient plus de renderer local de commentaires. Sur la branche article/page individuelle, il appelle :

```xml
<b:include data='post' name='commentPicker'/>
```

Blogger doit donc fournir le chemin standard ou threaded, le formulaire, les réponses, la modération et les scripts associés. Le lien de compteur utilise `data:post.commentsUrl` et `data:post.commentsUrlOnclick`, sous les conditions de byline et d’autorisation prévues.

Dans Blogger, vérifiez les autorisations de l’article, le mode de formulaire, la modération/notification, l’envoi, la réponse et la suppression avec un compte de test. La présence de l’inclusion ne prouve pas sa résolution runtime.

## 9. Rédaction des articles et sommaire

- Ajoutez une image principale pour alimenter `featuredImage`.
- Utilisez des labels existants et cohérents.
- Structurez les longs articles avec des `h2`, puis des `h3`.
- Remplissez la description de recherche et les textes alternatifs.
- Vérifiez tableaux larges et iframes sur mobile.

Le sommaire apparaît à partir de deux titres `h2`/`h3`. Il réutilise les IDs valides, évite les collisions y compris avec des éléments hors article, utilise un compteur sans prototype et encode les fragments avec `encodeURIComponent`. Les tests couvrent notamment accents, deux-points, `%`, `__proto__`, `constructor` et IDs dupliqués ; le comportement des ancres dans les articles réels reste à tester.

Le texte du corps reste `data:post.body` : le thème ne le traduit ni ne le réécrit. Le script peut seulement ajouter des IDs aux titres pour le sommaire et des attributs `dir`/`lang` sur les zones marquées.

## 10. Partage, presse-papiers, pagination et flux

- Facebook et X utilisent `appendParams(data:post.shareUrl, { target: ... })`.
- WhatsApp utilise `params("https://wa.me/", { text: (data:post.title + " " + data:post.url.canonical) })`.
- Ce sont de vraies ancres avec `noopener,noreferrer,nofollow` ; elles ne dépendent pas de `window.open`.
- « Copier le lien » utilise l’API Clipboard en contexte sécurisé, avec repli `document.execCommand('copy')`.
- Le vrai presse-papiers Chromium passe dans la fixture ; l’encodage WhatsApp, les redirections Facebook/X et le presse-papiers sur le domaine Blogger restent à valider en RT-16.
- `postPagination` est inclus seulement dans `not data:posts.empty` **et** `data:view.isMultipleItems`, comme le `main` Blog natif consulté. Il ne doit pas produire de landmark sur un article/page individuel ou une liste vide.
- `feedLinks` assure la dispersion native ; le `feedLinksBody var='links'` local ne fait que présenter les liens reçus. Testez les flux du blog et les flux de commentaires d’un article.

## 11. Dépannage

| Symptôme | Vérifications |
|---|---|
| Blogger refuse le XML | utilisez le fichier au hash du `TEST-REPORT.md`, vérifiez UTF-8 et conservez le message Blogger exact ; Python ne valide pas le schéma propriétaire |
| `InvalidVariableException` avec `Input:` vide | vérifiez les guillemets doubles des 17 déclarations skin et les IDs `HTML1`–`HTML17` ; ne déclarez le correctif résolu qu’après RT-01 |
| Hero visible sur une recherche | vérifiez que `HTML3` et `HTML4` utilisent `data:view.isHomepage` |
| Article sur deux colonnes | vérifiez `post-feed post-feed-single` |
| Pagination sur un article ou vide | vérifiez les deux conditions `data:view.isMultipleItems` et `not data:posts.empty` autour du `nav` |
| Populaire/vedette vide | vérifiez articles/statistiques ; le conteneur est volontairement masqué si le filtre anti-article-courant ne laisse aucun résultat |
| Labels absents ou mode incorrect | testez `Label1` et `Label2` en `LIST` puis `CLOUD`, ainsi que `showFreqNumbers` |
| Commentaires absents | vérifiez autorisations, byline et résolution réelle de `commentPicker` dans Blogger |
| Mauvaise langue au premier chargement | effacez `ip_lang`, vérifiez la langue native du blog et testez stockage bloqué/valeur invalide |
| Arabe mal orienté dans un passage mixte | ajoutez `dir`/`lang` sur la section concernée |
| Copie du lien impossible | testez en HTTPS et vérifiez les permissions du navigateur |

## 12. Retour arrière

Dans **Thème → Restaurer**, téléversez la copie du thème précédent. Si le problème vient seulement d’un widget HTML, rétablissez son contenu antérieur dans Layout. Conservez une copie datée du XML avant chaque changement structurel.
