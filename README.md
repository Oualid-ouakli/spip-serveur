# Spip - Serveur API

Petit serveur pour partager les parcours entre utilisateurs.
Stack : Node.js + Express + SQLite.

## Installation (une seule fois)

1. Ouvre un terminal dans ce dossier `spip-serveur`.
2. Installe les dépendances :

   npm install

## Démarrer le serveur

   npm start

Tu verras :

   Serveur Spip demarre
   Local : http://localhost:3000

Laisse ce terminal ouvert pendant que tu utilises l'app.

## Trouver ton IP locale (pour que le téléphone se connecte)

Sur Windows, dans un autre terminal :

   ipconfig

Cherche la ligne "Adresse IPv4" (ex. 192.168.1.42).
C'est cette adresse que l'app mobile utilisera : http://192.168.1.42:3000

Le téléphone et le PC doivent être sur le MÊME réseau Wi-Fi.

## Les routes disponibles

- GET    /parcours       -> liste tous les parcours partagés
- GET    /parcours/:id   -> un parcours précis
- POST   /parcours       -> publier un nouveau parcours
- DELETE /parcours/:id   -> supprimer un parcours

## La base de données

Un fichier `spip.db` est créé automatiquement au premier lancement.
Pour repartir de zéro, supprime ce fichier.
