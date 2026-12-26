# Guide de configuration — INFOPHONE Professional

Version 1.0.0 — 2026-12-26

## 1. Configuration initiale recommandée

Après l’installation sur un blog de staging :

1. Dans **Paramètres**, vérifiez le titre, la description, la langue, le fuseau horaire et le domaine.
2. Dans **Thème → Personnaliser**, contrôlez les couleurs, polices et largeurs exposées par Theme Designer.
3. Dans **Mise en page**, ouvrez `FeaturedPost1`, `PopularPosts1` et `PopularPosts2`.
4. Vérifiez `HTML2`, `HTML3`, `HTML4` et les trois widgets de contact du footer.
5. Dans les paramètres des commentaires, choisissez le mode souhaité et testez-le avec un compte de test.
6. Publiez ou ouvrez un article FR et un article AR, puis suivez la recette de [TEST-REPORT.md](TEST-REPORT.md).

Le thème ne modifie pas les paramètres du blog et ne remplace pas une sauvegarde des articles.

## 2. Titre, description et image sociale

### Titre et description

Le `<title>` utilise `data:blog.pageTitle`. Si `data:blog.metaDescription` est vide, le thème affiche une description française INFOPHONE par défaut dans les métadonnées.

Pour de meilleurs résultats :

- renseignez la description du blog dans Blogger ;
- remplissez **Description de recherche** pour chaque article ;
- gardez un titre d’article unique et descriptif ;
- évitez de supprimer les métadonnées natives injectées par `all-head-content`.

### Image Open Graph / Twitter

Si l’article possède `data:blog.postImageUrl`, cette image est utilisée. Sinon, une image Blogger déjà présente dans la référence INFOPHONE sert de repli.

Pour changer l’image par défaut, recherchez les URL statiques `blogger.googleusercontent.com` dans le `<head>` et dans le JSON-LD du XML. Remplacez-les par une URL HTTPS que vous contrôlez, en conservant :

- les conditions `data:blog.postImageUrl` ;
- les attributs `property='og:image'` et `name='twitter:image'` ;
- les valeurs de repli `schemaImage` et le logo du publisher.

Testez ensuite le rendu des cartes sociales : la validation statique ne garantit pas leur cache ou leur affichage sur les réseaux.

## 3. Navigation et labels

### Liens réels déjà configurés

| Élément | Cible |
|---|---|
| Centre de Formation | `/search/label/FORMATION%20REPARATION%20TELEPHONE%20PORTABLE` |
| Maintenance GSM | `/search/label/MAINTENANCE%20GSM` |
| Contact & accès | `#footcontact` |
| WhatsApp | `https://wa.me/212702607060` |
| Téléphone | `tel:+212702607060` |

Ces deux labels existent dans la référence HTML. Les URLs racine restent valides si le blog utilise ensuite un domaine personnalisé.

### Bibliothèque Technique et Outils Électronique

Les cibles actuelles sont :

- `/search?q=tutoriel` ;
- `/search?q=outil`.

Il s’agit de recherches Blogger, pas de labels dont l’existence serait supposée. Elles peuvent retourner peu ou pas de résultats si les mots ne figurent pas dans les articles.

Pour utiliser de vraies catégories :

1. classez uniquement du contenu réel avec des labels comme `TUTORIEL` ou `OUTIL` ;
2. vérifiez l’URL générée par Blogger dans le widget Label ;
3. remplacez la cible dans `HTML2` et `HTML8` ;
4. testez la page obtenue.

Ne créez pas de faux articles uniquement pour remplir ces sections.

## 4. Coordonnées et liens externes

Coordonnées issues de la référence :

- téléphone affiché : `+212 7 02 60 70 60` ;
- lien téléphone : `tel:+212702607060` ;
- WhatsApp : `https://wa.me/212702607060` ;
- adresse : `N°129, bloc D, Hay Dakhla, Agadir`.

Pour ajouter Facebook, YouTube, Instagram ou une adresse e-mail, utilisez uniquement les URLs confirmées par le propriétaire du centre. Modifiez `HTML1`, `HTML7` et `HTML9` dans Layout. Ajoutez `rel="noopener"` aux nouveaux onglets externes.

Le thème ne contient aucun formulaire transmis à un backend. Les actions de contact sont des liens téléphone/WhatsApp natifs.

## 5. Français, arabe et anglais

### Comportement

- La langue initiale est **français** : `<html lang='fr' dir='ltr'>`.
- Le switch traduit les éléments marqués `data-i18n`, `data-i18n-aria` et `data-i18n-placeholder`.
- Le choix est enregistré dans `localStorage` sous `ip_lang`.
- L’interface arabe passe à `dir='rtl'` ; FR et EN utilisent `ltr`.
- Les articles ne sont **pas traduits** et leurs URLs ne changent pas.

Le dictionnaire contient 71 clés dans chacune des langues `fr`, `ar` et `en`. Pour ajouter un texte :

1. ajoutez la même clé dans les trois dictionnaires du script final ;
2. ajoutez l’attribut correspondant dans le widget ou l’includable ;
3. vérifiez qu’aucune clé ne manque dans les trois langues.

Les messages natifs Blogger (dates, certains textes de commentaires, pagination localisée) dépendent de la langue du blog et ne sont pas tous couverts par ce dictionnaire.

### Réinitialiser les préférences

Les préférences sont propres au navigateur et à l’origine du site. Pour revenir aux valeurs initiales, effacez les données locales du site ou les clés `ip_lang` et `ip_theme` dans les outils de développement. Il n’existe pas de préférence serveur par visiteur.

### Limits SEO

