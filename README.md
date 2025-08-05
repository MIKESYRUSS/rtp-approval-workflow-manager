# 🚀 RTP Approval Workflow Manager
## Application de Gestion des Workflows d'Approbation - Winners Chapel Belgium

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-404D59?style=flat&logo=express)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

Une plateforme web complète pour la gestion digitale des demandes de paiement (RTP) avec workflow d'approbation multi-niveaux, signatures numériques tactiles, et système budgétaire intégré pour Winners Chapel Belgium.

## 📋 Vue d'ensemble

Le **RTP Approval Workflow Manager** est une application full-stack moderne développée pour Winners Chapel Belgium, permettant :

- **Gestion RTP complète** avec workflow d'approbation multi-étapes
- **Signatures numériques tactiles** optimisées pour mobile et tablette
- **Budget intégré** de 4 stations belges (€1,093,589.92 total)
- **Interface multilingue** français/anglais avec i18next
- **Authentification sécurisée** via OpenID Connect
- **Audit trail complet** pour conformité réglementaire

## ✨ Fonctionnalités Principales

### 🔐 Authentification & Sécurité
- **OpenID Connect** avec Replit Auth
- **Contrôle d'accès par rôles** (user/admin)
- **Sessions sécurisées** avec PostgreSQL
- **Audit trail complet** de toutes les actions
- **Validation des données** côté client et serveur

### 📝 Gestion RTP
- **Workflow multi-étapes** avec états définis
- **Signatures numériques** canvas HTML5 optimisées tactile
- **Upload de fichiers** avec validation de type et taille
- **Commentaires et approbations** à chaque étape
- **Notifications** en temps réel

### 💰 Système Budgétaire
- **4 stations belges** avec données authentiques Excel
  - Brussels (Local): €74,800.00
  - National (BOT): €310,230.20
  - Liège Station: €364,178.92
  - Antwerp Station: €344,380.80
- **Interface 4 onglets** responsive
- **Tracking budgétaire** en temps réel
- **APIs dédiées** par station

### 🌍 Interface Multilingue
- **Français** (langue par défaut)
- **Anglais** avec commutation dynamique
- **22 fichiers de traduction** organisés par fonctionnalité
- **Persistance des préférences** utilisateur

### 📱 Design Responsive
- **Mobile-first** avec optimisation tactile
- **Design system** basé sur Radix UI + shadcn/ui
- **Mode sombre/clair** automatique
- **Accessibilité** WAI-ARIA compliant

## 🏗️ Architecture Technique

### Stack Technologique
```
Frontend:
├── React 18.3.1 + TypeScript 5.6.3
├── Vite (Build & Dev Server)
├── TailwindCSS (Styling)
├── Radix UI + shadcn/ui (Components)
├── TanStack React Query (State Management)
├── React Hook Form + Zod (Validation)
├── i18next (Internationalization)
└── Wouter (Routing)

Backend:
├── Express.js + TypeScript
├── Drizzle ORM (Database)
├── PostgreSQL (Neon Serverless)
├── Passport.js (Authentication)
├── Multer (File Upload)
└── WebSocket Support

DevOps:
├── ESBuild (Backend Bundling)
├── Python Scripts (Excel Processing)
├── Replit Deployment
└── Auto-scaling
```

### Structure du Projet
```
├── client/src/                    # Frontend React
│   ├── components/ui/             # Composants UI réutilisables
│   ├── pages/                     # Pages de l'application
│   ├── hooks/                     # Hooks personnalisés
│   └── lib/                       # Utilitaires
├── server/                        # Backend Express
│   ├── data/                      # Données budgétaires JSON
│   ├── routes.ts                  # Routes API
│   └── storage.ts                 # Interface de stockage
├── shared/                        # Code partagé
│   └── schema.ts                  # Schémas Drizzle + Types
├── public/locales/                # Traductions i18n
├── scripts/                       # Scripts Python
└── docs/                          # Documentation
```

## 🚀 Installation & Déploiement

