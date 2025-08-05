# Architecture Diagram - RTP Approval Workflow Manager

```mermaid
graph TB
    subgraph "🌐 Frontend Layer"
        UI[React + TypeScript App]
        COMP[UI Components<br/>- shadcn/ui<br/>- Radix UI<br/>- Custom Components]
        PAGES[Pages<br/>- Dashboard<br/>- RTP Management<br/>- Budget Tracker<br/>- Admin Panel]
        HOOKS[Custom Hooks<br/>- useAuth<br/>- useI18n<br/>- useSignature]
        UTILS[Utilities<br/>- Query Client<br/>- i18n Config<br/>- Form Validation]
    end

    subgraph "🔄 State Management"
        QUERY[TanStack React Query<br/>- Server State<br/>- Caching<br/>- Invalidation]
        FORM[React Hook Form<br/>- Zod Validation<br/>- Error Handling]
        I18N[i18next<br/>- FR/EN Translations<br/>- Dynamic Loading]
    end

    subgraph "🚀 Backend Layer"
        API[Express.js Server<br/>TypeScript]
        ROUTES[API Routes<br/>- Auth<br/>- RTP<br/>- Budget<br/>- Admin<br/>- Files]
        MIDDLEWARE[Middleware<br/>- Authentication<br/>- Authorization<br/>- Validation<br/>- CORS]
        STORAGE[Storage Interface<br/>- CRUD Operations<br/>- Business Logic]
    end

    subgraph "🔐 Authentication"
        OIDC[OpenID Connect<br/>Replit Auth]
        PASSPORT[Passport.js<br/>Strategy]
        SESSION[Express Sessions<br/>PostgreSQL Store]
        RBAC[Role-Based Access<br/>user | admin]
    end

    subgraph "💾 Database Layer"
        PG[PostgreSQL<br/>Neon Serverless]
        DRIZZLE[Drizzle ORM<br/>Type-Safe Queries]
        SCHEMA[Database Schema<br/>- users<br/>- rtps<br/>- workflow_steps<br/>- attachments<br/>- budget_categories<br/>- audit_logs<br/>- sessions]
    end

    subgraph "📊 Data Processing"
        PYTHON[Python Scripts<br/>pandas + openpyxl]
        EXCEL[Excel Files<br/>4 Station Budgets]
        JSON[JSON Data Files<br/>- national_budget_2025.json<br/>- liege_budget_2025.json<br/>- antwerp_budget_2025.json<br/>- consolidated_budget_2025.json]
    end

    subgraph "🌍 Internationalization"
        LOCALES[Translation Files<br/>public/locales/]
        FR[French (Default)<br/>- nav.json<br/>- dashboard.json<br/>- rtp.json<br/>- budget.json<br/>- etc.]
        EN[English<br/>Same structure]
    end

    subgraph "📁 File Management"
        UPLOADS[File Uploads<br/>Multer Middleware]
        STORAGE_FS[File System Storage<br/>uploads/ directory]
        VALIDATION[File Validation<br/>Type & Size Checks]
    end

    subgraph "🎨 Styling & UI"
        TAILWIND[TailwindCSS<br/>Utility-First]
        RESPONSIVE[Responsive Design<br/>Mobile-First]
        THEME[Dark/Light Theme<br/>CSS Variables]
        ICONS[Lucide React<br/>SVG Icons]
    end

    subgraph "🛠️ Development Tools"
        VITE[Vite<br/>Dev Server & Build]
        ESBUILD[ESBuild<br/>Backend Bundling]
        TYPESCRIPT[TypeScript<br/>Type Safety]
        DRIZZLE_KIT[Drizzle Kit<br/>Database Migrations]
    end

    subgraph "🚀 Deployment"
        REPLIT[Replit Deployment<br/>Auto-scaling]
        BUILD[Production Build<br/>npm run build]
        ENV[Environment Variables<br/>DATABASE_URL, etc.]
        DOMAIN[replit.app Domain<br/>HTTPS + TLS]
    end

    %% Frontend Connections
    UI --> COMP
    UI --> PAGES
    UI --> HOOKS
    UI --> UTILS
    
    %% State Management Connections
    UI --> QUERY
    UI --> FORM
    UI --> I18N
    
    %% Backend Connections
    QUERY --> API
    API --> ROUTES
    API --> MIDDLEWARE
    ROUTES --> STORAGE
    
    %% Authentication Flow
    API --> OIDC
    OIDC --> PASSPORT
    PASSPORT --> SESSION
    SESSION --> RBAC
    
    %% Database Connections
    STORAGE --> DRIZZLE
    DRIZZLE --> PG
    DRIZZLE --> SCHEMA
    SESSION --> PG
    
    %% Data Processing Flow
    EXCEL --> PYTHON
    PYTHON --> JSON
    JSON --> ROUTES
    
    %% Internationalization Flow
    I18N --> LOCALES
    LOCALES --> FR
    LOCALES --> EN
    
    %% File Management Flow
    ROUTES --> UPLOADS
    UPLOADS --> STORAGE_FS
    UPLOADS --> VALIDATION
    
    %% Styling Connections
    UI --> TAILWIND
    UI --> RESPONSIVE
    UI --> THEME
    UI --> ICONS
    
    %% Development Flow
    UI --> VITE
    API --> ESBUILD
    STORAGE --> TYPESCRIPT
    SCHEMA --> DRIZZLE_KIT
    
    %% Deployment Flow
    VITE --> BUILD
    ESBUILD --> BUILD
    BUILD --> REPLIT
    ENV --> REPLIT
    REPLIT --> DOMAIN

    %% Styling
    classDef frontend fill:#e1f5fe
    classDef backend fill:#f3e5f5
    classDef database fill:#e8f5e8
    classDef auth fill:#fff3e0
    classDef data fill:#fce4ec
    classDef tools fill:#f1f8e9
    classDef deploy fill:#e0f2f1

    class UI,COMP,PAGES,HOOKS,UTILS,QUERY,FORM,I18N,TAILWIND,RESPONSIVE,THEME,ICONS frontend
    class API,ROUTES,MIDDLEWARE,STORAGE,UPLOADS,STORAGE_FS,VALIDATION backend
    class PG,DRIZZLE,SCHEMA database
    class OIDC,PASSPORT,SESSION,RBAC auth
    class PYTHON,EXCEL,JSON,LOCALES,FR,EN data
    class VITE,ESBUILD,TYPESCRIPT,DRIZZLE_KIT tools
    class REPLIT,BUILD,ENV,DOMAIN deploy
```

