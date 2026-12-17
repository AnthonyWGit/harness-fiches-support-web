# Contrat HTTP

La page et l’API sont servies depuis la même origine. Les demandes envoyées à l’API sont en JSON.

| Méthode et route | Résultat |
| --- | --- |
| `GET /api/fiches` | `200` : liste triée des noms de fiches disponibles, en JSON. |
| `POST /api/conversations` | `201` : objet JSON `{ "id": "…" }` pour une nouvelle conversation. |
| `POST /api/conversations/{id}/questions` | `200` : flux `text/event-stream` des événements du tour. |

## Poser une question

Corps de la demande :

```json
{ "question": "Comment corriger le taux de TVA ?", "fiche": "modifier-taux-tva.md" }
```

`fiche` est facultatif et accepte `null`. Avant l’ouverture du flux, une fiche jointe refusée produit un `400`, une conversation inconnue un `404` et un corps de requête invalide un `422`. Ces erreurs sont en JSON, avec leur message dans `detail`.

## Événements du tour

Chaque événement comporte une ligne `event:` avec son type, une ligne `data:` avec un objet JSON, puis une ligne vide. Le champ `type` de l’objet répète le type de l’événement.

| Type | Données | Quand |
| --- | --- | --- |
| `appel` | `id`, `outil`, `arguments` : l’identifiant de l’appel, le nom de l’outil demandé (`lire_fiche` ou `ecrire_fiche`) et ses arguments. `arguments` est un objet JSON, ou le texte brut si le JSON n’est pas valide. | Le modèle demande un outil, avant son exécution. |
| `resultat` | `id`, `outil`, `statut`, `resultat` : le même identifiant que l’appel, le nom de l’outil, `execute` ou `refuse`, et le texte renvoyé au modèle (contenu de la fiche, confirmation d’enregistrement ou motif du refus). | Après l’exécution ou le refus de l’outil. |
| `reponse` | `texte` : réponse du modèle, en Markdown | Fin du tour. Le tour est ajouté à l’historique. |
| `erreur` | `message` : explication pour la personne | Le service d’IA n’a pas répondu ou la limite d’appels d’outil est atteinte. Le tour n’est pas ajouté à l’historique. |

```text
event: appel
data: {"type": "appel", "id": "appel-1", "outil": "lire_fiche", "arguments": {"nom": "modifier-taux-tva.md"}}

event: resultat
data: {"type": "resultat", "id": "appel-1", "outil": "lire_fiche", "statut": "execute", "resultat": "# Modifier le taux de TVA\n…"}

event: reponse
data: {"type": "reponse", "texte": "Consulte la fiche modifier-taux-tva.md."}

```

L’`id` relie chaque `resultat` à son `appel`. Un tour peut contenir plusieurs couples `appel`/`resultat`, dans l’ordre de la boucle, avant le `reponse` ou l’`erreur` final. Une fiche jointe depuis le formulaire (`fiche`) n’est pas un appel d’outil et ne produit aucun de ces événements. Aucun événement ne transmet la configuration du service ni la clé.

Le flux se termine après `reponse` ou `erreur`. Un refus lors d’un appel d’outil fait partie du tour et ne produit pas d’erreur à lui seul. Une erreur ne garantit pas qu’aucune fiche n’a été créée avant l’arrêt. Le client ne renvoie pas automatiquement la demande.
