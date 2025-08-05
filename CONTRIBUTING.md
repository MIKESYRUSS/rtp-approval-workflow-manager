# Guide de Contribution - RTP Approval Workflow Manager

Merci de votre intérêt pour contribuer au projet RTP Approval Workflow Manager ! Ce guide vous aidera à démarrer.

## 📋 Table des Matières

- [Code de Conduite](#code-de-conduite)
- [Comment Contribuer](#comment-contribuer)
- [Standards de Développement](#standards-de-développement)
- [Configuration de Développement](#configuration-de-développement)
- [Processus de Pull Request](#processus-de-pull-request)
- [Rapporter des Bugs](#rapporter-des-bugs)
- [Suggérer des Fonctionnalités](#suggérer-des-fonctionnalités)

## 📜 Code de Conduite

Ce projet adhère aux principes de respect, d'inclusivité et de collaboration professionnelle. En participant, vous acceptez de maintenir un environnement accueillant pour tous.

## 🤝 Comment Contribuer

### Types de Contributions Recherchées
- 🐛 Correction de bugs
- ✨ Nouvelles fonctionnalités
- 📚 Amélioration de la documentation
- 🎨 Améliorations UI/UX
- ⚡ Optimisations de performance
- 🔒 Améliorations de sécurité
- 🌍 Traductions supplémentaires

### Workflow de Contribution
1. **Fork** le repository
2. **Clone** votre fork localement
3. **Créer** une branche feature
4. **Développer** vos changements
5. **Tester** vos modifications
6. **Committer** avec messages clairs
7. **Pousser** vers votre fork
8. **Créer** une Pull Request

## 🛠️ Standards de Développement

### Stack Technologique
- **Frontend**: React 18+ + TypeScript
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Styling**: TailwindCSS + shadcn/ui
- **Testing**: Jest + React Testing Library

### Standards de Code

#### TypeScript
```typescript
// ✅ Bon - Types explicites et descriptifs
interface CreateRTPRequest {
  title: string;
  description: string;
  amount: number;
  currency: string;
  type: 'rof' | 'capex';
  level: 'local' | 'national';
}

// ❌ Éviter - Types any ou implicites
const createRTP = (data: any) => { ... }
```

#### React Components
```tsx
// ✅ Bon - Component fonctionnel typé
interface ButtonProps {
  variant: 'primary' | 'secondary';
  children: React.ReactNode;
  onClick?: () => void;
}

export function Button({ variant, children, onClick }: ButtonProps) {
  return (
    <button 
      className={`btn btn-${variant}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

// ❌ Éviter - Props non typées
export function Button(props) { ... }
```

#### API Routes
```typescript
// ✅ Bon - Validation avec Zod
import { z } from 'zod';

const createRTPSchema = z.object({
  title: z.string().min(1).max(100),
  amount: z.number().positive(),
  type: z.enum(['rof', 'capex'])
});

app.post('/api/rtps', async (req, res) => {
  try {
    const validatedData = createRTPSchema.parse(req.body);
    // ... logique métier
  } catch (error) {
    res.status(400).json({ error: 'Invalid data' });
  }
});
```

### Conventions de Nommage
- **Files**: kebab-case (`rtp-form.tsx`)
- **Components**: PascalCase (`RTPForm`)
- **Variables**: camelCase (`currentUser`)
- **Constants**: SCREAMING_SNAKE_CASE (`MAX_FILE_SIZE`)
- **Database**: snake_case (`user_id`)

### Structure des Dossiers
```
src/
├── components/          # Composants réutilisables
│   ├── ui/             # Composants UI primitifs
│   └── forms/          # Composants de formulaires
├── pages/              # Pages de l'application
├── hooks/              # Hooks personnalisés
├── lib/                # Utilitaires et configuration
└── types/              # Définitions de types
```

## 💻 Configuration de Développement

### Prérequis
- Node.js 18+
- PostgreSQL 13+
- Python 3.11+ (pour scripts Excel)

### Installation
```bash
# Cloner le repository
git clone https://github.com/[username]/rtp-approval-workflow-manager.git
cd rtp-approval-workflow-manager

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos configurations

# Configurer la base de données
npm run db:push

# Démarrer en mode développement
npm run dev
```

### Scripts Utiles
```bash
# Développement
npm run dev              # Démarrer dev server
npm run build           # Build de production
npm run preview         # Prévisualiser build

# Base de données
npm run db:push         # Synchroniser schéma
npm run db:generate     # Générer migrations
npm run db:studio       # Interface DB

# Qualité du code
npm run lint            # ESLint
npm run type-check      # TypeScript check
npm run format          # Prettier

# Tests
npm run test            # Jest tests
npm run test:watch      # Tests en mode watch
npm run test:coverage   # Coverage report
```

## 📝 Processus de Pull Request

### Checklist Avant PR
- [ ] Code formaté avec Prettier
- [ ] Pas d'erreurs TypeScript
- [ ] Tests ajoutés/mis à jour
- [ ] Documentation mise à jour
- [ ] Messages de commit clairs
- [ ] Branch à jour avec main

### Template de PR
```markdown
## Description
Brève description des changements

## Type de Changement
- [ ] Bug fix
- [ ] Nouvelle fonctionnalité
- [ ] Breaking change
- [ ] Documentation

## Tests
- [ ] Tests unitaires ajoutés
- [ ] Tests d'intégration mis à jour
- [ ] Tests manuels effectués

## Screenshots (si applicable)
[Ajouter captures d'écran]

## Checklist
- [ ] Code review auto-effectué
- [ ] Documentation mise à jour
- [ ] Tests passent
- [ ] Pas de conflit de merge
```

### Revue de Code
- Focus sur la lisibilité et maintenabilité
- Respect des patterns architecturaux
- Performance et sécurité
- Tests de régression

## 🐛 Rapporter des Bugs

### Template d'Issue Bug
```markdown
## Description du Bug
Description claire et concise du problème

## Reproduction
1. Aller à '...'
2. Cliquer sur '...'
3. Voir l'erreur

## Comportement Attendu
Description du comportement normal attendu

## Screenshots
[Si applicable]

## Environnement
- OS: [e.g. macOS 12.0]
- Browser: [e.g. Chrome 95]
- Version: [e.g. 1.0.0]

## Contexte Additionnel
Toute information supplémentaire utile
```

## 💡 Suggérer des Fonctionnalités

### Template d'Issue Feature
```markdown
## Problème Résolu
Description claire du problème que cette fonctionnalité résout

## Solution Proposée
Description de la solution que vous aimeriez voir

## Alternatives Considérées
Autres solutions envisagées

## Contexte Additionnel
Informations supplémentaires, mockups, etc.
```

## 🎨 Guidelines UI/UX

### Design System
- Utiliser les composants shadcn/ui existants
- Respecter la palette de couleurs définie
- Maintenir la cohérence visuelle
- Optimiser pour mobile-first

### Accessibilité
- Couleurs avec contraste suffisant
- Navigation au clavier
- Labels appropriés
- Support lecteurs d'écran

## 🔒 Sécurité

### Principes
- Validation côté client ET serveur
- Sanitisation des inputs
- Protection contre XSS/CSRF
- Gestion sécurisée des sessions

### Rapporter des Vulnérabilités
Pour les problèmes de sécurité, contactez directement l'équipe via email privé plutôt que d'ouvrir une issue publique.

## 🌍 Internationalisation

### Ajouter une Langue
1. Créer le dossier `public/locales/[lang]/`
2. Copier tous les fichiers JSON de `fr/`
3. Traduire le contenu
4. Ajouter la langue dans `i18n.ts`
5. Tester toutes les pages

### Conventions i18n
- Clés en anglais (`button.save`)
- Namespace par fonctionnalité (`rtp.title`)
- Éviter les textes hardcodés
- Utiliser les variables pour données dynamiques

## 📚 Documentation

### Standards
- README à jour avec nouvelles fonctionnalités
- Comments JSDoc pour fonctions complexes
- Documentation API pour nouveaux endpoints
- Guides utilisateur pour nouvelles UI

## 🎉 Reconnaissance

Les contributeurs sont reconnus dans :
- Section Contributors du README
- Release notes pour contributions majeures
- Mentions dans la documentation

## 📞 Support

### Canaux de Communication
- **Issues GitHub** : Bugs et fonctionnalités
- **Discussions** : Questions générales
- **Email** : Problèmes de sécurité

### Temps de Réponse
- Issues critiques : < 24h
- Bugs : < 72h
- Fonctionnalités : < 1 semaine
- Documentation : < 1 semaine

Merci de contribuer au RTP Approval Workflow Manager ! 🚀