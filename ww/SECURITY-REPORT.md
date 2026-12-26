# Security Review — INFOPHONE

- **Date :** 2026-12-26
- **Candidat :** 246 384 octets
- **SHA-256 :** `56b766536b5b5508817888faa02113c9bb66ca78bea574c8a8ecba662735353e`
- **Verdict local :** contrôles défensifs et fixtures PASS
- **Acceptation Blogger / pentest / audit de confidentialité production :** NON EFFECTUÉS

## 1. Périmètre et modèle de menaces

Revue du XML, des harnais et des données locales sous `ww/`. Les acteurs considérés sont :

1. **Flux et stockage potentiellement altérés** : JSON Blogger, valeurs `localStorage`, chaînes de recherche et message de contact ;
2. **Visiteur** : clavier, presse-papiers, préférences et navigation ;
3. **Auteur administrateur et Blogger** : contenu natif de confiance, includables, commentaires et en-têtes de réponse ;
4. **Destinations externes** : Google Fonts, WhatsApp et réseaux de partage, uniquement dans les cas documentés.

Ce n’est ni un test d’intrusion, ni un audit du code propriétaire Blogger, ni une évaluation juridique RGPD. Les commentaires, le HTML des articles et les en-têtes réellement servis doivent être revus sur staging.

## 2. Contrôles vérifiés

| Risque | Contrôle dans le candidat | Preuve courante |
|---|---|---|
| XSS via flux/titres/extraits | Conversion en texte, création DOM et `textContent` ; aucun `innerHTML`, `outerHTML`, `document.write` | 191 contrôles statiques, 153 assertions DOM, charges XSS dans Chromium |
| Exécution de code dynamique | Aucun `eval`, `new Function`, script externe ou `window.open` | Audit statique et syntaxe des trois scripts |
| URL dangereuse ou cross-origin | Allowlist HTTP(S), origine courante/canonical Blogger, refus des identifiants et des schémas actifs | Tests `javascript:`, origine étrangère, fixtures de flux |
| Injection dans le message WhatsApp | Longueur 10–1 000, `URLSearchParams`, origine/hôte/chemin fixes revérifiés | Test Chromium : HTML encodé, hôte `wa.me`, aucun envoi automatique |
| Reverse tabnabbing | `noopener noreferrer` sur les nouveaux onglets statiques ; `nofollow` sur partage | Contrôle de toutes les ancres `target='_blank'` |
| Stockage corrompu ou hostile | Types validés, URLs revérifiées, titres convertis en texte, limites et collections à prototype nul | Tests DOM/Chromium, rechargement, déduplication et effacement |
| Déni de service limité côté parsing | 50 résultats, scan borné, texte tronqué, une extraction texte par entrée, recherche obsolète ignorée | Audit statique et tests de flux |
| Fuite du message de contact | Aucun stockage par ce code, aucun fetch de contact, aucun envoi avant clic de révision | Test Chromium des clés locales et des requêtes |
| Dépendance à un backend | Aucun Firebase, Apps Script, API d’IA, annonceur ou framework ajouté | Inventaire statique ; emplacement de monétisation vide |
| Divulgation de secrets | Scan à motifs avec sortie masquée sur l’arbre de travail `ww/` | Zéro résultat au moment du scan ; limites en section 6 |

Les fixtures XSS sont synthétiques. Leur non-exécution ne garantit pas la sécurité de futurs contenus auteurs ou d’une compromission Blogger.

## 3. Données et destinations

### Stockage navigateur

Seules les clés `ip_theme`, `ip_lang`, `ip_a11y_v1`, `ip_bookmarks_v1` et `ip_history_v1` sont utilisées. Les favoris (100 maximum) et l’historique (50 maximum) contiennent des titres et URLs, pas les corps d’articles. Ils restent dans le profil du navigateur et sont visibles par toute personne utilisant ce profil. Les boutons d’effacement et la réinitialisation accessibilité sont fournis.