## 🏗️ Component Architecture

```mermaid
graph LR
    subgraph "🎯 Core Features"
        AUTH[Authentication System]
        RTP[RTP Management]
        BUDGET[Budget Tracking]
        WORKFLOW[Workflow Engine]
        SIGNATURE[Digital Signatures]
        AUDIT[Audit Trail]
        ADMIN[Admin Panel]
    end

    subgraph "🧩 Shared Components"
        LAYOUT[Layout Components<br/>- Header<br/>- Sidebar<br/>- Footer]
        FORMS[Form Components<br/>- Input<br/>- Select<br/>- DatePicker<br/>- FileUpload]
        DATA[Data Components<br/>- Table<br/>- Card<br/>- Chart<br/>- Progress]
        NAV[Navigation<br/>- Breadcrumb<br/>- Tabs<br/>- Pagination]
        FEEDBACK[Feedback<br/>- Toast<br/>- Modal<br/>- Alert<br/>- Loading]
    end

    subgraph "🎨 UI Primitives"
        RADIX[Radix UI<br/>- Dialog<br/>- Dropdown<br/>- Tooltip<br/>- etc.]
        SHADCN[shadcn/ui<br/>- Button<br/>- Badge<br/>- Avatar<br/>- etc.]
        ICONS[Lucide React<br/>SVG Icon Library]
    end

    %% Connections
    AUTH --> LAYOUT
    RTP --> FORMS
    RTP --> DATA
    BUDGET --> DATA
    WORKFLOW --> FORMS
    SIGNATURE --> FORMS
    AUDIT --> DATA
    ADMIN --> FORMS
    ADMIN --> DATA
    
    LAYOUT --> SHADCN
    FORMS --> RADIX
    FORMS --> SHADCN
    DATA --> SHADCN
    NAV --> SHADCN
    FEEDBACK --> RADIX
    
    LAYOUT --> ICONS
    FORMS --> ICONS
    DATA --> ICONS
    NAV --> ICONS

    classDef core fill:#ffebee
    classDef shared fill:#e8eaf6
    classDef primitive fill:#e0f2f1

    class AUTH,RTP,BUDGET,WORKFLOW,SIGNATURE,AUDIT,ADMIN core
    class LAYOUT,FORMS,DATA,NAV,FEEDBACK shared
    class RADIX,SHADCN,ICONS primitive
```

