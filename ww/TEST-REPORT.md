# Rapport de tests — INFOPHONE Professional

- **Date :** 2026-12-26
- **Fichier :** `infophone-professional-template.xml`
- **Taille :** 246 384 octets
- **SHA-256 :** `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **Vérification locale :** PASS pour les suites listées ci-dessous
- **Acceptation Blogger :** **NON EFFECTUÉE — RT-01–RT-20 restent à exécuter sur un staging autorisé**
- **Déploiement :** aucun

## 1. Verdict

Le candidat courant est bien formé et passe les contrôles locaux décrits dans ce rapport. Il n’est **pas déployable sur la seule base de ces résultats**. Une révision antérieure a produit une `InvalidVariableException` dans Blogger ; ni sa disparition ni l’acceptation de ce hash n’ont été retestées sur les serveurs Blogger.

La synthèse lisible par machine est `tests/LAST-RUN.json`. `tests/verify_reports.py` refuse les rapports dont le hash ou le nombre d’octets ne correspond pas au XML courant. Les anciens compteurs 30/43/10, 172/430/100 et 189/138/43/339 décrivent d’autres révisions et ne doivent pas être additionnés aux résultats actuels.

## 2. Environnement et preuves

| Outil | Version / rôle |
|---|---|
| Python | Audit XML/statique, fixture, contrastes, cohérence des rapports et scan à sortie masquée |
| Node.js | v22.22.3 ; syntaxe et harnais DOM |
| jsdom | 26.1.0, installation de développement hors du livrable |
| Playwright Core | 1.58.2, développement uniquement |
| Chromium | 141.0.7390.0, navigateur réel headless |
| axe-core | 4.11.0, règles WCAG A/AA sélectionnées |
| `blogger-hbs` | 0.0.12 via `npx`, validateur tiers expérimental non officiel |

Commandes principales, avec les chemins de dépendances de développement à adapter hors de ce sandbox :

```sh
python3 ww/tests/static_audit.py /tmp/infophone-static-report.json
python3 ww/tests/contrast_audit.py /tmp/infophone-contrast-report.json
python3 ww/tests/build_fixture.py /tmp/infophone-full-fixture.html
NODE_PATH=/tmp/infophone-ecc-node/node_modules INFOPHONE_DOM_REPORT=/tmp/infophone-dom-report.json node ww/tests/dom_audit.js
NODE_PATH=/tmp/infophone-ecc-node/node_modules INFOPHONE_LEGACY_DOM_REPORT=/tmp/infophone-legacy-dom-report.json node ww/tests/legacy_dom_audit.js
node ww/tests/browser_audit.js
python3 ww/tests/verify_reports.py ww/tests/LAST-RUN.json /tmp
python3 ww/tests/acceptance_audit.py /tmp/infophone-acceptance.json
python3 ww/tests/secret_scan.py /tmp/infophone-secret-scan.json
npx --yes blogger-hbs@0.0.12 validate ww/infophone-professional-template.xml
```

## 3. Résultats courants

| Suite | Résultat sur le hash courant | Portée |
|---|---:|---|
| Audit statique | **191/191** | XML, structure Blogger, IDs/ARIA/liens/images, i18n, sécurité, performance statique, JSON-LD et trois syntaxes Node |
| DOM complet | **153/153** | i18n/RT-08, interactions, calculateurs, flux, stockage, URLs et fixtures XSS |
| DOM legacy | **52/52** | Compatibilité des interactions et pré-peinture native/erreurs |
| Contrastes et marqueurs CSS | **402/402** | Quatre palettes, textes, contrôles, focus, dégradés, CTA, header/footer et états optionnels |
| Chromium | **391/391** | 320–1440 px, FR/AR/EN, thèmes, clavier, contenu dynamique, ancres, clipboard et no-JS |
| axe | **13 états, 0 violation** | Ne pas confondre avec les 707 résultats `incomplete` revus en section 5 |
| `blogger-hbs` | **Validated, code 0** | Validation tierce locale, pas acceptation Blogger |
| Gate d’acceptance élargi | **26 cibles + 26 mutations** | Présence/intégrité seulement ; ne remplace pas les suites comportementales |

Inventaire statique courant : **18 sections, 25 widgets, 36 includables, 16 includes, 22 blocs CDATA, trois scripts, 95 IDs de contenu, 43 IDs de wrappers natifs, 138 IDs potentiels dans l’union statique et cinq images déclarées**. Les IDs potentiels ne sont pas tous présents simultanément.

### Couverture Chromium

- largeurs 320, 360, 768, 1024, 1280 et 1440 px ; FR/AR/EN, LTR/RTL, clair/sombre, contraste renforcé, texte agrandi et mouvement réduit ;
- absence de débordement dans les états testés, IDs dupliqués, boutons visibles sous 44 px, erreurs runtime et requêtes externes inattendues ;
- skip link, focus du `<dialog>`, Tab/Shift+Tab, Échap, priorité mega-menu/menu mobile et restauration du focus ;
- six cas de langue native/préférence/stockage bloqué/`matchMedia` en échec ;
- recherche et articles liés avec fixtures XSS, calculateurs, favoris/historique après rechargement, vrai presse-papiers et formulaire sans envoi ;
- cinq configurations d’ancre avec environ 16 px de dégagement après rendu asynchrone ;
- fallback no-JS computationnel : contenu/navigation visibles, commandes inactives masquées, formules conservées et aucun appel de flux.

La fixture fait **54 634 octets avant injection CSS/JS**. Elle contient les vrais corps de widgets HTML dans l’ordre XML et des wrappers natifs approximatifs. Les posts/labels/flux sont des représentants ; `commentPicker` et Blogger ne sont pas simulés.

## 4. Revue des contrastes

`tests/contrast_audit.py` résout les variables extraites du XML, les valeurs `color-mix()` et les compositions alpha pour les palettes claire, sombre et leurs variantes à contraste renforcé. Les seuils appliqués sont 4,5:1 pour le texte normal et 3:1 pour le grand texte ou les indicateurs graphiques concernés.

La marge la plus faible du rapport courant est **4,522:1** pour `--muted` `#8294ab` sur `--surface-3` `#1b2c47` en thème sombre. Les libellés du Hero utilisent `--text-soft` sur le voile cyan maximal. Les bordures de contrôles utilisent `--control-border`, les focus des bandes sombres utilisent `#9becff`, et le placeholder du champ sombre optionnel est porté à `#cfe0ee` pour atteindre le seuil.

