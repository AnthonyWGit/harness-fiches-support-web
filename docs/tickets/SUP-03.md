# SUP-03 : Afficher la réponse au fil de sa rédaction

**Demande de Nadia Ferrand, responsable du support**

> Pendant un appel client, attendre la réponse complète paraît long. Je veux lire le début de la réponse dès que l’assistant commence à l’écrire.

## Démarrer

La branche `depart-sup-03` du dépôt de diffusion ajoute l’[ADR 005](../adr/005-texte-mot-par-mot.md) et le mode flux du service simulé. Récupère-la dans ta branche de travail :

```sh
git remote add diffusion https://github.com/SIMPLON-DIST-DEVIA-P1-199833/harness-fiches-support-web.git
git fetch diffusion
git merge diffusion/depart-sup-03
```

`git remote add` n’est utile qu’une fois par clone. La fusion n’écrase pas ton travail de SUP-01 et SUP-02 : elle ajoute l’ADR et complète `assistant/service_simule.py`. Les tests existants passent toujours après la fusion.

## Périmètre

Applique l’ADR 005. Le serveur demande la réponse du modèle en flux et transmet chaque fragment de texte dans un événement `texte`, au fil de sa réception. Les appels d’outil restent des événements `appel` et `resultat`, émis une fois leurs arguments complets. L’événement `reponse` termine toujours le tour avec le texte complet.

Dans le fil, la réponse s’allonge à chaque fragment. Le Markdown est mis en forme pendant la rédaction, avec le même nettoyage qu’une réponse complète. Les lecteurs d’écran ne lisent pas chaque fragment : la réponse est annoncée une fois terminée. Le terminal affiche aussi la réponse au fil de sa rédaction.

## Critères d’acceptation

| Scénario avec le service simulé | Résultat observable |
| --- | --- |
| `Bonjour` | La réponse apparaît mot par mot, puis reste identique au texte de l’événement `reponse`. |
| `lis modifier-taux-tva.md` | L’appel `lire_fiche` apparaît avec ses arguments complets, puis la réponse s’écrit. |
| Une réponse avec une liste Markdown | La liste est mise en forme avant la fin de la réponse. |
| `panne` pendant le flux | L’erreur s’affiche. Le tour n’est pas ajouté à l’historique. |
| Lecteur d’écran | La réponse n’est annoncée qu’une fois complète. |

La demande de fusion inclut un test de reconstitution d’un appel d’outil fragmenté et les vérifications réalisées dans le navigateur.
