# Changelog — INFOPHONE Professional

Tous les changements notables de ce projet sont consignés dans ce fichier. Le format suit les principes de [Keep a Changelog](https://keepachangelog.com/) et le versionnage sémantique.

## [1.0.0] — 2026-12-26

### Added

- Nouveau template Blogger XML autonome v2 / Layouts v3 dans `ww/infophone-professional-template.xml`.
- Identité visuelle premium pour une académie technique GSM : palettes claire/sombre, grille, cartes, Hero et quatre pôles.
- Homepage avec Formation Center, GSM Knowledge Base, Technical Library et Electronics Tools Center.
- Widget Blog natif avec cartes sur pages multiples, article pleine largeur, labels, auteur, date, image, pagination et flux.
- Article avancé : breadcrumb, tags, partage, auteur, sommaire automatique et métadonnées.
- Commentaires Blogger standard et threaded avec formulaire natif.
- Sidebar avec recherche, Label, PopularPosts, FeaturedPost et CTA.
- Footer en quatre zones, attribution et retour en haut.
- Interface FR/AR/EN avec 71 clés par langue et préférence `localStorage`.
- Français comme langue initiale ; contenu des articles conservé dans sa langue d’origine.
- Neuf zones `dir="auto"`, heuristique FR/AR et propriétés CSS logiques pour RTL.
- Fallback `<noscript>` pour la navigation et le masquage des commandes dynamiques inactives.
- Treize variables Theme Designer et aperçu administrateur `b:template-skin`.
- Métadonnées canonical/Open Graph/Twitter, JSON-LD Organization et BlogPosting avec fallbacks image/description.
- Accessibilité de base : skip link, focus visible, ARIA, boutons typés, alt dynamique et `prefers-reduced-motion`.
- Six documents de projet : README, design system, Layout Manager, configuration, tests et changelog.

### Content

- Conservation de l’ancienne source comme `reference/infophone-rendered-source.html` ; identification explicite comme HTML rendu, pas XML original.
- Utilisation des labels réels `FORMATION REPARATION TELEPHONE PORTABLE` et `MAINTENANCE GSM`.
- Conservation des coordonnées confirmées : téléphone/WhatsApp `+212702607060` et adresse à Hay Dakhla, Agadir.
- Utilisation de l’image sociale Blogger présente dans la référence comme valeur par défaut.
- Aucun article, média, commentaire ou URL existant modifié ; aucune URL d’article codée en dur dans le thème.
- Retrait des coordonnées e-mail/sociales et affirmations commerciales non confirmées trouvées dans le brouillon initial.

### Fixed during static implementation

- Correction des fermetures `b:if`/`b:else` et d’un `</b:nav>` invalide.
- Déplacement du JSON-LD BlogPosting dans le contexte du widget Blog.
- Suppression des données `post` invalides dans le `<head>`.
- Placement des variables Theme Designer dans `b:skin` et liaison de leurs valeurs au CSS.
- Correction des contextes `b:include data=` et des données natives de commentaires.
- Correction de la grille afin qu’un article individuel occupe une seule colonne.
- Correction du Featured Post sans image et des liens PopularPosts/FeaturedPost.
- Ajout des chemins de commentaires standard et threaded sans doublon de formulaire.
- Ajout des fallbacks `dir="auto"`, image/description JSON-LD et navigation sans JavaScript.

### Fixed after the reported Blogger save error

- Enregistrement de l’erreur utilisateur `InvalidVariableException: Invalid variable declaration in page skin: This is not a valid type for a variable. Input:` avec `Input` vide sur la révision précédente `849db6f…f59`.
- Uniformisation des attributs des quatre `<Group>` et treize `<Variable>` avec des guillemets doubles, soit 17 balises conformes et 44 attributs fautifs corrigés ; les apostrophes restent uniquement dans les valeurs de polices lorsque nécessaire.
- Conservation des 13 variables et de leurs types valides : 7 `color`, 3 `string` et 3 `length`.
- Remplacement des neuf IDs de widgets HTML non numériques par `HTML1` à `HTML9`, avec mise à jour des guides Layout Manager et configuration.
- Validation comparative avec `blogger-hbs` 0.0.12 : 53 erreurs sur l’ancienne révision (44 de citation et 9 d’ID), puis aucune erreur sur la révision corrigée.
- **Le nouvel essai dans Blogger reste à exécuter ; l’exception n’est pas déclarée résolue.**

### Validation

- XML bien formé avec Python 3.11.2 / ElementTree.
- 348 assertions statiques réussies, 0 échec sur le fichier corrigé.
- Validateur tiers expérimental `blogger-hbs` 0.0.12 : succès, zéro erreur signalée ; ce n’est pas un validateur officiel Google.
- 17 widgets, 12 sections, 31 includables et 15 inclusions locales vérifiés.
- Neuf fragments HTML CDATA et deux structures JSON-LD contrôlés.
- Deux blocs JavaScript CDATA validés avec `node --check` et `vm.Script` sous Node.js 22.22.3.
- 233 assertions JavaScript/i18n réussies, 0 échec.
- 71 clés FR/AR/EN chacune, sans clé manquante ; 70 clés statiques utilisées toutes couvertes.
- Sept tests unitaires de direction et quatre tests de pré-peinture réussis.
- Taille : 91 673 octets.
- SHA-256 final : `7c6cf54c935e755d358a07f3ca87c79a7adaa20013ddbda35b2481f55e607e66`.

### Security and isolation

- Aucun Google Apps Script, backend externe, base de données externe ou API d’IA.
- Aucune bibliothèque JavaScript tierce ajoutée au template ; `blogger-hbs` est uniquement un outil de validation externe.
- Tous les livrables restent dans `ww/` et dans la [PR #6](https://github.com/zougar99/xml/pull/6).
- Aucun fichier WeRList99 modifié ou réutilisé.
- Liens de partage externes avec `noopener,noreferrer`.

### Not performed

- L’installation de l’ancienne révision a échoué dans Blogger avec l’exception documentée ; **la révision corrigée n’a pas encore été retestée dans Blogger**.
- Aucun rendu runtime réussi, envoi réel de commentaire, test navigateur complet, audit Lighthouse ou validation Rich Results.
- Aucun merge ou déploiement. Les révisions sont poussées sur `arena/4b62b0fa-xml` pour la PR #6.

## Versioning

- **1.0.0** : première implémentation complète, validée statiquement, avec correctifs de compatibilité après la première erreur Blogger signalée.
- Une version ultérieure ne devra être marquée comme runtime-validée qu’après exécution documentée de la recette RT-01 à RT-20 de `TEST-REPORT.md`, en commençant par la confirmation de disparition de l’`InvalidVariableException`.