### Prérequis
- Node.js 18+ 
- PostgreSQL
- Python 3.11+ (pour scripts d'extraction Excel)

### Installation Locale
```bash
# Cloner le repository
git clone https://github.com/[username]/rtp-approval-workflow-manager.git
cd rtp-approval-workflow-manager

# Installer les dépendances
npm install

# Configurer la base de données
cp .env.example .env
# Éditer .env avec vos variables d'environnement

# Synchroniser le schéma de base de données
npm run db:push

# Démarrer en mode développement
npm run dev
```

### Déploiement Replit (Recommandé)
1. Fork ce repository sur Replit
2. Les dépendances sont installées automatiquement
3. Configurer DATABASE_URL (fourni automatiquement)
4. Cliquer sur "Deploy" pour mise en production

### Variables d'Environnement
```env
DATABASE_URL=postgresql://...
PORT=5000
SESSION_SECRET=your-secret-key
NODE_ENV=production
```

## 📊 Données Budgétaires

Le système intègre les budgets authentiques de 4 stations Winners Chapel Belgium :

| Station | Budget Total | Catégories | Source |
|---------|-------------|------------|--------|
| Brussels (Local) | €74,800.00 | 8 | Excel CMC Brussels |
| National (BOT) | €310,230.20 | 29 | Excel National ROF |
| Liège | €364,178.92 | 11 | Excel Liège Station |
| Antwerp | €344,380.80 | 6 | Excel Antwerp Station |
| **TOTAL** | **€1,093,589.92** | **54** | **4 fichiers Excel** |

Les données sont extraites automatiquement via scripts Python depuis les fichiers Excel officiels.

## 🔒 Sécurité & Conformité

### Mesures de Sécurité
- Authentification forte via OpenID Connect
- Sessions sécurisées avec cookies HTTP-only
- Validation des données côté client et serveur
- Protection contre injection SQL (Drizzle ORM)
- Upload de fichiers sécurisé avec validation
- Audit trail complet pour traçabilité

### Conformité
- Signatures numériques obligatoires à chaque étape
- Traçabilité complète des actions utilisateurs
- Rétention des données selon politiques
- Accès contrôlé par rôles et permissions

## 📱 Interface Utilisateur

### Fonctionnalités UX
- **Design responsive** optimisé mobile-first
- **Signatures tactiles** avec détection automatique touch
- **Navigation intuitive** avec breadcrumbs
- **Feedback visuel** immédiat sur toutes les actions
- **Accessibilité** complète (WCAG 2.1 AA)

### Pages Principales
- **Dashboard** - Vue d'ensemble et statistiques
- **RTP Management** - Création et gestion des demandes
- **Budget Tracker** - Suivi budgétaire 4 stations
- **Workflow** - Approbations et signatures
- **Admin Panel** - Gestion utilisateurs (admin only)
- **Audit Trail** - Historique complet des actions

## 🧪 Tests & Qualité

### Standards de Code
- TypeScript strict mode activé
- ESLint + Prettier pour formatage
- Validation runtime avec Zod
- Error boundaries React
- Logging structuré

### Performance
- Bundle optimisé < 650kB
- Code splitting par routes
- Cache intelligent avec React Query
- Images optimisées WebP
- Compression gzip/brotli

## 📚 Documentation

- [**Analyse Complète**](./docs/ANALYSE_COMPLETE_RTP_APP.md) - Documentation technique exhaustive
- [**Architecture**](./docs/CODE_ARCHITECTURE_DIAGRAM.md) - Diagrammes et patterns
- [**API Reference**](./docs/api-reference.md) - Documentation des endpoints
- [**User Guide**](./docs/user-guide.md) - Guide utilisateur
- [**Admin Guide**](./docs/admin-guide.md) - Guide administration

## 🤝 Contribution

### Comment Contribuer
1. Fork le repository
2. Créer une branche feature (`git checkout -b feature/amazing-feature`)
3. Commit les changements (`git commit -m 'Add amazing feature'`)
4. Push vers la branche (`git push origin feature/amazing-feature`)
5. Ouvrir une Pull Request

### Standards de Contribution
- Respecter les conventions TypeScript
- Ajouter des tests pour nouvelles fonctionnalités
- Mettre à jour la documentation
- Suivre les patterns d'architecture existants

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👥 Équipe

**Développé pour Winners Chapel Belgium**

- Architecture & Development: RTP Development Team
- Budget Data Integration: Python Excel Processing
- UI/UX Design: Mobile-First Responsive Design
- Security & Compliance: Enterprise-Grade Implementation

## 🔗 Liens Utiles

- [Demo Live](https://your-replit-app.replit.app) - Application en production
- [Documentation](./docs/) - Documentation complète
- [Issues](https://github.com/[username]/rtp-approval-workflow-manager/issues) - Rapporter un bug
- [Discussions](https://github.com/[username]/rtp-approval-workflow-manager/discussions) - Questions & suggestions

## 📈 Roadmap

### Version 1.1 (Q3 2025)
- [ ] PWA Support avec offline mode
- [ ] Notifications push en temps réel
- [ ] Export PDF avancé des RTP
- [ ] Dashboard analytics étendu

### Version 1.2 (Q4 2025)
- [ ] Mobile app React Native
- [ ] Intégrations webhooks
- [ ] API versioning
- [ ] Multi-tenant support

---

**🚀 Application prête pour production - Déployée avec succès pour Winners Chapel Belgium**

*Dernière mise à jour: Août 2025 | Version: 1.0.0*