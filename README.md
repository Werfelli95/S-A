# Documentation Complète - Plateforme Stage & Alternance

## Introduction
Ce fichier résume l'intégralité du travail réalisé, les choix techniques, et le guide d'utilisation de la plateforme.

## 🎯 Objectifs Réalisés
- **Centralisation** : Base de données unique pour offres et candidatures.
- **Roles** : Espaces distincts pour Étudiants et Entreprises.
- **Fonctionnalités** :
    - Authentification sécurisée (JWT).
    - CRUD Offres (Entreprise).
    - Recherche et Filtres (Étudiant).
    - Candidature avec Upload de CV (PDF).
    - Gestion des statuts (Accepté/Refusé).

## 🛠️ Architecture & Technologies
Le projet est structuré en deux parties : **Client** (Frontend) et **Server** (Backend).

### Backend (Node.js + Express)
- **Structure** : MVC (Model-View-Controller).
- **Base de données** : PostgreSQL.
    - Table `users` : Gestion des comptes.
    - Table `offers` : Les offres de stage.
    - Table `applications` : Les liens entre étudiants et offres.
- **Sécurité** :
    - Mots de passe hashés avec `bcrypt`.
    - Tokens `JWT` pour les sessions.
- **Fichiers** : Upload des CVs via `multer` dans le dossier `uploads/`.

### Frontend (React + Vite)
- **Design** : Interface moderne "Glassmorphism" avec CSS pur (Variables CSS).
- **Navigation** : `react-router-dom` pour le SPA (Single Page Application).
- **État** : `AuthContext` pour gérer la session utilisateur globalement.
- **Communication** : `axios` pour les requêtes API.

## 🚀 Guide d'Installation

### 1. Pré-requis
- Node.js installé.
- PostgreSQL installé et lancé (Mot de passe configuré sur `1995` ou modifiable dans `.env`).

### 2. Démarrage du Backend
```bash
cd server
npm install
node src/init_db.js  # À lancer une seule fois pour créer la BDD
npm run dev          # Lance le serveur sur http://localhost:5000
```

### 3. Démarrage du Frontend
```bash
cd client
npm install
npm run dev          # Lance le client sur http://localhost:5173
```

## 📖 Guide Utilisateur

### Pour une Entreprise
1. Cliquez sur **Inscription** et choisissez le rôle "Entreprise".
2. Connectez-vous.
3. Allez dans **Mon Espace**.
4. Cliquez sur "Nouvelle Offre" pour publier.
5. Cliquez sur "Candidatures Reçues" pour voir les étudiants qui ont postulé, télécharger leur CV, et changer leur statut (Accepter/Refuser).

### Pour un Étudiant
1. Inscrivez-vous en tant qu'"Étudiant".
2. Sur la page d'accueil ou "Offres", cherchez par domaine ou type.
3. Cliquez sur **Postuler** sur une offre intéressante.
4. Uploadez votre CV (PDF).
5. Suivez l'état de vos demandes dans **Mes Candidatures**.

## 📝 Journal des Modifications
- **27/01/2026** : 
    - Initialisation du projet (React/Node/Postgres).
    - Mise en place de l'authentification.
    - Création de la base de données `stage_db`.
    - Développement du Dashboard Entreprise.
    - Développement de la recherche Étudiant.
    - Intégration du système de fichiers pour CVs.