Le texte de confidentialité du formulaire a été corrigé : **le formulaire ne stocke pas le message**, tandis que le thème conserve bien les préférences et la bibliothèque locales décrites ci-dessus. WhatsApp applique ses propres règles après ouverture du lien.

### Réseau

- Recherche/suggestions : GET de flux publics sur la même origine, `credentials="same-origin"`, réponse JSON validée. Le caractère public et le comportement avec cookies Blogger doivent être confirmés sur staging.
- Polices : requête vers Google Fonts avec `display=swap` et replis système. Cela peut exposer l’adresse IP et des métadonnées de requête à Google ; supprimer cette dépendance si la politique du site l’exige.
- WhatsApp/partage : navigation externe à l’initiative du visiteur. Aucun message WhatsApp n’a été envoyé pendant les tests.
- Images, commentaires, flux et métadonnées natifs : dépendances Blogger à inventorier sur le HTML et le réseau réels.

Le harnais bloque les requêtes externes et n’observe aucune requête inattendue dans la fixture. Ce résultat ne décrit pas le réseau de production.

## 4. Contenus natifs et privilèges

`data:post.body` et les widgets HTML d’administration sont délibérément rendus comme contenu Blogger. Ils doivent être considérés comme de confiance : un auteur capable d’injecter du HTML actif peut modifier la page dans les limites de Blogger. Ne pas donner un accès d’administration à un acteur non fiable et vérifier la neutralisation du HTML par Blogger sur staging.

`commentPicker`, l’authentification, la modération, les réponses et la suppression sont délégués à Blogger. Ils ne sont pas testés localement. Aucune gestion propre de session ou de mot de passe n’a été ajoutée.

## 5. Risques résiduels et actions requises

| Risque résiduel | Action avant production |
|---|---|
| `InvalidVariableException` historique non retestée | Exécuter RT-01 avec le hash exact et consigner le message Blogger |
| includables/dictionnaires natifs non résolus localement | RT-02–RT-07 et RT-13–RT-17 sur staging |
| Pas de CSP définie par ce XML ; scripts inline nécessaires | Inspecter les en-têtes Blogger ; ne pas ajouter une meta CSP laxiste qui donnerait un faux sentiment de protection |
| HTTP(S) accepté par l’allowlist selon l’origine | Imposer HTTPS sur le domaine final et vérifier canonical/partage en RT-16–RT-18 |
| Google Fonts et services externes | Revue réseau/confidentialité et fonctionnement hors ligne sur staging |
| Historique local sur appareil partagé | Informer les utilisateurs et tester les effacements en RT-19/RT-20 |
| Navigateurs anciens et APIs absentes | Tester les cibles supportées ; les replis ne prouvent pas toutes les combinaisons |
| Scanner de secrets limité | Utiliser un scanner dédié et revoir l’historique si des identifiants secrets ont pu être introduits |

## 6. Scan de secrets et limites de preuve

Commande reproductible :

```sh
python3 ww/tests/secret_scan.py /tmp/infophone-secret-scan.json
```

Le scan courant couvre **24 fichiers texte** de l’arbre de travail `ww/`, sans résultat ni erreur de lecture. Il affiche uniquement fichier/ligne/règle et recherche quelques formes de clés privées, jetons et identifiants secrets assignés. Gitleaks et TruffleHog n’étaient pas disponibles. **Zéro correspondance ne prouve pas l’absence de secrets** : pas de détection d’entropie, pas d’historique Git, pas de fichiers externes/ignorés et pas de scanner dédié.

`blogger-hbs` 0.0.12 effectue une validation syntaxique expérimentale, pas la sécurité. axe vérifie des règles d’accessibilité, pas les vulnérabilités. Les rapports locaux liés au hash sont dans `tests/LAST-RUN.json`.

## 7. Conclusion

Aucun défaut XSS reproductible n’a été observé dans les fixtures testées et les contrôles défensifs courants passent. Le texte de confidentialité est désormais exact. **La revue sécurité locale n’autorise pas le déploiement** : staging autorisé, revue des en-têtes/contenus natifs et RT-01–RT-20 restent requis.