## 🔄 Data Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Auth
    participant API
    participant Database
    participant Files

    Note over User,Files: RTP Creation Flow with Signature

    User->>Frontend: Access RTP Form
    Frontend->>Auth: Check Authentication
    Auth-->>Frontend: User Authenticated
    Frontend->>User: Show RTP Form

    User->>Frontend: Fill RTP Details
    User->>Frontend: Upload Attachments
    Frontend->>Files: Store Files
    Files-->>Frontend: File Metadata

    User->>Frontend: Draw Digital Signature
    Frontend->>Frontend: Convert Canvas to Base64
    
    User->>Frontend: Submit RTP
    Frontend->>API: POST /api/rtps
    API->>Database: Create RTP Record
    API->>Database: Create Workflow Steps
    API->>Database: Log Audit Trail
    Database-->>API: RTP Created
    API-->>Frontend: Success Response
    Frontend-->>User: Show Success Message

    Note over User,Files: Budget Data Access Flow

    User->>Frontend: Select Budget Station
    Frontend->>API: GET /api/budget/station/:station
    API->>Files: Read Station Budget JSON
    Files-->>API: Budget Data
    API-->>Frontend: Station Budget
    Frontend-->>User: Display Budget Cards

    Note over User,Files: Admin Operations Flow

    User->>Frontend: Access Admin Panel
    Frontend->>Auth: Check Admin Role
    Auth-->>Frontend: Admin Authorized
    Frontend->>API: GET /api/admin/users
    API->>Database: Query Users
    Database-->>API: User List
    API-->>Frontend: Users Data
    Frontend-->>User: Show Admin Dashboard
```

## 🌊 State Management Flow

```mermaid
graph TD
    subgraph "📱 Component State"
        LOCAL[Local State<br/>useState, useReducer]
        FORM_STATE[Form State<br/>React Hook Form]
        UI_STATE[UI State<br/>Modals, Dropdowns]
    end

    subgraph "🔄 Server State"
        QUERY_CACHE[TanStack Query Cache]
        MUTATIONS[Mutations<br/>POST, PUT, DELETE]
        INVALIDATION[Cache Invalidation]
    end

    subgraph "🌍 Global State"
        AUTH_STATE[Authentication State<br/>User, Roles, Permissions]
        I18N_STATE[i18n State<br/>Language, Translations]
        THEME_STATE[Theme State<br/>Dark/Light Mode]
    end

    subgraph "💾 Persistent State"
        LOCAL_STORAGE[Local Storage<br/>Language Preference<br/>Theme Preference]
        SESSION_STORAGE[Session Storage<br/>Form Drafts<br/>Temporary Data]
        COOKIES[HTTP Cookies<br/>Session ID<br/>Auth Tokens]
    end

    %% State Flow
    LOCAL --> FORM_STATE
    FORM_STATE --> MUTATIONS
    MUTATIONS --> QUERY_CACHE
    QUERY_CACHE --> INVALIDATION
    
    AUTH_STATE --> LOCAL_STORAGE
    I18N_STATE --> LOCAL_STORAGE
    THEME_STATE --> LOCAL_STORAGE
    
    FORM_STATE --> SESSION_STORAGE
    UI_STATE --> SESSION_STORAGE
    
    AUTH_STATE --> COOKIES
    
    %% Bidirectional flows
    LOCAL_STORAGE -.-> I18N_STATE
    LOCAL_STORAGE -.-> THEME_STATE
    SESSION_STORAGE -.-> FORM_STATE
    COOKIES -.-> AUTH_STATE

    classDef component fill:#e3f2fd
    classDef server fill:#f1f8e9
    classDef global fill:#fce4ec
    classDef persistent fill:#fff3e0

    class LOCAL,FORM_STATE,UI_STATE component
    class QUERY_CACHE,MUTATIONS,INVALIDATION server
    class AUTH_STATE,I18N_STATE,THEME_STATE global
    class LOCAL_STORAGE,SESSION_STORAGE,COOKIES persistent