Ces contrôles supplémentent axe pour les dégradés et pseudo-éléments. Ils ne mesurent pas toutes les images, tous les contenus auteurs, toutes les personnalisations Theme Designer ni tous les états utilisateur. **Ils ne constituent pas une certification WCAG.**

## 5. Résultats axe `incomplete` — revue explicite

Le rapport `tests/LAST-RUN.json` fait autorité pour le compte instantané ; de petits écarts peuvent survenir selon le rendu asynchrone. Sur la synthèse courante : **12 `aria-valid-attr-value` + 695 `color-contrast` = 707 occurrences**, réparties comme suit.

| Catégorie | Occurrences | Revue et preuve complémentaire | Limite restante |
|---|---:|---|---|
| Dialogue de commande fermé / ARIA | 12 | Le déclencheur a `aria-controls="command-palette"` ; un ID cible unique est asserté dans Chromium et l’état ouvert ne signale pas ce résultat | Test lecteur d’écran Blogger restant |
| Dégradés | 260 | 402 couples calculés, incluant extrémités des boutons, CTA, marque, header/footer et survols | Images et thèmes personnalisés non couverts |
| Pseudo-éléments | 210 | Voile radial du Hero traité au maximum, texte secondaire corrigé, dégradé du grand titre vérifié à ses extrémités | Revue visuelle sur contenus réels |
| Chevauchements | 43 | Surfaces du dialogue/champs et paires de contraste calculées ; clavier, focus et ancres testés | Zoom, lecteur d’écran et wrappers Blogger réels |
| Non-textuel / contenu trop court | 182 | Icônes décoratives `aria-hidden`, noms portés par les contrôles parents, cibles de 44 px et contrastes graphiques calculés | Pertinence des icônes et voix de lecture à tester |

**`incomplete` ne signifie ni violation ni réussite.** Ces catégories documentent pourquoi axe ne peut pas trancher et quelles preuves complémentaires existent. Le run axe no-JS est explicitement **sauté** : son injection a détruit le contexte d’évaluation. Les contrôles no-JS computationnels passent, mais aucun « axe no-JS PASS » n’est revendiqué.

## 6. Performance — diagnostics, pas Core Web Vitals

| Mesure locale | Valeur courante |
|---|---:|
| XML candidat | 246 384 octets ; ce n’est pas le poids de la page servie |
| Trois scripts, brut | 111 614 octets |
| Somme des scripts compressés séparément, gzip niveau 9 | **30 513 octets** |
| `b:skin`, brut / gzip niveau 9 | 50 951 / **10 830 octets** |
| Fixture wrapped avec CSS substitué et scripts, brut / gzip | 217 243 / **51 698 octets** |
| SHA-256 de cette fixture wrapped | `b2c48f21e52c597df478ce91f463bfe919a206dee0b6f33be16ba224c4745fe0` |

