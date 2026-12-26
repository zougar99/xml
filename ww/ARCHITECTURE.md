# Architecture — INFOPHONE

- **Candidat :** 246 384 octets, SHA-256 `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **Cible :** Blogger XML v2, widgets v2, Layouts v3
- **Runtime :** HTML/CSS/JavaScript natif du navigateur ; aucun build, framework, backend ou service ajouté
- **Acceptation cible :** NON EFFECTUÉE sur Blogger

## 1. Frontières du système

| Couche | Responsable | Ce que le candidat ne contrôle pas |
|---|---|---|
| Compilation et données | Blogger | Acceptation du XML, dictionnaires `data:`, canonical, commentaires, flux et HTML effectivement servi |
| Structure | Sections, widgets et includables du XML | Les wrappers ajoutés par Blogger peuvent différer de la fixture |
| Présentation | `b:skin`, variables Theme Designer, `b:template-skin` réservé à Layout Manager | Polices externes, contenus HTML d’administration et anciens navigateurs |
| Amélioration progressive | Trois scripts CDATA inline | APIs navigateur, stockage, presse-papiers et préférences du visiteur |
| Contenus | Articles, pages, labels et médias Blogger | Leur existence, leur langue, leur sécurité éditoriale et leurs URLs publiques |
| Recette | Blog de staging autorisé | RT-01–RT-20, Rich Results, lecteur d’écran et Core Web Vitals restent externes aux tests locaux |

L’ancien fichier suivi `ww` était le HTML rendu de 171 426 octets. Il est conservé à l’identique dans `reference/infophone-rendered-source.html`, SHA-256 `0ab2b34ca38300cece259b812296754aa2180eb754b223cc3e916eb746db578b`. Ce n’est pas une source XML à réinjecter dans Blogger.

## 2. Inventaire structurel courant

L’audit statique compte **18 sections, 25 widgets, 36 includables, 16 appels `b:include`, 22 blocs CDATA, trois scripts et cinq images statiques/dynamiques déclarées**. Il recense 95 IDs de contenu, 43 IDs de wrappers natifs et 138 IDs potentiels dans l’union statique. Ce dernier nombre n’est pas le nombre d’IDs simultanément rendus : les conditions Blogger et les vues alternatives s’appliquent. La fixture Chromium vérifie séparément l’unicité des IDs effectivement présents.

Les commentaires utilisent le `commentPicker` natif avec le contexte `post`. Pagination, flux, métadonnées article, placeholder vide et Open Graph restent délégués aux includables natifs prévus. Leur présence statique ne prouve pas leur résolution par les serveurs Blogger.

## 3. Ordre d’initialisation

1. Blogger rend les expressions natives `lang`/`dir` et le head.
2. Le petit script de pré-peinture applique thème et langue sans attendre la fin du body.
3. Le CSS public est dans `b:skin` ; le fallback `<noscript>` masque uniquement les commandes inactives et préserve navigation, contenu, formules et ancres sociales.
4. Les widgets rendus dans l’ordre XML fournissent le contenu principal et les zones éditoriales.
5. Les dictionnaires et le script principal en fin de body initialisent les interactions, puis les observateurs paresseux chargent les suggestions si nécessaire.

### RT-08 : langue et direction

- Une préférence `ip_lang` valide (`fr`, `ar`, `en`) est prioritaire.
- Sans préférence valide, le `lang` natif est normalisé : AR → AR/RTL, EN ou variante régionale → EN/LTR, FR ou langue non prise en charge → FR/LTR avec JavaScript.
- Une valeur enregistrée invalide retombe sur cette même langue native.
- Les lectures de thème et de langue ont des `try/catch` indépendants. Un échec de `matchMedia` donne le thème clair sans forcer FR/LTR ; un stockage bloqué conserve le repli natif supporté.
- Sans JavaScript, les expressions natives de la racine ne sont pas réécrites.
- `data-auto-dir` applique une heuristique distincte aux contenus : une interface FR peut donc contenir un article AR en RTL. Les passages fortement mixtes demandent un balisage éditorial explicite.

Six cas Chromium et les suites DOM couvrent ces branches. Le comportement des vraies expressions Blogger reste RT-08.

## 4. Flux de données dynamiques

### Recherche et articles liés

`IntersectionObserver` ou une recherche utilisateur → `fetch` d’un flux public **same-origin** → validation HTTP/JSON → parsing borné → `htmlToText` → `safeContentUrl` → création de nœuds avec `textContent`.

- Une seule implémentation `window.fetch`, limite de 50 résultats et scan borné ;
- cache à prototype nul, promesse en échec évincée, génération pour écarter une recherche obsolète ;
- texte de flux extrait une seule fois par entrée, puis tronqué pour extrait/recherche ;
- URLs limitées à l’origine courante ou au canonical Blogger natif, avec protocole HTTP(S), sans identifiants dans l’URL ; `javascript:`, `data:` et origines étrangères sont refusés ;
- aucun `innerHTML`, `outerHTML`, `document.write`, `eval` ou `new Function` ;
- l’article courant est exclu des suggestions.

Les fixtures contiennent des charges XSS synthétiques. Elles prouvent le comportement du code local face à ces représentants, pas la sécurité de toutes les réponses Blogger futures.

### Stockage local

| Clé | Contenu | Limite/comportement |
|---|---|---|
| `ip_theme` | `light` ou `dark` | Préférence de couleur |
| `ip_lang` | `fr`, `ar` ou `en` | Préférence d’interface |
| `ip_a11y_v1` | échelle bornée 0,85–1,60, contraste et mouvement booléens | Réinitialisable dans le panneau |
| `ip_bookmarks_v1` | IDs, titres texte, URLs validées, date, langue/direction | 100 enregistrements maximum |
| `ip_history_v1` | même forme, sans corps d’article | 50 enregistrements maximum, déduplication |

Les lectures JSON et les enregistrements sont validés/limités. Les erreurs de stockage produisent un statut visible. Aucun compte, cloud, cookie déposé par ce code ou synchronisation n’est simulé. Le message de contact n’est pas écrit dans le stockage.

### Contact et partage

Le formulaire valide 10–1 000 caractères, construit une URL `https://wa.me/212702607060` avec `URLSearchParams`, puis exige un clic sur le lien de révision. Il n’envoie rien lui-même. Les ancres natives de partage fonctionnent sans JavaScript ; seule la copie utilise le presse-papiers avec repli et restitution du focus.