Le switch ne crée pas de versions `/fr/`, `/ar/` ou `/en/`, ne traduit pas les métadonnées des articles et n’ajoute pas de `hreflang`. Ne l’utilisez pas comme solution de SEO multilingue. Pour un vrai site multilingue, définissez une stratégie de contenu et d’URLs séparée.

## 6. Direction des articles FR/AR

Neuf zones portent `data-auto-dir="true" dir="auto"` : breadcrumb, titres, extraits, corps d’article, commentaire, populaire, vedette et carte populaire.

- Sans JavaScript, le navigateur utilise `dir="auto"`.
- Avec JavaScript, une heuristique compare les caractères arabes et latins puis fixe `dir` et `lang`.
- Le changement de langue de l’interface ne force pas la direction des articles.

Limites : un article mixte peut contenir plusieurs langues dans un même bloc. Dans ce cas, ajoutez dans le HTML de l’article :

```html
<div dir="rtl" lang="ar">Section arabe…</div>
<div dir="ltr" lang="fr">Section française…</div>
```

Conservez le HTML d’article existant autant que possible ; ces attributs sont seulement nécessaires pour les passages mixtes mal détectés.

## 7. Thème clair et sombre

- Première visite : préférence système `prefers-color-scheme`.
- Choix suivant : bouton lune/soleil.
- Clé locale : `ip_theme`.
- Valeurs acceptées : `light` et `dark` ; toute autre valeur est ignorée.
- La balise `meta[name="theme-color"]` est mise à jour par JavaScript.

Les variables Theme Designer de couleurs pilotent principalement la palette claire ; le mode sombre possède des valeurs dédiées. Testez les deux modes après toute personnalisation.

## 8. Commentaires Blogger

Le thème possède deux chemins natifs :

- **standard** : boucle `data:post.comments`, avatar, auteur, date, corps et formulaire ;
- **threaded** : `data:post.commentHtml`, `commentSrc`, `commentJso`, `commentMsgs`, `commentConfig` et `initThreadedComments`.

Dans Blogger, vérifiez :

1. que les commentaires sont autorisés sur l’article ;
2. le mode de formulaire choisi dans les paramètres ;
3. que les nouveaux commentaires sont autorisés ;
4. le comportement modération/notification avec un compte de test ;
5. l’affichage et l’envoi en mode standard puis threaded si vous utilisez les deux.

Ne testez pas l’envoi sur un article de production avec un message indésirable. Utilisez un blog de staging. Le code statique ne garantit pas le bon fonctionnement des iframes et scripts générés par Blogger.

## 9. Rédaction des articles

Pour exploiter le thème :

- ajoutez une image principale dans l’article pour alimenter `featuredImage` ;
- utilisez des labels existants et cohérents ;
- structurez les longs articles avec des `h2`, puis des `h3` ;
- le sommaire apparaît automatiquement à partir de deux titres ;
- remplissez la description de recherche ;
- vérifiez les tableaux larges et iframes sur mobile ;
- ajoutez un texte alternatif pertinent aux images éditoriales ;
- utilisez `dir`/`lang` sur les sections réellement mixtes.

Le corps de l’article reste celui de Blogger (`data:post.body`) : le thème ne réécrit pas son contenu.

## 10. Partage, presse-papiers et flux

- Facebook, X et WhatsApp ouvrent leurs URLs de partage natives avec `noopener,noreferrer`.
- « Copier le lien » utilise l’API Clipboard dans un contexte sécurisé HTTPS, avec repli `document.execCommand('copy')`.
- Le repli est ancien et peut être bloqué par le navigateur ; testez le bouton sur le domaine final.
- Les flux utilisent `data:feedLinks` et les métadonnées natives de Blogger.

Aucune requête n’est envoyée à un backend personnel.

## 11. Dépannage

| Symptôme | Vérifications |
|---|---|
| Blogger refuse le XML | Reprenez le fichier final, vérifiez l’encodage UTF-8 et consultez le message Blogger exact ; le parseur Python ne valide pas le schéma propriétaire |
| `InvalidVariableException` avec `Input:` vide | Utilisez la révision au hash du `TEST-REPORT.md` ; vérifiez que les attributs `<Group>`/`<Variable>` sont en guillemets doubles et que les widgets HTML sont `HTML1` à `HTML9`. Si l’erreur persiste, conservez le message exact pour diagnostic |
| Hero visible sur une recherche | Vérifiez que `HTML3` et `HTML4` utilisent `data:view.isHomepage` |
| Article sur deux colonnes | Vérifiez la classe conditionnelle `post-feed post-feed-single` |
| Image absente | Contrôlez `featuredImage` et l’image principale de l’article ; le titre reste visible sans image |
| Recherche Bibliothèque/Outils vide | Remplacez `q=tutoriel`/`q=outil` par un label ou une page réelle |
| Populaire/vedette vide | Ouvrez et enregistrez le widget dans Layout ; vérifiez les articles et statistiques |
| Commentaires absents | Vérifiez les autorisations de l’article et le mode standard/threaded dans Blogger |
| Arabe mal orienté dans un passage mixte | Ajoutez `dir='rtl' lang='ar'` sur la section concernée |
| Choix langue/thème perdu | Vérifiez `localStorage`, le mode navigation privée et l’origine/domaine |
| Police différente | Google Fonts peut être bloqué ; les polices système de repli prennent le relais |
| Copie du lien impossible | Testez en HTTPS et vérifiez les permissions du navigateur |

## 12. Retour arrière

Dans **Thème → Restaurer**, téléversez la copie du thème précédent. Si le problème vient seulement d’un widget HTML, rétablissez son contenu antérieur dans Layout. Conservez une copie datée du XML avant chaque changement structurel.