Les budgets indicatifs landing ECC sont respectés localement : scripts < 150 Kio gzip et CSS < 30 Kio gzip. Autres contrôles : pas de bibliothèque JS ajoutée, related content paresseux, cache borné, listeners passifs/`requestAnimationFrame`, dimensions d’images, une seule image eager/high priority, autres images lazy, `display=swap` et mouvement réduit. Trois familles Google Fonts sont utilisées ; Tajawal constitue l’exception justifiée par l’arabe, avec replis système.

**LCP, INP, CLS, FCP, TBT, Lighthouse et le poids réseau réel ne sont pas mesurés.** Les requêtes externes sont bloquées dans le harnais ; la fixture gzip n’est pas une réponse Blogger. Une mesure PageSpeed/Lighthouse sur homepage, article et mobile/desktop reste requise.

## 7. Sécurité et confidentialité

Voir `SECURITY-REPORT.md`. Les contrôles couvrent l’injection HTML, les schémas d’URL, le stockage validé/limité, les nouveaux onglets, le contact sans envoi automatique et l’absence de backend ajouté. Le formulaire ne stocke pas son message ; les préférences/favoris/historique sont bien locaux et documentés.

`tests/secret_scan.py` est un scan à motifs avec sortie masquée, pas Gitleaks/TruffleHog. Le run courant couvre **24 fichiers, zéro résultat et zéro erreur de lecture**. Zéro résultat ne prouve pas l’absence de secrets, et l’historique Git n’est pas audité par ce script. Aucun pentest ni audit de confidentialité production n’a été réalisé.

## 8. Incident Blogger historique

Une révision antérieure de 91 716 octets, SHA-256 `849db6f93c908fbea66cfcd76fadf7a1a98ea09e49c1e249c8561a1a7a299f59`, a produit :

```text
com.google.blogger.b2.layouts.framework.skin.InvalidVariableException:
Invalid variable declaration in page skin: This is not a valid type for a variable. Input:
```

La valeur après `Input:` était vide. Les déclarations de skin utilisent désormais des guillemets doubles et les IDs de widgets HTML sont numériques. `blogger-hbs` 0.0.12 valide le candidat courant. L’explication par le parsing des déclarations reste **probable, non confirmée par le parseur propriétaire**.

**Statut : correctif statique réussi ; résolution Blogger non confirmée.** RT-01 doit utiliser exactement le hash en tête de ce rapport.

## 9. Recette Blogger RT-01–RT-20 — toutes NON EXÉCUTÉES

Les preuves locales équivalentes ne changent pas le statut cible. Pour chaque ligne, consigner URL, navigateur/appareil, résultat, capture et message Blogger exact.

| ID | Test et résultat attendu sur staging | Preuve locale associée, non substituable |
|---|---|---|
| RT-01 | Installer via Thème → Restaurer ; aucune erreur et consigner explicitement le sort de l’`InvalidVariableException` | XML, Node et `blogger-hbs` PASS |
| RT-02 | Homepage privée : langue native, Hero, quatre pôles, cartes, landmarks et pagination multiple non vide corrects | Fixture wrapped et matrice Chromium |
| RT-03 | Ouvrir les deux labels réels ; URLs/cartes/pagination, Label1/Label2 en LIST et CLOUD, fréquences et flux | Deux labels attestés dans les fixtures |
| RT-04 | Recherche, archive, 404 et liste vide : messages natifs sans double statut, pas de pagination vide ni Hero indu | Gardes statiques seulement |
| RT-05 | Article FR et bylines variables : colonne, auteur/date/labels/commentaires/partage/carte auteur et flux selon `allBylineItems` | Article représentant uniquement |
| RT-06 | Article AR avec interface FR puis AR : contenu inchangé, RTL de contenu indépendant | Heuristique et tests DOM/Chromium |
| RT-07 | Page statique : titre/corps natifs, pas de BlogPosting réservé aux posts ni pagination individuelle | Conditions statiques à valider runtime |
| RT-08 | Matrice native AR/EN/variante/FR/autre, préférence valide/invalide, stockage bloqué et `matchMedia` en échec | **Six cas Chromium + DOM PASS ; Blogger non testé** |
| RT-09 | Clair/sombre puis rechargement : préférence et lisibilité conservées | Chromium et stockage local PASS |
| RT-10 | 360, 768, 1024, 1440 px LTR/RTL : pas de débordement ; menu/tableaux/images/iframes utilisables | Fixture 320–1440 ; iframes natives non testées |
| RT-11 | Tab/Enter/Échap : skip link, focus, menus, focus restauré et sommaire avec accents/caractères spéciaux | Clavier fixture et collisions DOM PASS |
| RT-12 | Sans JS : `lang`/`dir` natifs, contenu/navigation/ancres sociales, commandes inactives masquées et formules visibles | Contrôles computationnels no-JS ; axe no-JS sauté |
| RT-13 | Commentaire standard : formulaire unique, envoi/modération/suppression/compteur/popup avec compte de test | **Non simulé** |
| RT-14 | Commentaires threaded : réponses/formulaire/scripts natifs sans double formulaire | **Non simulé** |
| RT-15 | PopularPosts/FeaturedPost : réglages respectés, courant exclu, conteneur masqué si N−1 vide, toutes les vues | Représentants natifs et gardes statiques seulement |
| RT-16 | Partage/copie HTTPS : Facebook/X, titre+URL WhatsApp y compris AR/spéciaux, feedback, pas de double ouverture, sans JS | Vrai clipboard local ; redirections externes non testées |
| RT-17 | Source, Rich Results et inspecteur d’URL : canonical/title/description sans doublon, OG/Twitter et Organisation/BlogPosting valides | JSON-LD local parsé seulement |
| RT-18 | Crawl : aucun 404 sur navigation/labels/pagination/contact/flux ; chaque ancre atteint son titre décodé | Ancres de fixture seulement |
| RT-19 | Lecteur d’écran et zoom 200 % : ordre, landmarks, noms, live regions et iframes utilisables | **Non exécuté** ; axe ne remplace pas cela |
| RT-20 | Sauvegarde/restauration et Layout : retour arrière, widgets/HTML/LIST/CLOUD/réglages persistants après réenregistrement | **Non exécuté** |

