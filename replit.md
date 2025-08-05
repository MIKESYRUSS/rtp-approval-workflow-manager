# RTP Approval Workflow Manager

## Overview

The RTP Approval Workflow Manager is a multilingual web application designed for managing Request to Pay (RTP) approval processes across local and national levels in Belgium. The system serves CMC Brussels (local level) and BOT Belgium (national level), providing comprehensive workflow management, document handling, digital signatures, budget tracking, and audit trails. The application supports both French and English languages with dynamic content switching and ensures compliance through mandatory digital signatures at each workflow step.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (August 2025)

### Complete i18n Translation System (Latest)
- **Automatic Translation Directory Creation**: Created public/locales/ structure with fr/ and en/ subdirectories
- **Comprehensive Translation Files**: Generated all required JSON translation files (nav, common, dashboard, form, etc.)
- **Server-Side JSON Serving**: Configured Express static middleware to serve translation files with proper headers
- **Component Integration**: Updated all components to use centralized i18n system with proper provider wrapping
- **French Default Language**: Set French as default language with localStorage persistence
- **Namespace-Based Organization**: Structured translations by feature areas for maintainable codebase

### Touch-Optimized Digital Signatures
- **Finger Input Support**: Enhanced SignatureCanvas for tactile screen finger drawing
- **Touch Detection**: Automatic detection of touch-capable devices with optimized UI
- **Finger-Friendly Drawing**: Thicker lines (4px) and enhanced visual feedback for finger input
- **Touch Event Handling**: Complete touch event support (touchstart, touchmove, touchend, touchcancel)
- **Mobile Optimization**: Prevents scrolling, text selection, and iOS callouts during signature capture
- **Visual Feedback**: Dynamic border colors and shadows during touch interaction

### Complete Belgium Budget Ecosystem Integration
- **4 Station Budget System**: Complete integration of all Winners Chapel Belgium stations with authentic Excel data
  - **Brussels (Local)**: €74,800 - 8 categories with detailed justifications and BMC approvals  
  - **National (BOT)**: €310,230.20 - 29 budget items across National ROF and Bookshop categories
  - **Liège Station**: €364,178.92 - 11 categories extracted from station-specific Excel workbook
  - **Antwerp Station**: €344,380.80 - 6 categories with complete budget breakdown
- **Total Budget Coverage**: €1,093,589.92 across all Belgium operations with 27+ total categories
- **Multi-Level API Architecture**: Dedicated endpoints for each station (/api/budget/national, /api/budget/station/liege, /api/budget/station/antwerp)
- **4-Tab Interface**: Dynamic navigation between Brussels/National/Liège/Antwerp with station-specific data display
- **Python Excel Processing**: Advanced scripts for extracting budget data from complex multi-sheet Excel workbooks
- **Consolidated Templates**: Integrated ROF templates for Belgium-wide budget management consistency
- **Mobile-Responsive Design**: Complete mobile optimization for all station budget views with touch-friendly navigation

### Role-Based Access Control Implementation
- **Admin Role System**: Implemented two-tier access control (user/admin roles)
- **Admin Panel**: Created comprehensive admin interface for user and RTP management
- **Automatic Role Assignment**: Admin roles automatically assigned to approved email addresses
- **Route Protection**: Added admin middleware for protecting sensitive endpoints
- **Dashboard Integration**: Admin users see additional navigation options and all RTPs
- **Database Updates**: Updated user schema to include userRole field with proper constraints

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and better development experience
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom color variables and dark mode support
- **Forms**: React Hook Form with Zod validation for robust form handling
- **File Handling**: React Dropzone for drag-and-drop file uploads with progress tracking

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit-based OpenID Connect (OIDC) authentication with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL with connect-pg-simple
- **API Design**: RESTful endpoints with comprehensive error handling
- **File Upload**: Multer middleware for handling multipart form data

### Database Schema
- **Users Table**: Stores user profiles with userRole field ('user' | 'admin')
- **RTPs Table**: Core entity for Request to Pay records with status tracking
- **Workflow Steps**: Manages approval workflow with digital signatures
- **Attachments**: File storage metadata with validation
- **Budget Categories**: Financial tracking by organizational level
- **Audit Logs**: Comprehensive activity tracking for compliance
- **Sessions**: Secure session storage for authentication

### Authentication & Authorization
- **OpenID Connect**: Integration with Replit's authentication system
- **Role-Based Access Control**: Two-tier user system with 'user' and 'admin' roles
  - Standard Users: Can only view and manage their own RTPs
  - Admin Users: Can view all RTPs, manage users, and access admin panel
- **Admin Email Whitelist**: Automatic admin role assignment for approved emails
- **Session Security**: HTTP-only cookies with configurable TTL and secure flags
- **Route Protection**: Middleware-based authentication and admin authorization checks

### Internationalization
- **Multi-language Support**: French and English with client-side language switching
- **Comprehensive Translation System**: Structured JSON-based translation files organized by feature
- **Translation File Structure**: 
  - Navigation: `nav.json` (Dashboard, RTPs, Budget, Audit navigation)
  - Level Management: `level.json` (Local/National level selection and descriptions)
  - Dashboard: `dashboard.json` (Statistics, recent activity, quick actions)
  - Compliance: `compliance.json` (Security tooltips, audit trail messaging)
  - Filtering: `filter.json` (Status, type, date range, sorting options)
  - Forms: `form.json` (Validation messages, button labels, file uploads)
  - RTP Management: `rtp.json` (Request creation, workflow, signatures)
  - Workflow: `workflow.json` (Step names, status tracking, approvals)
  - Budget: `budget.json` (Categories, tracking, allocation terminology)
  - Admin Panel: `admin.json` (User management, system settings)
  - Common Terms: `common.json` (Shared UI elements, currencies, languages)
- **User Preference**: Language preference stored in user profile and localStorage
- **Translation Coverage**: Complete bilingual support for all UI elements, forms, and system messages

### Workflow Management
- **Status Tracking**: Multi-step approval process with defined states (draft, initiated, validation, approval, etc.)
- **Digital Signatures**: Canvas-based signature capture with base64 encoding
- **Role-Based Routing**: Workflow steps assigned to specific user roles
- **Progress Visualization**: Visual workflow progress indicators

### File Management
- **Upload Validation**: Type and size restrictions for document uploads
- **Storage**: Local file system storage with metadata in database
- **Security**: File type validation and malware prevention measures

## External Dependencies

### Database
- **Neon PostgreSQL**: Serverless PostgreSQL database for production deployment
- **Connection Pooling**: @neondatabase/serverless for optimized database connections

### Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication
- **Passport.js**: Authentication middleware for Express

### UI Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for accessibility
- **Lucide React**: Icon library for consistent iconography
- **TailwindCSS**: Utility-first CSS framework for rapid styling

### Development Tools
- **Vite**: Fast build tool with hot module replacement for development
- **TypeScript**: Type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

### File Processing
- **Multer**: Multipart form data handling for file uploads
- **React Dropzone**: Enhanced file upload experience with drag-and-drop

### Validation & Forms
- **Zod**: Schema validation for both client and server
- **React Hook Form**: Performant forms with minimal re-renders
- **@hookform/resolvers**: Integration between React Hook Form and Zod

### Session & State Management
- **Connect PG Simple**: PostgreSQL session store for Express
- **TanStack React Query**: Server state management with caching and synchronization