```

## 🔒 Security Architecture

```mermaid
graph TB
    subgraph "🌐 Client Security"
        HTTPS[HTTPS/TLS<br/>Encrypted Transport]
        CSP[Content Security Policy<br/>XSS Protection]
        CORS[CORS Policy<br/>Origin Validation]
        FORM_VAL[Form Validation<br/>Zod Schemas]
    end

    subgraph "🔐 Authentication Layer"
        OIDC_FLOW[OpenID Connect Flow<br/>Replit Provider]
        JWT_TOKENS[JWT Tokens<br/>Access & Refresh]
        SESSION_MGR[Session Management<br/>Secure Cookies]
        ROLE_CHECK[Role Verification<br/>Middleware]
    end

    subgraph "🛡️ Authorization Layer"
        RBAC_SYSTEM[Role-Based Access Control<br/>user | admin]
        RESOURCE_PERM[Resource Permissions<br/>Own vs All RTPs]
        API_GUARDS[API Route Guards<br/>Auth Middleware]
        ADMIN_ROUTES[Admin-Only Routes<br/>requireAdmin]
    end

    subgraph "📊 Data Security"
        INPUT_SANITIZATION[Input Sanitization<br/>SQL Injection Prevention]
        PARAM_VALIDATION[Parameter Validation<br/>Type & Range Checks]
        FILE_VALIDATION[File Upload Security<br/>Type & Size Limits]
        SIGNATURE_INTEGRITY[Signature Integrity<br/>Base64 Validation]
    end

    subgraph "🔍 Audit & Monitoring"
        AUDIT_LOG[Comprehensive Audit Trail<br/>All User Actions]
        ERROR_TRACKING[Error Tracking<br/>Security Incidents]
        ACCESS_LOG[Access Logging<br/>IP & User Agent]
        ANOMALY_DETECTION[Anomaly Detection<br/>Suspicious Patterns]
    end

    subgraph "💾 Database Security"
        CONN_POOL[Connection Pooling<br/>Resource Management]
        PREPARED_STMT[Prepared Statements<br/>Drizzle ORM]
        DATA_ENCRYPTION[Data at Rest<br/>PostgreSQL Encryption]
        BACKUP_SECURITY[Secure Backups<br/>Encrypted Storage]
    end

    %% Security Flow
    HTTPS --> CSP
    CSP --> CORS
    CORS --> FORM_VAL
    
    FORM_VAL --> OIDC_FLOW
    OIDC_FLOW --> JWT_TOKENS
    JWT_TOKENS --> SESSION_MGR
    SESSION_MGR --> ROLE_CHECK
    
    ROLE_CHECK --> RBAC_SYSTEM
    RBAC_SYSTEM --> RESOURCE_PERM
    RESOURCE_PERM --> API_GUARDS
    API_GUARDS --> ADMIN_ROUTES
    
    API_GUARDS --> INPUT_SANITIZATION
    INPUT_SANITIZATION --> PARAM_VALIDATION
    PARAM_VALIDATION --> FILE_VALIDATION
    FILE_VALIDATION --> SIGNATURE_INTEGRITY
    
    SIGNATURE_INTEGRITY --> AUDIT_LOG
    AUDIT_LOG --> ERROR_TRACKING
    ERROR_TRACKING --> ACCESS_LOG
    ACCESS_LOG --> ANOMALY_DETECTION
    
    PARAM_VALIDATION --> CONN_POOL
    CONN_POOL --> PREPARED_STMT
    PREPARED_STMT --> DATA_ENCRYPTION
    DATA_ENCRYPTION --> BACKUP_SECURITY

    classDef client fill:#e8f5e8
    classDef auth fill:#fff3e0
    classDef authz fill:#fce4ec
    classDef data fill:#e3f2fd
    classDef audit fill:#f3e5f5
    classDef db fill:#e0f2f1

    class HTTPS,CSP,CORS,FORM_VAL client
    class OIDC_FLOW,JWT_TOKENS,SESSION_MGR,ROLE_CHECK auth
    class RBAC_SYSTEM,RESOURCE_PERM,API_GUARDS,ADMIN_ROUTES authz
    class INPUT_SANITIZATION,PARAM_VALIDATION,FILE_VALIDATION,SIGNATURE_INTEGRITY data
    class AUDIT_LOG,ERROR_TRACKING,ACCESS_LOG,ANOMALY_DETECTION audit
    class CONN_POOL,PREPARED_STMT,DATA_ENCRYPTION,BACKUP_SECURITY db
```