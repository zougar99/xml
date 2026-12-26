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

### Validation

- XML bien formé avec Python 3.11.2 / ElementTree.
- 104 assertions statiques réussies, 0 échec sur le fichier final.
- 17 widgets, 12 sections, 31 includables et 15 inclusions vérifiés.
- Neuf fragments HTML CDATA et deux structures JSON-LD contrôlés.
- Deux blocs JavaScript CDATA validés avec Node.js 22.22.3.
- 71 clés FR/AR/EN chacune, sans clé manquante.
- Cinq tests unitaires de direction et trois tests de pré-peinture réussis.
- SHA-256 final : `849db6f93c908fbea66cfcd76fadf7a1a98ea09e49c1e249c8561a1a7a299f59`.

### Security and isolation

- Aucun Google Apps Script, backend externe, base de données externe ou API d’IA.
- Aucune bibliothèque JavaScript tierce ajoutée.
- Tous les livrables restent dans `ww/`.
- Aucun fichier WeRList99 modifié ou réutilisé.
- Liens de partage externes avec `noopener,noreferrer`.

### Not performed

- Aucun test d’installation ou de runtime sur Blogger.
- Aucun envoi réel de commentaire, test navigateur complet, audit Lighthouse ou validation Rich Results.
- Aucun commit, push, merge ou déploiement.

## Versioning

- **1.0.0** : première implémentation locale complète et validée statiquement.
- Une version ultérieure ne devra être marquée comme runtime-validée qu’après exécution documentée de la recette RT-01 à RT-20 de `TEST-REPORT.md`.