## 5. Navigation, ancres et clavier

`syncNavHeight()` mesure le header sticky ; `ResizeObserver` et `document.fonts.ready` recalculent `--nav-h`. `preserveFragmentPosition()` compense uniquement un fragment courant visible lorsque les articles liés asynchrones modifient la mise en page. Cinq couples largeur/langue vérifient environ 16 px de dégagement, le hash et le focus.

Sur mobile, le premier Échap ferme le mega-menu et rend le focus à son `summary` ; le second ferme le menu parent et rend le focus à `#menu-toggle`. La palette native `<dialog>` piège Tab/Shift+Tab pendant son ouverture et restaure le déclencheur à la fermeture.

## 6. Fixture de test et limites

`tests/build_fixture.py` extrait les vrais corps de widgets HTML dans l’ordre XML et ajoute des enveloppes de style natif. Les posts, labels, populaire/vedette et flux sont des représentants explicites. `commentPicker`, la modération, les vraies publications et le moteur Blogger ne sont **pas simulés**.

Le navigateur bloque toute requête externe. L’absence de requêtes externes dans les rapports signifie donc « aucune requête inattendue dans ce harnais », pas « aucune dépendance en production ». Google Fonts, images Blogger, liens WhatsApp/partage et ressources natives doivent être observés sur staging.

## 7. Points d’extension

- Variables Theme Designer pour couleurs, polices, taille, largeur et rayons ; la palette sombre possède ses propres valeurs.
- Widgets HTML modifiables via Layout Manager ; tout HTML administrateur ajouté est considéré comme de confiance et doit être revu.
- `HTML17`/`monetization-slot` reste vide et sans réseau publicitaire. L’ajout d’un annonceur change le modèle de menaces et impose une nouvelle revue confidentialité/sécurité/performance.
- Les outils de test (jsdom, Playwright, Chromium, axe, `blogger-hbs`) restent hors du livrable exécuté par le navigateur.

## 8. Vérification

`tests/LAST-RUN.json` lie les cinq rapports au hash courant. `tests/verify_reports.py` refuse les rapports obsolètes ; `tests/acceptance_audit.py` ajoute 26 cibles et leurs mutations. Ces contrôles locaux ne constituent pas RT-01–RT-20.
