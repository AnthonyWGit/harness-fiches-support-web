# 003 : Refuser les écrasements depuis le web sans décision explicite

**Statut :** accepté

## Contexte

Le terminal peut attendre une confirmation au milieu d’un appel d’outil. Dans le navigateur, la décision de la personne doit arriver dans une autre requête HTTP.

## Décision

La WebUI autorise la création d’une fiche, mais refuse l’écrasement d’une fiche existante. Le terminal conserve sa confirmation interactive.

Si une confirmation web est ajoutée, la première requête enregistrera une proposition exacte côté serveur. Une seconde requête acceptera ou annulera cette proposition, sans relancer la question au modèle. Le serveur liera la proposition à la conversation, recontrôlera la fiche avant d’écrire et n’appliquera la décision qu’une fois.
