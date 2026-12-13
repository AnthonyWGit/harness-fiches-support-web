# 004 : Transmettre les événements du tour en SSE

**Statut :** accepté

## Contexte

Trois programmes participent à un tour de conversation :

```mermaid
flowchart LR
    W["WebUI<br>navigateur"] -- "question (POST)" --> S["Serveur (harness)<br>FastAPI et cœur Python"]
    S -- "événements SSE" --> W
    S -- "messages et outils" --> L["LiteLLM<br>passerelle"]
    L --> M["Modèle"]
    M --> L
    L -- "texte ou appels d’outil" --> S
    S -- "lit et écrit" --> F[("fiches/")]
```

Le modèle n’accède jamais aux fiches. Il demande un appel d’outil : le serveur vérifie la demande, l’exécute et renvoie le résultat au modèle. Un tour comprend un ou plusieurs appels au modèle, séparés par des appels d’outil, et dure plusieurs secondes. Une réponse JSON envoyée à la fin du tour cacherait cette boucle à la personne qui attend.

## Décision

La route des questions répond en `text/event-stream` (Server-Sent Events). Chaque événement occupe un bloc de texte terminé par une ligne vide :

```text
event: reponse
data: {"type": "reponse", "texte": "Consulte la fiche modifier-taux-tva.md."}

```

`conversation.poser` est un générateur partagé par les deux interfaces. Il produit un événement dès que la boucle en dispose. FastAPI écrit chaque événement dans la réponse HTTP. Le terminal les affiche dans sa boucle `for`.

Le navigateur envoie la question avec `fetch` en `POST`, puis lit le corps de la réponse au fur et à mesure. `EventSource`, l’API du navigateur dédiée à SSE, n’envoie que des requêtes `GET` sans corps : elle ne convient pas.

```mermaid
sequenceDiagram
    participant W as WebUI
    participant S as Serveur (harness)
    participant M as LiteLLM et modèle
    W->>S: POST /questions
    Note over S: vérifie la question et la fiche jointe
    S-->>W: 200, en-têtes text/event-stream
    S->>M: messages et définitions des outils
    M-->>S: appel d’outil lire_fiche
    Note over S: exécute l’outil dans les limites fixées
    S->>M: messages et résultat de l’outil
    M-->>S: texte de la réponse
    S-->>W: event: reponse
    Note over W,S: fin du flux, la connexion se ferme
```

Les erreurs détectées avant le flux gardent leur statut HTTP. Une fois le statut `200` envoyé, une erreur devient un événement `erreur` et le serveur ferme le flux. Le dernier événement d’un tour est `reponse` ou `erreur`. Un tour interrompu n’est pas ajouté à l’historique.

Chaque nouveau type d’événement commence par une donnée produite côté serveur, puis il est décrit dans le [contrat HTTP](../api.md). Le client ignore les types qu’il ne reconnaît pas.

## Conséquences

La boucle peut être montrée en direct sans changer de serveur ni ajouter de protocole. Le flux va uniquement du serveur vers le navigateur : une décision de la personne, comme confirmer un écrasement, passe par une autre requête. SSE transporte les événements, mais ne découpe pas la réponse du modèle en mots : le serveur reçoit encore un message complet du modèle.

Un tour ne garantit pas qu’aucune fiche n’a été créée avant une erreur. Le client ne renvoie pas automatiquement une demande interrompue.
