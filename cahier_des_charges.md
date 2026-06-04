# Cahier des Charges (Specification Sheet) — DevDiscuss

## 1. Présentation du Projet
**DevDiscuss** est une plateforme web moderne d'entraide et de discussion conçue spécifiquement pour les développeurs. Elle combine la rigueur et la structure des plateformes de Questions/Réponses (type *StackOverflow*) avec la convivialité et la flexibilité des forums communautaires thématiques (type *Reddit*).

### 1.1 Objectifs
- **Partage de connaissances** : Permettre aux développeurs de poser des questions techniques et d'obtenir des réponses fiables.
- **Échanges thématiques** : Offrir des espaces de discussion (communautés) par technologies ou sujets (ex. React, Python, DevOps, Carrière).
- **Expérience utilisateur premium** : Proposer une interface fluide, réactive, avec support natif du mode sombre (Dark Mode) et éditeur Markdown complet.

---

## 2. Acteurs du Système
Le système identifie trois rôles principaux :
1. **Visiteur (Guest)** : Utilisateur anonyme. Peut consulter le contenu public mais a des droits d'action limités.
2. **Membre (Member)** : Utilisateur authentifié. Cœur de la plateforme, il contribue au contenu.
3. **Modérateur (Moderator)** : Utilisateur ayant des privilèges élevés pour assurer la qualité du contenu et le respect des règles de la communauté.

---

## 3. Spécifications Fonctionnelles (Use Cases)

### 3.1 Pour le Visiteur (Guest)
- **Consulter le contenu** : Parcourir les posts (Q&A et discussions) et les communautés publiques.
- **Recherche & Filtrage** : Rechercher des posts par mots-clés, filtrer par tags ou par communauté.
- **Authentification** : S'inscrire (créer un compte) ou se connecter.

### 3.2 Pour le Membre (Member)
- **Gestion du Profil** : Modifier ses informations de profil (avatar, bio, nom).
- **Module Questions & Réponses (Q&A)** :
  - Poser une question technique (incluant du code et du Markdown).
  - Répondre à une question.
  - Accepter une réponse comme étant la solution officielle (uniquement l'auteur de la question).
- **Module Forums & Discussions** :
  - Créer un post de discussion générale (partage de liens, média, ou texte libre).
  - Ajouter des commentaires imbriqués (réponses aux commentaires) sur les discussions.
- **Interactions & Social** :
  - Voter pour ou contre (Upvote/Downvote) un post ou un commentaire.
  - Rejoindre ou quitter une communauté.
  - S'abonner à des tags spécifiques pour personnaliser son fil d'actualité.
- **Notifications** : Recevoir des notifications en temps réel lors de réponses à ses posts ou de mentions.

### 3.3 Pour le Modérateur (Moderator)
- **Modération du Contenu** : Supprimer ou verrouiller des posts inappropriés ou hors-sujet.
- **Gestion des Utilisateurs** : Avertir ou bannir temporairement/définitivement un membre enfreignant les règles.
- **Gestion des Communautés** : Créer de nouvelles communautés thématiques et définir/modifier leurs règles.

---

## 4. Spécifications Techniques

### 4.1 Architecture logicielle
La plateforme repose sur une architecture découplée (Client/Serveur) :
- **Frontend** : Application monopage (SPA) ou avec rendu serveur (SSR) moderne utilisant React/Next.js.
- **Backend** : API RESTful construite avec Node.js (Express ou NestJS).
- **Base de Données** : MySQL (Relationnel) — choix technique idéal pour garantir l'intégrité des données et modéliser des relations complexes.

### 4.2 Modèle de Données Principal (MySQL)
- **Users** : `id`, `username`, `email`, `password`, `createdAt`.
- **Posts** : `id`, `authorId` (FK), `communityId` (FK), `type` ("qa" | "discussion"), `title`, `body`, `tags` (array/json), `flair`, `upvotes`, `downvotes`, `isAccepted`, `acceptedAnswerId`, `createdAt`.
- **Comments** : `id`, `postId` (FK), `authorId` (FK), `parentId` (FK - pour l'imbrication), `body`, `upvotes`, `downvotes`, `depth`, `createdAt`.
- **Communities** : `id`, `name`, `slug`, `description`, `moderatorId` (FK), `rules` (json), `memberCount`, `createdAt`.
- **Votes** : `id`, `userId` (FK), `targetId` (FK), `targetType` ("post" | "comment"), `value` (1 | -1), `createdAt`.

---

## 5. Exigences Non-Fonctionnelles
- **Performance** : Chargement initial rapide et temps de réponse des API inférieur à 200ms.
- **Sécurité** : 
  - Hachage sécurisé des mots de passe (ex. bcrypt).
  - Authentification sécurisée via JWT (JSON Web Tokens).
  - Protection contre les failles courantes (injections, XSS, CSRF).
- **Interface Utilisateur (UI/UX)** : Responsive Design (adapté aux mobiles, tablettes et ordinateurs), animations fluides de vote, et thème sombre automatique en fonction des préférences système.
