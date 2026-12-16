# BAT-1 : Montrer les appels d’outil pendant le tour

**Demande de Nadia Ferrand, responsable du support**

> Quand l’assistant travaille, je veux voir quelles fiches il consulte ou enregistre, au moment où il le fait, et ce qui a été refusé. Je ne veux pas le déduire de sa réponse.

## Périmètre

Le flux d’événements de la route des questions transmet déjà la réponse finale ([ADR 004](../adr/004-evenements-du-tour-en-sse.md)). Ajoute deux types d’événements, produits par `conversation.poser` au moment où la boucle les rencontre :

| Type | Données | Quand |
| --- | --- | --- |
| `appel` | `id`, `outil`, `arguments` | Le modèle demande un outil, avant son exécution. `arguments` est un objet, ou le texte brut s’il n’est pas du JSON valide. |
| `resultat` | `id`, `outil`, `statut`, `resultat` | Après l’exécution ou le refus. `statut` vaut `execute` ou `refuse`. `resultat` est le texte renvoyé au modèle. |

`id` relie un résultat à son appel. Décris ces événements dans le [contrat HTTP](../api.md). Une fiche jointe depuis le formulaire n’est pas un appel d’outil.

Dans le fil, chaque appel apparaît entre la question et la réponse, dans l’ordre de la boucle. Il indique l’outil, la fiche quand elle est connue et son état : en cours, exécuté ou refusé. Les arguments et le résultat renvoyé au modèle se déplient au clavier comme à la souris. Le terminal affiche aussi chaque appel et son résultat. Aucun événement ne transmet la configuration du service ni la clé.

## Par où commencer

Dans `assistant/conversation.py`, repère le `yield` qui transmet la réponse finale au code qui parcourt `poser`. Essaie ce petit exemple en Python :

```python
def suivre():
    yield "Avant"
    print("Je fais le travail")
    yield "Après"

for message in suivre():
    print(message)
```

La boucle affiche « Avant » avant que la fonction ne reprenne et affiche « Je fais le travail ». Avec `return`, la fonction s’arrêterait à la première valeur.

1. Dans `poser`, ajoute les deux événements autour de l’exécution de l’outil. Pour `lis modifier-taux-tva.md`, vérifie l’ordre dans la réponse de la requête SSE, dans l’onglet Réseau du navigateur : `appel`, `resultat`, `reponse`.
2. Dans `web/app.js`, commence par afficher le nom de l’outil quand `appel` arrive. Complète la même ligne quand `resultat` arrive.
3. Dans `assistant/interface.py`, traite ces événements pour les afficher aussi dans le terminal.

## Critères d’acceptation

| Scénario avec le service simulé | Résultat observable |
| --- | --- |
| `lis modifier-taux-tva.md` | L’appel `lire_fiche` apparaît exécuté pendant que la réponse se prépare. Son détail montre le contenu de la fiche transmis au modèle. |
| `écris essai-brouillon.md` avec un nom disponible | L’appel `ecrire_fiche` apparaît exécuté et le fichier existe. |
| La même demande alors que la fiche existe déjà | L’appel apparaît refusé avec le motif. Le fichier est inchangé. |
| `lis fiche-absente.md` | La lecture apparaît refusée et non exécutée. |
| `invalide` | L’appel apparaît refusé. Son détail montre les arguments mal formés. |
| Une question sans appel d’outil | Seule la réponse apparaît dans le fil. |
| `boucle` | Les appels apparaissent un à un, puis l’erreur de limite. |
| Navigation au clavier | Le technicien envoie une question et déplie le détail d’un refus sans souris. |

Le service simulé marque une pause avant chaque réponse (`SIMULE_PAUSE_S`, 0,6 s par défaut) : l’ordre d’arrivée se voit à l’œil. La demande de fusion inclut des tests de `poser` et du flux SSE basés sur le service simulé, ainsi que les vérifications réalisées dans le navigateur. La confirmation d’un écrasement dans le navigateur relève de [BAT-2](BAT-2.md).
