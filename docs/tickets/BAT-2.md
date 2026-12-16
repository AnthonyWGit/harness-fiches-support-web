# BAT-2 : Confirmer un écrasement depuis le navigateur

**Demande de Nadia Ferrand, responsable du support**

> Quand l’assistant veut remplacer une fiche existante, je veux décider moi-même depuis le navigateur, comme dans le terminal. Aujourd’hui, l’écrasement est toujours refusé.

## Périmètre

Applique l’[ADR 003](../adr/003-confirmation-ecrasement.md) en partant des événements de [BAT-1](BAT-1.md). Le flux SSE ne va que du serveur vers le navigateur : la décision arrive par une seconde requête.

1. Quand `ecrire_fiche` vise une fiche existante, le serveur enregistre une proposition liée à la conversation : nom, contenu proposé et état de la fiche au moment de la proposition. Le fichier reste inchangé. Le résultat renvoyé au modèle indique que la décision appartient à la personne.
2. Le flux transmet un événement `confirmation` avec `id` (identifiant de la proposition) et `nom`, après le résultat de l’appel.
3. `POST /api/conversations/{id}/propositions/{proposition}` reçoit `{ "decision": "ecraser" }` ou `{ "decision": "garder" }`. Le serveur vérifie que la fiche n’a pas changé depuis la proposition, applique la décision une seule fois et l’ajoute à l’historique de la conversation, sans interroger le modèle. Il renvoie le résultat en JSON.

Décris l’événement et la route dans le [contrat HTTP](../api.md). Dans le fil, la demande de confirmation nomme la fiche et propose deux boutons. Quand le serveur accepte la décision, les boutons disparaissent. Ajoute une ligne dans le fil, sous la réponse, qui nomme la fiche et indique si elle a été remplacée ou gardée. Garde le badge dans la ligne de l’appel. Le terminal garde sa confirmation interactive.

## Critères d’acceptation

| Scénario avec le service simulé | Résultat observable |
| --- | --- |
| `écris essai-brouillon.md` avec un nom disponible | La fiche est créée sans demande de confirmation. |
| La même demande, puis « Écraser » | La fiche contient le brouillon proposé. Le fil indique qu’elle a été remplacée. |
| La même demande, puis « Garder » | La fiche est inchangée. Le fil indique que la fiche a été gardée. |
| La fiche est modifiée sur disque avant la décision | La décision est refusée avec un `409` et la fiche n’est pas écrasée. |
| La même décision envoyée deux fois | La seconde reçoit un `409`. |
| Une proposition d’une autre conversation, ou inconnue | `404`. |
| Question suivante après la décision | L’historique transmis au modèle mentionne la décision. |
| Navigation au clavier | Le technicien atteint les deux boutons et décide sans souris. |

La demande de fusion inclut les tests de la route de décision et les vérifications réalisées dans le navigateur.
