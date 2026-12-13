# 002 : Garder l’historique côté serveur

**Statut :** accepté

## Contexte

Un tour peut nécessiter plusieurs appels au modèle et plusieurs opérations sur les fiches. Le navigateur n’a pas besoin du format interne du fournisseur pour afficher la réponse.

## Décision

Le navigateur envoie une question, le nom éventuel d’une fiche et l’identifiant de la conversation. Le serveur garde en mémoire les messages et les résultats des outils. Il transmet au navigateur les événements du tour, décrits dans l’[ADR 004](004-evenements-du-tour-en-sse.md).

Les actions visibles proviennent de l’exécution côté serveur. Elles sont distinctes du texte généré par le modèle.

## Conséquences

Le navigateur n’expose ni la configuration du fournisseur ni l’historique interne. Un redémarrage efface les conversations. La persistance et le partage entre plusieurs processus ne font pas partie de cette version.