## 10. Limites et état Git

- Aucun vrai Blogger, `commentPicker`, commentaire, compte, publication ou métadonnée servie n’a été testé.
- Aucun message WhatsApp n’a été envoyé ; aucune requête externe n’est autorisée dans le harnais.
- Pas de Rich Results, Search Console, Lighthouse, Core Web Vitals, certification WCAG ou test lecteur d’écran.
- La référence HTML originale est inchangée : 171 426 octets, SHA-256 `0ab2b34ca38300cece259b812296754aa2180eb754b223cc3e916eb746db578b`.
- Sur la branche `arena/4b62b0fa-xml`, l’ancien fichier suivi `ww` est remplacé dans l’arbre de travail par le dossier `ww/` ; Git affiche donc la suppression de l’ancien blob et les nouveaux fichiers non suivis tant que le remplacement n’est pas indexé/commité.
- Aucun déploiement ou téléversement Blogger n’est associé à cette validation. L’état Git initial est détaillé ci-dessous.

### Réconciliation Git/PR du 2026-12-26

- HEAD local initial : `fb6591424dac29dbca605f3db092745cdbf1d0fa`. Avant le merge, après fetch de la même branche, la tête distante et la tête de la PR #6 étaient `d845a631c70379274563a04be99c50be4d70cd9d`.
- À cette étape, le merge-base était `fb65914`. `HEAD...FETCH_HEAD` mesurait **0 commit local uniquement / 3 commits distants uniquement** : la branche distante avait trois commits d’avance (`3f7a27e`, `c6a5557`, `d845a63`). Les changements locaux non commités n’étaient pas comptés dans ce rapport.
- Le candidat distant est historique : **95 949 octets**, SHA-256 `0b03c3a67626c8ec7693b3d659d80a85f30a5673449341b81613d76ece58d740`. Le candidat local validé est **246 384 octets**, SHA-256 `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e` ; il n’était pas encore publié dans la PR à ce stade.
- Comparaison des arbres : les 12 sections, 17 widgets, 27 includables de widgets + 1 includable par défaut, les 16 occurrences d’include et les 8 fonctions JavaScript du distant sont tous conservés localement, sans entrée structurelle distante orpheline. Le local porte 18 sections, 25 widgets, 35 includables de widgets + 1 par défaut et 86 fonctions ; les ajouts structurels incluent les `main` de `HTML10`–`HTML17`.
- La référence HTML distante et locale est identique, SHA-256 `0ab2b34ca38300cece259b812296754aa2180eb754b223cc3e916eb746db578b`.
- **Traçabilité de l’intégration :** ce paragraphe conserve volontairement l’état pré-intégration. Le hash du commit de merge et la tête effectivement poussée sont à vérifier dans l’historique Git et le compte rendu final, sans auto-référence dans ce fichier. Aucun déploiement Blogger n’est associé à ces opérations Git.

## 11. Conclusion

**Local PASS sur `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e` ; target acceptance NOT PERFORMED.** Le candidat peut être soumis à un staging autorisé après sauvegarde. Il ne faut ni le déployer ni déclarer l’incident Blogger résolu avant RT-01–RT-20 et la revue des anomalies.
