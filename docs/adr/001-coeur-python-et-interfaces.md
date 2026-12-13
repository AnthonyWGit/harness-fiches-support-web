# 001 : Partager le cœur Python entre le terminal et le web

**Statut :** accepté

## Contexte

Le terminal applique déjà les règles d’accès aux fiches et exécute les appels d’outil du modèle. L’équipe support veut accéder aux mêmes procédures depuis un navigateur.

## Décision

Conserver la boucle de conversation et les accès aux fiches dans les modules Python existants. Le terminal et FastAPI sont deux adaptateurs du même cœur.

FastAPI sert la page et l’API depuis la même origine. Le client utilise du HTML sémantique, une feuille CSS et des modules JavaScript natifs. Les fonctions de rendu produisent des nœuds DOM à partir de données, sans requête réseau. Le balisage réutilisable est défini avec `<template>`.

## Conséquences

Un lancement suffit pour servir l’interface et son API. Il n’y a ni compilation front-end ni second serveur. Une interface plus étendue avec plusieurs vues partageant un état justifierait de réexaminer ce choix. La séparation du transport et du rendu facilite ce changement sans modifier le cœur Python.
