# DevDiscuss - Plateforme d'Entraide pour Développeurs

![DevDiscuss Logo](https://via.placeholder.com/150)

**DevDiscuss** est une plateforme web hybride combinant la rigueur des questions-réponses techniques (style Stack Overflow) avec la flexibilité des discussions communautaires (style Reddit), conçue spécifiquement pour les développeurs.

---

## 📋 Table des Matières

- [Présentation](#présentation)
- [Fonctionnalités](#fonctionnalités)
- [Architecture Technique](#architecture-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement](#lancement)
- [API Documentation](#api-documentation)
- [Développement](#développement)
- [Tests](#tests)
- [Déploiement](#déploiement)
- [Contribution](#contribution)
- [Licence](#licence)

---

## 🎯 Présentation

DevDiscuss permet aux développeurs de :
- Poser des questions techniques et recevoir des réponses
- Participer à des discussions thématiques
- Rejoindre des communautés par technologie ou sujet
- Voter pour le contenu pertinent
- Gérer leur profil et leur réputation
- Bénéficier d'un système de gamification

**Projet de Fin d'Études (PFE)** - OFPPT - 2ème Année Développement Full Stack

---

## ✨ Fonctionnalités

### Pour les Visiteurs
- 📖 Consultation du contenu public
- 🔍 Recherche et filtrage de posts
- 🔐 Inscription et connexion

### Pour les Membres
- 👤 Gestion du profil (avatar, bio, nom)
- ❓ Module Q&A :
  - Poser des questions techniques
  - Répondre avec éditeur Markdown
  - Accepter une réponse comme solution
- 💬 Module Discussions :
  - Créer des posts de discussion
  - Commentaires imbriqués
- 🎯 Interactions sociales :
  - Vote (upvote/downvote)
  - Rejoindre/quitter des communautés
  - S'abonner aux tags
- 🔔 Notifications en temps réel

### Pour les Modérateurs
- 🛡️ Modération du contenu
- 👥 Gestion des utilisateurs
- 🏛️ Gestion des communautés

---

## 🏗️ Architecture Technique

### Frontend
- **React 19** : Framework UI moderne
- **Vite 8** : Build tool ultra-rapide
- **Redux Toolkit** : Gestion d'état
- **React Router DOM** : Routing
- **Lucide React** : Icônes professionnelles
- **React Hot Toast** : Notifications

### Backend
- **Laravel 11** : Framework PHP
- **PHP 8.2+** : Langage backend
- **MySQL** : Base de données relationnelle
- **Laravel Sanctum** : Authentification JWT
- **API RESTful** : Architecture d'API

### Base de Données
- **MySQL** : Base de données relationnelle robuste et performante
- Collections : Users, Posts, Comments, Communities, Votes, Notifications

---

## 📦 Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- **Node.js** (v18 ou supérieur)
- **npm** ou **yarn**
- **PHP** (v8.2 ou supérieur)
- **Composer**
- **MySQL** : (v8.0 ou supérieur)
- **Git**

---

## 🚀 Installation

### 1. Cloner le Repository

```bash
git clone https://github.com/votre-username/devdiscuss.git
cd devdiscuss
```

### 2. Installer le Backend (Laravel)

```bash
cd devdiscuss-api

# Installer les dépendances PHP
composer install

# Copier le fichier d'environnement
cp .env.example .env

# Générer la clé d'application
php artisan key:generate
```

### 3. Installer le Frontend (React)

```bash
cd ../devdiscuss-client

# Installer les dépendances Node
npm install
```

### 4. Configurer MySQL

Assurez-vous que MySQL est en cours d'exécution :

```bash
# Sur Windows (avec XAMPP/WAMP par exemple)
net start mysql

# Sur macOS/Linux
sudo systemctl start mysql
```

---

## ⚙️ Configuration

### Backend (.env)

```env
APP_NAME=DevDiscuss
APP_ENV=local
APP_KEY=votre-clé-générée
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=devdiscuss

# Configuration JWT
JWT_SECRET=votre-secret-jet
JWT_TTL=1440
```

### Frontend (src/api/index.js)

```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

---

## 🎮 Lancement

### Démarrer le Backend

```bash
cd devdiscuss-api
php artisan serve
```

Le backend sera accessible sur `http://localhost:8000`

### Démarrer le Frontend

```bash
cd devdiscuss-client
npm run dev
```

Le frontend sera accessible sur `http://localhost:5173`

### Lancement Simultané (Optionnel)

Utilisez le script fourni :

```bash
# Sur Windows
.\start-devdiscuss.ps1

# Sur Linux/Mac
./start-devdiscuss.sh
```

---

## 📚 API Documentation

### Authentification

#### POST /api/register
Inscription d'un nouvel utilisateur

```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### POST /api/login
Connexion d'un utilisateur

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response :**
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com"
  }
}
```

### Posts

#### GET /api/posts
Récupérer tous les posts

#### GET /api/posts/{id}
Récupérer un post spécifique

#### POST /api/posts
Créer un nouveau post (authentifié)

```json
{
  "title": "Comment utiliser React Hooks?",
  "body": "Je veux comprendre comment...",
  "type": "qa",
  "tags": ["react", "hooks"],
  "community_id": 1
}
```

#### PUT /api/posts/{id}
Modifier un post (auteur uniquement)

#### DELETE /api/posts/{id}
Supprimer un post (auteur ou modérateur)

### Comments

#### POST /api/posts/{id}/comments
Ajouter un commentaire

```json
{
  "body": "C'est une excellente question!",
  "parent_id": null
}
```

### Votes

#### POST /api/posts/{id}/vote
Voter pour un post

```json
{
  "value": 1
}
```

### Communities

#### GET /api/communities
Récupérer toutes les communautés

#### POST /api/communities
Créer une communauté (modérateur)

---

## 💻 Développement

### Structure du Projet

```
DevDiscuss/
├── devdiscuss-client/          # Frontend React
│   ├── src/
│   │   ├── api/              # API client
│   │   ├── components/       # Composants réutilisables
│   │   ├── pages/           # Pages principales
│   │   ├── store/           # Redux store
│   │   └── i18n/            # Internationalisation
│   └── package.json
│
├── devdiscuss-api/           # Backend Laravel
│   ├── app/
│   │   ├── Http/Controllers/
│   │   └── Models/
│   ├── routes/
│   └── .env
│
└── README.md
```

### Conventions de Code

**Frontend (React)**
- Utiliser des composants fonctionnels
- Hooks pour la logique
- Redux Toolkit pour l'état global
- CSS Modules ou Styled Components

**Backend (Laravel)**
- PSR-12 pour le style de code
- Type hinting
- Docblocks pour les fonctions
- Validation des requêtes

---

## 🧪 Tests

### Tests Frontend

```bash
cd devdiscuss-client
npm test
```

### Tests Backend

```bash
cd devdiscuss-api
php artisan test
```

### Tests End-to-End

```bash
npm run test:e2e
```

---

## 🚀 Déploiement

### Déploiement Backend

```bash
cd devdiscuss-api
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### Déploiement Frontend

```bash
cd devdiscuss-client
npm run build
```

### Hébergement Recommandé

- **Backend** : Laravel Forge, DigitalOcean, Heroku
- **Frontend** : Vercel, Netlify
- **Database** : MySQL sur cloud (AWS RDS, PlanetScale)

---

## 🤝 Contribution

Les contributions sont les bienvenues ! Voici comment vous pouvez aider :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

---

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

---

## 👥 Auteurs

- **[Votre Nom]** - Développeur Full Stack
- **OFPPT** - Établissement de formation

---

## 🙏 Remerciements

- OFPPT pour l'opportunité de ce projet
- La communauté open source
- Les contributeurs des bibliothèques utilisées

---

## 📞 Contact

- **Email** : votre-email@example.com
- **GitHub** : https://github.com/votre-username
- **LinkedIn** : https://linkedin.com/in/votre-profil

---

## 📸 Captures d'Écran

*(Ajouter des captures d'écran de l'application)*

---

**Note :** Ce projet a été développé dans le cadre d'un Projet de Fin d'Études (PFE) à l'OFPPT.

---

*Bon développement ! 🚀*
