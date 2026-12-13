# 005 : Transmettre le texte du modèle mot par mot

**Statut :** accepté

## Contexte

Avec l’[ADR 004](004-evenements-du-tour-en-sse.md), le serveur reçoit chaque message du modèle en entier, puis transmet les événements du tour. Une réponse longue reste invisible pendant plusieurs secondes.

Le service peut renvoyer sa réponse en fragments : avec `stream=True`, `client.chat.completions.create` renvoie un objet à parcourir avec `for` plutôt qu’un message complet. Chaque fragment porte un `delta` : un morceau de texte dans `delta.content`, ou un morceau d’appel d’outil dans `delta.tool_calls`. Le dernier fragment porte `finish_reason`.

Un appel d’outil arrive lui aussi en morceaux. Seul son premier fragment porte `id` et `function.name`. Les suivants ne portent que `index`, la position de l’appel dans le message, et un morceau de `function.arguments`. Les arguments ne forment un JSON valide qu’une fois tous les morceaux réunis.

```text
delta.tool_calls = [{index: 0, id: "appel-1", function: {name: "lire_fiche", arguments: ""}}]
delta.tool_calls = [{index: 0, function: {arguments: "{\"nom\": \"mod"}}]
delta.tool_calls = [{index: 0, function: {arguments: "ifier-taux-t"}}]
delta.tool_calls = [{index: 0, function: {arguments: "va.md\"}"}}]
finish_reason = "tool_calls"
```

## Décision

Le serveur demande chaque réponse du modèle avec `stream=True`.

- Chaque morceau de `delta.content` devient aussitôt un événement `texte`, dont le champ `fragment` contient le morceau reçu.
- Les morceaux d’appel d’outil sont réunis par `index`. Un appel n’est émis en événement `appel`, puis exécuté, qu’une fois le fragment `finish_reason` reçu : ses arguments sont alors complets.
- Le message ajouté à l’historique est reconstitué à partir des fragments : même texte et mêmes appels d’outil qu’une réponse complète.
- L’événement `reponse` termine toujours le tour, avec le texte complet. Les clients qui ignorent `texte` continuent de fonctionner.

```mermaid
sequenceDiagram
    participant W as WebUI
    participant S as Serveur (harness)
    participant M as LiteLLM et modèle
    W->>S: POST /questions
    S-->>W: 200, en-têtes text/event-stream
    S->>M: messages, outils, stream=True
    M-->>S: fragments d’un appel d’outil
    Note over S: réunit les arguments par index
    M-->>S: finish_reason = tool_calls
    S-->>W: event: appel
    Note over S: exécute l’outil
    S-->>W: event: resultat
    S->>M: messages, résultat de l’outil, stream=True
    loop chaque morceau de texte
        M-->>S: delta.content
        S-->>W: event: texte
    end
    M-->>S: finish_reason = stop
    S-->>W: event: reponse
```

Dans la WebUI, la réponse est remise en forme à chaque fragment : le texte reçu jusque-là passe par marked puis DOMPurify, comme une réponse complète. Le message reste en `aria-busy="true"` jusqu’à l’événement `reponse` : les lecteurs d’écran annoncent la réponse une fois terminée, pas chaque mot. L’événement `reponse` remplace le texte affiché par le texte complet.

Le terminal remet aussi en forme la réponse à chaque fragment. Il arrête cet affichage avant un appel d’outil, qui peut demander une confirmation.

## Conséquences

La personne lit le début de la réponse pendant que le modèle l’écrit. Le Markdown incomplet peut s’afficher brièvement de façon imparfaite, par exemple un `**` encore ouvert : le fragment suivant corrige l’affichage.

Une erreur pendant le texte arrive après des fragments déjà affichés. Le tour reste hors de l’historique, comme avec l’ADR 004. Les fragments affichés restent visibles avec le message d’erreur.

Le service simulé fournit aussi ce mode : avec `stream=True`, il envoie son texte mot par mot et les arguments d’un appel d’outil en morceaux de 12 caractères, séparés par `SIMULE_PAUSE_FRAGMENT_S` secondes.
